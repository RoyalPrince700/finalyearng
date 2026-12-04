import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LuEye, LuEyeOff } from 'react-icons/lu';
import { useAuth } from '../context/AuthContext';
import { AuthError, AuthField, AuthInput, AuthSubmit, AuthSwitch } from './AuthPage';
import GoogleAuthButton from './GoogleAuthButton';

const SignInForm = ({ redirectTo = '/chat', onSuccess }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await login(formData.email, formData.password);
      if (result.success) {
        if (onSuccess) {
          onSuccess();
        } else {
          navigate(redirectTo, { replace: true });
        }
      } else {
        setError(result.message);
      }
    } catch (error) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <AuthError>{error}</AuthError>

      <GoogleAuthButton
        redirectTo={redirectTo}
        disabled={loading}
        onError={setError}
        onSuccess={onSuccess}
        recommended={localStorage.getItem('lastAuthMethod') === 'google'}
      />

      <div className="relative py-1">
        <div className="absolute inset-0 flex items-center" aria-hidden="true">
          <div className="w-full border-t border-neutral-400/50 dark:border-neutral-700" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-neutral-100 px-3 text-sm text-neutral-500 dark:bg-neutral-900 dark:text-neutral-400">
            Or sign in with email
          </span>
        </div>
      </div>

      <AuthField id="email" label="Email address">
        <AuthInput
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="email"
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

      <div className="flex justify-end">
        <Link to="/forgot-password" className="text-sm text-neutral-600 underline-offset-4 hover:underline dark:text-neutral-400">
          Forgot password?
        </Link>
      </div>

      <AuthSubmit loading={loading} loadingLabel="Signing in...">
        Sign in
      </AuthSubmit>

      <AuthSwitch to="/signup">Don&apos;t have an account? Sign up</AuthSwitch>
    </form>
  );
};

export default SignInForm;
