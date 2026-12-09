import { LuCheck, LuLoader } from 'react-icons/lu';
import { MIN_CHAPTER_CHARS, MIN_PAGE_CHARS } from '../../constants/savedContent';
import { wordCountOf } from '../../utils/editProject';

const SavingsState = ({ saving, unsaved, tooShort, saved, failed }) => {
  if (failed) {
    return <span className="text-red-600 dark:text-red-400">Autosave failed</span>;
  }
  if (saving || (unsaved && !tooShort)) {
    return (
      <span className="inline-flex items-center gap-1 text-neutral-500">
        <LuLoader className="h-3 w-3 animate-spin" /> Saving…
      </span>
    );
  }
  if (saved) {
    return (
      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
        <LuCheck className="h-3 w-3" /> Saved automatically
      </span>
    );
  }
  return <span>Not saved yet</span>;
};

/**
 * Word count plus the autosave indicator under the document text.
 */
const EditorFooter = ({
  isPreliminaryRoute,
  draftText,
  pageDraftText,
  autoSaveState,
  pageAutoSaveState,
  hasUnsavedDraft,
  hasUnsavedPage,
  activeSaved,
  activePageSaved,
}) => {
  if (isPreliminaryRoute) {
    return (
      <div className="flex items-center justify-between gap-2 px-3.5 pb-1 text-[11px] text-neutral-500 dark:text-neutral-400">
        <span className="shrink-0">{wordCountOf(pageDraftText)} words</span>
        <SavingsState
          saving={pageAutoSaveState === 'saving'}
          failed={pageAutoSaveState === 'error'}
          unsaved={hasUnsavedPage}
          tooShort={pageDraftText.trim().length < MIN_PAGE_CHARS}
          saved={activePageSaved.saved}
        />
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-2 px-3.5 pb-1 text-[11px] text-neutral-500 dark:text-neutral-400">
      <span className="shrink-0">{wordCountOf(draftText)} words</span>
      <SavingsState
        saving={autoSaveState === 'saving'}
        failed={autoSaveState === 'error'}
        unsaved={hasUnsavedDraft}
        tooShort={draftText.trim().length < MIN_CHAPTER_CHARS}
        saved={activeSaved?.saved}
      />
    </div>
  );
};

export default EditorFooter;
