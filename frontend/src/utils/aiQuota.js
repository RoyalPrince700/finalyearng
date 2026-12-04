export const QUOTA_CODES = {
  DAILY_QUOTA_EXCEEDED: 'DAILY_QUOTA_EXCEEDED',
  DEEPSEEK_DAILY_LIMIT: 'DEEPSEEK_DAILY_LIMIT',
};

export const readQuotaError = (error) => {
  const payload = error?.response?.data;
  const code = payload?.code;
  if (code !== QUOTA_CODES.DAILY_QUOTA_EXCEEDED && code !== QUOTA_CODES.DEEPSEEK_DAILY_LIMIT) {
    return null;
  }

  const hoursRemaining = Number(payload?.data?.hoursRemaining) || null;
  return {
    code,
    message: payload?.message
      || (code === QUOTA_CODES.DAILY_QUOTA_EXCEEDED
        ? "You've reached your free daily generation limit. Come back tomorrow to proceed with your next chapter!"
        : 'The backup AI is at its daily safety limit. Please try again tomorrow.'),
    hoursRemaining,
    resetsAt: payload?.data?.resetsAt || null,
  };
};
