import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  LuCircleAlert,
  LuCircleCheck,
  LuInfo,
  LuPenLine,
  LuTriangleAlert,
  LuX,
} from 'react-icons/lu';

const TONE_STYLES = {
  info: {
    icon: LuInfo,
    iconWrap:
      'bg-sky-100 text-sky-600 dark:bg-sky-900/40 dark:text-sky-300',
  },
  success: {
    icon: LuCircleCheck,
    iconWrap:
      'bg-green-100 text-green-600 dark:bg-green-900/40 dark:text-green-300',
  },
  warning: {
    icon: LuTriangleAlert,
    iconWrap:
      'bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300',
  },
  danger: {
    icon: LuCircleAlert,
    iconWrap:
      'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-300',
  },
  prompt: {
    icon: LuPenLine,
    iconWrap:
      'bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200',
  },
};

const DEFAULT_CONFIRM_LABEL = {
  alert: 'OK',
  confirm: 'Confirm',
  prompt: 'Save',
};

const NotificationModal = ({ notification, onConfirm, onCancel }) => {
  const {
    kind = 'alert',
    tone = 'info',
    title,
    message,
    confirmText,
    cancelText = 'Cancel',
    defaultValue = '',
    placeholder = '',
    inputLabel = '',
    required = true,
  } = notification;

  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const cancelRef = useRef(null);
  const [value, setValue] = useState(defaultValue);
  const [error, setError] = useState('');
  const selectAllOnFocus = useRef(true);

  const styles = TONE_STYLES[tone] || TONE_STYLES.info;
  const Icon = styles.icon;
  const isPrompt = kind === 'prompt';
  const isConfirming = kind === 'confirm' || isPrompt;
  const confirmLabel = confirmText || DEFAULT_CONFIRM_LABEL[kind] || 'OK';
  const isDanger = tone === 'danger';

  // Move focus into the dialog, keep Tab inside it, and stop the page behind
  // from scrolling or receiving input while the dialog is open.
  useEffect(() => {
    const dialog = dialogRef.current;
    const previouslyFocused = document.activeElement;
    const appRoot = document.getElementById('root');
    const previousOverflow = document.body.style.overflow;
    // Another modal (e.g. the email-confirmation gate) may already have locked
    // the app root; in that case leave ownership of the inert flag to it.
    const rootAlreadyInert = Boolean(appRoot?.hasAttribute('inert'));

    const focusTarget = isPrompt ? inputRef.current : isConfirming ? cancelRef.current : dialog;
    focusTarget?.focus?.();
    if (isPrompt) {
      inputRef.current?.select?.();
    }

    const keepFocusInside = (event) => {
      if (dialog && !dialog.contains(event.target)) {
        const fallback = isPrompt ? inputRef.current : cancelRef.current || dialog;
        fallback?.focus?.();
      }
    };

    document.addEventListener('focusin', keepFocusInside);
    document.body.style.overflow = 'hidden';
    if (!rootAlreadyInert) appRoot?.setAttribute('inert', '');

    return () => {
      document.removeEventListener('focusin', keepFocusInside);
      document.body.style.overflow = previousOverflow;
      if (!rootAlreadyInert) appRoot?.removeAttribute('inert');
      if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
        previouslyFocused.focus();
      }
    };
  }, [isPrompt, isConfirming]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCancel();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onCancel]);

  const submit = () => {
    if (isPrompt && required && !value.trim()) {
      setError('Please enter a value before continuing.');
      inputRef.current?.focus();
      return;
    }
    onConfirm(isPrompt ? value : undefined);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    submit();
  };

  // Enter confirms from anywhere in the dialog (except multi-line fields and
  // while a modifier is held), matching window.prompt/window.confirm behaviour.
  const handleEnterKey = (event) => {
    if (event.key !== 'Enter' || event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target?.tagName === 'TEXTAREA') return;
    event.preventDefault();
    submit();
  };

  const handleOverlayClick = (event) => {
    if (event.target === event.currentTarget) onCancel();
  };

  const confirmButtonClasses = isDanger
    ? 'bg-red-600 text-white hover:bg-red-700'
    : 'bg-neutral-950 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200';

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-neutral-950/55 p-4 backdrop-blur-sm dark:bg-black/70"
      onMouseDown={handleOverlayClick}
    >
      <form
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        tabIndex={-1}
        aria-labelledby="notification-modal-title"
        aria-describedby={message ? 'notification-modal-description' : undefined}
        onSubmit={handleSubmit}
        onKeyDown={handleEnterKey}
        className="w-full max-w-md overflow-hidden rounded-[1.75rem] border border-neutral-200 bg-white shadow-2xl dark:border-neutral-800 dark:bg-neutral-900"
      >
        <div className="flex items-start gap-4 p-6 pb-4">
          <div
            className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full ${styles.iconWrap}`}
          >
            <Icon className="h-5 w-5" aria-hidden />
          </div>
          <div className="min-w-0 flex-1">
            <h3
              id="notification-modal-title"
              className="text-lg font-semibold tracking-tight text-neutral-900 dark:text-neutral-50"
            >
              {title}
            </h3>
            {message ? (
              <p
                id="notification-modal-description"
                className="mt-2 whitespace-pre-line text-sm leading-6 text-neutral-600 dark:text-neutral-300"
              >
                {message}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="-mr-1 -mt-1 flex-shrink-0 rounded-full p-1.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-600 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
            aria-label="Close"
          >
            <LuX className="h-4 w-4" />
          </button>
        </div>

        {isPrompt ? (
          <div className="px-6 pb-2">
            {inputLabel ? (
              <label
                htmlFor="notification-modal-input"
                className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-neutral-500 dark:text-neutral-400"
              >
                {inputLabel}
              </label>
            ) : null}
            <input
              ref={inputRef}
              id="notification-modal-input"
              type="text"
              value={value}
              onChange={(event) => {
                setValue(event.target.value);
                if (error) setError('');
              }}
              onFocus={(event) => {
                // Like window.prompt: the existing value starts selected so
                // typing replaces it, then later clicks place the caret.
                if (selectAllOnFocus.current) {
                  selectAllOnFocus.current = false;
                  event.currentTarget.select();
                }
              }}
              placeholder={placeholder}
              autoComplete="off"
              className="w-full rounded-2xl border border-neutral-300 bg-white px-4 py-2.5 text-sm text-neutral-900 outline-none transition-colors focus:border-neutral-500 focus:ring-2 focus:ring-neutral-300 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:focus:border-neutral-500 dark:focus:ring-neutral-700"
            />
            {error ? (
              <p role="alert" className="mt-2 text-xs text-red-600 dark:text-red-400">
                {error}
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="mt-4 flex justify-end gap-3 border-t border-neutral-100 bg-neutral-50 px-6 py-4 dark:border-neutral-800 dark:bg-neutral-900/80">
          {isConfirming ? (
            <button
              ref={cancelRef}
              type="button"
              onClick={onCancel}
              className="rounded-full border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              {cancelText}
            </button>
          ) : null}
          <button
            type="submit"
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${confirmButtonClasses}`}
          >
            {confirmLabel}
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
};

export default NotificationModal;
