import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authAPI } from '../api/api';
import { AuthPage } from '../components/AuthPage';
import { useAuth } from '../context/AuthContext';

const ConfirmEmail = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [status, setStatus] = useState(token ? 'loading' : 'error');
  const [message, setMessage] = useState(token ? '' : 'This confirmation link is missing a token.');
  const { refreshUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) return undefined;

    let active = true;

    authAPI
      .confirmEmail(token)
      .then(async (response) => {
        if (!active) return;
        setStatus('success');
        setMessage(response.data.message);
        if (localStorage.getItem('token')) {
          try {
            await refreshUser();
          } catch (refreshError) {
            console.error('Failed to refresh account after email confirmation:', refreshError);
          }
          if (!active) return;
          navigate('/chat', { replace: true });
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
  }, [token, refreshUser, navigate]);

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
        {status !== 'loading' && (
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
