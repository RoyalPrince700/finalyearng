import { LuBookOpen, LuDownload, LuLoader, LuUpload } from 'react-icons/lu';
import { MAX_CHAPTER_CHARS, MIN_CHAPTER_CHARS } from '../../constants/savedContent';
import { MAX_UPLOAD_MB, formatChars } from '../../constants/uploadLimits';

const buttonClass =
  'inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs text-neutral-600 transition-colors hover:bg-white hover:text-neutral-950 disabled:cursor-not-allowed disabled:opacity-40 dark:text-neutral-300 dark:hover:bg-neutral-950 dark:hover:text-white';

/**
 * Upload, import the whole project, and download the document on screen.
 * Rendered inside the chat composer, in place of the "New project" button.
 */
const EditorToolbar = ({
  isPreliminaryRoute,
  readingFile,
  savingChapter,
  savingPage,
  draftText,
  canImport,
  fileInputRef,
  onFilePick,
  onImportClick,
  onDownloadChapter,
  onDownloadPages,
}) => (
  <div className="flex min-w-0 flex-wrap items-center gap-1">
    <button
      type="button"
      onClick={() => fileInputRef.current?.click()}
      disabled={readingFile || (isPreliminaryRoute ? savingPage : savingChapter)}
      title={`Upload a .txt, .md or .docx file into this editor. Maximum file size ${MAX_UPLOAD_MB} MB. One chapter stores up to ${formatChars(MAX_CHAPTER_CHARS)} characters of text. To add a whole project at once, use "Import full project".`}
      className={buttonClass}
    >
      {readingFile ? <LuLoader className="h-3.5 w-3.5 animate-spin" /> : <LuUpload className="h-3.5 w-3.5" />}
      Upload
    </button>

    {/* One file containing the whole project: the parser splits it into
        chapters and preliminary pages, then this button reviews them. */}
    <button
      type="button"
      onClick={onImportClick}
      disabled={readingFile || savingChapter || savingPage || !canImport}
      title={`Upload one Word document and split it into chapters and preliminary pages. Maximum file size ${MAX_UPLOAD_MB} MB.`}
      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-white hover:text-neutral-950 disabled:cursor-not-allowed disabled:opacity-40 dark:text-neutral-200 dark:hover:bg-neutral-950 dark:hover:text-white"
    >
      <LuBookOpen className="h-3.5 w-3.5" />
      Import full project
    </button>

    {isPreliminaryRoute ? (
      <button
        type="button"
        onClick={onDownloadPages}
        disabled={readingFile || savingPage}
        title="Download every saved preliminary page as one Word (.docx) document"
        className={buttonClass}
      >
        {savingPage ? <LuLoader className="h-3.5 w-3.5 animate-spin" /> : <LuDownload className="h-3.5 w-3.5" />}
        Download
      </button>
    ) : (
      <button
        type="button"
        onClick={onDownloadChapter}
        disabled={savingChapter || readingFile || draftText.trim().length < MIN_CHAPTER_CHARS}
        title="Download the chapter text currently in the editor as Word (.docx)"
        className={buttonClass}
      >
        <LuDownload className="h-3.5 w-3.5" />
        Download
      </button>
    )}
    <input
      ref={fileInputRef}
      type="file"
      accept=".txt,.md,.docx,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      className="hidden"
      onChange={onFilePick}
    />
  </div>
);

export default EditorToolbar;
