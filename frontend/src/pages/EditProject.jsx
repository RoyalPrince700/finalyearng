import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { projectAPI } from '../api/api';
import { fetchProjectsShared, invalidateProjectCache } from '../utils/projectCache';
import EditProjectChat from '../components/edit-project/EditProjectChat';
import EditorGate from '../components/edit-project/EditorGate';
import EditorPanel from '../components/edit-project/EditorPanel';
import SplitProjectModal from '../components/SplitProjectModal';
import { CHAPTER_META, EMPTY_MESSAGES } from '../constants/editProject';
import { useAuth } from '../context/AuthContext';
import useChapterEditor from '../hooks/useChapterEditor';
import usePreliminaryEditor from '../hooks/usePreliminaryEditor';
import { noteQuestionnaireFromChapter } from '../utils/chapterFlow';
import {
  DEFAULT_PAGE_KEY,
  chapterFromProject,
  chapterPath,
  firstSavedPageKey,
  groupChatHistory,
  parseChapterParam,
  parsePageParam,
  preliminaryPath,
  presentValue,
  pulledContentNote,
  readLastChapter,
  readLastPage,
} from '../utils/editProject';
import { needsEmailConfirmation } from '../utils/profile';

const EditProject = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // The editor owns /edit-project/*, so the chapter and page come from the
  // path instead of route params. Reading the path keeps one mounted page for
  // every tab.
  const chapterMatch = location.pathname.match(/^\/edit-project\/chapter\/([^/]+)\/?$/);
  const pageMatch = location.pathname.match(/^\/edit-project\/preliminary\/([^/]+)\/?$/);
  const chapterParam = chapterMatch ? chapterMatch[1] : undefined;
  const pageParam = pageMatch ? pageMatch[1] : undefined;
  const routeChapter = parseChapterParam(chapterParam);
  // /edit-project/preliminary means the preliminary editor; /edit-project/chapter
  // means the chapter editor. The path decides, so the two never collide.
  const isPreliminaryRoute = /^\/edit-project\/preliminary(?:\/|$)/.test(location.pathname);
  const routePageKey = parsePageParam(pageParam);
  const emailLocked = needsEmailConfirmation(user);

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeChapter, setActiveChapter] = useState(routeChapter || 1);
  const [draftText, setDraftText] = useState('');
  const [statusNote, setStatusNote] = useState('');
  // Results of AI edits/regenerations shown at the bottom of the editor card,
  // so this page reports "what changed" inside the document, not in the chat.
  const [cardUpdates, setCardUpdates] = useState([]);
  // Chat threads are kept per chapter; a chapter page only ever sees its own.
  const [messagesByChapter, setMessagesByChapter] = useState({});
  // Preliminary pages get their own thread per page key.
  const [messagesByPage, setMessagesByPage] = useState({});
  const [panelOpen, setPanelOpen] = useState(true);
  const [activePageKey, setActivePageKey] = useState(routePageKey || DEFAULT_PAGE_KEY);
  const [pageDraftText, setPageDraftText] = useState('');
  // Upload / import controls live in the chat composer, so the page owns the
  // file input and the "import the whole project" modal they open.
  const [splitOpen, setSplitOpen] = useState(false);
  const fileInputRef = useRef(null);

  const projectRef = useRef(project);
  // Chapter / page from the URL at mount time. Kept in refs so the one-time
  // project load does not re-run every time the URL changes.
  const routeChapterRef = useRef(routeChapter);
  const routePageRef = useRef(routePageKey);
  const preliminaryRouteRef = useRef(isPreliminaryRoute);

  useEffect(() => {
    projectRef.current = project;
  }, [project]);

  useEffect(() => {
    preliminaryRouteRef.current = isPreliminaryRoute;
  }, [isPreliminaryRoute]);

  /**
   * Record one AI edit result on the editor card. This page keeps the chat for
   * requests only: what was actually changed is reported next to the document
   * it changed.
   */
  const pushCardUpdate = useCallback((text, tone = 'ok') => {
    const cleaned = String(text || '').trim();
    if (!cleaned) return;
    setCardUpdates((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        text: cleaned,
        tone,
        timestamp: new Date(),
      },
      ...prev,
    ].slice(0, 6));
  }, []);

  // Updates belong to the document on screen; leaving it clears the log.
  useEffect(() => {
    setCardUpdates([]);
  }, [activeChapter, activePageKey]);

  const chapterEditor = useChapterEditor({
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
  });

  const preliminaryEditor = usePreliminaryEditor({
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
  });

  const { loadChapter, flushActiveChapter, applyImportedProject: applyImportedChapters } =
    chapterEditor;
  const { loadPage, flushActivePage, applyImportedProject: applyImportedPages } =
    preliminaryEditor;
  const applySyncedChapter = chapterEditor.applySyncedProject;
  const applySyncedPage = preliminaryEditor.applySyncedProject;

  const activeMessages = useMemo(
    () => messagesByChapter[activeChapter] || EMPTY_MESSAGES,
    [messagesByChapter, activeChapter]
  );

  const activePageMessages = useMemo(
    () => messagesByPage[activePageKey] || EMPTY_MESSAGES,
    [messagesByPage, activePageKey]
  );

  const topicReady = Boolean(presentValue(project?.topic) || presentValue(project?.title));

  const ensureProject = useCallback(async () => {
    const response = await fetchProjectsShared();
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
    invalidateProjectCache();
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

        // Show the project first. Pulling text saved from the chat into it
        // re-derives chapter summaries on the server and can take many seconds,
        // so it runs after the editor is on screen instead of holding it behind
        // a spinner.
        const loaded = initial;
        if (ignore) return;

        setProject(loaded);
        const { byChapter, byPage } = groupChatHistory(loaded?.chatHistory);
        setMessagesByChapter(byChapter);
        setMessagesByPage(byPage);

        const firstSaved = CHAPTER_META.find((meta) => {
          const chapter = chapterFromProject(loaded, meta.number);
          return String(chapter?.content || '').trim().length >= 40;
        });
        const requested = routeChapterRef.current;
        const start = requested || readLastChapter() || firstSaved?.number || 1;
        loadChapter(loaded, start);

        // Preliminary editor: reopen the page in the URL, else the last page
        // used, else the first page that already has content.
        const requestedPage = routePageRef.current;
        const startPage = requestedPage
          || readLastPage()
          || firstSavedPageKey(loaded)
          || DEFAULT_PAGE_KEY;
        loadPage(loaded, startPage);

        if (preliminaryRouteRef.current) {
          // /edit-project/preliminary and unknown page keys get a canonical URL.
          if (!requestedPage && !ignore) navigate(preliminaryPath(startPage), { replace: true });
        } else if (!requested && !ignore) {
          // /edit-project and bad chapter numbers get a canonical per-chapter URL.
          navigate(chapterPath(start), { replace: true });
        }

        // Background pull: text saved from the chat lands in the matching
        // chapter or preliminary page without delaying the editor.
        if (initial._id) {
          projectAPI.syncSavedContent(initial._id)
            .then((syncResponse) => {
              if (ignore) return;
              const refreshed = syncResponse.data?.data;
              if (!refreshed) return;
              applySyncedChapter(refreshed, loaded);
              applySyncedPage(refreshed, loaded);
              const pulledNote = pulledContentNote(syncResponse.data?.pulled);
              if (pulledNote) setStatusNote(pulledNote);
            })
            .catch((syncError) => {
              // The editor still works on the project already on screen.
              console.error('Failed to pull saved content into the editor:', syncError);
            });
        }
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
  }, [emailLocked, ensureProject, loadChapter, loadPage, navigate, applySyncedChapter, applySyncedPage]);

  // Move between the chapter editor and the preliminary editor, saving the
  // editor being left first.
  const openChapters = async () => {
    await flushActivePage();
    navigate(chapterPath(activeChapter));
  };

  const openPreliminary = async () => {
    await flushActiveChapter();
    navigate(preliminaryPath(activePageKey || DEFAULT_PAGE_KEY));
  };

  /**
   * Save a whole document that was split in the browser. The section text was
   * already reviewed in SplitProjectModal, so this writes it in one backend
   * request. The editor being left is flushed first so a stale autosave cannot
   * overwrite an imported chapter with the older text still on screen.
   */
  const importProjectDocument = useCallback(async (payload) => {
    const projectId = projectRef.current?._id;
    if (!projectId) throw new Error('Open your project first, then import the document.');

    if (isPreliminaryRoute) {
      const flushResult = await flushActivePage();
      if (flushResult === 'failed') {
        throw new Error('Could not save the page in the editor, so nothing was imported. Check your connection and try again.');
      }
    } else {
      const flushResult = await flushActiveChapter();
      if (flushResult === 'failed') {
        throw new Error('Could not save the chapter in the editor, so nothing was imported. Check your connection and try again.');
      }
    }

    const response = await projectAPI.importProjectDocument(projectId, payload);
    const refreshed = response.data?.data;
    if (!refreshed) throw new Error('The import did not return your project.');

    setProject(refreshed);
    projectRef.current = refreshed;

    // The imported text is the saved text now; replace any stale editor draft
    // for a target that was just written.
    applyImportedChapters(refreshed, payload);
    applyImportedPages(refreshed, payload);

    if (response.data?.questionnaire) {
      noteQuestionnaireFromChapter({ chapterNumber: 3, questionnaire: response.data.questionnaire });
    }

    const imported = response.data?.imported || {
      chapters: (payload.chapters || []).map((chapter) => chapter.chapterNumber),
      preliminaryPages: (payload.preliminaryPages || []).map((page) => page.key),
      reference: Boolean(payload.reference),
    };

    const parts = [];
    if (imported.chapters?.length) parts.push(`Chapter ${imported.chapters.join(', ')}`);
    if (imported.preliminaryPages?.length) {
      parts.push(`${imported.preliminaryPages.length} preliminary page${imported.preliminaryPages.length === 1 ? '' : 's'}`);
    }
    if (imported.reference) parts.push('References');
    setStatusNote(`Imported ${parts.join(' and ') || 'your document'} from the file.`);
    window.dispatchEvent(new CustomEvent('projectContentChanged'));

    return imported;
  }, [
    applyImportedChapters,
    applyImportedPages,
    flushActiveChapter,
    flushActivePage,
    isPreliminaryRoute,
  ]);

  const closeSplit = useCallback(() => setSplitOpen(false), []);
  const openSplit = useCallback(() => setSplitOpen(true), []);

  if (loading || emailLocked) {
    return <EditorGate loading={loading} emailLocked={emailLocked} />;
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-white dark:bg-neutral-950">
      <EditorPanel
        isPreliminaryRoute={isPreliminaryRoute}
        panelOpen={panelOpen}
        onPanelOpenChange={setPanelOpen}
        openChapters={openChapters}
        openPreliminary={openPreliminary}
        activeChapter={activeChapter}
        activePageKey={activePageKey}
        activeMeta={chapterEditor.activeMeta}
        activePageMeta={preliminaryEditor.activePageMeta}
        savedChapters={chapterEditor.savedChapters}
        savedPages={preliminaryEditor.savedPages}
        savedPageCount={preliminaryEditor.savedPageCount}
        draftText={draftText}
        pageDraftText={pageDraftText}
        onDraftChange={chapterEditor.handleDraftChange}
        onPageDraftChange={preliminaryEditor.handleDraftChange}
        onDraftBlur={chapterEditor.handleDraftBlur}
        onPageBlur={preliminaryEditor.handleDraftBlur}
        autoSaveState={chapterEditor.autoSaveState}
        pageAutoSaveState={preliminaryEditor.pageAutoSaveState}
        hasUnsavedDraft={chapterEditor.hasUnsavedDraft}
        hasUnsavedPage={preliminaryEditor.hasUnsavedPage}
        activeSaved={chapterEditor.activeSaved}
        activePageSaved={preliminaryEditor.activePageSaved}
        statusNote={statusNote}
        error={error}
        topicReady={topicReady}
        cardUpdates={cardUpdates}
        onClearUpdates={() => setCardUpdates([])}
      />

      <EditProjectChat
        isPreliminaryRoute={isPreliminaryRoute}
        projectId={project?._id}
        projectName={presentValue(project?.topic) || presentValue(project?.title)}
        activeChapter={activeChapter}
        activePageKey={activePageKey}
        activeMessages={activeMessages}
        activePageMessages={activePageMessages}
        activeChapterTitle={chapterEditor.activeMeta.title}
        activePageLabel={preliminaryEditor.activePageMeta.label}
        onChapterMessagesChange={(next) => {
          setMessagesByChapter((prev) => ({ ...prev, [activeChapter]: next }));
        }}
        onPageMessagesChange={(next) => {
          setMessagesByPage((prev) => ({ ...prev, [activePageKey]: next }));
        }}
        handleEditChat={chapterEditor.handleEditChat}
        handlePreliminaryChat={preliminaryEditor.handlePreliminaryChat}
        exportContentForMessage={chapterEditor.exportContentForMessage}
        exportPageContent={preliminaryEditor.exportPageContent}
        downloadPreliminaryPages={preliminaryEditor.downloadPreliminaryPages}
        readingFile={isPreliminaryRoute ? preliminaryEditor.readingFile : chapterEditor.readingFile}
        savingChapter={chapterEditor.savingChapter}
        savingPage={preliminaryEditor.savingPage}
        draftText={draftText}
        canImport={Boolean(project?._id)}
        fileInputRef={fileInputRef}
        onFilePick={isPreliminaryRoute ? preliminaryEditor.handleFilePick : chapterEditor.handleFilePick}
        onImportClick={openSplit}
        onDownloadChapter={chapterEditor.downloadChapterDraft}
        onDownloadPages={preliminaryEditor.downloadPreliminaryPages}
      />

      <SplitProjectModal
        open={splitOpen}
        onClose={closeSplit}
        onImport={importProjectDocument}
      />
    </div>
  );
};

export default EditProject;
