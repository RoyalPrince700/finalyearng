const BackgroundActivityPill = ({ task, currentStep }) => {
  if (!task) return null;

  const detail = currentStep || task.shortLabel;

  return (
    <div
      className="pointer-events-none absolute left-1/2 top-3 z-20 -translate-x-1/2 px-3 sm:top-4"
      role="status"
      aria-live="polite"
    >
      <div className="pointer-events-auto inline-flex max-w-[min(100vw-2rem,28rem)] items-center gap-2 rounded-full border border-neutral-200 bg-white/95 px-3 py-1.5 text-xs text-neutral-600 shadow-sm backdrop-blur-sm dark:border-neutral-700 dark:bg-neutral-900/95 dark:text-neutral-300">
        <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
        </span>
        <span className="truncate">
          Working in background on {detail}…
        </span>
      </div>
    </div>
  );
};

export default BackgroundActivityPill;
