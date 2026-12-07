import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  LuCheck,
  LuFileUp,
  LuLoader,
  LuUpload,
} from 'react-icons/lu';
import ChatUI from '../components/ChatUI';
import { aiAPI, projectAPI } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { noteQuestionnaireFromChapter } from '../utils/chapterFlow';
import { extractChapterText, normalizeChapterText } from '../utils/chapterFileText';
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
  'In Chapter 1, tighten the statement of the problem',
  'Chapter 2: add one more empirical review paragraph',
  'Shorten the sampling technique in Chapter 3',
  'In Chapter 4, clarify how Table 4.1 answers RQ1',
  'Chapter 5: make the recommendations more practical',
];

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

const EditProject = () => {
  const { user } = useAuth();
  const emailLocked = needsEmailConfirmation(user);
  const fileInputRef = useRef(null);

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeChapter, setActiveChapter] = useState(1);
  const [draftText, setDraftText] = useState('');
  const [savingChapter, setSavingChapter] = useState(false);
  const [readingFile, setReadingFile] = useState(false);
  const [statusNote, setStatusNote] = useState('');
  const [messages, setMessages] = useState([]);
  const [panelOpen, setPanelOpen] = useState(true);

  const topicReady = Boolean(presentValue(project?.topic) || presentValue(project?.title));

  const hydrateMessages = useCallback((loaded) => {
    const history = Array.isArray(loaded?.chatHistory) ? loaded.chatHistory : [];
    const revisionThread = history
      .filter((item) => item.kind === 'revision')
      .map((item) => ({
        role: item.role,
        content: item.content,
        timestamp: item.timestamp,
        chapterNumber: item.chapterNumber,
      }));
    setMessages(revisionThread);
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
      .then((loaded) => {
        if (ignore || !loaded) return;
        setProject(loaded);
        hydrateMessages(loaded);
        const firstSaved = CHAPTER_META.find((meta) => {
          const chapter = chapterFromProject(loaded, meta.number);
          return String(chapter?.content || '').trim().length >= 40;
        });
        const start = firstSaved?.number || 1;
        setActiveChapter(start);
        setDraftText(String(chapterFromProject(loaded, start)?.content || ''));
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
  }, [emailLocked, ensureProject, hydrateMessages]);

  useEffect(() => {
    if (!project) return;
    setDraftText(String(chapterFromProject(project, activeChapter)?.content || ''));
    // Only reload the editor when the selected chapter changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeChapter]);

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

  const activeMeta = CHAPTER_META.find((item) => item.number === activeChapter) || CHAPTER_META[0];
  const activeSaved = savedChapters[activeChapter];

  const selectChapter = (number) => {
    setActiveChapter(number);
    setStatusNote('');
    setError('');
  };

  const saveChapterContent = async (content, number = activeChapter) => {
    if (!project?._id) return null;
    const cleaned = normalizeChapterText(content);
    if (cleaned.length < 40) {
      setError('Paste or upload the chapter text first. A chapter needs at least a short paragraph.');
      return null;
    }

    setSavingChapter(true);
    setError('');
    setStatusNote('');
    try {
      const response = await projectAPI.importChapter(project._id, {
        chapterNumber: number,
        content: cleaned,
      });
      const payload = response.data?.data || {};
      const nextChapter = payload.chapter;
      setProject((prev) => {
        if (!prev) return prev;
        const chapters = [...(prev.chapters || [])];
        const index = chapters.findIndex((item) => Number(item.chapterNumber) === number);
        if (index >= 0) chapters[index] = { ...chapters[index], ...nextChapter };
        else chapters.push(nextChapter);
        return {
          ...prev,
          chapters,
          source: payload.source || 'imported',
          totalWordCount: payload.totalWordCount ?? prev.totalWordCount,
          ...(payload.chapter1Summary ? { chapter1Summary: payload.chapter1Summary } : {}),
        };
      });
      if (number === activeChapter) setDraftText(cleaned);
      if (payload.questionnaire) noteQuestionnaireFromChapter({ chapterNumber: 3, questionnaire: payload.questionnaire });
      setStatusNote(`Chapter ${number} saved (${payload.chapter?.wordCount || wordCountOf(cleaned)} words).`);
      return payload;
    } catch (saveError) {
      console.error('Failed to save chapter:', saveError);
      setError(saveError.response?.data?.message || 'Failed to save that chapter.');
      return null;
    } finally {
      setSavingChapter(false);
    }
  };

  const handleFilePick = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setReadingFile(true);
    setError('');
    setStatusNote('');
    try {
      const text = await extractChapterText(file);
      setDraftText(text);
      setStatusNote(`Loaded ${file.name}. Review the text, then save Chapter ${activeChapter}.`);
    } catch (fileError) {
      setError(fileError.message || 'Could not read that file.');
    } finally {
      setReadingFile(false);
    }
  };

  const handleEditChat = async (thread) => {
    const latest = [...(thread || [])].reverse().find((item) => item.role === 'user');
    const message = String(latest?.content || '').trim();
    if (!message) return 'Tell me what to edit.';
    if (!project?._id) return 'Save a chapter first, then tell me what to edit.';

    try {
      const response = await aiAPI.reviseChapter({
        projectId: project._id,
        message,
        chapterNumber: activeChapter,
      });
      const data = response.data?.data || {};
      const reply = data.response || 'I could not apply that edit.';

      if (data.updated && data.chapter) {
        const number = Number(data.chapterNumber) || activeChapter;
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
          return {
            ...prev,
            chapters,
            totalWordCount: data.totalWordCount ?? prev.totalWordCount,
            ...(data.chapter1Summary ? { chapter1Summary: data.chapter1Summary } : {}),
          };
        });
        if (Number(data.chapterNumber) === activeChapter || !data.chapterNumber) {
          setDraftText(String(data.chapter.content || ''));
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
            Add chapters you already wrote, then ask the AI to change the part you name.
          </p>
          {project?.topic ? (
            <p className="mt-3 line-clamp-2 text-xs text-neutral-600 dark:text-neutral-300">
              {project.topic}
            </p>
          ) : null}
        </div>

        <div className="flex gap-1 overflow-x-auto border-b border-neutral-200 px-2 py-2 dark:border-neutral-800">
          {CHAPTER_META.map((meta) => {
            const state = savedChapters[meta.number];
            const selected = activeChapter === meta.number;
            return (
              <button
                key={meta.number}
                type="button"
                onClick={() => selectChapter(meta.number)}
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
              </button>
            );
          })}
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
          <div>
            <h2 className="text-sm font-medium text-neutral-950 dark:text-white">
              Chapter {activeMeta.number}: {activeMeta.title}
            </h2>
            <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
              Paste the chapter, or upload a .txt / .docx file. Save it before asking for an edit.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={readingFile || savingChapter}
              className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-3 py-1.5 text-xs text-neutral-800 transition hover:border-neutral-950 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-200 dark:hover:border-white"
            >
              {readingFile ? <LuLoader className="h-3.5 w-3.5 animate-spin" /> : <LuUpload className="h-3.5 w-3.5" />}
              Upload file
            </button>
            <button
              type="button"
              onClick={() => saveChapterContent(draftText)}
              disabled={savingChapter || readingFile || draftText.trim().length < 40}
              className="inline-flex items-center gap-2 rounded-full bg-neutral-950 px-3 py-1.5 text-xs text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
            >
              {savingChapter ? <LuLoader className="h-3.5 w-3.5 animate-spin" /> : <LuFileUp className="h-3.5 w-3.5" />}
              {activeSaved?.saved ? 'Update chapter' : 'Save chapter'}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.md,.docx,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="hidden"
              onChange={handleFilePick}
            />
          </div>

          <textarea
            value={draftText}
            onChange={(event) => setDraftText(event.target.value)}
            placeholder={`Paste Chapter ${activeMeta.number} here...`}
            className="min-h-[220px] flex-1 resize-y rounded-2xl border border-neutral-200 bg-neutral-50 px-3 py-3 text-sm leading-relaxed text-neutral-900 outline-none focus:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100 dark:focus:border-neutral-600"
          />

          <div className="flex items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
            <span>{wordCountOf(draftText)} words in editor</span>
            {activeSaved?.saved ? <span>Saved on project</span> : <span>Not saved yet</span>}
          </div>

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
            {panelOpen ? 'Hide chapters' : 'Show chapters'}
          </button>
          <span className="text-xs text-neutral-500">Editing Chapter {activeChapter}</span>
        </div>

        <div className="min-h-0 flex-1">
          <ChatUI
            projectId={project?._id}
            projectName={presentValue(project?.topic) || presentValue(project?.title)}
            chapterNumber={activeChapter}
            initialMessages={messages}
            onMessagesChange={setMessages}
            customChatHandler={handleEditChat}
            taskMode="edit"
            promptExamples={EDIT_PROMPT_EXAMPLES}
            placeholder={`Ask to edit Chapter ${activeChapter}, e.g. tighten the objectives`}
            headerTitle="Edit with AI"
            headerSubtitle="Name the chapter and the part to change. Only that part is updated."
            showHeader
            variant="hero"
          />
        </div>
      </section>
    </div>
  );
};

export default EditProject;
