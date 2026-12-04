import { useEffect } from 'react';
import { LuX } from 'react-icons/lu';
import SignInForm from './SignInForm';

const SignInModal = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-neutral-950/40 p-4 dark:bg-black/55"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="sign-in-dialog-title"
        className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-[2rem] border border-neutral-400/50 bg-neutral-100 p-5 shadow-2xl sm:p-8 dark:border-neutral-800 dark:bg-neutral-900"
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 id="sign-in-dialog-title" className="text-lg font-medium tracking-tight text-neutral-950 dark:text-white">
            Sign in
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-neutral-500 hover:bg-neutral-200 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
            aria-label="Close sign in"
          >
            <LuX className="h-5 w-5" />
          </button>
        </div>
        <SignInForm onSuccess={onClose} />
      </div>
    </div>
  );
};

export default SignInModal;
