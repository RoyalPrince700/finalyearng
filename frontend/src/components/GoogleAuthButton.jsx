import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { needsProfileSetup } from '../utils/profile';
import { withConfirmationParams } from '../utils/tracking';

const GOOGLE_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';

const loadGoogleScript = () => new Promise((resolve, reject) => {
  if (window.google?.accounts?.oauth2) {
    resolve();
    return;
  }

  const existingScript = document.querySelector(`script[src="${GOOGLE_SCRIPT_SRC}"]`);
  if (existingScript) {
    existingScript.addEventListener('load', resolve, { once: true });
    existingScript.addEventListener('error', reject, { once: true });
    return;
  }

  const script = document.createElement('script');
  script.src = GOOGLE_SCRIPT_SRC;
  script.async = true;
  script.defer = true;
  script.onload = resolve;
  script.onerror = reject;
  document.body.appendChild(script);
});

const GoogleAuthButton = ({
  redirectTo = '/chat',
  disabled = false,
  onError,
  onSuccess,
  lastUsed = false,
  lastUsedLabel = 'Last used',
  label = 'Continue with Google',
  loadingLabel = 'Signing in with Google...',
}) => {
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleReady, setGoogleReady] = useState(false);
  const googleCodeClientRef = useRef(null);
  const redirectToRef = useRef(redirectTo);
  const onErrorRef = useRef(onError);
  const onSuccessRef = useRef(onSuccess);
  const { googleLogin } = useAuth();
  const navigate = useNavigate();

  redirectToRef.current = redirectTo;
  onErrorRef.current = onError;
  onSuccessRef.current = onSuccess;

  useEffect(() => {
    let isMounted = true;

    const setupGoogleLogin = async () => {
      try {
        const response = await api.get('/auth/google/client-id');
        const clientId = response.data.data.clientId;

        await loadGoogleScript();

        if (!isMounted || !window.google?.accounts?.oauth2) {
          return;
        }

        googleCodeClientRef.current = window.google.accounts.oauth2.initCodeClient({
          client_id: clientId,
          scope: 'openid email profile',
          ux_mode: 'popup',
          callback: async (googleResponse) => {
            if (googleResponse.error) {
              onErrorRef.current?.('Google login was cancelled or failed');
              return;
            }

            setGoogleLoading(true);
            onErrorRef.current?.('');

            try {
              const result = await googleLogin(googleResponse.code);
              if (result.success) {
                if (onSuccessRef.current) {
                  onSuccessRef.current(result);
                } else {
                  const destination = needsProfileSetup(result.user) ? '/chat' : redirectToRef.current;
                  // A first-time Google account is already email-verified by
                  // Google, so the redirect carries the same confirmation
                  // params an email signup gets after clicking its link.
                  navigate(
                    result.isNewUser
                      ? withConfirmationParams(destination, 'google')
                      : destination,
                    { replace: true }
                  );
                }
              } else {
                onErrorRef.current?.(result.message);
              }
            } catch (error) {
              onErrorRef.current?.('An unexpected error occurred');
            } finally {
              setGoogleLoading(false);
            }
          },
        });

        setGoogleReady(true);
      } catch (error) {
        console.error('Google login setup failed:', error);
      }
    };

    setupGoogleLogin();

    return () => {
      isMounted = false;
    };
  }, [googleLogin, navigate]);

  const handleGoogleLogin = () => {
    onErrorRef.current?.('');

    if (!googleCodeClientRef.current) {
      onErrorRef.current?.('Google login is not ready yet. Please try again in a moment.');
      return;
    }

    googleCodeClientRef.current.requestCode();
  };

  return (
    <button
      type="button"
      className={`relative inline-flex w-full items-center justify-center gap-3 rounded-full border border-neutral-300 bg-white px-6 py-3 text-base font-medium text-neutral-950 transition-colors hover:border-neutral-950 hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white dark:hover:border-white dark:hover:bg-neutral-900 ${lastUsed ? 'mt-2' : ''}`}
      onClick={handleGoogleLogin}
      disabled={disabled || googleLoading || !googleReady}
    >
      {lastUsed ? (
        <span className="absolute -top-2 right-4 rounded-full bg-neutral-950 px-2 py-0.5 text-[11px] font-medium leading-4 text-white dark:bg-white dark:text-neutral-950">
          {lastUsedLabel}
        </span>
      ) : null}
      {googleLoading ? (
        loadingLabel
      ) : (
        <>
          <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06L5.84 9.9C6.71 7.3 9.14 5.38 12 5.38z" />
          </svg>
          {label}
        </>
      )}
    </button>
  );
};

export default GoogleAuthButton;
