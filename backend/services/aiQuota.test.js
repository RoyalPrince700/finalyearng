jest.mock('../models/AiQuotaCounter', () => ({
  findOneAndUpdate: jest.fn(),
  updateOne: jest.fn().mockResolvedValue({})
}));

jest.mock('../models/AiRequestLog', () => ({
  find: jest.fn()
}));

const AiQuotaCounter = require('../models/AiQuotaCounter');
const AiRequestLog = require('../models/AiRequestLog');
const {
  claimUserTurn,
  claimDeepSeekTurn,
  assertUserQuota,
  assertUserTokenQuota,
  assertDeepSeekQuota,
  getUserTokenUsage,
  respondIfQuotaError,
  AiQuotaError,
  QUOTA_CODES,
  dailyQuotaMessage,
  lagosDayKey
} = require('./aiQuota');

/** Stub the AiRequestLog.find(...).select(...).sort(...).lean() chain. */
const mockTokenLogs = (logs = []) => {
  const lean = jest.fn().mockResolvedValue(logs);
  const sort = jest.fn().mockReturnValue({ lean });
  const select = jest.fn().mockReturnValue({ sort });
  AiRequestLog.find.mockReturnValue({ select });
  return { select, sort, lean };
};

const tokenLog = (tokens, createdAt) => ({
  input_tokens: tokens,
  output_tokens: 0,
  createdAt: new Date(createdAt)
});

describe('aiQuota', () => {
  beforeEach(() => {
    AiQuotaCounter.findOneAndUpdate.mockReset();
    AiQuotaCounter.updateOne.mockReset();
    AiQuotaCounter.updateOne.mockResolvedValue({});
    process.env.AI_DAILY_USER_TURNS = '3';
    process.env.AI_DAILY_DEEPSEEK_GLOBAL = '200';
    process.env.AI_USER_TOKEN_LIMIT = '50000';
    AiRequestLog.find.mockReset();
    mockTokenLogs([]);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('lagosDayKey returns YYYY-MM-DD', () => {
    expect(lagosDayKey(new Date('2026-05-04T12:00:00Z'))).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test('allows anonymous users without counting', async () => {
    const claim = await claimUserTurn(null);
    expect(claim.allowed).toBe(true);
    expect(claim.skipped).toBe(true);
    expect(AiQuotaCounter.findOneAndUpdate).not.toHaveBeenCalled();
  });

  test('allows a user turn under the daily limit', async () => {
    AiQuotaCounter.findOneAndUpdate.mockResolvedValue({ count: 2 });
    const claim = await claimUserTurn('507f1f77bcf86cd799439011');
    expect(claim.allowed).toBe(true);
    expect(claim.used).toBe(2);
    expect(claim.limit).toBe(3);
  });

  test('blocks the 4th user turn and rolls back the increment', async () => {
    AiQuotaCounter.findOneAndUpdate.mockResolvedValue({ count: 4 });
    const claim = await claimUserTurn('507f1f77bcf86cd799439011');
    expect(claim.allowed).toBe(false);
    expect(claim.used).toBe(3);
    expect(AiQuotaCounter.updateOne).toHaveBeenCalled();
  });

  test('assertUserQuota throws a 429-ready error', async () => {
    AiQuotaCounter.findOneAndUpdate.mockResolvedValue({ count: 4 });
    await expect(assertUserQuota('507f1f77bcf86cd799439011')).rejects.toMatchObject({
      name: 'AiQuotaError',
      code: QUOTA_CODES.DAILY_QUOTA_EXCEEDED,
      statusCode: 429
    });
  });

  test('blocks DeepSeek after the global daily cap', async () => {
    AiQuotaCounter.findOneAndUpdate.mockResolvedValue({ count: 201 });
    const claim = await claimDeepSeekTurn();
    expect(claim.allowed).toBe(false);
    expect(claim.limit).toBe(200);
    await expect(assertDeepSeekQuota()).rejects.toMatchObject({
      code: QUOTA_CODES.DEEPSEEK_DAILY_LIMIT
    });
  });

  test('respondIfQuotaError writes HTTP 429', () => {
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    const error = new AiQuotaError(
      QUOTA_CODES.DAILY_QUOTA_EXCEEDED,
      dailyQuotaMessage(6),
      { hoursRemaining: 6 }
    );
    expect(respondIfQuotaError(res, error)).toBe(true);
    expect(res.status).toHaveBeenCalledWith(429);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      code: QUOTA_CODES.DAILY_QUOTA_EXCEEDED,
      message: expect.stringContaining('resets in 6 hours')
    }));
  });

  test('counts only real model tokens in the 24-hour window', async () => {
    const { select } = mockTokenLogs([
      { input_tokens: 1000, output_tokens: 500, createdAt: new Date() },
      { input_tokens: 400, output_tokens: 100, createdAt: new Date() }
    ]);

    const usage = await getUserTokenUsage('507f1f77bcf86cd799439011');

    expect(usage.used).toBe(2000);
    expect(select).toHaveBeenCalledWith('input_tokens output_tokens createdAt');
    expect(AiRequestLog.find).toHaveBeenCalledWith(expect.objectContaining({
      user: '507f1f77bcf86cd799439011',
      provider_used: { $in: ['gemini', 'deepseek'] }
    }));
  });

  test('allows a user under the 50k token limit', async () => {
    mockTokenLogs([{ input_tokens: 30_000, output_tokens: 5_000, createdAt: new Date() }]);

    await expect(assertUserTokenQuota('507f1f77bcf86cd799439011')).resolves.toMatchObject({
      allowed: true,
      used: 35_000,
      limit: 50_000,
      remaining: 15_000
    });
  });

  test('blocks a user at 50k tokens with a 24-hour retry window', async () => {
    const now = new Date('2026-05-04T12:00:00Z');
    jest.useFakeTimers().setSystemTime(now);
    mockTokenLogs([{ input_tokens: 45_000, output_tokens: 5_000, createdAt: new Date(now.getTime() - 60 * 60 * 1000) }]);

    await expect(assertUserTokenQuota('507f1f77bcf86cd799439011')).rejects.toMatchObject({
      name: 'AiQuotaError',
      code: QUOTA_CODES.TOKEN_QUOTA_EXCEEDED,
      statusCode: 429,
      message: expect.stringContaining('token AI quota for the day, so this request was not sent'),
      data: expect.objectContaining({
        used: 50_000,
        limit: 50_000,
        hoursRemaining: 23
      })
    });
  });

  test('waits for the oldest usage to age out of the window', async () => {
    const now = new Date('2026-05-04T12:00:00Z');
    jest.useFakeTimers().setSystemTime(now);
    mockTokenLogs([
      tokenLog(10_000, now.getTime() - 20 * 60 * 60 * 1000),
      tokenLog(45_000, now.getTime() - 60 * 60 * 1000)
    ]);

    await expect(assertUserTokenQuota('507f1f77bcf86cd799439011')).rejects.toMatchObject({
      code: QUOTA_CODES.TOKEN_QUOTA_EXCEEDED,
      data: {
        used: 55_000,
        hoursRemaining: 4,
        retryAt: new Date(now.getTime() + 4 * 60 * 60 * 1000).toISOString()
      }
    });
  });

  test('skips the token limit for anonymous callers', async () => {
    await expect(assertUserTokenQuota(null)).resolves.toMatchObject({
      allowed: true,
      skipped: true,
      limit: 50_000
    });
    expect(AiRequestLog.find).not.toHaveBeenCalled();
  });
});
