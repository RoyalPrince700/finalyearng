jest.mock('../models/AiQuotaCounter', () => ({
  findOneAndUpdate: jest.fn(),
  updateOne: jest.fn().mockResolvedValue({})
}));

const AiQuotaCounter = require('../models/AiQuotaCounter');
const {
  claimUserTurn,
  claimDeepSeekTurn,
  assertUserQuota,
  assertDeepSeekQuota,
  respondIfQuotaError,
  AiQuotaError,
  QUOTA_CODES,
  dailyQuotaMessage,
  lagosDayKey
} = require('./aiQuota');

describe('aiQuota', () => {
  beforeEach(() => {
    AiQuotaCounter.findOneAndUpdate.mockReset();
    AiQuotaCounter.updateOne.mockReset();
    AiQuotaCounter.updateOne.mockResolvedValue({});
    process.env.AI_DAILY_USER_TURNS = '3';
    process.env.AI_DAILY_DEEPSEEK_GLOBAL = '200';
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
});
