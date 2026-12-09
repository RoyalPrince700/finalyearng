export const QUOTA_CODES = {
  DAILY_QUOTA_EXCEEDED: 'DAILY_QUOTA_EXCEEDED',
  DEEPSEEK_DAILY_LIMIT: 'DEEPSEEK_DAILY_LIMIT',
  TOKEN_QUOTA_EXCEEDED: 'TOKEN_QUOTA_EXCEEDED',
};

const QUOTA_MESSAGES = {
  [QUOTA_CODES.DAILY_QUOTA_EXCEEDED]:
    'You have used your free AI generations for the day, so this request was not sent. Come back tomorrow to continue.',
  [QUOTA_CODES.DEEPSEEK_DAILY_LIMIT]:
    'The backup AI is at its daily safety limit, so this request was not sent. Please try again tomorrow.',
  [QUOTA_CODES.TOKEN_QUOTA_EXCEEDED]:
    'You have used your token quota for the day, so this request was not sent. Please try again after 24 hours.',
};

export const readQuotaError = (error) => {
  const payload = error?.response?.data;
  const code = payload?.code;
  if (!code || !QUOTA_MESSAGES[code]) {
    return null;
  }

  const hoursRemaining = Number(payload?.data?.hoursRemaining) || null;
  return {
    code,
    message: payload?.message || QUOTA_MESSAGES[code],
    hoursRemaining,
    retryAt: payload?.data?.retryAt || payload?.data?.resetsAt || null,
    retryTimeLabel: payload?.data?.retryTimeLabel || null,
    resetsAt: payload?.data?.resetsAt || null,
    used: Number(payload?.data?.used) || 0,
    limit: Number(payload?.data?.limit) || 0,
  };
};
