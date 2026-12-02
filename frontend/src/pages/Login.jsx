import { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { LuEye, LuEyeOff } from 'react-icons/lu';
import { useAuth } from '../context/AuthContext';
import { AuthError, AuthField, AuthInput, AuthPage, AuthSubmit, AuthSwitch } from '../components/AuthPage';
import api from '../api/api';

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

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleReady, setGoogleReady] = useState(false);
  const [error, setError] = useState('');
  const googleCodeClientRef = useRef(null);

  const { login, googleLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/chat';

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
              setError('Google login was cancelled or failed');
              return;
            }

            setGoogleLoading(true);
            setError('');

            try {
              const result = await googleLogin(googleResponse.code);
              if (result.success) {
                navigate(redirectTo, { replace: true });
              } else {
                setError(result.message);
              }
            } catch (error) {
              setError('An unexpected error occurred');
            } finally {
              setGoogleLoading(false);
            }
          }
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
  }, [googleLogin, navigate, redirectTo]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await login(formData.email, formData.password);
      if (result.success) {
        navigate(redirectTo, { replace: true });
      } else {
        setError(result.message);
      }
    } catch (error) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    setError('');

    if (!googleCodeClientRef.current) {
      setError('Google login is not ready yet. Please try again in a moment.');
      return;
    }

    googleCodeClientRef.current.requestCode();
  };

  return (
    <AuthPage
      eyebrow="Account"
      title="Sign in to continue your project."
      description="Conversations, chapter drafts and saved content stay with this account."
      points={[
        { title: 'Pick up the last conversation', copy: 'Your project context carries across chats, so you can continue from the last session.' },
        { title: 'Open saved drafts', copy: 'Outlines, paragraphs and references you pinned are waiting in your library.' },
        { title: 'Export when you are ready', copy: 'Download formatted DOCX or PDF drafts for supervisor review.' },
      ]}
    >
      <form className="space-y-5" onSubmit={handleSubmit}>
        <AuthError>{error}</AuthError>

        <button
          type="button"
          className="inline-flex w-full items-center justify-center gap-3 rounded-full border border-neutral-300 bg-white px-6 py-3 text-base font-medium text-neutral-950 transition-colors hover:border-neutral-950 hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white dark:hover:border-white dark:hover:bg-neutral-900"
          onClick={handleGoogleLogin}
          disabled={loading || googleLoading || !googleReady}
        >
          {googleLoading ? (
            'Signing in with Google...'
          ) : (
            <>
              <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06L5.84 9.9C6.71 7.3 9.14 5.38 12 5.38z" />
              </svg>
              Continue with Google
            </>
          )}
        </button>

        <div className="relative py-1">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-neutral-400/50 dark:border-neutral-700" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-neutral-100 px-3 text-sm text-neutral-500 dark:bg-neutral-900 dark:text-neutral-400">Or sign in with email</span>
          </div>
        </div>

        <AuthField id="email" label="Email address">
          <AuthInput
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@university.edu.ng"
            value={formData.email}
            onChange={handleChange}
          />
        </AuthField>

        <AuthField id="password" label="Password">
          <div className="relative">
            <AuthInput
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              className="pr-12"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute inset-y-0 right-0 flex items-center rounded-full px-4 text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <LuEyeOff className="h-5 w-5" /> : <LuEye className="h-5 w-5" />}
            </button>
          </div>
        </AuthField>

        <AuthSubmit loading={loading} loadingLabel="Signing in...">
          Sign in
        </AuthSubmit>

        <AuthSwitch to="/signup">Don&apos;t have an account? Sign up</AuthSwitch>
      </form>
    </AuthPage>
  );
};

export default Login;
