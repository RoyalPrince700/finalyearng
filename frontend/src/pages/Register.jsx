import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LuEye, LuEyeOff } from 'react-icons/lu';
import { useAuth } from '../context/AuthContext';
import { AuthError, AuthField, AuthInput, AuthPage, AuthSubmit, AuthSwitch } from '../components/AuthPage';
import GoogleAuthButton from '../components/GoogleAuthButton';

const Register = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { register } = useAuth();
  const navigate = useNavigate();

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

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      setLoading(false);
      return;
    }

    try {
      // Only email and password are collected here. Name, university, faculty
      // and department are asked for in the Project info dialog on first chat.
      const result = await register({
        email: formData.email.trim(),
        password: formData.password,
      });

      if (result.success) {
        navigate('/chat');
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
    <AuthPage
      eyebrow="Get started"
      title="Create your FinalYearNG account."
      description="Just an email and a password. You will add your name, university and department in Project info on your first chat."
    >
      <form className="space-y-5" onSubmit={handleSubmit}>
        <AuthError>{error}</AuthError>

        <GoogleAuthButton
          label="Sign up with Google"
          loadingLabel="Signing up with Google..."
          disabled={loading}
          onError={setError}
        />

        <div className="relative py-1">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-neutral-400/50 dark:border-neutral-700" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-neutral-100 px-3 text-sm text-neutral-500 dark:bg-neutral-900 dark:text-neutral-400">Or sign up with email</span>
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

        <AuthField id="password" label="Password" hint="At least 6 characters.">
          <div className="relative">
            <AuthInput
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              className="pr-12"
              placeholder="Create a password"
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

        <AuthSubmit loading={loading} loadingLabel="Creating account...">
          Create account
        </AuthSubmit>

        <AuthSwitch to="/signin">Already have an account? Sign in</AuthSwitch>
      </form>
    </AuthPage>
  );
};

export default Register;
