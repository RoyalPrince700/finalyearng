import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import MarketingPageShell from './MarketingPageShell';

const fieldClass =
  'block w-full rounded-2xl border border-neutral-400/50 bg-white px-4 py-3 text-base text-neutral-950 placeholder:text-neutral-500 transition-colors focus:border-neutral-950 focus:outline-none focus:ring-0 disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-400 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white dark:placeholder:text-neutral-500 dark:focus:border-white dark:disabled:bg-neutral-900 dark:disabled:text-neutral-500';

export const AuthPage = ({ eyebrow, title, description, children }) => (
  <MarketingPageShell>
    <section className="relative px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-[32rem] w-[32rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(5,150,105,0.12),transparent)] dark:bg-[radial-gradient(closest-side,rgba(52,211,153,0.09),transparent)]" />
      </div>

      <div className="mx-auto grid max-w-6xl items-start gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:gap-20">
        <div className="lg:sticky lg:top-24">
          {eyebrow && <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">{eyebrow}</p>}
          <h1 className="mt-3 text-4xl font-medium tracking-tight text-neutral-950 dark:text-white sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]">
            {title}
          </h1>
          {description && (
            <p className="mt-5 max-w-md text-base leading-7 text-neutral-600 dark:text-neutral-300 sm:text-lg">{description}</p>
          )}
        </div>

        <div className="rounded-[2rem] border border-neutral-400/50 bg-neutral-100/60 p-5 sm:p-8 dark:border-neutral-800 dark:bg-neutral-900/60">
          {children}
        </div>
      </div>
    </section>
  </MarketingPageShell>
);

export const AuthField = ({ id, label, hint, children }) => (
  <div>
    <label htmlFor={id} className="block text-sm font-medium text-neutral-950 dark:text-white">
      {label}
    </label>
    <div className="mt-2">{children}</div>
    {hint && <p className="mt-2 text-xs leading-5 text-neutral-500 dark:text-neutral-400">{hint}</p>}
  </div>
);

export const AuthInput = ({ className = '', ...props }) => (
  <input {...props} className={`${fieldClass} ${className}`} />
);

export const AuthTextarea = ({ className = '', ...props }) => (
  <textarea {...props} className={`${fieldClass} resize-y ${className}`} />
);

export const AuthSelect = ({ className = '', ...props }) => (
  <select {...props} className={`${fieldClass} ${className}`} />
);

/** Combo options can be plain strings or `{ value, label, aliases }` records. */
const normalizeOption = (option) =>
  typeof option === 'string' ? { value: option, label: option, aliases: [] } : option;

const optionMatches = (option, query) =>
  [option.label, option.value, ...(option.aliases || [])].some(
    (text) => text.toLowerCase() === query,
  );

const optionSearchText = (option) =>
  [option.label, option.value, ...(option.aliases || [])].join(' ').toLowerCase();

export const AuthCombobox = ({
  id,
  value,
  options,
  onChange,
  placeholder = 'Search...',
  disabled = false,
  required = false,
  allowCustom = false,
  customLabel = 'Add',
  className = '',
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapRef = useRef(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (event) => {
      if (!wrapRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, [open]);

  const normalizedOptions = useMemo(() => options.map(normalizeOption), [options]);
  const selectedLabel = useMemo(() => {
    const match = normalizedOptions.find((option) => option.value === value);
    return match ? match.label : value;
  }, [normalizedOptions, value]);

  const trimmedQuery = query.trim();
  const shown = useMemo(() => {
    const q = trimmedQuery.toLowerCase();
    return q
      ? normalizedOptions.filter((option) => optionSearchText(option).includes(q))
      : normalizedOptions;
  }, [normalizedOptions, trimmedQuery]);

  const matchedOption = useMemo(
    () => normalizedOptions.find((option) => optionMatches(option, trimmedQuery.toLowerCase())) || null,
    [normalizedOptions, trimmedQuery]
  );
  const canAddCustom = allowCustom && trimmedQuery.length >= 2 && !matchedOption;

  const pick = (next) => {
    onChange(next);
    setOpen(false);
    setQuery('');
  };

  // Turn whatever is typed into the value when the field loses focus, so a
  // missing school/faculty/department can just be typed without picking Add.
  const commitTypedValue = () => {
    if (!trimmedQuery) return;
    const match = normalizedOptions.find((option) => optionMatches(option, trimmedQuery.toLowerCase()));
    if (match) {
      onChange(match.value);
      return;
    }
    if (allowCustom && trimmedQuery.length >= 2) {
      onChange(trimmedQuery);
    }
  };

  return (
    <div ref={wrapRef} className="relative">
      <input
        id={id}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        disabled={disabled}
        required={required && !value}
        value={open ? query : selectedLabel}
        placeholder={placeholder}
        onFocus={() => {
          if (disabled) return;
          setQuery('');
          setOpen(true);
        }}
        onBlur={() => {
          if (!open) return;
          commitTypedValue();
          setOpen(false);
          setQuery('');
        }}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            setQuery('');
            setOpen(false);
          }
          if (event.key === 'Enter' && trimmedQuery) {
            if (matchedOption) {
              event.preventDefault();
              pick(matchedOption.value);
            } else if (canAddCustom) {
              event.preventDefault();
              pick(trimmedQuery);
            }
          }
        }}
        className={`${fieldClass} ${className}`}
        autoComplete="off"
      />
      {open && !disabled && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-30 mt-1 max-h-60 w-full overflow-y-auto rounded-2xl border border-neutral-400/50 bg-white p-1 shadow-lg dark:border-neutral-700 dark:bg-neutral-950"
        >
          {canAddCustom && (
            <li>
              <button
                type="button"
                role="option"
                aria-selected={false}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => pick(trimmedQuery)}
                className="block w-full rounded-xl px-3 py-2 text-left text-sm font-medium text-neutral-950 hover:bg-neutral-100 dark:text-white dark:hover:bg-neutral-900"
              >
                {customLabel} “{trimmedQuery}”
              </button>
            </li>
          )}
          {shown.length === 0 && !canAddCustom && (
            <li className="px-3 py-2 text-sm text-neutral-500 dark:text-neutral-400">No match</li>
          )}
          {shown.map((option) => {
            const selected = option.value === value;
            return (
              <li key={option.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => pick(option.value)}
                  className={`block w-full rounded-xl px-3 py-2 text-left text-sm ${
                    selected
                      ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                      : 'text-neutral-800 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-900'
                  }`}
                >
                  {option.label}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export const AuthSubmit = ({ loading, disabled = false, children, loadingLabel }) => (
  <button
    type="submit"
    disabled={loading || disabled}
    className="inline-flex w-full items-center justify-center rounded-full bg-neutral-950 px-6 py-3 text-base font-medium text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
  >
    {loading ? loadingLabel : children}
  </button>
);

export const AuthError = ({ children }) => {
  if (!children) return null;

  return (
    <div
      role="alert"
      className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
    >
      {children}
    </div>
  );
};

export const AuthSwitch = ({ to, children }) => (
  <p className="text-center text-sm text-neutral-600 dark:text-neutral-400">
    <Link to={to} className="font-medium text-neutral-950 underline-offset-4 hover:underline dark:text-white">
      {children}
    </Link>
  </p>
);
