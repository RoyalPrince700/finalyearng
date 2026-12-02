import { useState } from 'react';
import { authAPI } from '../api/api';
import { AuthError, AuthField, AuthInput, AuthPage, AuthSubmit, AuthSwitch } from '../components/AuthPage';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSent('');

    try {
      const response = await authAPI.forgotPassword(email);
      setSent(response.data.message);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not send the reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthPage
      eyebrow="Account"
      title="Reset your password."
      description="Enter the email on your FinalYearNG account. If it matches, we will send a reset link."
    >
      <form className="space-y-5" onSubmit={handleSubmit}>
        <AuthError>{error}</AuthError>
        {sent && (
          <div className="rounded-2xl border border-accent-200 bg-accent-50 px-4 py-3 text-sm text-accent-800 dark:border-accent-800 dark:bg-accent-950/40 dark:text-accent-200">
            {sent}
          </div>
        )}

        <AuthField id="email" label="Email address">
          <AuthInput
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@university.edu.ng"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </AuthField>

        <AuthSubmit loading={loading} loadingLabel="Sending link...">
          Send reset link
        </AuthSubmit>

        <AuthSwitch to="/signin">Back to sign in</AuthSwitch>
      </form>
    </AuthPage>
  );
};

export default ForgotPassword;
