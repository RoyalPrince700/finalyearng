import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { LuMail } from 'react-icons/lu';
import { useAuth } from '../context/AuthContext';
import { needsEmailConfirmation } from '../utils/profile';

const ConfirmEmailModal = () => {
  const { user, logout, refreshUser, resendConfirmEmail } = useAuth();
  const navigate = useNavigate();
  const dialogRef = useRef(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [checking, setChecking] = useState(false);
  const open = needsEmailConfirmation(user);

  useEffect(() => {
    if (!open) return undefined;

    const tick = () => {
      refreshUser().catch(() => {});
    };

    const intervalId = window.setInterval(tick, 4000);
    return () => window.clearInterval(intervalId);
  }, [open, refreshUser]);

  useEffect(() => {
    if (!open) return undefined;

    const dialog = dialogRef.current;
    const previouslyFocused = document.activeElement;
    dialog?.querySelector('button')?.focus();

    const keepFocusInside = (event) => {
      if (dialog && !dialog.contains(event.target)) {
        dialog.querySelector('button')?.focus();
      }
    };

    document.addEventListener('focusin', keepFocusInside);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const appRoot = document.getElementById('root');
    appRoot?.setAttribute('inert', '');

    return () => {
      document.removeEventListener('focusin', keepFocusInside);
      document.body.style.overflow = previousOverflow;
      appRoot?.removeAttribute('inert');
      if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
        previouslyFocused.focus();
      }
    };
  }, [open]);

  if (!open) return null;

  const handleResend = async () => {
    setSending(true);
    setError('');
    setNotice('');
    const result = await resendConfirmEmail();
    setSending(false);
    if (result.success) {
      setNotice(result.message);
    } else {
      setError(result.message);
    }
  };

  const handleCheck = async () => {
    setChecking(true);
    setError('');
    setNotice('');
    try {
      const latest = await refreshUser();
      if (needsEmailConfirmation(latest)) {
        setError('That email is not confirmed yet. Open the link we sent, then try again.');
      }
    } catch (requestError) {
      setError('Could not check your account. Try again.');
    } finally {
      setChecking(false);
    }
  };

  const handleSignOut = () => {
    logout();
    navigate('/signin', { replace: true });
  };

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-neutral-950/55 p-4 backdrop-blur-sm dark:bg-black/70">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-email-title"
        aria-describedby="confirm-email-description"
        className="w-full max-w-md rounded-[2rem] border border-neutral-400/50 bg-neutral-100 p-6 shadow-2xl sm:p-8 dark:border-neutral-800 dark:bg-neutral-900"
      >
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-accent-50 text-accent-700 dark:bg-accent-950/50 dark:text-accent-300">
          <LuMail className="h-6 w-6" aria-hidden />
        </div>
        <h2 id="confirm-email-title" className="text-xl font-medium tracking-tight text-neutral-950 dark:text-white">
          Confirm your email
        </h2>
        <p id="confirm-email-description" className="mt-3 text-sm leading-6 text-neutral-600 dark:text-neutral-400">
          We sent a confirmation link to <span className="font-medium text-neutral-950 dark:text-white">{user.email}</span>.
          Open that email and click the link. Chat and the rest of your account stay locked until this address is confirmed.
        </p>

        {notice ? (
          <p className="mt-4 rounded-2xl border border-accent-200 bg-accent-50 px-4 py-3 text-sm text-accent-800 dark:border-accent-800 dark:bg-accent-950/40 dark:text-accent-200">
            {notice}
          </p>
        ) : null}
        {error ? (
          <p role="alert" className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
            {error}
          </p>
        ) : null}

        <div className="mt-6 space-y-3">
          <button
            type="button"
            onClick={handleCheck}
            disabled={checking}
            className="inline-flex w-full items-center justify-center rounded-full bg-neutral-950 px-6 py-3 text-base font-medium text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
          >
            {checking ? 'Checking…' : 'I have confirmed my email'}
          </button>
          <button
            type="button"
            onClick={handleResend}
            disabled={sending}
            className="inline-flex w-full items-center justify-center rounded-full border border-neutral-400/70 px-6 py-3 text-base font-medium text-neutral-950 transition-colors hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-60 dark:border-neutral-700 dark:text-white dark:hover:bg-neutral-800"
          >
            {sending ? 'Sending…' : 'Resend confirmation email'}
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex w-full items-center justify-center px-6 py-2 text-sm font-medium text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
          >
            Sign out
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ConfirmEmailModal;
