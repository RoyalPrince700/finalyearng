import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  LuCheck,
  LuDownload,
  LuFileUp,
  LuLink,
  LuLoader,
  LuRefreshCw,
  LuUpload,
} from 'react-icons/lu';
import ChatUI from '../components/ChatUI';
import { aiAPI, projectAPI } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useNotify } from '../context/NotificationContext';
import { noteQuestionnaireFromChapter } from '../utils/chapterFlow';
import {
  MAX_CHAPTER_CHARS,
  extractChapterText,
  normalizeChapterText,
} from '../utils/chapterFileText';
import {
  buildDownloadBasename,
  handleDownloadDocx,
  handleDownloadDocxPages,
  resolveProjectDownloadName,
} from '../utils/downloadUtils';
import {
  PRELIMINARY_BY_KEY,
  PRELIMINARY_PAGES,
  resolvePreliminaryKey,
} from '../utils/preliminaryPages';
import {
  MIN_CHAPTER_CHARS,
  MIN_PAGE_CHARS,
  MAX_PAGE_CHARS,
} from '../constants/savedContent';
import { readQuotaError } from '../utils/aiQuota';
import { isPlaceholderProfileValue, needsEmailConfirmation } from '../utils/profile';

const CHAPTER_META = [
  { number: 1, title: 'Introduction' },
  { number: 2, title: 'Literature Review' },
  { number: 3, title: 'Methodology' },
  { number: 4, title: 'Results and Analysis' },
  { number: 5, title: 'Conclusion and Recommendations' },
];

const EDIT_PROMPT_EXAMPLES = [
  'Tighten the opening paragraph of this chapter',
  'Add one more supporting paragraph',
  'Simplify the academic wording',
  'Fix the grammar without changing the meaning',
  'Make the recommendations more practical',
];

const PRELIMINARY_PROMPT_EXAMPLES = [
  'Regenerate this page',
  'Rewrite it in a simpler tone',
  'Generate a fresh version of this page',
];

// Suggestions shown under the empty chat composer on this page. They describe
// only what this page can do: revise the chapter currently in the editor.
const EDIT_HERO_CHIPS = [
  { label: 'Tighten opening paragraph', prompt: 'Tighten the opening paragraph of this chapter' },
  { label: 'Add a supporting paragraph', prompt: 'Add one more supporting paragraph' },
  { label: 'Simplify the wording', prompt: 'Simplify the academic wording' },
  { label: 'Fix grammar', prompt: 'Fix the grammar without changing the meaning' },
  { label: 'Sharpen recommendations', prompt: 'Make the recommendations more practical' },
];

// The preliminary editor can only rewrite the page in the URL.
const PRELIMINARY_HERO_CHIPS = [
  { label: 'Regenerate this page', prompt: 'Regenerate this page' },
  { label: 'Write a fresh version', prompt: 'Generate a fresh version of this page' },
  { label: 'Rewrite it', prompt: 'Rewrite this page' },
];

// Wait a moment after the last keystroke before autosaving, so typing does not
// fire one request per character.
const AUTOSAVE_DELAY = 1200;

// Stable identity so the chat does not reset on every render.
const EMPTY_MESSAGES = [];

/**
 * A short note naming what the sync endpoint pulled out of Saved content, so the
 * student can see why text appeared in the editor.
 */
const pulledContentNote = (pulled) => {
  const chapters = Array.isArray(pulled?.chapters) ? pulled.chapters : [];
  const pages = Array.isArray(pulled?.preliminaryPages) ? pulled.preliminaryPages : [];
  if (!chapters.length && !pages.length) return '';
  const parts = [];
  if (chapters.length) parts.push(`Chapter ${chapters.join(', ')}`);
  if (pages.length) {
    parts.push(pages.map((key) => PRELIMINARY_BY_KEY[key]?.label || key).join(', '));
  }
  return `Pulled ${parts.join(' and ')} from your saved content.`;
};

/**
 * Every chapter has its own URL: /edit-project/chapter/1 … /chapter/5.
 * The URL is the source of truth so the editor, the chat, and downloads can
 * never fall back to a different chapter's content.
 */
const chapterPath = (number) => `/edit-project/chapter/${number}`;

/**
 * Preliminary pages have their own URL too: /edit-project/preliminary/abstract.
 * The page key in the address bar is the source of truth for what gets saved.
 */
const preliminaryPath = (key) => `/edit-project/preliminary/${key}`;

const DEFAULT_PAGE_KEY = PRELIMINARY_PAGES[0].key;

// A page key in the URL is decoded defensively: a malformed "%" must not crash
// the editor, it just falls back to the default page.
const parsePageParam = (value) => {
  let text = String(value || '');
  try {
    text = decodeURIComponent(text);
  } catch (decodeError) {
    // Keep the raw text; resolvePreliminaryKey will simply not match it.
  }
  return resolvePreliminaryKey(text);
};

const parseChapterParam = (value) => {
  const number = Number(value);
  return Number.isInteger(number) && number >= 1 && number <= 5 ? number : null;
};

const chapterNumberOf = (value) => parseChapterParam(value) || 1;

const CHAPTER_WORD_NUMBERS = { one: 1, two: 2, three: 3, four: 4, five: 5 };

// Chapters named in an edit request ("chapter 2", "ch one", "chapter 5"), in
// the order they appear, so a mismatch with the URL chapter can be caught
// before anything is edited.
const mentionedChapterNumbers = (text) => {
  const found = [];
  const matches = String(text || '').matchAll(
    /\b(?:chapter|chap|ch)\.?\s+(?:number\s+)?([1-5]|one|two|three|four|five)\b/gi
  );
  for (const match of matches) {
    const token = match[1].toLowerCase();
    const number = CHAPTER_WORD_NUMBERS[token] || Number(token);
    if (number >= 1 && number <= 5 && !found.includes(number)) found.push(number);
  }
  return found;
};

// Answers to the "did you mean Chapter X?" question. The follow-up buttons use
// plain wording, and bare "yes"/"no" replies are understood too.
const isAffirmative = (text) =>
  /^(?:y|ye|yes|yeah|yep|sure|ok|okay|switch|do it|correct|right|please do)\b/i.test(String(text || '').trim());
const isNegative = (text) =>
  /^(?:n|no|nope|nah|keep|stay|cancel|don'?t|not now)\b/i.test(String(text || '').trim());

// Remembers the last chapter page so /edit-project reopens it instead of
// jumping to a different chapter.
const LAST_CHAPTER_KEY = 'finalyearng:edit-project:chapter';
const LAST_PAGE_KEY = 'finalyearng:edit-project:preliminary';

const readLastChapter = () => {
  try {
    return parseChapterParam(window.sessionStorage.getItem(LAST_CHAPTER_KEY));
  } catch (storageError) {
    return null;
  }
};

const rememberChapter = (number) => {
  try {
    window.sessionStorage.setItem(LAST_CHAPTER_KEY, String(number));
  } catch (storageError) {
    // Private mode or storage disabled — the URL still carries the chapter.
  }
};

const readLastPage = () => {
  try {
    return resolvePreliminaryKey(window.sessionStorage.getItem(LAST_PAGE_KEY)) || null;
  } catch (storageError) {
    return null;
  }
};

const rememberPage = (key) => {
  try {
    window.sessionStorage.setItem(LAST_PAGE_KEY, String(key));
  } catch (storageError) {
    // Private mode or storage disabled — the URL still carries the page.
  }
};

const presentValue = (value) => {
  const text = String(value || '').trim();
  if (!text || isPlaceholderProfileValue(text)) return '';
  return text;
};

const wordCountOf = (text) =>
  String(text || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

const chapterFromProject = (project, number) =>
  (project?.chapters || []).find((item) => Number(item.chapterNumber) === number);

const pageFromProject = (project, key) =>
  (project?.preliminaryPages || []).find((item) => String(item.key) === key);

const storedPageContent = (project, key) => String(pageFromProject(project, key)?.content || '').trim();

const firstSavedPageKey = (project) =>
  PRELIMINARY_PAGES.find((page) => storedPageContent(project, page.key).length >= MIN_PAGE_CHARS)?.key || '';

const EditProject = () => {
  const { user } = useAuth();
  const notify = useNotify();
  const navigate = useNavigate();
  const location = useLocation();
  const { chapterNumber: chapterParam, pageKey: pageParam } = useParams();
  const routeChapter = parseChapterParam(chapterParam);
  // /edit-project/preliminary means the preliminary editor; /edit-project/chapter
  // means the chapter editor. The path decides, so the two never collide.
  const isPreliminaryRoute = /^\/edit-project\/preliminary(?:\/|$)/.test(location.pathname);
  const routePageKey = parsePageParam(pageParam);
  const emailLocked = needsEmailConfirmation(user);
  const fileInputRef = useRef(null);

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeChapter, setActiveChapter] = useState(routeChapter || 1);
  const [draftText, setDraftText] = useState('');
  const [savingChapter, setSavingChapter] = useState(false);
  const [readingFile, setReadingFile] = useState(false);
  const [statusNote, setStatusNote] = useState('');
  // Chat threads are kept per chapter; a chapter page only ever sees its own.
  const [messagesByChapter, setMessagesByChapter] = useState({});
  // Preliminary pages get their own thread per page key.
  const [messagesByPage, setMessagesByPage] = useState({});
  const [panelOpen, setPanelOpen] = useState(true);
  // idle | saving | saved | error — drives the "Saved automatically" indicator
  const [autoSaveState, setAutoSaveState] = useState('idle');
  const [activePageKey, setActivePageKey] = useState(routePageKey || DEFAULT_PAGE_KEY);
  const [pageDraftText, setPageDraftText] = useState('');
  const [savingPage, setSavingPage] = useState(false);
  // idle | saving | saved | error for the preliminary editor
  const [pageAutoSaveState, setPageAutoSaveState] = useState('idle');

  const activeMessages = useMemo(
    () => messagesByChapter[activeChapter] || EMPTY_MESSAGES,
    [messagesByChapter, activeChapter]
  );

  const activePageMessages = useMemo(
    () => messagesByPage[activePageKey] || EMPTY_MESSAGES,
    [messagesByPage, activePageKey]
  );

  // Refs let the debounced autosave and the AI edit handler always read the
  // freshest editor text / project without waiting for a re-render.
  const draftRef = useRef(draftText);
  const projectRef = useRef(project);
  const saveQueueRef = useRef(Promise.resolve());
  // Latest editor text per chapter, so switching chapters (even before the
  // debounced save finishes) never swaps in an older stored version.
  const draftCacheRef = useRef({});
  // Chapter from the URL at mount time. Kept in a ref so the one-time project
  // load does not re-run every time the chapter URL changes.
  const routeChapterRef = useRef(routeChapter);
  // Chapter currently open, so a late AI reply cannot write into another chapter.
  const activeChapterRef = useRef(activeChapter);
  // Which chapter's text is currently loaded in the textarea. Guards the
  // autosave against the one render where the URL changed but the text has not
  // been swapped yet.
  const draftChapterRef = useRef(activeChapter);

  // Preliminary editor mirrors the chapter refs, kept separate so a page edit
  // can never be written into a chapter (or vice versa).
  const pageDraftRef = useRef(pageDraftText);
  const pageDraftCacheRef = useRef({});
  const pageSaveQueueRef = useRef(Promise.resolve());
  // Pending debounced autosave, so regeneration can cancel it instead of letting
  // an old draft land on top of the freshly generated page.
  const pageAutosaveTimerRef = useRef(null);
  const regeneratingPageRef = useRef(false);
  const routePageRef = useRef(routePageKey);
  const activePageRef = useRef(activePageKey);
  const pageDraftKeyRef = useRef(activePageKey);
  const preliminaryRouteRef = useRef(isPreliminaryRoute);

  useEffect(() => {
    draftRef.current = draftText;
  }, [draftText]);

  useEffect(() => {
    projectRef.current = project;
  }, [project]);

  useEffect(() => {
    activeChapterRef.current = activeChapter;
  }, [activeChapter]);

  useEffect(() => {
    pageDraftRef.current = pageDraftText;
  }, [pageDraftText]);

  useEffect(() => {
    activePageRef.current = activePageKey;
  }, [activePageKey]);

  useEffect(() => {
    preliminaryRouteRef.current = isPreliminaryRoute;
  }, [isPreliminaryRoute]);

  const topicReady = Boolean(presentValue(project?.topic) || presentValue(project?.title));

  // Group the persisted revision chat by chapter: one thread per chapter page.
  const hydrateMessages = useCallback((loaded) => {
    const history = Array.isArray(loaded?.chatHistory) ? loaded.chatHistory : [];
    const grouped = {};
    history
      .filter((item) => item.kind === 'revision')
      .forEach((item) => {
        const key = chapterNumberOf(item.chapterNumber);
        if (!grouped[key]) grouped[key] = [];
        grouped[key].push({
          role: item.role,
          content: item.content,
          timestamp: item.timestamp,
          chapterNumber: key,
        });
      });
    setMessagesByChapter(grouped);

    // Preliminary replies carry the page they belong to, so they reopen on the
    // right page instead of one shared thread.
    const byPage = {};
    let pendingUser = null;
    history.forEach((item) => {
      if (item.kind !== 'preliminary') {
        pendingUser = null;
        return;
      }
      if (item.role === 'user') {
        pendingUser = { role: 'user', content: item.content, timestamp: item.timestamp };
        return;
      }
      const key = resolvePreliminaryKey(item.preliminaryPage);
      if (!key) {
        pendingUser = null;
        return;
      }
      if (!byPage[key]) byPage[key] = [];
      if (pendingUser) byPage[key].push(pendingUser);
      byPage[key].push({
        role: 'assistant',
        content: item.content,
        timestamp: item.timestamp,
        preliminaryPage: key,
        nextPreliminary: item.nextPreliminary,
        continuationLabel: item.continuationLabel,
      });
      pendingUser = null;
    });
    setMessagesByPage(byPage);
  }, []);

  const ensureProject = useCallback(async () => {
    const response = await projectAPI.getProjects();
    const list = response.data?.data || [];
    if (list[0]) return list[0];

    const topic = 'My final year project';
    const department = presentValue(user?.department) || 'General';

    const created = await projectAPI.createProject({
      title: topic,
      topic,
      department,
      source: 'imported',
    });
    return created.data?.data;
  }, [user]);

  useEffect(() => {
    if (emailLocked) {
      setLoading(false);
      return undefined;
    }

    let ignore = false;
    setLoading(true);
    setError('');

    ensureProject()
      .then(async (initial) => {
        if (ignore || !initial) return;

        // Pull anything the student saved from the chat (or from Saved content)
        // into this project before the editor reads it, so a chapter saved
        // under "Saved content" opens here automatically.
        let loaded = initial;
        let pulledNote = '';
        if (initial._id) {
          try {
            const syncResponse = await projectAPI.syncSavedContent(initial._id);
            if (syncResponse.data?.data) loaded = syncResponse.data.data;
            pulledNote = pulledContentNote(syncResponse.data?.pulled);
          } catch (syncError) {
            // The editor still works on the existing project if sync fails.
            console.error('Failed to pull saved content into the editor:', syncError);
          }
        }
        if (ignore) return;

        setProject(loaded);
        hydrateMessages(loaded);
        const firstSaved = CHAPTER_META.find((meta) => {
          const chapter = chapterFromProject(loaded, meta.number);
          return String(chapter?.content || '').trim().length >= 40;
        });
        const requested = routeChapterRef.current;
        const start = requested || readLastChapter() || firstSaved?.number || 1;
        setActiveChapter(start);
        draftChapterRef.current = start;
        setDraftText(String(chapterFromProject(loaded, start)?.content || ''));

        // Preliminary editor: reopen the page in the URL, else the last page
        // used, else the first page that already has content.
        const requestedPage = routePageRef.current;
        const startPage = requestedPage
          || readLastPage()
          || firstSavedPageKey(loaded)
          || DEFAULT_PAGE_KEY;
        setActivePageKey(startPage);
        pageDraftKeyRef.current = startPage;
        setPageDraftText(storedPageContent(loaded, startPage));

        if (preliminaryRouteRef.current) {
          // /edit-project/preliminary and unknown page keys get a canonical URL.
          if (!requestedPage && !ignore) navigate(preliminaryPath(startPage), { replace: true });
        } else if (!requested && !ignore) {
          // /edit-project and bad chapter numbers get a canonical per-chapter URL.
          navigate(chapterPath(start), { replace: true });
        }
        if (pulledNote) setStatusNote(pulledNote);
      })
      .catch((loadError) => {
        console.error('Failed to open edit project:', loadError);
        if (!ignore) setError('Could not open your project. Refresh and try again.');
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [emailLocked, ensureProject, hydrateMessages, navigate]);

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

  const savedChapters = useMemo(() => {
    const map = {};
    CHAPTER_META.forEach((meta) => {
      const chapter = chapterFromProject(project, meta.number);
      const content = String(chapter?.content || '').trim();
      map[meta.number] = {
        saved: content.length >= 40,
        wordCount: chapter?.wordCount || wordCountOf(content),
        title: chapter?.title || `Chapter ${meta.number}: ${meta.title}`,
        content,
      };
    });
    return map;
  }, [project]);

  const savedPages = useMemo(() => {
    const map = {};
    PRELIMINARY_PAGES.forEach((page) => {
      const content = storedPageContent(project, page.key);
      map[page.key] = {
        saved: content.length >= MIN_PAGE_CHARS,
        wordCount: wordCountOf(content),
        content,
      };
    });
    return map;
  }, [project]);

  const activeMeta = CHAPTER_META.find((item) => item.number === activeChapter) || CHAPTER_META[0];
  const activeSaved = savedChapters[activeChapter];
  const hasUnsavedDraft =
    normalizeChapterText(draftText) !== normalizeChapterText(activeSaved?.content);

  const activePageMeta = PRELIMINARY_BY_KEY[activePageKey] || PRELIMINARY_PAGES[0];
  const activePageSaved = savedPages[activePageKey] || { saved: false, wordCount: 0, content: '' };
  const hasUnsavedPage =
    String(pageDraftText || '').trim() !== String(activePageSaved.content || '').trim();
  const savedPageCount = PRELIMINARY_PAGES.filter((page) => savedPages[page.key]?.saved).length;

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
      setError('That chapter is too long to store. Remove extra pages, then try again.');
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
  }, []);

  const saveChapterContent = async (content, number = activeChapter) =>
    queueSave(() => persistChapter(content, number, { silent: false }));

  /**
   * Save the latest editor text if it differs from the stored chapter.
   * Returns 'unchanged' | 'saved' | 'failed' | 'skipped'.
   */
  const flushChapterSave = useCallback(async (number = activeChapter, content = draftRef.current) => {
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
  }, []);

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
      setError('That page is too long to store. Remove the extra text, then try again.');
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
  }, []);

  const savePageContent = async (content, key = activePageKey) =>
    queuePageSave(() => persistPage(content, key, { silent: false }));

  /** Save the page in the editor if it differs from the stored copy. */
  const flushPageSave = useCallback(async (key = activePageKey, content = pageDraftRef.current) => {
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
  }, []);

  /**
   * A section was saved elsewhere (the chat "Save" dialog, or another tab).
   * Re-run the server sync so an editor that is already open picks it up, but
   * only replace editor text the student has not touched.
   */
  const pullSavedContentAgain = useCallback(async () => {
    const projectId = projectRef.current?._id;
    if (!projectId) return;
    try {
      const response = await projectAPI.syncSavedContent(projectId);
      const refreshed = response.data?.data;
      if (!refreshed) return;
      const previous = projectRef.current || {};
      setProject(refreshed);
      projectRef.current = refreshed;

      if (preliminaryRouteRef.current) {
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
        }
        return;
      }

      const number = activeChapterRef.current;
      if (draftChapterRef.current !== number) return;
      const before = String(chapterFromProject(previous, number)?.content || '').trim();
      const after = String(chapterFromProject(refreshed, number)?.content || '').trim();
      if (!after || after === before) return;
      // Do not clobber edits the student has typed but not saved yet.
      if (String(draftRef.current || '').trim() !== before) return;

      draftCacheRef.current[number] = after;
      setDraftText(after);
      setAutoSaveState('saved');
      setStatusNote(`Saved content was updated for Chapter ${number}.`);
    } catch (syncError) {
      console.error('Failed to re-sync saved content:', syncError);
    }
  }, []);

  useEffect(() => {
    const handleSavedContentChange = () => {
      pullSavedContentAgain();
    };
    window.addEventListener('savedContentChanged', handleSavedContentChange);
    return () => {
      window.removeEventListener('savedContentChanged', handleSavedContentChange);
    };
  }, [pullSavedContentAgain]);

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
  }, [draftText, activeChapter, project, loading, emailLocked, isPreliminaryRoute, persistChapter, queueSave]);

  // Autosave a preliminary page the same way, but only in the preliminary editor.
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
  }, [pageDraftText, activePageKey, project, loading, emailLocked, isPreliminaryRoute, persistPage, queuePageSave]);

  // Best-effort save when the tab is hidden or closed mid-edit.
  useEffect(() => {
    const flushLatest = () => {
      if (preliminaryRouteRef.current) {
        if (pageDraftKeyRef.current !== activePageRef.current) return;
        flushPageSave(activePageRef.current, draftForPage(activePageRef.current));
        return;
      }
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
  }, [activeChapter, draftForChapter, flushChapterSave, draftForPage, flushPageSave]);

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
  }, [chapterParam, activeChapter, isPreliminaryRoute, flushChapterSave, navigate]);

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
  }, [pageParam, activePageKey, isPreliminaryRoute, flushPageSave]);

  const handleFilePick = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setReadingFile(true);
    setError('');
    setStatusNote('');
    try {
      const text = await extractChapterText(file);
      if (isPreliminaryRoute) {
        const key = activePageRef.current;
        pageDraftCacheRef.current[key] = text;
        setPageDraftText(text);
        setStatusNote(`Loaded ${file.name}. ${PRELIMINARY_BY_KEY[key]?.label || 'This page'} will save automatically.`);
      } else {
        draftCacheRef.current[activeChapter] = text;
        setDraftText(text);
        setStatusNote(`Loaded ${file.name}. Chapter ${activeChapter} will save automatically.`);
      }
    } catch (fileError) {
      setError(fileError.message || 'Could not read that file.');
    } finally {
      setReadingFile(false);
    }
  };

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
  }, [draftForChapter]);

  const downloadChapterDraft = () => {    const chapterNumber = activeChapterRef.current;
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

  const copyChapterLink = async () => {
    const number = activeChapterRef.current;
    const url = `${window.location.origin}${chapterPath(number)}`;
    try {
      await navigator.clipboard.writeText(url);
      setStatusNote(`Chapter ${number} link copied: ${chapterPath(number)}`);
    } catch (clipboardError) {
      setStatusNote(`Chapter ${number} link: ${chapterPath(number)}`);
    }
  };

  // Download exactly what is in the preliminary editor (including unsaved edits).
  const exportPageContent = useCallback(() => {
    const key = activePageRef.current;
    const raw = draftForPage(key);
    if (String(raw || '').trim().length >= MIN_PAGE_CHARS) return String(raw || '').trim();
    return storedPageContent(projectRef.current, key);
  }, [draftForPage]);

  const pageBasename = (label) =>
    `${resolveProjectDownloadName(project?.topic, project?.title) || 'finalyearng'}-${label}`;

  const downloadPageDraft = () => {
    const key = activePageRef.current;
    const content = String(draftForPage(key) || '').trim();
    const label = PRELIMINARY_BY_KEY[key]?.label || 'Preliminary';
    if (content.length < MIN_PAGE_CHARS) {
      setError('Add page text in the editor before downloading.');
      return;
    }

    flushPageSave(key, content);
    handleDownloadDocx(content, pageBasename(label));
    setStatusNote(`${label} downloaded as Word (.docx).`);
  };

  const downloadAllPreliminaryPages = async () => {
    const pages = [...(projectRef.current?.preliminaryPages || [])]
      .filter((pg) => String(pg?.content || '').trim().length >= MIN_PAGE_CHARS)
      .sort((left, right) => (left.order || 0) - (right.order || 0));
    if (!pages.length) {
      setError('Save at least one preliminary page before downloading them all.');
      return;
    }
    const name = resolveProjectDownloadName(project?.topic, project?.title) || 'finalyearng';
    await handleDownloadDocxPages(pages, `${name}-Preliminary-Pages`);
    setStatusNote(`Downloaded ${pages.length} preliminary pages as one Word (.docx) document.`);
  };

  const copyPageLink = async () => {
    const key = activePageRef.current;
    const url = `${window.location.origin}${preliminaryPath(key)}`;
    try {
      await navigator.clipboard.writeText(url);
      setStatusNote(`${PRELIMINARY_BY_KEY[key]?.label || 'Page'} link copied: ${preliminaryPath(key)}`);
    } catch (clipboardError) {
      setStatusNote(`${PRELIMINARY_BY_KEY[key]?.label || 'Page'} link: ${preliminaryPath(key)}`);
    }
  };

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
      return `${label} has been regenerated and loaded in the editor. Your previous version of this page was replaced.`;
    } catch (regenerateError) {
      console.error('Failed to regenerate preliminary page:', regenerateError);
      const quotaError = readQuotaError(regenerateError);
      const message =
        quotaError?.message
        || regenerateError.response?.data?.message
        || `Could not regenerate ${label}.`;
      setError(message);
      return message;
    } finally {
      regeneratingPageRef.current = false;
      setSavingPage(false);
    }
  }, []);

  const pageNamedInMessage = (message) => {
    const lowered = String(message || '').toLowerCase();
    return PRELIMINARY_PAGES.find((page) => lowered.includes(page.label.toLowerCase()))?.key || '';
  };

  // The toolbar button is easy to hit, so ask before replacing page text.
  const requestRegenerate = async (key) => {
    const label = PRELIMINARY_BY_KEY[key]?.label || 'this page';
    const hasText = String(draftForPage(key) || '').trim().length >= MIN_PAGE_CHARS;
    if (hasText) {
      const confirmed = await notify.confirm(
        `Regenerate the ${label}? Your current text for this page will be replaced.`,
        { title: `Regenerate ${label}`, confirmText: 'Regenerate' }
      );
      if (!confirmed) return;
    }
    regeneratePage(key);
  };

  // Chat in the preliminary editor. Manual editing is the main path; the chat
  // offers regeneration, and never silently overwrites a page with unsaved edits.
  const handlePreliminaryChat = async (thread) => {
    const latest = [...(thread || [])].reverse().find((item) => item.role === 'user');
    const message = String(latest?.content || '').trim();
    if (!message) return 'Tell me what to do with this page.';
    const key = activePageRef.current;
    const label = PRELIMINARY_BY_KEY[key]?.label || 'this page';

    const wantsRegenerate = /\b(?:regenerate|rewrite|redo|restart|fresh|new\s+version|generate\s+again|start\s+over)\b/i.test(message);
    if (!wantsRegenerate) {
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
        return `I could not save your latest ${label} edits, so it was not regenerated. Check your connection and try again.`;
      }
    }

    return regeneratePage(key);
  };

  // Move between the chapter editor and the preliminary editor, saving the
  // editor being left first.
  const openChapters = async () => {
    const key = activePageRef.current;
    await flushPageSave(key, draftForPage(key));
    navigate(chapterPath(activeChapterRef.current));
  };

  const openPreliminary = async () => {
    await flushChapterSave(activeChapterRef.current, draftForChapter(activeChapterRef.current));
    navigate(preliminaryPath(activePageRef.current || DEFAULT_PAGE_KEY));
  };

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
      return 'I could not save your latest edits, so the chapter was not changed. Check your connection and try again.';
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
      }

      noteQuestionnaireFromChapter({
        chapterNumber: data.chapterNumber,
        questionnaire: response.data?.questionnaire,
      });

      return reply;
    } catch (reviseError) {
      console.error('Failed to revise chapter:', reviseError);
      const quotaError = readQuotaError(reviseError);
      if (quotaError) throw reviseError;
      return (
        reviseError.response?.data?.message ||
        'Sorry, I could not edit that chapter. Try again.'
      );
    }
  }, [draftForChapter, flushChapterSave]);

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

    const reply = await requestChapterRevision(targetChapter, message);

    setMessagesByChapter((prev) => ({
      ...prev,
      [targetChapter]: [
        ...(prev[targetChapter] || []),
        {
          role: 'assistant',
          content: String(reply || ''),
          timestamp: new Date(),
          chapterNumber: targetChapter,
        },
      ],
    }));

    return reply;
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
      if (isAffirmative(message)) {
        return switchChapterAndApply(pending.targetChapter, pending.message);
      }
      if (isNegative(message)) {
        return stayOnChapter(pageChapter, pending.message);
      }
    }

    // Strict context: this page owns the chapter in its URL. If the message
    // names a different chapter, ask first — the address bar is the source of
    // truth for which chapter this page saves and edits.
    const namedChapter = mentionedChapterNumbers(message)
      .find((number) => number !== pageChapter);

    if (namedChapter) {
      return {
        content: `You are on Chapter ${pageChapter} (${chapterPath(pageChapter)}), but your message names Chapter ${namedChapter}. Did you mean Chapter ${namedChapter}?`,
        clarifyOptions: [
          { label: `Switch to Chapter ${namedChapter}` },
          { label: `Keep editing Chapter ${pageChapter}` },
        ],
        chapterSwitchRequest: { targetChapter: namedChapter, message },
      };
    }

    // Otherwise the edit applies to the chapter in the URL only.
    return requestChapterRevision(pageChapter, message);
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center bg-white dark:bg-neutral-950">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-neutral-950 dark:border-white" />
      </div>
    );
  }

  if (emailLocked) {
    return (
      <div className="flex h-full items-center justify-center bg-white px-6 text-center text-sm text-neutral-600 dark:bg-neutral-950 dark:text-neutral-300">
        Confirm your email to upload and edit your existing project chapters.
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-white dark:bg-neutral-950 lg:flex-row">
      <aside
        className={`${
          panelOpen ? 'flex' : 'hidden'
        } w-full shrink-0 flex-col border-b border-neutral-200 dark:border-neutral-800 lg:flex lg:w-[380px] lg:border-b-0 lg:border-r`}
      >
        <div className="border-b border-neutral-200 px-4 py-4 dark:border-neutral-800">
          <h1 className="text-lg font-semibold text-neutral-950 dark:text-white">Edit project</h1>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            {isPreliminaryRoute
              ? 'Edit any preliminary page directly. Changes save automatically.'
              : 'Add chapters you already wrote, then ask the AI to change the part you name.'}
          </p>
          {project?.topic ? (
            <p className="mt-3 line-clamp-2 text-xs text-neutral-600 dark:text-neutral-300">
              {project.topic}
            </p>
          ) : null}
        </div>

        {/* Chapters and preliminary pages are two editors; the URL decides which. */}
        <div className="flex gap-1 border-b border-neutral-200 px-2 py-2 dark:border-neutral-800">
          <button
            type="button"
            onClick={openChapters}
            aria-current={!isPreliminaryRoute ? 'page' : undefined}
            className={`flex-1 rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
              !isPreliminaryRoute
                ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800'
            }`}
          >
            Chapters
          </button>
          <button
            type="button"
            onClick={openPreliminary}
            aria-current={isPreliminaryRoute ? 'page' : undefined}
            className={`flex flex-1 items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
              isPreliminaryRoute
                ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800'
            }`}
          >
            Preliminary
            <span className="opacity-70">{savedPageCount}/{PRELIMINARY_PAGES.length}</span>
          </button>
        </div>

        {isPreliminaryRoute ? (
          <div className="flex gap-1 overflow-x-auto border-b border-neutral-200 px-2 py-2 dark:border-neutral-800">
            {PRELIMINARY_PAGES.map((page) => {
              const state = savedPages[page.key];
              const selected = activePageKey === page.key;
              return (
                <Link
                  key={page.key}
                  to={preliminaryPath(page.key)}
                  aria-current={selected ? 'page' : undefined}
                  title={`Open the ${page.label} in its own page`}
                  className={`flex min-w-[4.5rem] flex-col items-center rounded-xl px-2 py-2 text-xs transition-colors ${
                    selected
                      ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800'
                  }`}
                >
                  <span className="font-medium">{page.short}</span>
                  <span className={`mt-1 inline-flex items-center gap-1 ${selected ? 'opacity-90' : 'opacity-70'}`}>
                    {state.saved ? <LuCheck className="h-3 w-3" /> : null}
                    {state.saved ? `${state.wordCount}w` : 'Empty'}
                  </span>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="flex gap-1 overflow-x-auto border-b border-neutral-200 px-2 py-2 dark:border-neutral-800">
            {CHAPTER_META.map((meta) => {
              const state = savedChapters[meta.number];
              const selected = activeChapter === meta.number;
              return (
                <Link
                  key={meta.number}
                  to={chapterPath(meta.number)}
                  aria-current={selected ? 'page' : undefined}
                  title={`Open Chapter ${meta.number} in its own page`}
                  className={`flex min-w-[4.5rem] flex-col items-center rounded-xl px-2 py-2 text-xs transition-colors ${
                    selected
                      ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800'
                  }`}
                >
                  <span className="font-medium">Ch {meta.number}</span>
                  <span className={`mt-1 inline-flex items-center gap-1 ${selected ? 'opacity-90' : 'opacity-70'}`}>
                    {state.saved ? <LuCheck className="h-3 w-3" /> : null}
                    {state.saved ? `${state.wordCount}w` : 'Empty'}
                  </span>
                </Link>
              );
            })}
          </div>
        )}

        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-sm font-medium text-neutral-950 dark:text-white">
                {isPreliminaryRoute
                  ? activePageMeta.label
                  : `Chapter ${activeMeta.number}: ${activeMeta.title}`}
              </h2>
              <button
                type="button"
                onClick={isPreliminaryRoute ? copyPageLink : copyChapterLink}
                title={isPreliminaryRoute
                  ? `Copy the unique link for the ${activePageMeta.label}`
                  : `Copy the unique link for Chapter ${activeMeta.number}`}
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-neutral-300 px-2 py-1 text-[11px] text-neutral-700 transition hover:border-neutral-950 dark:border-neutral-700 dark:text-neutral-300 dark:hover:border-white"
              >
                <LuLink className="h-3 w-3" />
                Copy link
              </button>
            </div>
            <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
              {isPreliminaryRoute
                ? `${preliminaryPath(activePageKey)} — this page only saves the ${activePageMeta.label}. Changes save automatically.`
                : `${chapterPath(activeMeta.number)} — this page only saves Chapter ${activeMeta.number}. Changes save automatically.`}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={readingFile || (isPreliminaryRoute ? savingPage : savingChapter)}
              className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-3 py-1.5 text-xs text-neutral-800 transition hover:border-neutral-950 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-200 dark:hover:border-white"
            >
              {readingFile ? <LuLoader className="h-3.5 w-3.5 animate-spin" /> : <LuUpload className="h-3.5 w-3.5" />}
              Upload file
            </button>

            {isPreliminaryRoute ? (
              <>
                <button
                  type="button"
                  onClick={() => savePageContent(draftForPage(activePageKey))}
                  disabled={savingPage || readingFile || pageDraftText.trim().length < MIN_PAGE_CHARS}
                  className="inline-flex items-center gap-2 rounded-full bg-neutral-950 px-3 py-1.5 text-xs text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
                >
                  {savingPage ? <LuLoader className="h-3.5 w-3.5 animate-spin" /> : <LuFileUp className="h-3.5 w-3.5" />}
                  {activePageSaved.saved ? 'Update page' : 'Save page'}
                </button>
                <button
                  type="button"
                  onClick={downloadPageDraft}
                  disabled={savingPage || readingFile || pageDraftText.trim().length < MIN_PAGE_CHARS}
                  title="Download the page text currently in the editor as Word (.docx)"
                  className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-3 py-1.5 text-xs text-neutral-800 transition hover:border-neutral-950 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-200 dark:hover:border-white"
                >
                  <LuDownload className="h-3.5 w-3.5" />
                  Download
                </button>
                <button
                  type="button"
                  onClick={() => requestRegenerate(activePageKey)}
                  disabled={savingPage || readingFile}
                  title={`Ask the AI to write a fresh ${activePageMeta.label}. Your current text will be replaced.`}
                  className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-3 py-1.5 text-xs text-neutral-800 transition hover:border-neutral-950 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-200 dark:hover:border-white"
                >
                  {savingPage ? <LuLoader className="h-3.5 w-3.5 animate-spin" /> : <LuRefreshCw className="h-3.5 w-3.5" />}
                  Regenerate
                </button>
                {savedPageCount > 0 ? (
                  <button
                    type="button"
                    onClick={downloadAllPreliminaryPages}
                    title="Download every saved preliminary page as one Word (.docx) document"
                    className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-3 py-1.5 text-xs text-neutral-800 transition hover:border-neutral-950 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-200 dark:hover:border-white"
                  >
                    <LuDownload className="h-3.5 w-3.5" />
                    All pages
                  </button>
                ) : null}
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => saveChapterContent(draftForChapter(activeChapter))}
                  disabled={savingChapter || readingFile || draftText.trim().length < 40}
                  className="inline-flex items-center gap-2 rounded-full bg-neutral-950 px-3 py-1.5 text-xs text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
                >
                  {savingChapter ? <LuLoader className="h-3.5 w-3.5 animate-spin" /> : <LuFileUp className="h-3.5 w-3.5" />}
                  {activeSaved?.saved ? 'Update chapter' : 'Save chapter'}
                </button>
                <button
                  type="button"
                  onClick={downloadChapterDraft}
                  disabled={savingChapter || readingFile || draftText.trim().length < 40}
                  title="Download the chapter text currently in the editor as Word (.docx)"
                  className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-3 py-1.5 text-xs text-neutral-800 transition hover:border-neutral-950 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-200 dark:hover:border-white"
                >
                  <LuDownload className="h-3.5 w-3.5" />
                  Download
                </button>
              </>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.md,.docx,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="hidden"
              onChange={handleFilePick}
            />
          </div>

          {isPreliminaryRoute ? (
            <textarea
              value={pageDraftText}
              onChange={(event) => {
                const next = event.target.value;
                pageDraftCacheRef.current[activePageKey] = next;
                setPageDraftText(next);
              }}
              onBlur={(event) => {
                pageDraftCacheRef.current[activePageKey] = event.target.value;
                flushPageSave(activePageKey, event.target.value);
              }}
              placeholder={`Type or paste the ${activePageMeta.label} here...`}
              className="min-h-[220px] flex-1 resize-y rounded-2xl border border-neutral-200 bg-neutral-50 px-3 py-3 text-sm leading-relaxed text-neutral-900 outline-none focus:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100 dark:focus:border-neutral-600"
            />
          ) : (
            <textarea
              value={draftText}
              onChange={(event) => {
                const next = event.target.value;
                draftCacheRef.current[activeChapter] = next;
                setDraftText(next);
              }}
              onBlur={(event) => {
                draftCacheRef.current[activeChapter] = event.target.value;
                flushChapterSave(activeChapter, event.target.value);
              }}
              placeholder={`Paste Chapter ${activeMeta.number} here...`}
              className="min-h-[220px] flex-1 resize-y rounded-2xl border border-neutral-200 bg-neutral-50 px-3 py-3 text-sm leading-relaxed text-neutral-900 outline-none focus:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100 dark:focus:border-neutral-600"
            />
          )}

          {isPreliminaryRoute ? (
            <div className="flex items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
              <span>{wordCountOf(pageDraftText)} words in editor</span>
              {pageAutoSaveState === 'error' ? (
                <span className="text-red-600 dark:text-red-400">Autosave failed</span>
              ) : pageAutoSaveState === 'saving'
                || (hasUnsavedPage && pageDraftText.trim().length >= MIN_PAGE_CHARS) ? (
                <span className="inline-flex items-center gap-1 text-neutral-500">
                  <LuLoader className="h-3 w-3 animate-spin" /> Saving…
                </span>
              ) : activePageSaved.saved ? (
                <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
                  <LuCheck className="h-3 w-3" /> Saved automatically
                </span>
              ) : (
                <span>Not saved yet</span>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
              <span>{wordCountOf(draftText)} words in editor</span>
              {autoSaveState === 'error' ? (
                <span className="text-red-600 dark:text-red-400">Autosave failed</span>
              ) : autoSaveState === 'saving'
                || (hasUnsavedDraft && draftText.trim().length >= MIN_CHAPTER_CHARS) ? (
                <span className="inline-flex items-center gap-1 text-neutral-500">
                  <LuLoader className="h-3 w-3 animate-spin" /> Saving…
                </span>
              ) : activeSaved?.saved ? (
                <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
                  <LuCheck className="h-3 w-3" /> Saved automatically
                </span>
              ) : (
                <span>Not saved yet</span>
              )}
            </div>
          )}

          {statusNote ? (
            <p className="rounded-xl bg-emerald-50 px-3 py-2 text-xs text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
              {statusNote}
            </p>
          ) : null}
          {error ? (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700 dark:bg-red-950/40 dark:text-red-200">
              {error}
            </p>
          ) : null}
          {!topicReady ? (
            <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
              Set your project topic under Project info so edits stay on-topic.
            </p>
          ) : null}
        </div>
      </aside>

      <section className="relative flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-2 lg:hidden dark:border-neutral-800">
          <button
            type="button"
            onClick={() => setPanelOpen((open) => !open)}
            className="rounded-full border border-neutral-300 px-3 py-1 text-xs text-neutral-700 dark:border-neutral-700 dark:text-neutral-300"
          >
            {panelOpen
              ? `Hide ${isPreliminaryRoute ? 'pages' : 'chapters'}`
              : `Show ${isPreliminaryRoute ? 'pages' : 'chapters'}`}
          </button>
          <span className="text-xs text-neutral-500">
            {isPreliminaryRoute ? `Editing ${activePageMeta.label}` : `Editing Chapter ${activeChapter}`}
          </span>
        </div>

        <div className="min-h-0 flex-1">
          {isPreliminaryRoute ? (
            <ChatUI
              key={`page-${activePageKey}`}
              projectId={project?._id}
              projectName={presentValue(project?.topic) || presentValue(project?.title)}
              chapterNumber={0}
              initialMessages={activePageMessages}
              onMessagesChange={(next) => {
                setMessagesByPage((prev) => ({ ...prev, [activePageKey]: next }));
              }}
              customChatHandler={handlePreliminaryChat}
              downloadContentForMessage={exportPageContent}
              taskMode="edit"
              promptExamples={PRELIMINARY_PROMPT_EXAMPLES}
              heroChips={PRELIMINARY_HERO_CHIPS}
              heroTitle={`How should I edit the ${activePageMeta.label}?`}
              placeholder={`Ask to regenerate the ${activePageMeta.label}, or edit the text on the left`}
              headerTitle={`Edit ${activePageMeta.label}`}
              headerSubtitle={`This page edits only the ${activePageMeta.label}. Edits save automatically; downloads here contain only this page.`}
              preliminaryPageKey={activePageKey}
              showHeader
              variant="hero"
            />
          ) : (
            <ChatUI
              key={activeChapter}
              projectId={project?._id}
              projectName={presentValue(project?.topic) || presentValue(project?.title)}
              chapterNumber={activeChapter}
              initialMessages={activeMessages}
              onMessagesChange={(next) => {
                setMessagesByChapter((prev) => ({ ...prev, [activeChapter]: next }));
              }}
              customChatHandler={handleEditChat}
              downloadContentForMessage={exportContentForMessage}
              downloadChapterNumber={activeChapter}
              taskMode="edit"
              promptExamples={EDIT_PROMPT_EXAMPLES}
              heroChips={EDIT_HERO_CHIPS}
              heroTitle={`How should I edit Chapter ${activeChapter}?`}
              placeholder={`Ask to edit Chapter ${activeChapter}, e.g. tighten the objectives`}
              headerTitle={`Edit Chapter ${activeChapter}: ${activeMeta.title}`}
              headerSubtitle={`This page edits only Chapter ${activeChapter}. Downloads here contain only this chapter.`}
              showHeader
              variant="hero"
            />
          )}
        </div>
      </section>
    </div>
  );
};

export default EditProject;
