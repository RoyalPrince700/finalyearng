const PLACEHOLDERS = new Set(['', 'not provided', 'not specified']);

export const isPlaceholderProfileValue = (value) =>
  PLACEHOLDERS.has(String(value || '').trim().toLowerCase());

/** Email/password accounts stay locked until the signup confirmation link is opened. */
export const needsEmailConfirmation = (user) =>
  Boolean(user) && user.authProvider !== 'google' && user.emailVerified !== true;

/** Accounts start with only an email and password, so the Project info dialog
 *  asks for the name, university, faculty and department on the first chat. */
export const needsProfileSetup = (user) => {
  if (!user) return false;

  return (
    isPlaceholderProfileValue(user.name) ||
    isPlaceholderProfileValue(user.university) ||
    isPlaceholderProfileValue(user.faculty) ||
    isPlaceholderProfileValue(user.department)
  );
};
