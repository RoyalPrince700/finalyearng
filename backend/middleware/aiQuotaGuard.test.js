jest.mock('../services/aiQuota', () => {
  const actual = jest.requireActual('../services/aiQuota');
  return {
    AiQuotaError: actual.AiQuotaError,
    QUOTA_CODES: actual.QUOTA_CODES,
    respondIfQuotaError: actual.respondIfQuotaError,
    assertUserTokenQuota: jest.fn()
  };
});

const { assertUserTokenQuota, QUOTA_CODES } = require('../services/aiQuota');
const { AiQuotaError } = jest.requireActual('../services/aiQuota');
const { enforceAiTokenQuota } = require('./aiQuotaGuard');

const makeRes = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn()
});

describe('enforceAiTokenQuota', () => {
  beforeEach(() => {
    assertUserTokenQuota.mockReset();
  });

  test('lets the request through while the token allowance is not used up', async () => {
    assertUserTokenQuota.mockResolvedValue({ allowed: true, used: 1000, limit: 50_000 });
    const req = { method: 'POST', user: { id: 'user-1' } };
    const res = makeRes();
    const next = jest.fn();

    await enforceAiTokenQuota(req, res, next);

    expect(assertUserTokenQuota).toHaveBeenCalledWith('user-1');
    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });

  test('answers 429 with the quota notice and does not run the AI route', async () => {
    assertUserTokenQuota.mockRejectedValue(new AiQuotaError(
      QUOTA_CODES.TOKEN_QUOTA_EXCEEDED,
      'You have used your 50,000-token AI quota for the day, so this request was not sent.',
      { used: 50_000, limit: 50_000, hoursRemaining: 23, retryTimeLabel: '11:15 am' }
    ));
    const req = { method: 'POST', user: { id: 'user-1' } };
    const res = makeRes();
    const next = jest.fn();

    await enforceAiTokenQuota(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(429);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      success: false,
      code: QUOTA_CODES.TOKEN_QUOTA_EXCEEDED,
      message: expect.stringContaining('request was not sent'),
      data: expect.objectContaining({
        used: 50_000,
        limit: 50_000,
        retryTimeLabel: '11:15 am'
      })
    }));
  });

  test('skips the check for anonymous callers', async () => {
    assertUserTokenQuota.mockResolvedValue({ allowed: true, skipped: true });
    const res = makeRes();
    const next = jest.fn();

    await enforceAiTokenQuota({ method: 'POST', user: undefined }, res, next);

    expect(assertUserTokenQuota).toHaveBeenCalledWith(null);
    expect(next).toHaveBeenCalled();
  });

  test('does not spend a quota check on read-only routes', async () => {
    const res = makeRes();
    const next = jest.fn();

    await enforceAiTokenQuota({ method: 'GET', user: { id: 'user-1' } }, res, next);

    expect(assertUserTokenQuota).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalled();
  });

  test('passes non-quota errors to the error handler', async () => {
    const boom = new Error('database offline');
    assertUserTokenQuota.mockRejectedValue(boom);
    const res = makeRes();
    const next = jest.fn();

    await enforceAiTokenQuota({ method: 'POST', user: { id: 'user-1' } }, res, next);

    expect(next).toHaveBeenCalledWith(boom);
    expect(res.status).not.toHaveBeenCalled();
  });
});
