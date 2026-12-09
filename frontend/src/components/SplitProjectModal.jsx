import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import {
  LuBookOpen,
  LuCheck,
  LuLoader,
  LuUpload,
  LuX,
} from 'react-icons/lu';
import { PRELIMINARY_BY_KEY } from '../utils/preliminaryPages';
import { isImageMarkerLine } from '../utils/imageMarkers';
import {
  FULL_PROJECT_HINT,
  PAYLOAD_TOO_LARGE_MESSAGE,
  UPLOAD_SIZE_HINT,
  formatChars,
  formatMb,
} from '../constants/uploadLimits';
import {
  IMPORT_TARGET_OPTIONS,
  buildImportPayload,
  splitProjectDocument,
  targetLabel,
  targetToValue,
  validateImportSections,
  valueToTarget,
} from '../utils/projectDocSplit';

const importedSummary = (imported) => {
  if (!imported) return '';
  const parts = [];
  const chapters = Array.isArray(imported.chapters) ? imported.chapters : [];
  if (chapters.length) parts.push(`Chapter ${chapters.join(', ')}`);
  const pages = Array.isArray(imported.preliminaryPages) ? imported.preliminaryPages : [];
  pages.forEach((key) => parts.push(PRELIMINARY_BY_KEY[key]?.label || key));
  if (imported.reference) parts.push('References');
  return parts.join(', ');
};

/**
 * The preview text is collapsed by default, so it is only built when the
 * student opens it. A whole thesis is over a million characters; rendering all
 * of it up front makes a phone stutter for no reason.
 */
const PreviewText = ({ content }) => {
  const [expanded, setExpanded] = useState(false);
  return (
    <details className="mt-2" onToggle={(event) => setExpanded(event.currentTarget.open)}>
      <summary className="cursor-pointer text-[11px] text-neutral-500 dark:text-neutral-400">
        Preview text
      </summary>
      {expanded ? (
        <div className="mt-1 max-h-40 overflow-y-auto whitespace-pre-wrap rounded-lg bg-neutral-50 p-2 text-[11px] leading-relaxed text-neutral-700 dark:bg-neutral-900 dark:text-neutral-300">
          {content.split('\n').map((line, lineIndex) => (
            <Fragment key={lineIndex}>
              {lineIndex > 0 ? '\n' : null}
              {isImageMarkerLine(line)
                ? <strong className="font-bold text-neutral-900 dark:text-white">{line}</strong>
                : line}
            </Fragment>
          ))}
        </div>
      ) : null}
    </details>
  );
};

/**
 * Review sheet for a whole-project upload.
 *
 * The file is split in the browser (utils/projectDocSplit), then shown here so
 * the student can correct a heading the parser guessed wrong before anything is
 * written. The parent owns the API call, project state, and autosave.
 */
const SplitProjectModal = ({ open, onClose, onImport }) => {
  const fileInputRef = useRef(null);
  // Reading a file and writing it both take real time. These refs make a
  // second tap a no-op and mark a read that was abandoned, so nothing slow can
  // land on top of a newer choice (or after the sheet was closed).
  const importingRef = useRef(false);
  const parseTokenRef = useRef(0);
  const [sections, setSections] = useState([]);
  const [warnings, setWarnings] = useState([]);
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState(0);
  const [parsing, setParsing] = useState(false);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    // Any read still in flight belongs to the previous opening; ignore it.
    parseTokenRef.current += 1;
    // Reset on both opening and closing. Clearing on close releases the parsed
    // document (up to a million characters) instead of holding it in memory.
    setSections([]);
    setWarnings([]);
    setFileName('');
    setFileSize(0);
    setParsing(false);
    setImporting(false);
    importingRef.current = false;
    setError('');
    setResult(null);
  }, [open]);

  // Keyboard and scroll behave the way a dialog should on a laptop and a phone:
  // Escape closes it, and the page behind it does not scroll while it is open.
  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !importingRef.current) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  const payload = useMemo(() => buildImportPayload(sections), [sections]);
  const { errors, selected } = useMemo(() => validateImportSections(sections), [sections]);
  // Counted once per parse, not on every render: this scans every section's text.
  const imageCount = useMemo(
    () => sections.reduce(
      (total, section) => total + section.content.split('\n').filter(isImageMarkerLine).length,
      0
    ),
    [sections]
  );

  const canImport = Boolean(
    open
    && sections.length
    && !parsing
    && !importing
    && !result
    && selected > 0
    && errors.length === 0
  );

  const handleFilePick = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const token = parseTokenRef.current + 1;
    parseTokenRef.current = token;
    const current = () => parseTokenRef.current === token;

    setParsing(true);
    setError('');
    setResult(null);
    setSections([]);
    setWarnings([]);
    // Name it straight away: while the file is being read the student sees
    // which document is being opened, not just an unexplained spinner.
    setFileName(file.name);
    setFileSize(Number(file.size || 0));
    try {
      const parsed = await splitProjectDocument(file);
      // A newer file, or a closed sheet, wins over this result.
      if (!current()) return;
      setSections(parsed.sections);
      setWarnings(parsed.warnings || []);
    } catch (fileError) {
      if (!current()) return;
      setError(fileError.message || 'Could not read that document.');
      setFileName('');
      setFileSize(0);
    } finally {
      if (current()) setParsing(false);
    }
  };

  const changeTarget = (id, value) => {
    const target = valueToTarget(value);
    setSections((previous) => previous.map((section) => (
      section.id === id ? { ...section, target } : section
    )));
  };

  const resetFile = () => {
    parseTokenRef.current += 1;
    setSections([]);
    setWarnings([]);
    setFileName('');
    setFileSize(0);
    setParsing(false);
    setError('');
    setResult(null);
  };

  const handleImport = async () => {
    // A phone can deliver two taps before the button re-renders as disabled.
    if (!canImport || importingRef.current) return;
    importingRef.current = true;
    setImporting(true);
    setError('');
    try {
      const imported = await onImport(payload);
      setResult(imported || {
        chapters: payload.chapters.map((chapter) => chapter.chapterNumber),
        preliminaryPages: payload.preliminaryPages.map((page) => page.key),
        reference: Boolean(payload.reference),
      });
    } catch (importError) {
      const status = importError.response?.status;
      const timedOut = importError.code === 'ECONNABORTED'
        || /timeout/i.test(String(importError.message || ''));
      const unreachable = Boolean(importError.isAxiosError) && !importError.response;
      setError(
        status === 413
          ? PAYLOAD_TOO_LARGE_MESSAGE
          : timedOut
            ? 'The import took too long and was stopped. Check your connection, then try again.'
            : importError.response?.data?.message
              || (unreachable
                ? 'Could not reach the server. Check your connection, then try again.'
                : importError.message || 'Could not import the document.')
      );
    } finally {
      importingRef.current = false;
      setImporting(false);
    }
  };

  if (!open) return null;

  const readyCount = sections.filter((section) => section.target.type !== 'skip').length;
  const busy = parsing || importing;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="split-project-title"
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl dark:bg-neutral-950"
        // dvh tracks the shrinking address bar on a phone; if the browser does
        // not know dvh, the 90vh class above still applies.
        style={{ maxHeight: '90dvh' }}
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-neutral-200 px-4 py-3 dark:border-neutral-800">
          <div>
            <h2 id="split-project-title" className="text-sm font-semibold text-neutral-950 dark:text-white">
              Import a whole project document
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
              Upload one Word file. It is split into chapters and preliminary pages for you to review.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={importing}
            aria-label="Close import dialog"
            className="rounded-full p-1 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-neutral-900 dark:hover:text-white"
          >
            <LuX className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4">
          {!sections.length && !result ? (
            <div className="rounded-2xl border border-dashed border-neutral-300 px-5 py-8 text-center dark:border-neutral-700">
              {parsing ? (
                <LuLoader className="mx-auto h-8 w-8 animate-spin text-neutral-400" />
              ) : (
                <LuBookOpen className="mx-auto h-8 w-8 text-neutral-400" />
              )}
              <p className="mt-3 text-sm font-medium text-neutral-900 dark:text-white">
                {parsing
                  ? `Reading ${fileName || 'your document'}…`
                  : 'Choose the document'}
              </p>
              {parsing && fileName ? (
                <p className="mx-auto mt-1 max-w-sm text-[11px] text-neutral-500 dark:text-neutral-400">
                  {fileSize ? `${formatMb(fileSize)} · ` : ''}large files take a few seconds.
                </p>
              ) : null}
              <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
                A .docx with the preliminary pages, chapters 1–5, and references is best.
                Saved .txt and .md files work too.
              </p>
              {/* The gate is the file size. State it before the picker opens so a
                  rejection is never the first time the student learns it. */}
              <p className="mx-auto mt-3 text-xs font-medium text-neutral-700 dark:text-neutral-300">
                {UPLOAD_SIZE_HINT}
              </p>
              <p className="mx-auto mt-1 max-w-sm text-[11px] leading-relaxed text-neutral-500 dark:text-neutral-400">
                {FULL_PROJECT_HINT} The file is read in your browser and is not stored, but a
                file with many photos can be slow to open.
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={busy}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-neutral-950 px-4 py-2 text-xs font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
              >
                <LuUpload className="h-3.5 w-3.5" />
                Choose file
              </button>
              <p className="mt-3 text-[11px] text-neutral-400 dark:text-neutral-500">
                Pictures and scanned pages are not read. Each picture is left in place as a bold
                &quot;[Image not imported: ...]&quot; line, with its caption when the document has one.
              </p>
            </div>
          ) : null}

          <input
            ref={fileInputRef}
            type="file"
            accept=".docx,.txt,.md,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
            className="hidden"
            onChange={handleFilePick}
          />

          {result ? (
            <div className="rounded-2xl bg-emerald-50 px-4 py-6 text-center dark:bg-emerald-950/40">
              <LuCheck className="mx-auto h-8 w-8 text-emerald-600 dark:text-emerald-300" />
              <p className="mt-3 text-sm font-medium text-emerald-900 dark:text-emerald-100">
                Import complete
              </p>
              <p className="mt-1 text-xs text-emerald-800 dark:text-emerald-200">
                Saved {importedSummary(result) || 'your document'} to this project.
              </p>
              <p className="mt-1 text-[11px] text-emerald-700 dark:text-emerald-300">
                Chapters and pages that were already saved were replaced by the versions in this file.
              </p>
            </div>
          ) : null}

          {sections.length && !result ? (
            <div className="space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-xs text-neutral-600 dark:text-neutral-400">
                  {fileName ? (
                    <span className="font-medium text-neutral-900 dark:text-white">{fileName}</span>
                  ) : null}
                  <span className="ml-1">
                    {fileSize ? `${formatMb(fileSize)} · ` : ''}
                    {sections.length} section{sections.length === 1 ? '' : 's'} found · {readyCount} mapped
                    {imageCount ? ` · ${imageCount} image placeholder${imageCount === 1 ? '' : 's'}` : ''}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={resetFile}
                  disabled={busy}
                  className="text-[11px] font-medium text-neutral-600 underline-offset-2 transition hover:text-neutral-950 hover:underline disabled:opacity-40 dark:text-neutral-400 dark:hover:text-white"
                >
                  Choose a different file
                </button>
              </div>

              {sections.map((section) => (
                <div
                  key={section.id}
                  className="rounded-2xl border border-neutral-200 px-3 py-2.5 dark:border-neutral-800"
                >
                  <div className="flex flex-wrap items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-neutral-900 dark:text-white">
                        {section.heading || 'Opening text'}
                      </p>
                      <p className="mt-0.5 text-[11px] text-neutral-500 dark:text-neutral-400">
                        {formatChars(section.chars)} characters
                        {section.target.type !== 'skip' ? ` · ${targetLabel(section.target)}` : ''}
                      </p>
                    </div>
                    <select
                      value={targetToValue(section.target)}
                      onChange={(event) => changeTarget(section.id, event.target.value)}
                      disabled={busy}
                      aria-label={`Import target for ${section.heading || 'opening text'}`}
                      className="max-w-full rounded-xl border border-neutral-300 bg-white px-2.5 py-1.5 text-[11px] text-neutral-900 outline-none focus:border-neutral-500 disabled:opacity-60 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
                    >
                      {IMPORT_TARGET_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <PreviewText content={section.content} />
                </div>
              ))}
            </div>
          ) : null}

          {warnings.length && !result ? (
            <ul className="mt-3 space-y-1 rounded-xl bg-amber-50 px-3 py-2 text-[11px] text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
              {warnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
          ) : null}

          {errors.length ? (
            <ul className="mt-3 space-y-1 rounded-xl bg-red-50 px-3 py-2 text-[11px] text-red-700 dark:bg-red-950/40 dark:text-red-200">
              {errors.map((issue) => (
                <li key={issue}>{issue}</li>
              ))}
            </ul>
          ) : null}

          {error ? (
            <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700 dark:bg-red-950/40 dark:text-red-200">
              {error}
            </p>
          ) : null}
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-neutral-200 px-4 py-3 dark:border-neutral-800">
          {sections.length && !result ? (
            <p className="mr-auto min-w-0 text-[11px] text-neutral-500 dark:text-neutral-400">
              {selected > 0
                ? `${selected} section${selected === 1 ? '' : 's'} will be saved`
                : 'Nothing selected yet'}
            </p>
          ) : null}
          {result ? (
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-neutral-950 px-4 py-2 text-xs font-medium text-white transition hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
            >
              Done
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onClose}
                disabled={importing}
                className="shrink-0 whitespace-nowrap rounded-full border border-neutral-300 px-4 py-2 text-xs text-neutral-700 transition hover:border-neutral-950 disabled:cursor-not-allowed disabled:opacity-40 dark:border-neutral-700 dark:text-neutral-300 dark:hover:border-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleImport}
                disabled={!canImport}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-neutral-950 px-4 py-2 text-xs font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
              >
                {importing ? <LuLoader className="h-3.5 w-3.5 animate-spin" /> : null}
                {importing ? 'Importing…' : 'Import selected'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SplitProjectModal;
