import { LuChevronDown, LuChevronUp } from 'react-icons/lu';
import DocumentChips from './DocumentChips';
import DocumentTabs from './DocumentTabs';
import EditorFooter from './EditorFooter';
import RecentUpdates from './RecentUpdates';

const TEXTAREA_CLASS =
  'block min-h-[240px] w-full resize-y rounded-[1.2rem] border-0 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-neutral-900 outline-none placeholder:text-neutral-400 focus:ring-1 focus:ring-neutral-300 dark:bg-neutral-950 dark:text-neutral-100 dark:placeholder:text-neutral-500 dark:focus:ring-neutral-700';

/**
 * The document card above the chat: tabs, document chips, the textarea,
 * autosave state, and the recent-updates log. It is presentational; every
 * save, upload, and download is handled by the page's editor hooks (the
 * upload/import/download buttons live in the chat composer).
 */
const EditorPanel = ({
  isPreliminaryRoute,
  panelOpen,
  onPanelOpenChange,
  openChapters,
  openPreliminary,
  activeChapter,
  activePageKey,
  activeMeta,
  activePageMeta,
  savedChapters,
  savedPages,
  savedPageCount,
  draftText,
  pageDraftText,
  onDraftChange,
  onPageDraftChange,
  onDraftBlur,
  onPageBlur,
  autoSaveState,
  pageAutoSaveState,
  hasUnsavedDraft,
  hasUnsavedPage,
  activeSaved,
  activePageSaved,
  statusNote,
  error,
  topicReady,
  cardUpdates,
  onClearUpdates,
}) => (
    <div className="w-full shrink-0 px-3 pt-3 sm:px-4 lg:px-6">
      {/* The editor is part of the chat surface, not a panel beside it: same
          width, same composer styling, no dividing border. The page reads as
          one conversation with the document attached at the top. */}
      <div
        className={`${
          panelOpen ? 'block' : 'hidden'
        } max-h-[62vh] overflow-y-auto overscroll-y-contain rounded-[1.6rem] border border-neutral-200/70 bg-neutral-50/70 p-2 dark:border-neutral-800/70 dark:bg-neutral-900/50`}
      >
        <div className="flex items-center gap-2 px-1 pb-1 pt-0.5">
          <DocumentTabs
            isPreliminaryRoute={isPreliminaryRoute}
            openChapters={openChapters}
            openPreliminary={openPreliminary}
            savedPageCount={savedPageCount}
          />
          <span className="min-w-0 flex-1 truncate text-right text-[11px] text-neutral-500 dark:text-neutral-400">
            {isPreliminaryRoute
              ? activePageMeta.label
              : `Chapter ${activeMeta.number} · ${activeMeta.title}`}
          </span>
          <button
            type="button"
            onClick={() => onPanelOpenChange(false)}
            aria-label="Hide the editor"
            title="Hide the editor"
            className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-neutral-500 transition-colors hover:bg-white hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-950 dark:hover:text-white"
          >
            <LuChevronUp className="h-4 w-4" />
          </button>
        </div>

        <DocumentChips
          isPreliminaryRoute={isPreliminaryRoute}
          activeChapter={activeChapter}
          activePageKey={activePageKey}
          savedChapters={savedChapters}
          savedPages={savedPages}
        />

        <div className="flex flex-col gap-1 px-1">
          <h2 className="px-3.5 pb-1 text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
            {isPreliminaryRoute
              ? activePageMeta.label
              : `Chapter ${activeMeta.number}: ${activeMeta.title}`}
          </h2>

          {isPreliminaryRoute ? (
            <textarea
              value={pageDraftText}
              onChange={(event) => onPageDraftChange(event.target.value)}
              onBlur={(event) => onPageBlur(event.target.value)}
              placeholder={`Type or paste the ${activePageMeta.label} here...`}
              className={TEXTAREA_CLASS}
            />
          ) : (
            <textarea
              value={draftText}
              onChange={(event) => onDraftChange(event.target.value)}
              onBlur={(event) => onDraftBlur(event.target.value)}
              placeholder={`Paste Chapter ${activeMeta.number} here...`}
              className={TEXTAREA_CLASS}
            />
          )}

          <EditorFooter
            isPreliminaryRoute={isPreliminaryRoute}
            draftText={draftText}
            pageDraftText={pageDraftText}
            autoSaveState={autoSaveState}
            pageAutoSaveState={pageAutoSaveState}
            hasUnsavedDraft={hasUnsavedDraft}
            hasUnsavedPage={hasUnsavedPage}
            activeSaved={activeSaved}
            activePageSaved={activePageSaved}
          />

          {statusNote ? (
            <p className="px-3.5 pb-0.5 text-[11px] leading-snug text-emerald-700 dark:text-emerald-300">
              {statusNote}
            </p>
          ) : null}
          {error ? (
            <p className="px-3.5 pb-0.5 text-[11px] leading-snug text-red-600 dark:text-red-400">
              {error}
            </p>
          ) : null}
          {!topicReady ? (
            <p className="px-3.5 pb-0.5 text-[11px] leading-snug text-amber-700 dark:text-amber-300">
              Set your project topic under Project info so edits stay on-topic.
            </p>
          ) : null}

          <RecentUpdates updates={cardUpdates} onClear={onClearUpdates} />
        </div>
      </div>

      {!panelOpen ? (
        <button
          type="button"
          onClick={() => onPanelOpenChange(true)}
          className="mx-auto inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-white"
        >
          <LuChevronDown className="h-3.5 w-3.5" />
          Show editor
          <span className="opacity-60">
            {isPreliminaryRoute ? `· ${activePageMeta.label}` : `· Chapter ${activeChapter}`}
          </span>
        </button>
      ) : null}
    </div>
  );

export default EditorPanel;
