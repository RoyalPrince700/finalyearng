// Signup conversion tracking.
//
// Two signup paths end at the same measurable moment:
//   - Google (Gmail) signup is verified by Google, so the redirect carries the
//     confirmation params straight away.
//   - Email/password signup is verified when the student opens the link in the
//     confirmation email, which carries the same params.
//
// Both land on a URL with `email_confirmed=1` and `signup_method=...`, so the
// pixel and analytics fire from one place.

export const CONFIRMED_PARAM = 'email_confirmed';
export const METHOD_PARAM = 'signup_method';

let firedThisLoad = false;

/**
 * Fires the signup conversion once per confirmed account.
 * Returns true when an event was actually sent.
 */
export const trackSignupConversion = ({ method = 'email' } = {}) => {
  if (firedThisLoad) return false;
  firedThisLoad = true;

  // Meta Pixel: CompleteRegistration is the standard "account created" event.
  if (typeof window.fbq === 'function') {
    window.fbq('track', 'CompleteRegistration', {
      status: true,
      method,
    });
  }

  // Google Tag Manager / GA4. The explicit dataLayer event lets a GTM trigger
  // pick this up even when gtag is not on the page.
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: 'sign_up',
    signup_method: method,
    email_confirmed: true,
  });

  if (typeof window.gtag === 'function') {
    window.gtag('event', 'sign_up', { method });
    window.gtag('event', 'email_confirmed', { method });
  }

  return true;
};

/** Appends the confirmation params to an in-app path, e.g. `/chat`. */
export const withConfirmationParams = (path, method) => {
  const url = new URL(path, window.location.origin);
  url.searchParams.set(CONFIRMED_PARAM, '1');
  url.searchParams.set(METHOD_PARAM, method);
  return `${url.pathname}${url.search}${url.hash}`;
};

/** Reads the params off the current URL. */
export const readConfirmationParams = (search) => {
  const params = new URLSearchParams(search || '');
  if (!params.get(CONFIRMED_PARAM)) return null;
  return { method: params.get(METHOD_PARAM) || 'email' };
};

/** Removes the params so a refresh or share does not count twice. */
export const withoutConfirmationParams = ({ pathname, search, hash }) => {
  const params = new URLSearchParams(search || '');
  params.delete(CONFIRMED_PARAM);
  params.delete(METHOD_PARAM);
  const rest = params.toString();
  return { pathname, search: rest ? `?${rest}` : '', hash: hash || '' };
};
