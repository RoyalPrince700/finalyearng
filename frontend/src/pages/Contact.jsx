import { useState } from 'react';
import MarketingPageShell from '../components/MarketingPageShell';
import { PageHero } from '../components/MarketingCta';
import { AuthError, AuthField, AuthInput, AuthSubmit } from '../components/AuthPage';
import { contactAPI } from '../api/api';

const messageClass =
  'block min-h-40 w-full resize-y rounded-2xl border border-neutral-400/50 bg-white px-4 py-3 text-base text-neutral-950 placeholder:text-neutral-500 transition-colors focus:border-neutral-950 focus:outline-none focus:ring-0 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white dark:placeholder:text-neutral-500 dark:focus:border-white';

const Contact = () => {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState('');

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setSent('');

    try {
      const response = await contactAPI.send(form);
      setSent(response.data.message);
      setForm({ name: '', email: '', message: '' });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not send your message');
    } finally {
      setLoading(false);
    }
  };

  return (
    <MarketingPageShell>
      <PageHero
        eyebrow="Contact"
        title="Send a message."
        description="Questions about your account or the workspace come straight to FinalYearNG."
      />
      <section className="px-4 pb-20 sm:px-6 lg:px-8">
        <form
          className="mx-auto max-w-xl space-y-5 rounded-[2rem] border border-neutral-400/50 bg-neutral-100/60 p-5 sm:p-8 dark:border-neutral-800 dark:bg-neutral-900/60"
          onSubmit={handleSubmit}
        >
          <AuthError>{error}</AuthError>
          {sent && (
            <div className="rounded-2xl border border-accent-200 bg-accent-50 px-4 py-3 text-sm text-accent-800 dark:border-accent-800 dark:bg-accent-950/40 dark:text-accent-200">
              {sent}
            </div>
          )}

          <AuthField id="name" label="Name">
            <AuthInput
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              required
              maxLength={120}
              placeholder="Your name"
              value={form.name}
              onChange={handleChange}
            />
          </AuthField>

          <AuthField id="email" label="Email address">
            <AuthInput
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="you@university.edu.ng"
              value={form.email}
              onChange={handleChange}
            />
          </AuthField>

          <AuthField id="message" label="Message">
            <textarea
              id="message"
              name="message"
              required
              maxLength={5000}
              className={messageClass}
              placeholder="How can we help?"
              value={form.message}
              onChange={handleChange}
            />
          </AuthField>

          <AuthSubmit loading={loading} loadingLabel="Sending...">
            Send message
          </AuthSubmit>
        </form>
      </section>
    </MarketingPageShell>
  );
};

export default Contact;
