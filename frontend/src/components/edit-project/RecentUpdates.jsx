import { LuCheck } from 'react-icons/lu';

/**
 * What the last AI requests actually changed. These live on the document card,
 * so the chat below only carries requests.
 */
const RecentUpdates = ({ updates, onClear }) => {
  if (!updates.length) return null;

  return (
    <div className="mt-1 rounded-[1.1rem] border border-neutral-200/70 bg-white/70 px-3.5 py-2 dark:border-neutral-800/70 dark:bg-neutral-950/40">
      <div className="flex items-center justify-between gap-2 pb-1">
        <span className="text-[10px] font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
          Recent updates
        </span>
        <button
          type="button"
          onClick={onClear}
          className="text-[10px] text-neutral-400 transition-colors hover:text-neutral-700 dark:hover:text-neutral-200"
        >
          Clear
        </button>
      </div>
      <ul className="space-y-1">
        {updates.map((item) => (
          <li
            key={item.id}
            className={`flex gap-1.5 text-[11px] leading-snug ${
              item.tone === 'error'
                ? 'text-red-600 dark:text-red-400'
                : 'text-neutral-700 dark:text-neutral-200'
            }`}
          >
            {item.tone === 'error' ? (
              <span className="mt-0.5 shrink-0 font-semibold" aria-hidden>!</span>
            ) : (
              <LuCheck className="mt-0.5 h-3 w-3 shrink-0 text-emerald-600 dark:text-emerald-400" aria-label="Done" />
            )}
            <span className="min-w-0">{item.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default RecentUpdates;
