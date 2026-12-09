import { PRELIMINARY_PAGES } from '../../utils/preliminaryPages';

/**
 * Chapters and preliminary pages are two views of the same project. The URL
 * decides which one is active, and these buttons move between them.
 */
const DocumentTabs = ({
  isPreliminaryRoute,
  openChapters,
  openPreliminary,
  savedPageCount,
}) => (
  <div className="inline-flex shrink-0 rounded-full bg-white p-0.5 dark:bg-neutral-950">
    <button
      type="button"
      onClick={openChapters}
      aria-current={!isPreliminaryRoute ? 'page' : undefined}
      className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
        !isPreliminaryRoute
          ? 'bg-neutral-950 text-white shadow-sm dark:bg-white dark:text-neutral-950'
          : 'text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
      }`}
    >
      Chapters
    </button>
    <button
      type="button"
      onClick={openPreliminary}
      aria-current={isPreliminaryRoute ? 'page' : undefined}
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
        isPreliminaryRoute
          ? 'bg-neutral-950 text-white shadow-sm dark:bg-white dark:text-neutral-950'
          : 'text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
      }`}
    >
      Preliminary
      <span className="opacity-60">{savedPageCount}/{PRELIMINARY_PAGES.length}</span>
    </button>
  </div>
);

export default DocumentTabs;
