import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authAPI } from '../api/api';
import { AuthPage } from '../components/AuthPage';
import { useAuth } from '../context/AuthContext';
import { CONFIRMED_PARAM, trackSignupConversion } from '../utils/tracking';

const ConfirmEmail = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  // The confirmation link carries email_confirmed=1 and signup_method=email,
  // so this page can report the conversion once the token actually verifies.
  const trackingMethod = searchParams.get('signup_method') || 'email';
  const [status, setStatus] = useState(token ? 'loading' : 'error');
  const [message, setMessage] = useState(token ? '' : 'This confirmation link is missing a token.');
  const { refreshUser, adoptSession } = useAuth();
  const navigate = useNavigate();
  // The token is single-use, and React StrictMode runs this effect twice in
  // development. The request is cached so it is only sent once, while each
  // effect run still gets its own handlers — otherwise the first run's cleanup
  // would swallow the redirect and leave the page stuck on "Confirming…".
  const requestRef = useRef(null);

  useEffect(() => {
    if (!token) return undefined;

    if (!requestRef.current) {
      requestRef.current = authAPI.confirmEmail(token);
    }

    let active = true;

    requestRef.current
      .then(async (response) => {
        if (!active) return;
        setStatus('success');
        setMessage(response.data.message);

        // Fire only after the token verified, so an expired or reused link
        // never reports a signup.
        trackSignupConversion({ method: trackingMethod });

        const { user, token: sessionToken } = response.data.data || {};

        if (sessionToken) {
          // The link is a single-use credential sent only to this address, so
          // confirming signs the student in. This is what lets a link opened in
          // a mail app — a different browser, or signed out — go to chat
          // instead of stalling here.
          adoptSession(user, sessionToken);
        } else if (localStorage.getItem('token')) {
          try {
            await refreshUser();
          } catch (refreshError) {
            console.error('Failed to refresh account after email confirmation:', refreshError);
          }
        }
        if (!active) return;

        if (sessionToken || localStorage.getItem('token')) {
          navigate(
            `/chat?${CONFIRMED_PARAM}=1&signup_method=${encodeURIComponent(trackingMethod)}`,
            { replace: true }
          );
        }
      })
      .catch((requestError) => {
        if (!active) return;
        setStatus('error');
        setMessage(requestError.response?.data?.message || 'Could not confirm the email');
      });

    return () => {
      active = false;
    };
  }, [token, refreshUser, adoptSession, navigate, trackingMethod]);

  return (
    <AuthPage
      eyebrow="Sign up"
      title={status === 'success' ? 'Email confirmed.' : 'Confirming your email.'}
      description="This checks the address you used when you created your FinalYearNG account."
    >
      <div className="space-y-5">
        {status === 'loading' && (
          <p className="text-sm text-neutral-600 dark:text-neutral-400">Confirming your email address…</p>
        )}
        {status === 'success' && (
          <div className="rounded-2xl border border-accent-200 bg-accent-50 px-4 py-3 text-sm text-accent-800 dark:border-accent-800 dark:bg-accent-950/40 dark:text-accent-200">
            {message}
          </div>
        )}
        {status === 'error' && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
          >
            {message}
          </div>
        )}
        {status === 'success' && (
          <Link
            to="/chat"
            className="inline-flex w-full items-center justify-center rounded-full bg-neutral-950 px-6 py-3 text-base font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
          >
            Continue to chat
          </Link>
        )}
        {status === 'error' && (
          <Link
            to="/signin"
            className="inline-flex w-full items-center justify-center rounded-full bg-neutral-950 px-6 py-3 text-base font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
          >
            Sign in
          </Link>
        )}
      </div>
    </AuthPage>
  );
};

export default ConfirmEmail;
