const { assertUserTokenQuota, respondIfQuotaError } = require('../services/aiQuota');

/**
 * Refuse an AI request before any work starts once the signed-in user has used
 * the day's token allowance. The response names the quota and says the request
 * was not sent, so every client shows the same notice instead of a generic error.
 */
const enforceAiTokenQuota = async (req, res, next) => {
  // Only POST routes can spend AI tokens; reads like /ai/models stay available.
  if (req.method !== 'POST') return next();
  try {
    await assertUserTokenQuota(req.user?.id || req.user?._id || null);
    return next();
  } catch (error) {
    if (respondIfQuotaError(res, error)) return undefined;
    return next(error);
  }
};

module.exports = {
  enforceAiTokenQuota
};
