import { useEffect, useRef, useState } from 'react';
import { STEP_INTERVAL_MS } from '../utils/generationProgress';

const GenerationProgressCard = ({ task, compact = false, onStepChange }) => {
  const steps = task?.steps || [];
  const [activeIndex, setActiveIndex] = useState(0);
  const onStepChangeRef = useRef(onStepChange);

  useEffect(() => {
    onStepChangeRef.current = onStepChange;
  }, [onStepChange]);

  useEffect(() => {
    setActiveIndex(0);
  }, [task?.id]);

  useEffect(() => {
    if (!steps.length) return undefined;

    onStepChangeRef.current?.(steps[activeIndex], activeIndex);

    if (activeIndex >= steps.length - 1) return undefined;

    const timer = window.setTimeout(() => {
      setActiveIndex((prev) => Math.min(prev + 1, steps.length - 1));
    }, STEP_INTERVAL_MS);

    return () => window.clearTimeout(timer);
  }, [activeIndex, steps]);

  if (!task || !steps.length) return null;

  return (
    <div
      className={
        compact
          ? 'w-full max-w-md rounded-2xl border border-neutral-200 bg-neutral-50/80 px-4 py-3 dark:border-neutral-700 dark:bg-neutral-900/80'
          : 'w-full rounded-2xl border border-neutral-200 bg-white px-4 py-3.5 shadow-sm dark:border-neutral-700 dark:bg-neutral-900'
      }
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={task.title}
    >
      <div className="mb-3 flex items-center gap-2.5">
        <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
        </span>
        <span className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
          {task.title}
        </span>
      </div>

      <ul className="space-y-2">
        {steps.map((step, index) => {
          const isDone = index < activeIndex;
          const isActive = index === activeIndex;

          return (
            <li key={step} className="flex items-start gap-2.5 text-sm leading-5">
              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center" aria-hidden="true">
                {isDone ? (
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">✓</span>
                ) : isActive ? (
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-neutral-300 dark:bg-neutral-600" />
                )}
              </span>
              <span
                className={
                  isDone
                    ? 'text-neutral-500 line-through decoration-neutral-300 dark:text-neutral-500 dark:decoration-neutral-600'
                    : isActive
                      ? 'font-medium text-neutral-900 dark:text-neutral-100'
                      : 'text-neutral-400 dark:text-neutral-500'
                }
              >
                {step}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default GenerationProgressCard;
