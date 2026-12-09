import { Link } from 'react-router-dom';
import { LuCheck } from 'react-icons/lu';
import { CHAPTER_META } from '../../constants/editProject';
import { chapterPath, preliminaryPath } from '../../utils/editProject';
import { PRELIMINARY_PAGES } from '../../utils/preliminaryPages';

/**
 * One scrollable row of document chips, so the editor stays short enough to
 * leave the conversation visible.
 */
const DocumentChips = ({
  isPreliminaryRoute,
  activeChapter,
  activePageKey,
  savedChapters,
  savedPages,
}) => (
  <div className="flex gap-1 overflow-x-auto px-1 pb-1">
    {isPreliminaryRoute
      ? PRELIMINARY_PAGES.map((page) => {
          const state = savedPages[page.key];
          const selected = activePageKey === page.key;
          return (
            <Link
              key={page.key}
              to={preliminaryPath(page.key)}
              aria-current={selected ? 'page' : undefined}
              title={`Open the ${page.label} in its own page${
                state.saved ? ` (${state.wordCount} words)` : ''
              }`}
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3.5 py-1.5 text-xs leading-none transition-colors ${
                selected
                  ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                  : 'bg-white/80 text-neutral-600 hover:bg-white hover:text-neutral-950 dark:bg-neutral-950/60 dark:text-neutral-300 dark:hover:bg-neutral-950 dark:hover:text-white'
              }`}
            >
              <span className="font-medium">{page.short}</span>
              {state.saved ? (
                <LuCheck className="h-3.5 w-3.5 opacity-70" aria-label="Saved" />
              ) : (
                <span className="opacity-50">Empty</span>
              )}
            </Link>
          );
        })
      : CHAPTER_META.map((meta) => {
          const state = savedChapters[meta.number];
          const selected = activeChapter === meta.number;
          return (
            <Link
              key={meta.number}
              to={chapterPath(meta.number)}
              aria-current={selected ? 'page' : undefined}
              title={`Open Chapter ${meta.number} in its own page${
                state.saved ? ` (${state.wordCount} words)` : ''
              }`}
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3.5 py-1.5 text-xs leading-none transition-colors ${
                selected
                  ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                  : 'bg-white/80 text-neutral-600 hover:bg-white hover:text-neutral-950 dark:bg-neutral-950/60 dark:text-neutral-300 dark:hover:bg-neutral-950 dark:hover:text-white'
              }`}
            >
              <span className="font-medium">Ch {meta.number}</span>
              {state.saved ? (
                <LuCheck className="h-3.5 w-3.5 opacity-70" aria-label="Saved" />
              ) : (
                <span className="opacity-50">Empty</span>
              )}
            </Link>
          );
        })}
  </div>
);

export default DocumentChips;
