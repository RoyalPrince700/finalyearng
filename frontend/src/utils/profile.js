const PLACEHOLDERS = new Set(['', 'not provided', 'not specified']);

export const isPlaceholderProfileValue = (value) =>
  PLACEHOLDERS.has(String(value || '').trim().toLowerCase());

/** Email/password accounts stay locked until the signup confirmation link is opened. */
export const needsEmailConfirmation = (user) =>
  Boolean(user) && user.authProvider !== 'google' && user.emailVerified !== true;

/** Google accounts are created before university, faculty and department are known. */
export const needsProfileSetup = (user) => {
  if (!user || user.authProvider !== 'google') return false;

  return (
    isPlaceholderProfileValue(user.university) ||
    isPlaceholderProfileValue(user.faculty) ||
    isPlaceholderProfileValue(user.department)
  );
};
