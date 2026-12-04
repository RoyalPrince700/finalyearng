const AiRequestLog = require('../models/AiRequestLog');
const OutlineCache = require('../models/OutlineCache');
const AiQuotaCounter = require('../models/AiQuotaCounter');
const { lagosDayKey, quotaLimits } = require('./aiQuota');

/**
 * Stored field names (not the camelCase summary keys):
 * AiRequestLog: user, provider_used, input_tokens, output_tokens,
 * cached_tokens, status, taskType, createdAt, updatedAt.
 * No peak flag is defined. Off-peak DeepSeek rates apply unless a raw
 * document has peak: true.
 * OutlineCache: topicKey, departmentKey, topicOriginal, departmentOriginal,
 * overview, chapters, hitCount, lastHitAt, source, createdAt, updatedAt.
 * AiQuotaCounter: key, kind, dayKey, user, count.
 *
 * DeepSeek logs store prompt_tokens in input_tokens and
 * prompt_cache_hit_tokens in cached_tokens, so cache-miss input is
 * input_tokens - cached_tokens. Each OutlineCache reuse also writes one
 * provider_used: "cache" log, so the windowed hit rate uses those logs
 * and does not add hitCount again.
 */

const PROVIDERS = ['gemini', 'deepseek', 'cache'];
const MAX_DAYS = 90;
const DEFAULT_DAYS = 7;
const USD_PER_MILLION = 1_000_000;

const OFF_PEAK_RATES = Object.freeze({
  cacheMissInput: 0.15,
  cacheHitInput: 0.003,
  output: 0.60
});

const PEAK_RATES = Object.freeze({
  cacheMissInput: 0.30,
  cacheHitInput: 0.006,
  output: 1.20
});

const emptyUsage = () => ({
  requests: 0,
  inputTokens: 0,
  outputTokens: 0,
  cachedTokens: 0
});

const emptyByProvider = () => ({
  gemini: emptyUsage(),
  deepseek: emptyUsage(),
  cache: emptyUsage()
});

const roundUsd = (value) => Math.round((Number(value) || 0) * 1e6) / 1e6;

const roundPercent = (value) => Math.round((Number(value) || 0) * 100) / 100;

const parseDays = (days) => {
  const parsed = Number.parseInt(String(days ?? DEFAULT_DAYS), 10);
  if (!Number.isFinite(parsed) || parsed < 1) return DEFAULT_DAYS;
  return Math.min(parsed, MAX_DAYS);
};

const shiftDayKey = (dayKey, deltaDays) => {
  const [year, month, day] = String(dayKey).split('-').map(Number);
  const shifted = new Date(Date.UTC(year, month - 1, day + deltaDays));
  const yyyy = shifted.getUTCFullYear();
  const mm = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(shifted.getUTCDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

/** Midnight in Africa/Lagos (UTC+1, no DST) as a UTC Date. */
const lagosDayStartUtc = (dayKey) => {
  const [year, month, day] = String(dayKey).split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day, -1, 0, 0, 0));
};

const deepseekSpendUsd = ({
  inputTokens = 0,
  outputTokens = 0,
  cachedTokens = 0,
  peak = false
} = {}) => {
  const rates = peak ? PEAK_RATES : OFF_PEAK_RATES;
  const input = Math.max(0, Number(inputTokens) || 0);
  const output = Math.max(0, Number(outputTokens) || 0);
  const cached = Math.min(input, Math.max(0, Number(cachedTokens) || 0));
  const miss = input - cached;
  return (
    miss * rates.cacheMissInput
    + cached * rates.cacheHitInput
    + output * rates.output
  ) / USD_PER_MILLION;
};

const addUsage = (target, row) => {
  target.requests += row.requests || 0;
  target.inputTokens += row.inputTokens || 0;
  target.outputTokens += row.outputTokens || 0;
  target.cachedTokens += row.cachedTokens || 0;
};

const dayKeysForWindow = (todayKey, days) => {
  const keys = [];
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    keys.push(shiftDayKey(todayKey, -offset));
  }
  return keys;
};

const getAiUsageStats = async ({ days } = {}) => {
  const windowDays = parseDays(days);
  const todayKey = lagosDayKey();
  const dayKeys = dayKeysForWindow(todayKey, windowDays);
  const fromKey = dayKeys[0];
  const start = lagosDayStartUtc(fromKey);
  const end = lagosDayStartUtc(shiftDayKey(todayKey, 1));
  const limits = quotaLimits();

  const [logRows, cacheTotals, topReused, quotaDoc] = await Promise.all([
    AiRequestLog.aggregate([
      { $match: { createdAt: { $gte: start, $lt: end } } },
      {
        $group: {
          _id: {
            day: {
              $dateToString: {
                format: '%Y-%m-%d',
                date: '$createdAt',
                timezone: 'Africa/Lagos'
              }
            },
            provider: '$provider_used',
            peak: { $ifNull: ['$peak', false] }
          },
          requests: { $sum: 1 },
          inputTokens: { $sum: { $ifNull: ['$input_tokens', 0] } },
          outputTokens: { $sum: { $ifNull: ['$output_tokens', 0] } },
          cachedTokens: { $sum: { $ifNull: ['$cached_tokens', 0] } }
        }
      }
    ]),
    OutlineCache.aggregate([
      {
        $group: {
          _id: null,
          stored: { $sum: 1 },
          hitCount: { $sum: { $ifNull: ['$hitCount', 0] } }
        }
      }
    ]),
    OutlineCache.find({ hitCount: { $gt: 0 } })
      .select('departmentOriginal topicOriginal hitCount')
      .sort({ hitCount: -1, lastHitAt: -1 })
      .limit(5)
      .lean(),
    AiQuotaCounter.findOne({ kind: 'deepseek', dayKey: todayKey })
      .select('count dayKey key')
      .lean()
  ]);

  const byDay = new Map(dayKeys.map((day) => [day, {
    day,
    byProvider: emptyByProvider(),
    deepseekSpendUsd: 0
  }]));
  const totalsByProvider = emptyByProvider();
  let windowSpend = 0;
  let peakRequests = 0;
  let totalRequests = 0;
  let cacheLogHits = 0;

  logRows.forEach((row) => {
    const provider = row._id?.provider;
    const day = row._id?.day;
    if (!PROVIDERS.includes(provider) || !byDay.has(day)) return;

    const usage = {
      requests: row.requests || 0,
      inputTokens: row.inputTokens || 0,
      outputTokens: row.outputTokens || 0,
      cachedTokens: row.cachedTokens || 0
    };
    const bucket = byDay.get(day);
    addUsage(bucket.byProvider[provider], usage);
    addUsage(totalsByProvider[provider], usage);
    totalRequests += usage.requests;

    if (provider === 'cache') {
      cacheLogHits += usage.requests;
    }

    if (provider === 'deepseek') {
      const peak = row._id?.peak === true;
      if (peak) peakRequests += usage.requests;
      const spend = deepseekSpendUsd({ ...usage, peak });
      bucket.deepseekSpendUsd += spend;
      windowSpend += spend;
    }
  });

  const daysBreakdown = dayKeys.map((day) => {
    const bucket = byDay.get(day);
    return {
      day,
      byProvider: bucket.byProvider,
      deepseekSpendUsd: roundUsd(bucket.deepseekSpendUsd)
    };
  });

  const today = daysBreakdown[daysBreakdown.length - 1];
  const cacheSummary = cacheTotals[0] || { stored: 0, hitCount: 0 };
  const used = Number(quotaDoc?.count) || 0;
  const limit = limits.deepseekDailyGlobal;
  const cacheHitRatePercent = totalRequests === 0
    ? 0
    : roundPercent((cacheLogHits / totalRequests) * 100);

  return {
    days: windowDays,
    timezone: 'Africa/Lagos',
    window: {
      from: fromKey,
      to: todayKey,
      start: start.toISOString(),
      end: end.toISOString()
    },
    today: {
      day: today.day,
      byProvider: today.byProvider,
      deepseekSpendUsd: today.deepseekSpendUsd
    },
    byDay: daysBreakdown,
    totals: {
      byProvider: totalsByProvider,
      requests: totalRequests,
      deepseekSpendUsd: roundUsd(windowSpend)
    },
    deepseekSpend: {
      todayUsd: today.deepseekSpendUsd,
      windowUsd: roundUsd(windowSpend),
      peakRequests,
      pricing: {
        model: 'DeepSeek-V4.1-Flash',
        loggedModel: 'deepseek-flash',
        currency: 'USD',
        perMillionTokens: OFF_PEAK_RATES,
        peakPerMillionTokens: PEAK_RATES,
        peakFlagField: 'peak',
        peakFlagStored: false,
        note: 'AiRequestLog has no peak field. Off-peak rates are used unless a document has peak: true. Cache-hit input is cached_tokens; cache-miss input is input_tokens minus cached_tokens.'
      }
    },
    cacheHitRate: {
      percent: cacheHitRatePercent,
      cacheLogHits,
      outlineCacheCumulativeHits: cacheSummary.hitCount || 0,
      totalRequests,
      formula: 'provider_used "cache" logs in the window / all AiRequestLog rows in the window. OutlineCache.hitCount is the same hit (recordCacheHit writes both) and is reported separately so it is not added twice.'
    },
    deepseekQuota: {
      dayKey: todayKey,
      key: quotaDoc?.key || `deepseek:${todayKey}`,
      used,
      limit,
      remaining: Math.max(0, limit - used)
    },
    outlineCache: {
      stored: cacheSummary.stored || 0,
      cumulativeHitCount: cacheSummary.hitCount || 0,
      topReused: topReused.map((entry) => ({
        departmentOriginal: entry.departmentOriginal || '',
        topicOriginal: entry.topicOriginal || '',
        hitCount: entry.hitCount || 0
      }))
    }
  };
};

module.exports = {
  PROVIDERS,
  OFF_PEAK_RATES,
  PEAK_RATES,
  parseDays,
  shiftDayKey,
  lagosDayStartUtc,
  deepseekSpendUsd,
  getAiUsageStats
};
