import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { LuEye, LuEyeOff } from 'react-icons/lu';
import { authAPI } from '../api/api';
import { AuthError, AuthField, AuthInput, AuthPage, AuthSubmit, AuthSwitch } from '../components/AuthPage';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!token) {
      setError('This reset link is missing a token. Request a new one.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      await authAPI.resetPassword({ token, password });
      setDone(true);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not reset the password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthPage
      eyebrow="Account"
      title="Choose a new password."
      description="Use at least 6 characters. This replaces the password on your FinalYearNG account."
    >
      {done ? (
        <div className="space-y-5">
          <div className="rounded-2xl border border-accent-200 bg-accent-50 px-4 py-3 text-sm text-accent-800 dark:border-accent-800 dark:bg-accent-950/40 dark:text-accent-200">
            Password updated. You can sign in with the new password.
          </div>
          <Link
            to="/signin"
            className="inline-flex w-full items-center justify-center rounded-full bg-neutral-950 px-6 py-3 text-base font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
          >
            Sign in
          </Link>
        </div>
      ) : (
        <form className="space-y-5" onSubmit={handleSubmit}>
          <AuthError>{error}</AuthError>

          <AuthField id="password" label="New password">
            <div className="relative">
              <AuthInput
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                className="pr-12"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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

          <AuthField id="confirmPassword" label="Confirm password">
            <AuthInput
              id="confirmPassword"
              name="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              placeholder="Repeat the new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </AuthField>

          <AuthSubmit loading={loading} loadingLabel="Updating password...">
            Update password
          </AuthSubmit>

          <AuthSwitch to="/forgot-password">Need a new link?</AuthSwitch>
        </form>
      )}
    </AuthPage>
  );
};

export default ResetPassword;
