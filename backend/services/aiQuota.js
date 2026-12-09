const AiQuotaCounter = require('../models/AiQuotaCounter');
const AiRequestLog = require('../models/AiRequestLog');

/** Unified free budget: 2 chapter generations + 1 regen/edit (every AI chat turn counts). */
const DEFAULT_USER_DAILY_TURNS = 3;
const DEFAULT_DEEPSEEK_DAILY_GLOBAL = 200;

/**
 * Token budget: a user may consume at most 50,000 tokens inside any rolling
 * 24-hour window. On reaching it they must retry after 24 hours.
 */
const DEFAULT_USER_TOKEN_LIMIT = 50_000;
const TOKEN_WINDOW_MS = 24 * 60 * 60 * 1000;
/** Only real model spend counts. "bank" logs store topic counts, not tokens. */
const TOKEN_COUNTED_PROVIDERS = Object.freeze(['gemini', 'deepseek']);

/** TESTING: skip per-user daily turn limit. Set false when testing is done. */
const DISABLE_USER_QUOTA_FOR_TESTING = true;

const QUOTA_CODES = Object.freeze({
  DAILY_QUOTA_EXCEEDED: 'DAILY_QUOTA_EXCEEDED',
  DEEPSEEK_DAILY_LIMIT: 'DEEPSEEK_DAILY_LIMIT',
  TOKEN_QUOTA_EXCEEDED: 'TOKEN_QUOTA_EXCEEDED'
});

class AiQuotaError extends Error {
  constructor(code, message, data = {}) {
    super(message);
    this.name = 'AiQuotaError';
    this.code = code;
    this.statusCode = 429;
    this.data = data;
  }
}

const readPositiveInt = (value, fallback) => {
  const number = Number.parseInt(String(value ?? ''), 10);
  if (Number.isFinite(number) && number > 0) return number;
  return fallback;
};

const quotaLimits = () => ({
  userDailyTurns: readPositiveInt(process.env.AI_DAILY_USER_TURNS, DEFAULT_USER_DAILY_TURNS),
  deepseekDailyGlobal: readPositiveInt(process.env.AI_DAILY_DEEPSEEK_GLOBAL, DEFAULT_DEEPSEEK_DAILY_GLOBAL),
  userTokensPer24h: readPositiveInt(process.env.AI_USER_TOKEN_LIMIT, DEFAULT_USER_TOKEN_LIMIT)
});

/** Calendar day in West Africa Time (UTC+1), matching Nigerian students. */
const lagosDayKey = (now = new Date()) => new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Africa/Lagos',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
}).format(now);

const nextLagosMidnight = (now = new Date()) => {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Africa/Lagos',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(now);

  const read = (type) => Number(parts.find((part) => part.type === type)?.value);
  const year = read('year');
  const month = read('month');
  const day = read('day');
  // Africa/Lagos is UTC+1 with no DST. Midnight tomorrow Lagos = 23:00 UTC today.
  return Date.UTC(year, month - 1, day + 1, -1, 0, 0, 0);
};

const hoursUntilReset = (now = new Date()) => {
  const ms = Math.max(0, nextLagosMidnight(now) - now.getTime());
  return Math.max(1, Math.ceil(ms / (60 * 60 * 1000)));
};

const dailyQuotaMessage = (hours) =>
  `You have used your free AI generations for the day, so this request was not sent. Your quota resets in ${hours} hours—come back tomorrow to continue.`;

const deepseekLimitMessage = () =>
  'The backup AI is at its daily safety limit. Please try again tomorrow, or retry later when the primary model is available.';

const formatTokenLimit = (limit) => Number(limit || 0).toLocaleString('en-US');

/** Clock time in West Africa Time, e.g. "4:15 pm", for the retry notice. */
const lagosTimeLabel = (date = new Date()) => new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Africa/Lagos',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true
}).format(new Date(date));

const tokenQuotaMessage = (hours, limit, retryAt = null) => {
  const wait = `${hours} hour${hours === 1 ? '' : 's'}`;
  const after = retryAt ? `, after ${lagosTimeLabel(retryAt)} (West Africa Time)` : '';
  return `You have used your ${formatTokenLimit(limit)}-token AI quota for the day, so this request was not sent. It frees up in about ${wait}${after}. Please try again then.`;
};

const userKey = (userId, dayKey) => `user:${userId}:${dayKey}`;
const deepseekKey = (dayKey) => `deepseek:${dayKey}`;

const incrementCounter = async ({ key, kind, dayKey, userId, limit }) => {
  const doc = await AiQuotaCounter.findOneAndUpdate(
    { key },
    {
      $inc: { count: 1 },
      $setOnInsert: {
        kind,
        dayKey,
        ...(userId ? { user: userId } : {})
      }
    },
    { upsert: true, new: true }
  );

  if (doc.count > limit) {
    await AiQuotaCounter.updateOne({ key }, { $inc: { count: -1 } });
    return {
      allowed: false,
      used: limit,
      limit,
      dayKey,
      hoursRemaining: hoursUntilReset(),
      resetsAt: new Date(nextLagosMidnight()).toISOString()
    };
  }

  return {
    allowed: true,
    used: doc.count,
    limit,
    dayKey,
    hoursRemaining: hoursUntilReset(),
    resetsAt: new Date(nextLagosMidnight()).toISOString()
  };
};

const claimUserTurn = async (userId) => {
  if (!userId) {
    return { allowed: true, skipped: true, used: 0, limit: quotaLimits().userDailyTurns };
  }

  const limits = quotaLimits();
  const dayKey = lagosDayKey();
  return incrementCounter({
    key: userKey(userId, dayKey),
    kind: 'user',
    dayKey,
    userId,
    limit: limits.userDailyTurns
  });
};

const claimDeepSeekTurn = async () => {
  const limits = quotaLimits();
  const dayKey = lagosDayKey();
  return incrementCounter({
    key: deepseekKey(dayKey),
    kind: 'deepseek',
    dayKey,
    limit: limits.deepseekDailyGlobal
  });
};

const tokenUsageWindowStart = (now = new Date()) => new Date(now.getTime() - TOKEN_WINDOW_MS);

/** Tokens a user spent on real model calls in the rolling 24-hour window. */
const getUserTokenUsage = async (userId, now = new Date()) => {
  const windowStart = tokenUsageWindowStart(now);
  if (!userId) return { used: 0, logs: [], windowStart };

  const logs = await AiRequestLog.find({
    user: userId,
    provider_used: { $in: TOKEN_COUNTED_PROVIDERS },
    createdAt: { $gte: windowStart }
  })
    .select('input_tokens output_tokens createdAt')
    .sort({ createdAt: 1 })
    .lean();

  const used = logs.reduce(
    (sum, log) => sum + (Number(log?.input_tokens) || 0) + (Number(log?.output_tokens) || 0),
    0
  );
  return { used, logs, windowStart };
};

/**
 * The moment enough of the oldest usage ages out of the 24-hour window for the
 * user to fall back under the limit. Retrying earlier would just be blocked again.
 */
const tokenRetryAt = (logs, used, limit) => {
  let remaining = used;
  for (const log of logs) {
    remaining -= (Number(log?.input_tokens) || 0) + (Number(log?.output_tokens) || 0);
    if (remaining < limit) {
      return new Date(new Date(log.createdAt).getTime() + TOKEN_WINDOW_MS);
    }
  }
  return new Date(Date.now() + TOKEN_WINDOW_MS);
};

const assertUserTokenQuota = async (userId) => {
  const limit = quotaLimits().userTokensPer24h;
  if (!userId) {
    return { allowed: true, skipped: true, used: 0, limit };
  }

  const { used, logs } = await getUserTokenUsage(userId);
  if (used < limit) {
    return { allowed: true, used, limit, remaining: limit - used };
  }

  const retryAt = tokenRetryAt(logs, used, limit);
  const hoursRemaining = Math.max(
    1,
    Math.ceil((retryAt.getTime() - Date.now()) / (60 * 60 * 1000))
  );
  throw new AiQuotaError(
    QUOTA_CODES.TOKEN_QUOTA_EXCEEDED,
    tokenQuotaMessage(hoursRemaining, limit, retryAt),
    {
      used,
      limit,
      hoursRemaining,
      retryAt: retryAt.toISOString(),
      retryTimeLabel: lagosTimeLabel(retryAt),
      resetsAt: retryAt.toISOString()
    }
  );
};

const assertUserQuota = async (userId) => {
  // TESTING: unlimited chapter/chat turns while DISABLE_USER_QUOTA_FOR_TESTING is true.
  if (DISABLE_USER_QUOTA_FOR_TESTING) {
    return { allowed: true, skipped: true, used: 0, limit: quotaLimits().userDailyTurns };
  }

  const claim = await claimUserTurn(userId);
  if (claim.allowed) return claim;
  throw new AiQuotaError(
    QUOTA_CODES.DAILY_QUOTA_EXCEEDED,
    dailyQuotaMessage(claim.hoursRemaining),
    {
      hoursRemaining: claim.hoursRemaining,
      resetsAt: claim.resetsAt,
      used: claim.used,
      limit: claim.limit
    }
  );
};

const assertDeepSeekQuota = async () => {
  const claim = await claimDeepSeekTurn();
  if (claim.allowed) return claim;
  throw new AiQuotaError(
    QUOTA_CODES.DEEPSEEK_DAILY_LIMIT,
    deepseekLimitMessage(),
    {
      hoursRemaining: claim.hoursRemaining,
      resetsAt: claim.resetsAt,
      used: claim.used,
      limit: claim.limit
    }
  );
};

const respondIfQuotaError = (res, error) => {
  if (!error || error.name !== 'AiQuotaError') return false;
  res.status(error.statusCode || 429).json({
    success: false,
    code: error.code,
    message: error.message,
    data: error.data || {}
  });
  return true;
};

module.exports = {
  DEFAULT_USER_DAILY_TURNS,
  DEFAULT_DEEPSEEK_DAILY_GLOBAL,
  DEFAULT_USER_TOKEN_LIMIT,
  TOKEN_WINDOW_MS,
  TOKEN_COUNTED_PROVIDERS,
  QUOTA_CODES,
  AiQuotaError,
  quotaLimits,
  lagosDayKey,
  nextLagosMidnight,
  hoursUntilReset,
  dailyQuotaMessage,
  deepseekLimitMessage,
  tokenQuotaMessage,
  lagosTimeLabel,
  tokenUsageWindowStart,
  getUserTokenUsage,
  tokenRetryAt,
  claimUserTurn,
  claimDeepSeekTurn,
  assertUserTokenQuota,
  assertUserQuota,
  assertDeepSeekQuota,
  respondIfQuotaError
};
