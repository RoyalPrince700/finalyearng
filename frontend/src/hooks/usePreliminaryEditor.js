import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { aiAPI, projectAPI } from '../api/api';
import { AUTOSAVE_DELAY } from '../constants/editProject';
import { MAX_PAGE_CHARS, MIN_PAGE_CHARS } from '../constants/savedContent';
import { formatChars } from '../constants/uploadLimits';
import { readQuotaError } from '../utils/aiQuota';
import { extractChapterText } from '../utils/chapterFileText';
import { handleDownloadDocxPages, resolveProjectDownloadName } from '../utils/downloadUtils';
import {
  buildSavedPages,
  pageNamedInMessage,
  parsePageParam,
  preliminaryOrderOf,
  preliminaryPath,
  readLastPage,
  rememberPage,
  storedPageContent,
  wantsPageRegeneration,
  wordCountOf,
} from '../utils/editProject';
import { PRELIMINARY_BY_KEY, PRELIMINARY_PAGES } from '../utils/preliminaryPages';

/**
 * Everything that edits one preliminary page: the draft in the editor,
 * autosave and manual saves, file upload, regeneration, Word download, and the
 * page chat. A page save can never be written into a chapter (or vice versa).
 */
export default function usePreliminaryEditor({
  project,
  setProject,
  projectRef,
  loading,
  emailLocked,
  isPreliminaryRoute,
  activePageKey,
  setActivePageKey,
  pageDraftText,
  setPageDraftText,
  setStatusNote,
  setError,
  pushCardUpdate,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  // The editor owns /edit-project/*, so the open page comes from the path.
  const pageMatch = location.pathname.match(/^\/edit-project\/preliminary\/([^/]+)\/?$/);
  const pageParam = pageMatch ? pageMatch[1] : undefined;

  const [savingPage, setSavingPage] = useState(false);
  const [readingFile, setReadingFile] = useState(false);
  // idle | saving | saved | error for the preliminary editor
  const [pageAutoSaveState, setPageAutoSaveState] = useState('idle');

  const pageDraftRef = useRef(pageDraftText);
  const pageDraftCacheRef = useRef({});
  const pageSaveQueueRef = useRef(Promise.resolve());
  // Pending debounced autosave, so regeneration can cancel it instead of letting
  // an old draft land on top of the freshly generated page.
  const pageAutosaveTimerRef = useRef(null);
  const regeneratingPageRef = useRef(false);
  const activePageRef = useRef(activePageKey);
  const pageDraftKeyRef = useRef(activePageKey);

  useEffect(() => {
    pageDraftRef.current = pageDraftText;
  }, [pageDraftText]);

  useEffect(() => {
    activePageRef.current = activePageKey;
  }, [activePageKey]);

  const loadPage = useCallback((loaded, startPage) => {
    setActivePageKey(startPage);
    pageDraftKeyRef.current = startPage;
    setPageDraftText(storedPageContent(loaded, startPage));
  }, [setActivePageKey, setPageDraftText]);

  const savedPages = useMemo(() => buildSavedPages(project), [project]);

  const activePageMeta = PRELIMINARY_BY_KEY[activePageKey] || PRELIMINARY_PAGES[0];
  const activePageSaved = savedPages[activePageKey] || { saved: false, wordCount: 0, content: '' };
  const hasUnsavedPage =
    String(pageDraftText || '').trim() !== String(activePageSaved.content || '').trim();
  const savedPageCount = PRELIMINARY_PAGES.filter((page) => savedPages[page.key]?.saved).length;

  const queuePageSave = useCallback((task) => {
    const next = pageSaveQueueRef.current.catch(() => {}).then(task);
    pageSaveQueueRef.current = next.catch(() => {});
    return next;
  }, []);

  /**
   * Write one preliminary page to the project. This is the single save path for
   * manual edits, autosave, page switches, and uploads.
   */
  const persistPage = useCallback(async (content, key, { silent = false } = {}) => {
    const projectId = projectRef.current?._id;
    if (!projectId) return null;
    const cleaned = String(content || '').replace(/\u0000/g, '').trim();

    if (cleaned.length < MIN_PAGE_CHARS) {
      if (!silent) {
        setError('Type or paste the page text first. A page needs at least a short paragraph.');
      }
      return null;
    }
    if (cleaned.length > MAX_PAGE_CHARS) {
      setError(
        `${PRELIMINARY_BY_KEY[key]?.label || 'That page'} holds ${formatChars(cleaned.length)} `
        + `characters of text, but one page stores up to ${formatChars(MAX_PAGE_CHARS)}. `
        + 'Trim it, then save again.'
      );
      return null;
    }

    if (storedPageContent(projectRef.current, key) === cleaned) {
      setPageAutoSaveState('saved');
      if (!silent) setStatusNote(`${PRELIMINARY_BY_KEY[key]?.label || 'Page'} is already saved.`);
      return { unchanged: true };
    }

    if (!silent) setSavingPage(true);
    setPageAutoSaveState('saving');
    if (!silent) {
      setError('');
      setStatusNote('');
    }

    try {
      const response = await projectAPI.savePreliminaryPage(projectId, key, cleaned);
      const payload = response.data?.data || {};
      const savedPage = payload.page
        || { key, label: PRELIMINARY_BY_KEY[key]?.label || key, content: cleaned };
      const pages = Array.isArray(payload.preliminaryPages)
        ? payload.preliminaryPages
        : [...(projectRef.current?.preliminaryPages || []).filter((page) => page.key !== key), savedPage];

      setProject((prev) => {
        if (!prev) return prev;
        const nextProject = { ...prev, preliminaryPages: pages };
        projectRef.current = nextProject;
        return nextProject;
      });

      if (pageDraftCacheRef.current[key] === cleaned) {
        pageDraftCacheRef.current[key] = cleaned;
      }

      setPageAutoSaveState('saved');
      setStatusNote(
        `${PRELIMINARY_BY_KEY[key]?.label || 'Page'} saved${silent ? ' automatically' : ''} (${wordCountOf(cleaned)} words).`
      );
      // Keep an open Saved Content tab in step with this page.
      window.dispatchEvent(new CustomEvent('projectContentChanged'));
      return savedPage;
    } catch (saveError) {
      console.error('Failed to save preliminary page:', saveError);
      setPageAutoSaveState('error');
      setError(
        saveError.response?.data?.message
          || `Could not save ${PRELIMINARY_BY_KEY[key]?.label || 'that page'}. Check your connection and try again.`
      );
      return null;
    } finally {
      if (!silent) setSavingPage(false);
    }
  }, [projectRef, setError, setProject, setStatusNote]);

  /** Save the page in the editor if it differs from the stored copy. */
  const flushPageSave = useCallback(async (
    key = activePageKey,
    content = pageDraftRef.current
  ) => {
    const cleaned = String(content || '').trim();
    if (cleaned.length < MIN_PAGE_CHARS) {
      await pageSaveQueueRef.current.catch(() => {});
      return 'skipped';
    }
    if (storedPageContent(projectRef.current, key) === cleaned) {
      await pageSaveQueueRef.current.catch(() => {});
      return 'unchanged';
    }
    const saved = await queuePageSave(() => persistPage(content, key, { silent: true }));
    return saved ? 'saved' : 'failed';
  }, [activePageKey, persistPage, queuePageSave]);

  const draftForPage = useCallback((key) => {
    const cached = pageDraftCacheRef.current[key];
    if (typeof cached === 'string') return cached;
    return storedPageContent(projectRef.current, key);
  }, [projectRef]);

  const flushActivePage = useCallback(
    () => flushPageSave(activePageRef.current, draftForPage(activePageRef.current)),
    [draftForPage, flushPageSave]
  );

  const handleDraftChange = useCallback((next) => {
    pageDraftCacheRef.current[activePageKey] = next;
    setPageDraftText(next);
  }, [activePageKey, setPageDraftText]);

  const handleDraftBlur = useCallback((value) => {
    pageDraftCacheRef.current[activePageKey] = value;
    flushPageSave(activePageKey, value);
  }, [activePageKey, flushPageSave]);

  const handleFilePick = useCallback(async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!isPreliminaryRoute) return;

    setReadingFile(true);
    setError('');
    setStatusNote('');
    try {
      const text = await extractChapterText(file);
      const key = activePageRef.current;
      const label = PRELIMINARY_BY_KEY[key]?.label || 'A preliminary page';
      if (text.length > MAX_PAGE_CHARS) {
        throw new Error(
          `That file is ${formatChars(text.length)} characters of text; ${label} stores up to `
          + `${formatChars(MAX_PAGE_CHARS)}. Trim the file, then upload it again.`
        );
      }
      pageDraftCacheRef.current[key] = text;
      setPageDraftText(text);
      setStatusNote(`Loaded ${file.name}. ${label} will save automatically.`);
    } catch (fileError) {
      setError(fileError.message || 'Could not read that file.');
    } finally {
      setReadingFile(false);
    }
  }, [isPreliminaryRoute, setError, setPageDraftText, setStatusNote]);

  // Download exactly what is in the preliminary editor (including unsaved edits).
  const exportPageContent = useCallback(() => {
    const key = activePageRef.current;
    const raw = draftForPage(key);
    if (String(raw || '').trim().length >= MIN_PAGE_CHARS) return String(raw || '').trim();
    return storedPageContent(projectRef.current, key);
  }, [draftForPage, projectRef]);

  // The preliminary editor downloads every saved page as one Word file, so the
  // student never has to pick pages or press a second "all pages" button. Any
  // text still in the editor is saved first so the file matches the screen.
  const downloadPreliminaryPages = async () => {
    const key = activePageRef.current;
    const draft = draftForPage(key);
    setError('');
    if (String(draft || '').trim().length >= MIN_PAGE_CHARS) {
      const flushResult = await flushPageSave(key, draft);
      if (flushResult === 'failed') {
        setError('Could not save the page in the editor, so nothing was downloaded. Check your connection and try again.');
        return;
      }
    }

    const pages = [...(projectRef.current?.preliminaryPages || [])]
      .filter((page) => String(page?.content || '').trim().length >= MIN_PAGE_CHARS)
      .sort((left, right) =>
        preliminaryOrderOf(left.key) - preliminaryOrderOf(right.key)
        || (left.order || 0) - (right.order || 0)
      );
    if (!pages.length) {
      setError('Save at least one preliminary page before downloading.');
      return;
    }

    const name =
      resolveProjectDownloadName(projectRef.current?.topic, projectRef.current?.title) ||
      'finalyearng';
    await handleDownloadDocxPages(pages, `${name}-Preliminary-Pages`);
    setStatusNote(
      `Downloaded ${pages.length} preliminary page${pages.length === 1 ? '' : 's'} as one Word (.docx) document.`
    );
  };

  // Autosave a preliminary page the same way as a chapter.
  useEffect(() => {
    if (!isPreliminaryRoute) return undefined;
    if (loading || emailLocked || !project?._id) return undefined;
    if (pageDraftKeyRef.current !== activePageKey) return undefined;
    // A regeneration is in flight; do not race it with an older draft.
    if (regeneratingPageRef.current) return undefined;

    const cached = pageDraftCacheRef.current[activePageKey];
    const text = typeof cached === 'string' ? cached : pageDraftText;
    const cleaned = String(text || '').trim();
    if (cleaned.length < MIN_PAGE_CHARS) return undefined;
    if (cleaned === storedPageContent(project, activePageKey)) return undefined;

    const timer = setTimeout(() => {
      pageAutosaveTimerRef.current = null;
      queuePageSave(() => persistPage(text, activePageKey, { silent: true }));
    }, AUTOSAVE_DELAY);
    pageAutosaveTimerRef.current = timer;

    return () => {
      clearTimeout(timer);
      if (pageAutosaveTimerRef.current === timer) pageAutosaveTimerRef.current = null;
    };
  }, [
    pageDraftText,
    activePageKey,
    project,
    loading,
    emailLocked,
    isPreliminaryRoute,
    persistPage,
    queuePageSave,
  ]);

  // Best-effort save when the tab is hidden or closed mid-edit.
  useEffect(() => {
    const flushLatest = () => {
      if (!isPreliminaryRoute) return;
      if (pageDraftKeyRef.current !== activePageRef.current) return;
      flushPageSave(activePageRef.current, draftForPage(activePageRef.current));
    };
    const flushOnUnload = () => {
      flushLatest();
    };
    const flushWhenHidden = () => {
      if (document.visibilityState === 'hidden') flushLatest();
    };
    window.addEventListener('beforeunload', flushOnUnload);
    document.addEventListener('visibilitychange', flushWhenHidden);
    return () => {
      window.removeEventListener('beforeunload', flushOnUnload);
      document.removeEventListener('visibilitychange', flushWhenHidden);
    };
  }, [draftForPage, flushPageSave, isPreliminaryRoute]);

  // Swap in the stored page text when a different preliminary page is opened.
  useEffect(() => {
    if (!project) return;
    if (!isPreliminaryRoute) return;
    const cached = pageDraftCacheRef.current[activePageKey];
    pageDraftKeyRef.current = activePageKey;
    rememberPage(activePageKey);
    setPageDraftText(
      typeof cached === 'string' ? cached : storedPageContent(project, activePageKey)
    );
    // Only reload the editor when the selected page changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePageKey]);

  // The URL also decides which preliminary page is open. Switching saves the
  // page being left first, so a page edit cannot leak into another page.
  useEffect(() => {
    if (!isPreliminaryRoute) return;
    if (pageParam === undefined) {
      // /edit-project/preliminary has no page key; give it the canonical one.
      navigate(preliminaryPath(activePageKey), { replace: true });
      return;
    }
    const next = parsePageParam(pageParam);
    // A bad page key is corrected by the project load (canonical URL).
    if (!next) return;
    if (next === activePageKey) return;

    const previous = activePageKey;
    const cached = pageDraftCacheRef.current[previous];
    flushPageSave(previous, typeof cached === 'string' ? cached : pageDraftRef.current);

    setActivePageKey(next);
    setPageAutoSaveState('idle');
    setStatusNote('');
    setError('');
  }, [
    pageParam,
    activePageKey,
    isPreliminaryRoute,
    flushPageSave,
    navigate,
    setActivePageKey,
    setError,
    setStatusNote,
  ]);

  /**
   * Merge a freshly pulled project into the editor without another round trip.
   * The open page's draft only changes when the student has not typed into it.
   * `previous` is the project as it looked before the pull.
   */
  const applySyncedProject = useCallback((refreshed, previous = projectRef.current || {}) => {
    setProject(refreshed);
    projectRef.current = refreshed;

    const key = activePageRef.current;
    const before = storedPageContent(previous, key);
    const after = storedPageContent(refreshed, key);
    const untouched = String(pageDraftRef.current || '').trim()
      === String(before || '').trim();
    if (after && after !== before && untouched) {
      pageDraftCacheRef.current[key] = after;
      setPageDraftText(after);
      setPageAutoSaveState('saved');
      setStatusNote('Saved content was updated for this page.');
    } else if (!after && before && untouched) {
      // The saved page was removed and the project copy cleared, so drop the
      // stale draft instead of letting autosave bring it back.
      pageDraftCacheRef.current[key] = '';
      setPageDraftText('');
    }
  }, [projectRef, setPageDraftText, setProject, setStatusNote]);

  /** Re-sync Saved content into an open page the student has not touched. */
  const syncSavedPage = useCallback(async () => {
    if (!isPreliminaryRoute) return;
    const projectId = projectRef.current?._id;
    if (!projectId) return;
    try {
      const previous = projectRef.current || {};
      const response = await projectAPI.syncSavedContent(projectId);
      const refreshed = response.data?.data;
      if (!refreshed) return;
      applySyncedProject(refreshed, previous);
    } catch (syncError) {
      console.error('Failed to re-sync saved content:', syncError);
    }
  }, [applySyncedProject, isPreliminaryRoute, projectRef]);

  useEffect(() => {
    const handleSavedContentChange = () => {
      syncSavedPage();
    };
    window.addEventListener('savedContentChanged', handleSavedContentChange);
    return () => {
      window.removeEventListener('savedContentChanged', handleSavedContentChange);
    };
  }, [syncSavedPage]);

  /** Replace page drafts after a whole document was imported. */
  const applyImportedProject = useCallback((refreshed, payload) => {
    (payload.preliminaryPages || []).forEach(({ key }) => {
      const content = storedPageContent(refreshed, key);
      pageDraftCacheRef.current[key] = content;
      if (activePageRef.current === key) setPageDraftText(content);
    });
    setPageAutoSaveState('saved');
  }, [setPageDraftText]);

  /**
   * Ask the backend to write a fresh version of one page and load it into the
   * editor. The backend already stored it, so the editor text is re-read from
   * the refreshed project rather than patched from the chat reply.
   */
  const regeneratePage = useCallback(async (key) => {
    const projectId = projectRef.current?._id;
    if (!projectId) return 'Save your project topic first, then I can write this page.';
    const label = PRELIMINARY_BY_KEY[key]?.label || 'page';

    // Cancel a pending autosave and let any save already in flight finish, so an
    // older draft cannot overwrite the page that is about to be generated.
    if (pageAutosaveTimerRef.current) {
      clearTimeout(pageAutosaveTimerRef.current);
      pageAutosaveTimerRef.current = null;
    }
    regeneratingPageRef.current = true;
    setSavingPage(true);
    setError('');
    try {
      await pageSaveQueueRef.current.catch(() => {});
      await aiAPI.generatePreliminaryPage({ projectId, page: key });
      const response = await projectAPI.getProject(projectId);
      const refreshed = response.data?.data;
      const content = storedPageContent(refreshed, key);
      if (refreshed) {
        setProject((prev) => {
          const nextProject = { ...(prev || {}), ...refreshed };
          projectRef.current = nextProject;
          return nextProject;
        });
      }
      pageDraftCacheRef.current[key] = content;
      if (activePageRef.current === key) setPageDraftText(content);
      setPageAutoSaveState('saved');
      setStatusNote(`${label} regenerated. Review it, then edit or download.`);
      pushCardUpdate(
        `${label} regenerated (${wordCountOf(content)} words). Your previous version of this page was replaced.`,
        'ok'
      );
      return { content: '', hidden: true };
    } catch (regenerateError) {
      console.error('Failed to regenerate preliminary page:', regenerateError);
      const quotaError = readQuotaError(regenerateError);
      const message =
        quotaError?.message
        || regenerateError.response?.data?.message
        || `Could not regenerate ${label}.`;
      setError(message);
      pushCardUpdate(message, 'error');
      return { content: '', hidden: true };
    } finally {
      regeneratingPageRef.current = false;
      setSavingPage(false);
    }
  }, [projectRef, pushCardUpdate, setError, setPageDraftText, setProject, setStatusNote]);

  // Chat in the preliminary editor. Manual editing is the main path; the chat
  // offers regeneration, and never silently overwrites a page with unsaved edits.
  const handlePreliminaryChat = async (thread) => {
    const latest = [...(thread || [])].reverse().find((item) => item.role === 'user');
    const message = String(latest?.content || '').trim();
    if (!message) return 'Tell me what to do with this page.';
    const key = activePageRef.current;
    const label = PRELIMINARY_BY_KEY[key]?.label || 'this page';

    if (!wantsPageRegeneration(message)) {
      return `You can edit ${label} directly in the editor — changes save automatically. Say "regenerate" if you want the AI to write a fresh version of this page.`;
    }

    const named = pageNamedInMessage(message);
    if (named && named !== key) {
      const namedLabel = PRELIMINARY_BY_KEY[named]?.label || 'that page';
      return `You are editing ${label}. Open ${namedLabel} from the preliminary list to regenerate it, so this page is not replaced by mistake.`;
    }

    if (String(draftForPage(key) || '').trim().length >= MIN_PAGE_CHARS) {
      const flushResult = await flushPageSave(key, draftForPage(key));
      if (flushResult === 'failed') {
        pushCardUpdate(
          `Your latest ${label} edits could not be saved, so the page was not regenerated. Check your connection and try again.`,
          'error'
        );
        return { content: '', hidden: true };
      }
    }

    return regeneratePage(key);
  };

  return {
    activePageMeta,
    activePageSaved,
    hasUnsavedPage,
    savedPages,
    savedPageCount,
    savingPage,
    readingFile,
    pageAutoSaveState,
    loadPage,
    applySyncedProject,
    handleDraftChange,
    handleDraftBlur,
    flushPageSave,
    flushActivePage,
    draftForPage,
    handleFilePick,
    exportPageContent,
    downloadPreliminaryPages,
    regeneratePage,
    handlePreliminaryChat,
    applyImportedProject,
  };
}
