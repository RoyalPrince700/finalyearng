import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { aiAPI, projectAPI } from '../api/api';
import { AUTOSAVE_DELAY, CHAPTER_META } from '../constants/editProject';
import { MAX_CHAPTER_CHARS, MIN_CHAPTER_CHARS } from '../constants/savedContent';
import { formatChars } from '../constants/uploadLimits';
import { readQuotaError } from '../utils/aiQuota';
import { noteQuestionnaireFromChapter } from '../utils/chapterFlow';
import {
  extractChapterText,
  normalizeChapterText,
} from '../utils/chapterFileText';
import {
  buildDownloadBasename,
  handleDownloadDocx,
  resolveProjectDownloadName,
} from '../utils/downloadUtils';
import {
  buildSavedChapters,
  chapterFromProject,
  chapterMentionIntent,
  chapterPath,
  isAffirmative,
  isNegative,
  mentionedChapterNumbers,
  parseChapterParam,
  readLastChapter,
  rememberChapter,
  wordCountOf,
} from '../utils/editProject';

/**
 * Everything that edits one chapter: the draft in the editor, autosave and
 * manual saves, file upload, Word download, and the chapter chat.
 *
 * The URL chapter is the source of truth; this hook never writes into a
 * different chapter than the one on screen.
 */
export default function useChapterEditor({
  project,
  setProject,
  projectRef,
  loading,
  emailLocked,
  isPreliminaryRoute,
  activeChapter,
  setActiveChapter,
  draftText,
  setDraftText,
  setStatusNote,
  setError,
  pushCardUpdate,
  setMessagesByChapter,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  // The editor owns /edit-project/*, so the open chapter comes from the path.
  const chapterMatch = location.pathname.match(/^\/edit-project\/chapter\/([^/]+)\/?$/);
  const chapterParam = chapterMatch ? chapterMatch[1] : undefined;

  const [savingChapter, setSavingChapter] = useState(false);
  const [readingFile, setReadingFile] = useState(false);
  // idle | saving | saved | error — drives the "Saved automatically" indicator
  const [autoSaveState, setAutoSaveState] = useState('idle');

  // Refs let the debounced autosave and the AI edit handler always read the
  // freshest editor text / project without waiting for a re-render.
  const draftRef = useRef(draftText);
  const saveQueueRef = useRef(Promise.resolve());
  // Latest editor text per chapter, so switching chapters (even before the
  // debounced save finishes) never swaps in an older stored version.
  const draftCacheRef = useRef({});
  // Chapter currently open, so a late AI reply cannot write into another chapter.
  const activeChapterRef = useRef(activeChapter);
  // Which chapter's text is currently loaded in the textarea. Guards the
  // autosave against the one render where the URL changed but the text has not
  // been swapped yet.
  const draftChapterRef = useRef(activeChapter);

  useEffect(() => {
    draftRef.current = draftText;
  }, [draftText]);

  useEffect(() => {
    activeChapterRef.current = activeChapter;
  }, [activeChapter]);

  const loadChapter = useCallback((loaded, start) => {
    setActiveChapter(start);
    draftChapterRef.current = start;
    setDraftText(String(chapterFromProject(loaded, start)?.content || ''));
  }, [setActiveChapter, setDraftText]);

  const savedChapters = useMemo(() => buildSavedChapters(project), [project]);

  const activeMeta = CHAPTER_META.find((item) => item.number === activeChapter) || CHAPTER_META[0];
  const activeSaved = savedChapters[activeChapter];
  const hasUnsavedDraft =
    normalizeChapterText(draftText) !== normalizeChapterText(activeSaved?.content);

  // Serialize saves so an autosave cannot land after (and overwrite) a newer save.
  const queueSave = useCallback((task) => {
    const next = saveQueueRef.current.catch(() => {}).then(task);
    saveQueueRef.current = next.catch(() => {});
    return next;
  }, []);

  /**
   * Write one chapter's text to the project. This is the single save path used
   * by manual saves, autosave, chapter switches, and AI edits.
   */
  const persistChapter = useCallback(async (content, number, { silent = false } = {}) => {
    const projectId = projectRef.current?._id;
    if (!projectId) return null;
    const cleaned = normalizeChapterText(content);

    if (cleaned.length < MIN_CHAPTER_CHARS) {
      if (!silent) {
        setError('Paste or upload the chapter text first. A chapter needs at least a short paragraph.');
      }
      return null;
    }
    if (cleaned.length > MAX_CHAPTER_CHARS) {
      // Storage cap, not an upload cap: the text is too much for one chapter
      // even though the file that produced it was an acceptable size.
      setError(
        `This chapter holds ${formatChars(cleaned.length)} characters of text, but one chapter `
        + `stores up to ${formatChars(MAX_CHAPTER_CHARS)}. Split it into two chapters, or upload `
        + 'the whole document with "Import full project".'
      );
      return null;
    }

    const current = chapterFromProject(projectRef.current, number);
    if (normalizeChapterText(current?.content) === cleaned) {
      // Already stored — nothing to send.
      setAutoSaveState('saved');
      if (!silent) setStatusNote(`Chapter ${number} is already saved (${wordCountOf(cleaned)} words).`);
      return { unchanged: true };
    }

    if (!silent) setSavingChapter(true);
    setAutoSaveState('saving');
    if (!silent) {
      setError('');
      setStatusNote('');
    }

    try {
      const response = await projectAPI.importChapter(projectId, {
        chapterNumber: number,
        content: cleaned,
      });
      const payload = response.data?.data || {};
      const nextChapter = payload.chapter
        ? { ...payload.chapter, chapterNumber: number }
        : { chapterNumber: number, content: cleaned, wordCount: wordCountOf(cleaned) };

      setProject((prev) => {
        if (!prev) return prev;
        const chapters = [...(prev.chapters || [])];
        const index = chapters.findIndex((item) => Number(item.chapterNumber) === number);
        if (index >= 0) chapters[index] = { ...chapters[index], ...nextChapter };
        else chapters.push(nextChapter);
        const nextProject = {
          ...prev,
          chapters,
          source: payload.source || 'imported',
          totalWordCount: payload.totalWordCount ?? prev.totalWordCount,
          ...(payload.chapter1Summary ? { chapter1Summary: payload.chapter1Summary } : {}),
        };
        // Keep the ref in sync immediately so a queued save does not re-send
        // the same chapter before React commits this update.
        projectRef.current = nextProject;
        return nextProject;
      });

      if (payload.questionnaire) {
        noteQuestionnaireFromChapter({ chapterNumber: 3, questionnaire: payload.questionnaire });
      }

      // Only refresh the cache if it still holds the text that was just saved,
      // so typing that happened during the request is not overwritten.
      if (normalizeChapterText(draftCacheRef.current[number]) === cleaned) {
        draftCacheRef.current[number] = cleaned;
      }

      setAutoSaveState('saved');
      setStatusNote(
        `Chapter ${number} saved${silent ? ' automatically' : ''} (${nextChapter.wordCount || wordCountOf(cleaned)} words).`
      );
      // The chapter was just mirrored into Saved content on the server, so an
      // open Saved Content tab can refresh without a full reload.
      window.dispatchEvent(new CustomEvent('projectContentChanged'));
      return payload;
    } catch (saveError) {
      console.error('Failed to save chapter:', saveError);
      setAutoSaveState('error');
      setError(
        saveError.response?.data?.message
          || `Could not save Chapter ${number}. Check your connection and try again.`
      );
      return null;
    } finally {
      if (!silent) setSavingChapter(false);
    }
  }, [projectRef, setError, setProject, setStatusNote]);

  /**
   * Save the latest editor text if it differs from the stored chapter.
   * Returns 'unchanged' | 'saved' | 'failed' | 'skipped'.
   */
  const flushChapterSave = useCallback(async (
    number = activeChapter,
    content = draftRef.current
  ) => {
    const cleaned = normalizeChapterText(content);
    if (cleaned.length < MIN_CHAPTER_CHARS) {
      await saveQueueRef.current.catch(() => {});
      return 'skipped';
    }
    const current = chapterFromProject(projectRef.current, number);
    if (normalizeChapterText(current?.content) === cleaned) {
      await saveQueueRef.current.catch(() => {});
      return 'unchanged';
    }
    const payload = await queueSave(() => persistChapter(content, number, { silent: true }));
    return payload ? 'saved' : 'failed';
  }, [activeChapter, persistChapter, queueSave]);

  /**
   * The editor text for one chapter, never another chapter's text.
   * Prefers the in-memory draft, then the stored chapter.
   */
  const draftForChapter = useCallback((number) => {
    const cached = draftCacheRef.current[number];
    if (typeof cached === 'string') return cached;
    return String(chapterFromProject(projectRef.current, number)?.content || '');
  }, [projectRef]);

  const flushActiveChapter = useCallback(
    () => flushChapterSave(activeChapterRef.current, draftForChapter(activeChapterRef.current)),
    [draftForChapter, flushChapterSave]
  );

  const handleDraftChange = useCallback((next) => {
    draftCacheRef.current[activeChapter] = next;
    setDraftText(next);
  }, [activeChapter, setDraftText]);

  const handleDraftBlur = useCallback((value) => {
    draftCacheRef.current[activeChapter] = value;
    flushChapterSave(activeChapter, value);
  }, [activeChapter, flushChapterSave]);

  const handleFilePick = useCallback(async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (isPreliminaryRoute) return;

    setReadingFile(true);
    setError('');
    setStatusNote('');
    try {
      const text = await extractChapterText(file);
      draftCacheRef.current[activeChapter] = text;
      setDraftText(text);
      setStatusNote(`Loaded ${file.name}. Chapter ${activeChapter} will save automatically.`);
    } catch (fileError) {
      setError(fileError.message || 'Could not read that file.');
    } finally {
      setReadingFile(false);
    }
  }, [activeChapter, isPreliminaryRoute, setDraftText, setError, setStatusNote]);

  // Download exactly what is in the editor for this chapter URL (including
  // unsaved edits), never a truncated AI reply and never another chapter.
  const exportContentForMessage = useCallback(() => {
    const raw = draftForChapter(activeChapterRef.current);
    if (normalizeChapterText(raw).length >= MIN_CHAPTER_CHARS) {
      return String(raw || '').trim();
    }
    return String(
      chapterFromProject(projectRef.current, activeChapterRef.current)?.content || ''
    ).trim();
  }, [draftForChapter, projectRef]);

  const downloadChapterDraft = () => {
    const chapterNumber = activeChapterRef.current;
    const content = String(draftForChapter(chapterNumber) || '').trim();
    if (content.length < MIN_CHAPTER_CHARS) {
      setError('Add chapter text in the editor before downloading.');
      return;
    }

    const basename = buildDownloadBasename({
      projectName:
        resolveProjectDownloadName(project?.topic, project?.title) ||
        `Chapter-${chapterNumber}`,
      chapterNumber,
      fallback: `Chapter-${chapterNumber}`,
    });

    // Keep the stored copy in sync with what was downloaded.
    flushChapterSave(chapterNumber, content);
    handleDownloadDocx(content, basename);
    setStatusNote(`Chapter ${chapterNumber} downloaded as Word (.docx).`);
  };

  // Autosave every manual edit, even if the user never presses "Update chapter".
  useEffect(() => {
    if (isPreliminaryRoute) return undefined;
    if (loading || emailLocked || !project?._id) return undefined;
    // Only ever save text that belongs to the chapter in the URL.
    if (draftChapterRef.current !== activeChapter) return undefined;

    const cached = draftCacheRef.current[activeChapter];
    const text = typeof cached === 'string' ? cached : draftText;
    const cleaned = normalizeChapterText(text);
    if (cleaned.length < MIN_CHAPTER_CHARS) return undefined;

    const stored = normalizeChapterText(chapterFromProject(project, activeChapter)?.content);
    if (cleaned === stored) return undefined;

    const timer = setTimeout(() => {
      queueSave(() => persistChapter(text, activeChapter, { silent: true }));
    }, AUTOSAVE_DELAY);

    return () => clearTimeout(timer);
  }, [
    draftText,
    activeChapter,
    project,
    loading,
    emailLocked,
    isPreliminaryRoute,
    persistChapter,
    queueSave,
  ]);

  // Best-effort save when the tab is hidden or closed mid-edit.
  useEffect(() => {
    const flushLatest = () => {
      if (isPreliminaryRoute) return;
      if (draftChapterRef.current !== activeChapter) return;
      flushChapterSave(activeChapter, draftForChapter(activeChapter));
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
  }, [activeChapter, draftForChapter, flushChapterSave, isPreliminaryRoute]);

  // Swap in the stored text when the URL opens a different chapter.
  useEffect(() => {
    if (!project) return;
    if (isPreliminaryRoute) return;
    const cached = draftCacheRef.current[activeChapter];
    draftChapterRef.current = activeChapter;
    rememberChapter(activeChapter);
    setDraftText(
      typeof cached === 'string'
        ? cached
        : String(chapterFromProject(project, activeChapter)?.content || '')
    );
    // Only reload the editor when the selected chapter changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeChapter]);

  // The URL decides which chapter is open. Switching chapters saves the one
  // being left first, so nothing typed on another chapter can leak across.
  useEffect(() => {
    if (isPreliminaryRoute) return;
    if (chapterParam === undefined) return;
    const next = parseChapterParam(chapterParam);
    // A bad chapter number is corrected by the project load (canonical URL).
    if (!next) return;
    if (next === activeChapter) return;

    const previous = activeChapter;
    const cached = draftCacheRef.current[previous];
    flushChapterSave(previous, typeof cached === 'string' ? cached : draftRef.current);

    setActiveChapter(next);
    setAutoSaveState('idle');
    setStatusNote('');
    setError('');
  }, [
    chapterParam,
    activeChapter,
    isPreliminaryRoute,
    flushChapterSave,
    setActiveChapter,
    setError,
    setStatusNote,
  ]);

  /**
   * Merge a freshly pulled project into the editor without another round trip.
   * The open chapter's draft only changes when the student has not typed into
   * it, so a slow background pull cannot overwrite live typing.
   * `previous` is the project as it looked before the pull.
   */
  const applySyncedProject = useCallback((refreshed, previous = projectRef.current || {}) => {
    setProject(refreshed);
    projectRef.current = refreshed;

    const number = activeChapterRef.current;
    if (draftChapterRef.current !== number) return;
    const before = String(chapterFromProject(previous, number)?.content || '').trim();
    const after = String(chapterFromProject(refreshed, number)?.content || '').trim();
    if (after === before) return;
    // Do not clobber edits the student has typed but not saved yet.
    const untouched = String(draftRef.current || '').trim() === before;
    if (!after) {
      // The section was removed from Saved content and cleared from the
      // project; clear the stale draft so autosave cannot recreate it.
      if (untouched) {
        draftCacheRef.current[number] = '';
        setDraftText('');
      }
      return;
    }
    if (!untouched) return;

    draftCacheRef.current[number] = after;
    setDraftText(after);
    setAutoSaveState('saved');
    setStatusNote(`Saved content was updated for Chapter ${number}.`);
  }, [projectRef, setDraftText, setProject, setStatusNote]);

  /** Re-sync Saved content into an open chapter the student has not touched. */
  const syncSavedChapter = useCallback(async () => {
    if (isPreliminaryRoute) return;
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
      syncSavedChapter();
    };
    window.addEventListener('savedContentChanged', handleSavedContentChange);
    return () => {
      window.removeEventListener('savedContentChanged', handleSavedContentChange);
    };
  }, [syncSavedChapter]);

  /** Replace chapter drafts after a whole document was imported. */
  const applyImportedProject = useCallback((refreshed, payload) => {
    (payload.chapters || []).forEach(({ chapterNumber }) => {
      const number = Number(chapterNumber);
      const content = String(chapterFromProject(refreshed, number)?.content || '');
      draftCacheRef.current[number] = content;
      if (activeChapterRef.current === number) setDraftText(content);
    });
    setAutoSaveState('saved');
  }, [setDraftText]);

  /**
   * Apply one edit request to one exact chapter. Used for the chapter in the
   * URL and, after the user confirms, for the chapter they actually named.
   */
  const requestChapterRevision = useCallback(async (chapterNumber, message) => {
    const projectId = projectRef.current?._id;
    if (!projectId) return 'Save a chapter first, then tell me what to edit.';

    // Push whatever is currently in the editor to the server first. The AI
    // edits the stored chapter, so without this it would revise an older copy
    // and silently drop the manual edits on screen.
    const flushResult = await flushChapterSave(chapterNumber, draftForChapter(chapterNumber));
    if (flushResult === 'failed') {
      pushCardUpdate(
        'Your latest edits could not be saved, so the chapter was not changed. Check your connection and try again.',
        'error'
      );
      return { content: '', hidden: true };
    }

    try {
      const response = await aiAPI.reviseChapter({
        projectId,
        message,
        chapterNumber,
        strictChapter: true,
      });
      const data = response.data?.data || {};
      const reply = data.response || 'I could not apply that edit.';

      if (data.updated && data.chapter) {
        const number = Number(data.chapterNumber) || chapterNumber;
        setProject((prev) => {
          if (!prev) return prev;
          const chapters = [...(prev.chapters || [])];
          const index = chapters.findIndex((item) => Number(item.chapterNumber) === number);
          const nextChapter = {
            ...(index >= 0 ? chapters[index] : {}),
            ...data.chapter,
            chapterNumber: number,
          };
          if (index >= 0) chapters[index] = nextChapter;
          else chapters.push(nextChapter);
          const nextProject = {
            ...prev,
            chapters,
            totalWordCount: data.totalWordCount ?? prev.totalWordCount,
            ...(data.chapter1Summary ? { chapter1Summary: data.chapter1Summary } : {}),
          };
          projectRef.current = nextProject;
          return nextProject;
        });
        draftCacheRef.current[number] = String(data.chapter.content || '');
        // Only touch the editor if this chapter is still the one on screen.
        if (activeChapterRef.current === number) {
          // The server already persisted the AI edit, so this is the saved text.
          setDraftText(String(data.chapter.content || ''));
          setAutoSaveState('saved');
        }
        setStatusNote(`Chapter ${number} updated (${data.chapter.wordCount || wordCountOf(data.chapter.content)} words).`);
        pushCardUpdate(
          `Chapter ${number} updated (${data.chapter.wordCount || wordCountOf(data.chapter.content)} words). ${reply}`,
          'ok'
        );
      } else {
        // Nothing was written (e.g. the request needed no change); still report
        // it on the card so the outcome is not lost with the hidden reply.
        pushCardUpdate(`Chapter ${chapterNumber}: ${reply}`, 'ok');
      }

      noteQuestionnaireFromChapter({
        chapterNumber: data.chapterNumber,
        questionnaire: response.data?.questionnaire,
      });

      return { content: '', hidden: true };
    } catch (reviseError) {
      console.error('Failed to revise chapter:', reviseError);
      const quotaError = readQuotaError(reviseError);
      if (quotaError) throw reviseError;
      pushCardUpdate(
        reviseError.response?.data?.message || `Could not edit Chapter ${chapterNumber}. Try again.`,
        'error'
      );
      return { content: '', hidden: true };
    }
  }, [
    draftForChapter,
    flushChapterSave,
    projectRef,
    pushCardUpdate,
    setDraftText,
    setProject,
    setStatusNote,
  ]);

  // Move to the chapter the user actually meant, then apply the edit there.
  const switchChapterAndApply = async (targetChapter, message) => {
    const previous = activeChapterRef.current;

    if (targetChapter === previous) {
      return requestChapterRevision(targetChapter, message);
    }

    // Save the chapter being left before the page moves away from it.
    await flushChapterSave(previous, draftForChapter(previous));

    // Carry the request into the target chapter's thread, so the reply is
    // visible there instead of disappearing with the old page.
    setMessagesByChapter((prev) => ({
      ...prev,
      [targetChapter]: [
        ...(prev[targetChapter] || []),
        { role: 'user', content: message, timestamp: new Date(), chapterNumber: targetChapter },
      ],
    }));

    navigate(chapterPath(targetChapter));
    setStatusNote(`Switched to Chapter ${targetChapter}. Applying your edit…`);

    return requestChapterRevision(targetChapter, message);
  };

  // Keep the current chapter and, if the original request did not name another
  // chapter first, run it here.
  const stayOnChapter = (chapterNumber, originalMessage) => {
    if (mentionedChapterNumbers(originalMessage)[0] === chapterNumber) {
      return requestChapterRevision(chapterNumber, originalMessage);
    }
    setStatusNote(`Stayed on Chapter ${chapterNumber}. Nothing was changed.`);
    return `No problem — I kept you on Chapter ${chapterNumber}. Nothing was changed. Send the edit again for Chapter ${chapterNumber} without naming another chapter, and I will apply it here.`;
  };

  const handleEditChat = async (thread) => {
    const latest = [...(thread || [])].reverse().find((item) => item.role === 'user');
    const message = String(latest?.content || '').trim();
    if (!message) return 'Tell me what to edit.';

    // The URL decides which chapter is being edited on this page.
    const pageChapter = activeChapterRef.current;
    if (!projectRef.current?._id) return 'Save a chapter first, then tell me what to edit.';

    // The previous assistant turn may be a "did you mean Chapter X?" question.
    // Its options are stored on the message itself, so they still work after the
    // chapter pages remount.
    const lastAssistant = [...(thread || [])]
      .reverse()
      .find((item) => item.role === 'assistant' && !item.isError);
    const pending = lastAssistant?.chapterSwitchRequest;

    if (pending?.targetChapter && pending.message) {
      // "Use Chapter 1 as reference and edit Chapter 3" is the bridge option:
      // it keeps the original request and applies it here, with Chapter 1 sent
      // along as read-only context.
      if (/\bas\s+reference\b/i.test(message)) {
        return requestChapterRevision(pageChapter, pending.message);
      }
      if (isAffirmative(message)) {
        return switchChapterAndApply(pending.targetChapter, pending.message);
      }
      if (isNegative(message)) {
        return stayOnChapter(pageChapter, pending.message);
      }
    }

    // Strict context: this page owns the chapter in its URL, and the address
    // bar stays the source of truth for which chapter is written.
    //
    // Naming another chapter is not the same as asking to change it, though.
    // "Use my Chapter 1 objectives" is evidence and must go straight through;
    // only a message that points AT another chapter ("rewrite chapter 2") is
    // worth interrupting, and an unclear mention still asks first.
    const intent = chapterMentionIntent(message, pageChapter);
    const namedChapter = intent.target && intent.target !== pageChapter ? intent.target : null;

    if (namedChapter) {
      return {
        content: `You are on Chapter ${pageChapter} (${chapterPath(pageChapter)}), but your message asks to change Chapter ${namedChapter}. Did you mean Chapter ${namedChapter}?`,
        clarifyOptions: [
          { label: `Switch to Chapter ${namedChapter}` },
          { label: `Keep editing Chapter ${pageChapter}` },
        ],
        chapterSwitchRequest: { targetChapter: namedChapter, message },
      };
    }

    if (intent.ambiguous.length) {
      const other = intent.ambiguous[0];
      return {
        content: `You are on Chapter ${pageChapter} (${chapterPath(pageChapter)}), and your message mentions Chapter ${other}. Should I change Chapter ${other}, or use it as reference and edit Chapter ${pageChapter}?`,
        clarifyOptions: [
          { label: `Use Chapter ${other} as reference and edit Chapter ${pageChapter}` },
          { label: `Switch to Chapter ${other}` },
        ],
        chapterSwitchRequest: { targetChapter: other, message },
      };
    }

    // A reference, or no other chapter at all: edit the chapter in the URL.
    return requestChapterRevision(pageChapter, message);
  };

  return {
    activeMeta,
    activeSaved,
    hasUnsavedDraft,
    savedChapters,
    savingChapter,
    readingFile,
    autoSaveState,
    loadChapter,
    applySyncedProject,
    handleDraftChange,
    handleDraftBlur,
    flushChapterSave,
    flushActiveChapter,
    draftForChapter,
    handleFilePick,
    downloadChapterDraft,
    exportContentForMessage,
    requestChapterRevision,
    handleEditChat,
    applyImportedProject,
  };
}
