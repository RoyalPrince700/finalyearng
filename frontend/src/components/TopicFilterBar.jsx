import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { LuArrowUp } from 'react-icons/lu';
import { institutionLabel } from '../constants/topicBank/abbreviations';
import { INSTITUTIONS, departmentsFor, facultiesFor } from '../constants/topicBank/institutions';
import { GENERATOR_PRESETS } from '../constants/generatedTopicPages';

const optionValue = (option) => (typeof option === 'string' ? option : option.value);
const optionLabel = (option) => (typeof option === 'string' ? option : option.label);

const ComboField = ({ id, label, value, options, onChange, disabled, placeholder }) => {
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

  const selectedLabel = useMemo(() => {
    const match = options.find((option) => optionValue(option) === value);
    return match ? optionLabel(match) : value;
  }, [options, value]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? options.filter((option) => optionLabel(option).toLowerCase().includes(q)) : options;
  }, [options, query]);

  return (
    <div ref={wrapRef} className="relative min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-neutral-500 dark:text-neutral-400">
        {label}
      </label>
      <input
        id={id}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        disabled={disabled}
        value={open ? query : selectedLabel}
        placeholder={selectedLabel || placeholder}
        onFocus={() => {
          if (disabled) return;
          setQuery('');
          setOpen(true);
        }}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
        }}
        className="block h-11 w-full rounded-xl border border-transparent bg-white px-3 text-sm text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-300 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:bg-neutral-950 dark:text-white dark:focus:border-neutral-700"
      />
      {open && !disabled && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-20 mt-1 max-h-60 w-full overflow-y-auto rounded-xl border border-neutral-200 bg-white p-1 shadow-lg dark:border-neutral-800 dark:bg-neutral-950"
        >
          {shown.length === 0 && <li className="px-3 py-2 text-sm text-neutral-500">No match</li>}
          {shown.map((option) => {
            const nextValue = optionValue(option);
            const nextLabel = optionLabel(option);
            const selected = nextValue === value;
            return (
              <li key={nextValue}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    onChange(nextValue);
                    setOpen(false);
                    setQuery('');
                  }}
                  className={`block w-full rounded-lg px-3 py-2 text-left text-sm ${
                    selected
                      ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                      : 'text-neutral-800 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-900'
                  }`}
                >
                  {nextLabel}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

const TopicFilterBar = ({
  heading = 'p',
  title,
  description,
  tall = false,
  batch = 0,
  university,
  faculty,
  department,
  focus,
  formError,
  onUniversity,
  onFaculty,
  onDepartment,
  onFocus,
  onSubmit,
  onPreset,
  onAnotherSet,
  notice,
  onNoticeBack,
}) => {
  const Heading = heading === 'h1' ? 'h1' : 'p';
  const universityOptions = useMemo(
    () => INSTITUTIONS.map((item) => ({ value: item.name, label: institutionLabel(item.name) })),
    [],
  );
  const faculties = university ? facultiesFor(university) : [];
  const departments = university && faculty ? departmentsFor(university, faculty) : [];

  return (
    <section
      className={`relative px-4 sm:px-6 lg:px-8 ${
        tall ? 'flex min-h-[calc(100svh-4.5rem)] items-center py-16' : 'py-12 lg:py-16'
      }`}
    >
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-1/2 h-[42rem] w-[42rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(5,150,105,0.12),transparent)] dark:bg-[radial-gradient(closest-side,rgba(52,211,153,0.09),transparent)]" />
      </div>
      <div className="mx-auto flex w-full max-w-4xl flex-col items-center text-center">
        <Heading
          className={
            heading === 'h1'
              ? 'max-w-4xl text-4xl font-medium tracking-tight text-neutral-950 dark:text-white sm:text-5xl lg:text-[3.15rem] lg:leading-[1.12]'
              : 'max-w-4xl text-3xl font-medium tracking-tight text-neutral-950 dark:text-white sm:text-4xl'
          }
        >
          {title}
        </Heading>
        <p className="mt-5 max-w-2xl text-lg font-medium text-neutral-600 dark:text-neutral-300 sm:text-xl">
          {description}
        </p>
        {notice ? (
          <div className="mt-4 flex max-w-2xl flex-col items-center gap-2">
            <p className="text-sm font-medium text-neutral-950 dark:text-white">{notice}</p>
            {onNoticeBack ? (
              <button
                type="button"
                onClick={onNoticeBack}
                className="text-sm font-medium text-neutral-950 underline decoration-neutral-300 underline-offset-4 dark:text-white dark:decoration-neutral-600"
              >
                Back to project info
              </button>
            ) : null}
          </div>
        ) : null}
        <form onSubmit={onSubmit} className="mt-6 w-full max-w-3xl text-left sm:mt-8">
          <div className="rounded-[1.6rem] border border-neutral-400/50 bg-neutral-100 p-3 text-left shadow-[0_2px_20px_-8px_rgba(0,0,0,0.15)] dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-black/40 sm:p-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <ComboField
                id="generator-university"
                label="University"
                value={university}
                options={universityOptions}
                placeholder="Search institutions"
                onChange={onUniversity}
              />
              <ComboField
                id="generator-faculty"
                label="Faculty"
                value={faculty}
                options={faculties}
                placeholder={university ? 'Search faculties' : 'Choose a university'}
                disabled={!university}
                onChange={onFaculty}
              />
              <ComboField
                id="generator-department"
                label="Department"
                value={department}
                options={departments}
                placeholder={faculty ? 'Search departments' : 'Choose a faculty'}
                disabled={!faculty}
                onChange={onDepartment}
              />
            </div>
            <label htmlFor="generator-focus" className="sr-only">
              Optional interest
            </label>
            <input
              id="generator-focus"
              value={focus}
              onChange={(event) => onFocus(event.target.value)}
              placeholder="Optional interest, such as maternal health or market prices"
              className="mt-3 block w-full border-0 bg-transparent px-1 py-2 text-base text-neutral-950 placeholder:text-neutral-500 focus:outline-none focus:ring-0 dark:text-white dark:placeholder:text-neutral-400"
            />
            <div className="flex items-center justify-between px-1 pb-1 pt-1">
              <button
                type="button"
                onClick={() => onAnotherSet(batch)}
                className="inline-flex items-center rounded-full px-2.5 py-1.5 text-sm text-neutral-600 transition-colors hover:bg-neutral-200/70 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
              >
                Another set
              </button>
              <button
                type="submit"
                className="grid h-9 w-9 place-items-center rounded-full bg-neutral-950 text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
                aria-label="Generate project topics"
              >
                <LuArrowUp className="h-4 w-4" aria-hidden />
              </button>
            </div>
          </div>
          {formError && (
            <p className="mt-3 text-center text-sm text-neutral-600 dark:text-neutral-300" role="status">
              {formError}
            </p>
          )}
        </form>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          {GENERATOR_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => onPreset(preset)}
              className="inline-flex items-center gap-1 rounded-full border border-neutral-400/50 bg-white px-3.5 py-1.5 text-sm text-neutral-700 transition-colors hover:border-neutral-400 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300 dark:hover:border-neutral-600 dark:hover:text-white"
            >
              {preset.label}
            </button>
          ))}
        </div>
        <p className="mt-5 max-w-xl text-sm leading-6 text-neutral-500 dark:text-neutral-400">
          Choose a university, faculty and department. Topics are written for that course, and you can ask for another set.
        </p>
      </div>
    </section>
  );
};

export default TopicFilterBar;
