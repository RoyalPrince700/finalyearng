const AiQuotaCounter = require('../models/AiQuotaCounter');

/** Unified free budget: 2 chapter generations + 1 regen/edit (every AI chat turn counts). */
const DEFAULT_USER_DAILY_TURNS = 3;
const DEFAULT_DEEPSEEK_DAILY_GLOBAL = 200;

/** TESTING: skip per-user daily turn limit. Set false when testing is done. */
const DISABLE_USER_QUOTA_FOR_TESTING = true;

const QUOTA_CODES = Object.freeze({
  DAILY_QUOTA_EXCEEDED: 'DAILY_QUOTA_EXCEEDED',
  DEEPSEEK_DAILY_LIMIT: 'DEEPSEEK_DAILY_LIMIT'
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
  deepseekDailyGlobal: readPositiveInt(process.env.AI_DAILY_DEEPSEEK_GLOBAL, DEFAULT_DEEPSEEK_DAILY_GLOBAL)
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
  `You've reached your free daily generation limit. Your quota resets in ${hours} hours—come back tomorrow to proceed with your next chapter!`;

const deepseekLimitMessage = () =>
  'The backup AI is at its daily safety limit. Please try again tomorrow, or retry later when the primary model is available.';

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
  QUOTA_CODES,
  AiQuotaError,
  quotaLimits,
  lagosDayKey,
  nextLagosMidnight,
  hoursUntilReset,
  dailyQuotaMessage,
  deepseekLimitMessage,
  claimUserTurn,
  claimDeepSeekTurn,
  assertUserQuota,
  assertDeepSeekQuota,
  respondIfQuotaError
};
