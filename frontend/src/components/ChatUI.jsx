import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { aiAPI, projectAPI } from '../api/api';
import SaveContentModal from './SaveContentModal';
import GenerationProgressCard from './GenerationProgressCard';
import BackgroundActivityPill from './BackgroundActivityPill';
import {
  buildDownloadBasename,
  handleDownloadDocx,
  handleDownloadDocxPages,
  resolveProjectDownloadName,
} from '../utils/downloadUtils';
import { LuArrowUp, LuArrowUpRight, LuPlus } from 'react-icons/lu';
import { useTypewriterCycle } from '../hooks/useTypewriterCycle';
import { CHAT_PROMPT_EXAMPLES } from '../constants/chatPromptExamples';
import { BrandMark } from './brand/Logo';
import { noteQuestionnaireFromChapter, toChatMessages, withChapterAction } from '../utils/chapterFlow';
import { readQuotaError } from '../utils/aiQuota';
import { resolveGenerationTask } from '../utils/generationProgress';
import ChapterQuestionnaireReveal from './ChapterQuestionnaireReveal';

// Suggestions under the empty composer for the general chat pages (Chat and
// Dashboard). The chat's main job is writing one chapter at a time, so each
// chip starts a real chapter draft: "Write Chapter N: <title>" is what the
// backend's chapter intent understands.
const DEFAULT_HERO_CHIPS = [
  { label: 'Chapter 1: Introduction', prompt: 'Write Chapter 1: Introduction for my project' },
  { label: 'Chapter 2: Literature Review', prompt: 'Write Chapter 2: Literature Review for my project' },
  { label: 'Chapter 3: Methodology', prompt: 'Write Chapter 3: Methodology for my project' },
  { label: 'Chapter 4: Analysis', prompt: 'Write Chapter 4: Results and Analysis for my project' },
  { label: 'Chapter 5: Recommendations', prompt: 'Write Chapter 5: Conclusion and Recommendations for my project' },
];

const ChatUI = ({
  projectId,
  projectName = '',
  chapterNumber = 0,
  initialMessages,
  onContentUpdate,
  onMessagesChange,
  onSendMessage,
  customChatHandler,
  downloadContentForMessage,
  // Lets the host page supply the "all preliminary pages" download (e.g. the
  // editor saves the page on screen first). Falls back to the project API.
  downloadPreliminaryPages,
  downloadChapterNumber,
  placeholder = 'Ask anything',
  taskMode = '',
  promptExamples = CHAT_PROMPT_EXAMPLES,
  heroChips = DEFAULT_HERO_CHIPS,
  heroTitle = 'What can I help with?',
  variant = 'default',
  // The edit-project page puts the chat below the editor, so its hero needs to
  // fit a shorter column without clipping the composer or the chips.
  compactHero = false,
  showHeader = true,
  headerTitle = "AI Assistant",
  headerSubtitle = null,
  // Page-scoped chats (e.g. the preliminary editor) name their page here, so a
  // "Save" click can be tied to that preliminary page.
  preliminaryPageKey = '',
  // Replaces the "New project" button inside the composer. The edit-project
  // page uses it for its document actions (upload, import, download), which
  // belong to the project already open, not to starting another one.
  composerActions = null,
  resetTrigger = 0
}) => {
  const [messages, setMessages] = useState(initialMessages || []);
  const [inputMessage, setInputMessage] = useState('');
  const [inputFocused, setInputFocused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [generationTask, setGenerationTask] = useState(null);
  const [activeStepLabel, setActiveStepLabel] = useState('');
  const [hasError, setHasError] = useState(false);
  const [quotaBanner, setQuotaBanner] = useState(null);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [contentToSave, setContentToSave] = useState('');
  // Page key of the saved reply (preliminary chats), so Saved content knows
  // which preliminary page it belongs to.
  const [preliminaryPageToSave, setPreliminaryPageToSave] = useState('');
  const [resolvedProjectName, setResolvedProjectName] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const sendingRef = useRef(false);
  const navigate = useNavigate();
  const isHero = variant === 'hero';

  const loadProjectDownloadName = useCallback(async (id) => {
    if (!id) {
      setResolvedProjectName('');
      return '';
    }
    try {
      const response = await projectAPI.getProject(id);
      const project = response.data?.data;
      const name =
        resolveProjectDownloadName(project?.topic, project?.title) ||
        String(project?.topic || project?.title || '').trim();
      setResolvedProjectName(name);
      return name;
    } catch (error) {
      console.error('Failed to load project name for download:', error);
      return '';
    }
  }, []);

  useEffect(() => {
    const fromProp =
      resolveProjectDownloadName(projectName) || String(projectName || '').trim();
    if (fromProp) {
      setResolvedProjectName(fromProp);
      return undefined;
    }
    let cancelled = false;
    (async () => {
      const name = await loadProjectDownloadName(projectId);
      if (!cancelled && !name) setResolvedProjectName('');
    })();
    return () => {
      cancelled = true;
    };
  }, [projectId, projectName, loadProjectDownloadName]);

  const applyQuotaError = (errorOrInfo) => {
    const quota = errorOrInfo?.message && errorOrInfo?.code
      ? errorOrInfo
      : readQuotaError(errorOrInfo);
    if (!quota) return null;
    setQuotaBanner(quota);
    setHasError(true);
    return quota;
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    // Seed messages when a new conversation (e.g., different chapter) is opened.
    // Only run when a real initialMessages array is provided.
    if (!initialMessages || !Array.isArray(initialMessages)) {
      return;
    }

    setMessages(initialMessages);
    setHasError(initialMessages.some((m) => m.isError));
  }, [initialMessages]);

  // Reset chat when resetTrigger changes
  useEffect(() => {
    if (resetTrigger > 0) {
      setMessages(initialMessages || []);
      setHasError(false);
      setInputMessage('');
      if (typeof onMessagesChange === 'function') {
        onMessagesChange(initialMessages || []);
      }
    }
  }, [resetTrigger, initialMessages, onMessagesChange]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, activeStepLabel]);

  const clearGenerationProgress = () => {
    setGenerationTask(null);
    setActiveStepLabel('');
  };

  const submitText = async (rawText) => {
    const text = String(rawText || '').trim();
    if (!text || isLoading || sendingRef.current) return;
    sendingRef.current = true;

    const userMessage = {
      role: 'user',
      content: text,
      timestamp: new Date()
    };

    const task = resolveGenerationTask(text, chapterNumber, taskMode);
    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);
    setGenerationTask(task);
    setActiveStepLabel(task.steps[0] || task.shortLabel);
    setHasError(false);

    try {
      if (onSendMessage) {
        const result = await onSendMessage(text);
        if (result?.cancelled) {
          setMessages((prev) => prev.slice(0, -1));
          setInputMessage(text);
          return;
        }
        if (result?.quotaError) {
          applyQuotaError(result.quotaError);
          // Say why no answer arrived, right where the reply would have been.
          const quotaNotice = {
            role: 'assistant',
            content: result.quotaError.message,
            timestamp: new Date(),
            isError: true,
            quotaNotice: true
          };
          setMessages((prev) => {
            const last = prev[prev.length - 1];
            const alreadyShown = last?.isError
              && String(last.content || '').trim() === String(quotaNotice.content || '').trim();
            return alreadyShown ? prev : [...prev, quotaNotice];
          });
        }
      } else {
        let aiMessage;

        if (customChatHandler) {
          const aiResponse = await customChatHandler([...messages, userMessage]);
          if (aiResponse && typeof aiResponse === 'object' && !Array.isArray(aiResponse)) {
            // Structured reply: the page supplies the text plus optional
            // follow-up metadata (e.g. "did you mean Chapter 2?" choices).
            // A `hidden` reply means the page already reported the outcome
            // somewhere else (e.g. inside its editor card), so the chat keeps
            // only the request and adds no bubble.
            const { content: structuredContent, hidden, ...structuredMeta } = aiResponse;
            aiMessage = {
              role: 'assistant',
              content: String(structuredContent ?? ''),
              timestamp: new Date(),
              hidden: Boolean(hidden),
              ...structuredMeta
            };
          } else {
            aiMessage = {
              role: 'assistant',
              content: String(aiResponse ?? ''),
              timestamp: new Date()
            };
          }
        } else {
          const response = await aiAPI.chat({
            messages: toChatMessages([...messages, userMessage]),
            projectId,
            chapterNumber
          });
          const payload = response.data?.data || {};
          if (!payload.response) {
            throw new Error('Empty AI response');
          }
          noteQuestionnaireFromChapter(payload);
          aiMessage = withChapterAction({
            role: 'assistant',
            content: payload.response,
            timestamp: new Date(),
            questionnaire: payload.questionnaire?.questions?.length ? payload.questionnaire : undefined
          }, payload);
        }

        const updatedMessages = aiMessage.hidden
          ? [...messages, userMessage]
          : [...messages, userMessage, aiMessage];
        setMessages(updatedMessages);

        if (typeof onMessagesChange === 'function') {
          onMessagesChange(updatedMessages);
        }
      }
    } catch (error) {
      console.error('Chat error:', error);
      const quota = applyQuotaError(error);
      const errorMessage = {
        role: 'assistant',
        content: quota?.message || error.response?.data?.message || 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
        isError: true
      };
      const updatedMessages = [...messages, userMessage, errorMessage];
      setMessages(updatedMessages);
      if (typeof onMessagesChange === 'function') {
        onMessagesChange(updatedMessages);
      }
      setHasError(true);
    } finally {
      sendingRef.current = false;
      setIsLoading(false);
      clearGenerationProgress();
    }
  };

  const sendButton = (className, iconClassName) => (
    <button
      type="submit"
      className={className}
      aria-label={isLoading ? 'Sending message' : 'Send message'}
      aria-busy={isLoading}
      disabled={!inputMessage.trim() || isLoading}
    >
      {isLoading ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
      ) : (
        <LuArrowUp className={iconClassName} aria-hidden />
      )}
    </button>
  );

  const handleSendMessage = (event) => {
    event.preventDefault();
    submitText(inputMessage);
  };

  const pendingStepReply = () => {
    const message = [...messages].reverse().find((item) => item.role === 'assistant' && !item.isError);
    if (!message) return null;
    const action = withChapterAction(message, message);
    if (action?.nextChapter) {
      return {
        message,
        kind: 'chapter',
        label: action.continuationLabel || `Proceed with Chapter ${action.nextChapter}`,
      };
    }
    if (action?.nextPreliminary) {
      return {
        message,
        kind: 'preliminary',
        label: action.continuationLabel || 'Proceed to the next preliminary page',
      };
    }
    return null;
  };

  const pendingChapterReply = pendingStepReply;

  const pendingAlignmentReply = () => {
    const message = [...messages].reverse().find((item) => item.role === 'assistant' && !item.isError);
    if (!message) return null;
    const action = withChapterAction(message, message);
    if (!action?.alignmentPrompt || !Array.isArray(action.alignmentActions) || !action.alignmentActions.length) {
      return null;
    }
    return {
      message,
      actions: action.alignmentActions,
    };
  };

  // A page-scoped confirmation (e.g. "You are on Chapter 3 but named Chapter 1")
  // renders its answers as quick replies under the composer.
  const pendingClarificationReply = () => {
    const message = [...messages].reverse().find((item) => item.role === 'assistant' && !item.isError);
    if (!Array.isArray(message?.clarifyOptions) || !message.clarifyOptions.length) return null;
    return {
      message,
      actions: message.clarifyOptions,
    };
  };

  const clearChat = () => {
    setMessages([]);
    setHasError(false);
    if (typeof onMessagesChange === 'function') {
      onMessagesChange([]);
    }
  };

  // When the page supplies this (e.g. the Edit project page), downloads and
  // "Save" use the full chapter text from the editor instead of the AI reply.
  const exportContentFor = useCallback((message) => {
    if (typeof downloadContentForMessage === 'function') {
      const override = downloadContentForMessage(message);
      if (typeof override === 'string' && override.trim()) return override;
    }
    return message?.content || '';
  }, [downloadContentForMessage]);

  const isSuggestionMessage = (content) => {
    if (!content) return false;
    const lowered = content.toLowerCase();
    return (
      lowered.includes('revised version') ||
      lowered.includes('suggested content') ||
      lowered.startsWith('revised text:') ||
      lowered.startsWith('here is a revised') ||
      lowered.startsWith('here is the improved') ||
      lowered.startsWith('updated version:')
    );
  };

  const handleApplySuggestion = (messageContent) => {
    if (typeof onContentUpdate === 'function') {
      onContentUpdate(messageContent);
    }
  };

  const formatTimestamp = (timestamp) => {
    try {
      return new Date(timestamp).toLocaleTimeString();
    } catch {
      return '';
    }
  };

  const handleOpenSaveModal = (content, preliminaryPage = '') => {
    setContentToSave(content);
    setPreliminaryPageToSave(preliminaryPage || '');
    setIsSaveModalOpen(true);
  };

  const isEmptyChat = messages.length === 0;
  const showTypewriterPrompt =
    isEmptyChat && !inputFocused && !inputMessage.trim();
  const typewriterText = useTypewriterCycle(promptExamples, showTypewriterPrompt);
  const inputPlaceholder = isHero
    ? showTypewriterPrompt
      ? typewriterText || ' '
      : 'Ask anything about your final year project'
    : showTypewriterPrompt
      ? ' '
      : placeholder;

  const handleNewProject = () => {
    setInputMessage('');
    navigate('/chat', { state: { resetChat: true } });
  };

  const actionChipClass =
    'rounded-full border border-neutral-400/50 bg-white px-2.5 py-1 text-xs text-neutral-600 transition-colors hover:border-neutral-950 hover:text-neutral-950 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-300 dark:hover:border-white dark:hover:text-white';

  const chapterFromMessage = (message) => {
    // A page-scoped chat (e.g. a single chapter page) always names files for
    // that chapter, whatever the reply text happens to mention.
    const pinned = Number(downloadChapterNumber);
    if (Number.isInteger(pinned) && pinned >= 1 && pinned <= 5) return pinned;
    const fromMeta = Number(message?.chapterNumber || chapterNumber);
    if (Number.isInteger(fromMeta) && fromMeta >= 1 && fromMeta <= 5) return fromMeta;
    const match = String(message?.content || '').match(/\bChapter\s*([1-5])\b/i);
    return match ? Number(match[1]) : 0;
  };

  const downloadBasenameFor = async (message) => {
    let name =
      resolveProjectDownloadName(projectName, resolvedProjectName) ||
      String(projectName || resolvedProjectName || '').trim();
    if (!name && projectId) {
      name = await loadProjectDownloadName(projectId);
    }
    // Last resort: first non-empty line of the content (often the topic/heading).
    if (!name) {
      const firstLine = String(message?.content || '')
        .split('\n')
        .map((line) => line.trim())
        .find(Boolean);
      name = resolveProjectDownloadName(firstLine);
    }
    if (message?.preliminaryPage) {
      return buildDownloadBasename({
        projectName: `${name || 'finalyearng'}-${message.preliminaryLabel || 'Preliminary'}`,
        fallback: 'finalyearng-preliminary',
      });
    }
    return buildDownloadBasename({
      projectName: name,
      chapterNumber: chapterFromMessage(message),
      fallback: 'finalyearng-response',
    });
  };

  const downloadAllPreliminary = async () => {
    if (typeof downloadPreliminaryPages === 'function') {
      await downloadPreliminaryPages();
      return;
    }
    if (!projectId) return;
    try {
      const response = await projectAPI.getProject(projectId);
      const loaded = response.data?.data;
      const pages = [...(loaded?.preliminaryPages || [])]
        .filter((page) => String(page?.content || '').trim())
        .sort((left, right) => (left.order || 0) - (right.order || 0));
      if (!pages.length) return;
      const name = resolveProjectDownloadName(loaded?.topic, loaded?.title, projectName)
        || 'finalyearng-preliminary-pages';
      await handleDownloadDocxPages(pages, buildDownloadBasename({ projectName: `${name}-Preliminary-Pages` }));
    } catch (error) {
      console.error('Failed to download preliminary pages:', error);
    }
  };

  const renderExportActions = (message, chipClass) => {
    const content = exportContentFor(message);
    const usesEditorContent = typeof downloadContentForMessage === 'function';
    // A preliminary page download is always the whole set: one DOCX click and
    // every available preliminary page comes out, no page picking needed.
    const downloadsPreliminarySet = Boolean(message?.preliminaryPage || preliminaryPageKey);

    return (
    <>
      <button
        type="button"
        className={chipClass}
        title={downloadsPreliminarySet
          ? 'Download every saved preliminary page as one Word (.docx) document'
          : usesEditorContent
            ? 'Download the full chapter currently in the editor as a Word (.docx) document'
            : 'Download this content as a Word (.docx) document'}
        onClick={async () => {
          if (downloadsPreliminarySet) {
            await downloadAllPreliminary();
            return;
          }
          const basename = await downloadBasenameFor(message);
          handleDownloadDocx(content, basename);
        }}
      >
        DOCX
      </button>
      {/* PDF export temporarily disabled
      <button
        type="button"
        className={chipClass}
        onClick={() => handleDownloadPdf(message.content, downloadBasenameFor(message))}
      >
        PDF
      </button>
      */}
      <button
        type="button"
        className={chipClass}
        title="Save this content to a chapter or section in your project"
        onClick={() => handleOpenSaveModal(
          content,
          message?.preliminaryPage || preliminaryPageKey
        )}
      >
        Save
      </button>
    </>
    );
  };

  const renderMessageActions = (message) => {
    if (message.role !== 'assistant' || message.isError) return null;
    // A confirmation prompt is not content, so it never gets export actions.
    if (Array.isArray(message.clarifyOptions) && message.clarifyOptions.length) return null;
    const pendingChapter = pendingChapterReply();
    const pendingAlignment = pendingAlignmentReply();
    if (pendingChapter && message === pendingChapter.message) return null;
    if (pendingAlignment && message === pendingAlignment.message) return null;

    return (
      <div className={isHero ? 'flex flex-wrap items-center gap-2' : 'flex items-center gap-1'}>
        {renderExportActions(message, isHero ? actionChipClass : 'btn btn-ghost btn-xs')}
      </div>
    );
  };

  const renderComposerQuickReply = () => {
    const proceedClass = 'inline-flex rounded-full bg-neutral-950 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200';
    const secondaryClass = 'inline-flex rounded-full border border-neutral-400/50 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-950 hover:text-neutral-950 disabled:cursor-not-allowed disabled:opacity-60 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-200 dark:hover:border-white dark:hover:text-white';

    const pendingClarification = pendingClarificationReply();
    if (pendingClarification) {
      return (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {pendingClarification.actions.map((action, index) => (
            <button
              key={action.value || action.label}
              type="button"
              disabled={isLoading}
              onClick={() => submitText(action.value || action.label)}
              className={index === 0 ? proceedClass : secondaryClass}
            >
              {action.label}
            </button>
          ))}
        </div>
      );
    }

    const pendingAlignment = pendingAlignmentReply();
    if (pendingAlignment) {
      return (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {pendingAlignment.actions.map((action, index) => (
            <button
              key={action.value || action.label}
              type="button"
              disabled={isLoading}
              onClick={() => submitText(action.value || action.label)}
              className={index === 0 ? proceedClass : secondaryClass}
            >
              {action.label}
            </button>
          ))}
          {renderExportActions(pendingAlignment.message, actionChipClass)}
        </div>
      );
    }

    const pending = pendingChapterReply();
    if (!pending) return null;

    return (
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={isLoading}
          onClick={() => submitText(pending.label)}
          className={proceedClass}
        >
          {pending.label}
        </button>
        {renderExportActions(pending.message, actionChipClass)}
      </div>
    );
  };

  const handleChip = (chip) => {
    if (chip.to) {
      navigate(chip.to);
      return;
    }
    if (chip.prompt) {
      setInputMessage(chip.prompt);
    }
    inputRef.current?.focus();
  };

  const messageInputForm = isHero ? (
    <form onSubmit={handleSendMessage} className="w-full">
      <label htmlFor="chat-prompt" className="sr-only">
        Ask FinalYearNG
      </label>
      <div className="rounded-[1.6rem] border border-neutral-400/50 bg-neutral-100 p-2 text-left shadow-[0_2px_20px_-8px_rgba(0,0,0,0.15)] transition-colors focus-within:border-neutral-400 focus-within:bg-white dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-black/40 dark:focus-within:border-neutral-600 dark:focus-within:bg-neutral-900">
        <input
          id="chat-prompt"
          ref={inputRef}
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onFocus={() => setInputFocused(true)}
          onBlur={() => setInputFocused(false)}
          placeholder={inputPlaceholder}
          autoComplete="off"
          disabled={isLoading}
          aria-label="Ask FinalYearNG"
          className="block w-full border-0 bg-transparent px-4 pb-2 pt-3 text-base text-neutral-950 placeholder:text-neutral-500 focus:outline-none focus:ring-0 disabled:cursor-not-allowed disabled:opacity-60 dark:text-white dark:placeholder:text-neutral-400 sm:text-[1.05rem]"
        />
        <div className="flex items-end justify-between gap-2 px-2 pb-1 pt-1">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
            {composerActions || (
              <button
                type="button"
                onClick={handleNewProject}
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-sm text-neutral-600 transition-colors hover:bg-neutral-200/70 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
              >
                <LuPlus className="h-4 w-4" aria-hidden />
                New project
              </button>
            )}
          </div>
          {sendButton(
            'grid h-9 w-9 shrink-0 place-items-center rounded-full bg-neutral-950 text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200',
            'h-4 w-4'
          )}
        </div>
      </div>
    </form>
  ) : (
    <form onSubmit={handleSendMessage} className="flex gap-2 w-full">
      <input
        type="text"
        value={inputMessage}
        onChange={(e) => setInputMessage(e.target.value)}
        onFocus={() => setInputFocused(true)}
        onBlur={() => setInputFocused(false)}
        placeholder={inputPlaceholder}
        aria-label="Message AI assistant"
        className="flex-1 input shadow-sm"
        disabled={isLoading}
      />
      {sendButton('btn btn-primary shrink-0 h-11 w-11 rounded-full p-0', 'h-5 w-5 stroke-[2.25px]')}
    </form>
  );

  const quotaBannerEl = quotaBanner ? (
    <div
      role="status"
      className="shrink-0 border-b border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-100"
    >
      <div className="mx-auto flex max-w-3xl items-start justify-between gap-3">
        <p className="leading-relaxed">{quotaBanner.message}</p>
        <button
          type="button"
          className="shrink-0 rounded-full px-2 py-0.5 text-xs font-medium text-amber-900/80 hover:bg-amber-100 dark:text-amber-100 dark:hover:bg-amber-900/50"
          onClick={() => setQuotaBanner(null)}
          aria-label="Dismiss quota notice"
        >
          Dismiss
        </button>
      </div>
    </div>
  ) : null;

  return (
    <div className="flex flex-col h-full bg-white dark:bg-neutral-950">
      {quotaBannerEl}
      {isEmptyChat ? (
        isHero ? (
          <div
            className={`relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 sm:px-6 lg:px-8 ${
              compactHero ? 'py-6' : 'py-10'
            }`}
          >
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              <div className="absolute left-1/2 top-1/2 h-[42rem] w-[42rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(5,150,105,0.12),transparent)] dark:bg-[radial-gradient(closest-side,rgba(52,211,153,0.09),transparent)]" />
            </div>
            <div className="relative flex w-full max-w-3xl flex-col items-center text-center">
              {heroTitle ? (
                <h1
                  className={`font-medium tracking-tight text-neutral-950 dark:text-white ${
                    compactHero
                      ? 'text-3xl sm:text-4xl lg:text-5xl'
                      : 'text-4xl sm:text-5xl lg:text-[3.25rem]'
                  }`}
                >
                  {heroTitle}
                </h1>
              ) : null}
              <div
                className={`w-full ${
                  !heroTitle
                    ? ''
                    : compactHero
                      ? 'mt-5 sm:mt-6'
                      : 'mt-8 sm:mt-10'
                }`}
              >
                {messageInputForm}
              </div>
              <div className={`flex flex-wrap items-center justify-center gap-2 ${compactHero ? 'mt-4' : 'mt-5'}`}>
                {heroChips.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => handleChip(chip)}
                    className="inline-flex items-center gap-1 rounded-full border border-neutral-400/50 bg-white px-3.5 py-1.5 text-sm text-neutral-700 transition-colors hover:border-neutral-400 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300 dark:hover:border-neutral-600 dark:hover:text-white"
                  >
                    {chip.label}
                    {chip.to && <LuArrowUpRight className="h-3.5 w-3.5" aria-hidden />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
        <div className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 py-10">
          <div className="w-full max-w-2xl">
            <BrandMark size={44} className="mx-auto mb-6 text-neutral-900 dark:text-white" title="FinalYearNG" />
            <p
              className={`mb-8 min-h-[2rem] text-center text-xl sm:text-2xl font-medium tracking-tight text-neutral-700 dark:text-neutral-300 transition-opacity duration-300 ease-out ${
                showTypewriterPrompt ? 'opacity-100' : 'pointer-events-none opacity-0'
              }`}
              aria-live="polite"
            >
              <span>{typewriterText}</span>
              <span
                className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] rounded-full bg-neutral-600 dark:bg-neutral-400 motion-safe:animate-pulse"
                aria-hidden="true"
              />
            </p>
            <div className="w-full">{messageInputForm}</div>
          </div>
        </div>
        )
      ) : (
        <>
      <div className="relative min-h-0 flex-1 bg-white dark:bg-neutral-950">
        {isLoading && generationTask && (
          <BackgroundActivityPill task={generationTask} currentStep={activeStepLabel} />
        )}
        <div className="h-full overflow-y-auto overscroll-y-contain px-4 py-8 sm:px-6 lg:px-8">
        <div className={`mx-auto flex w-full max-w-3xl flex-col ${isHero ? 'gap-7' : 'gap-6'}`}>
          {messages.map((message, index) => {
            const isUser = message.role === 'user';
            const showApply =
              !isUser &&
              !message.isError &&
              isSuggestionMessage(message.content) &&
              typeof onContentUpdate === 'function';

            if (isHero) {
              return (
                <div key={index} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                  <div className={`flex min-w-0 ${isUser ? 'max-w-[85%]' : 'w-full gap-3'}`}>
                    {!isUser && (
                      <span
                        className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-neutral-400/50 bg-white text-neutral-950 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
                        aria-hidden="true"
                      >
                        <BrandMark size={15} />
                      </span>
                    )}
                    <div
                      className={
                        isUser
                          ? 'rounded-[1.4rem] bg-neutral-100 px-4 py-3 text-neutral-950 dark:bg-neutral-900 dark:text-white'
                          : message.isError
                            ? 'min-w-0 flex-1 rounded-[1.4rem] border border-red-200 bg-red-50 px-4 py-3 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200'
                            : 'min-w-0 flex-1 pt-0.5 text-neutral-800 dark:text-neutral-100'
                      }
                    >
                      <p className="whitespace-pre-wrap text-[15px] leading-7">{message.content}</p>
                      {message.questionnaire && (
                        <ChapterQuestionnaireReveal questionnaire={message.questionnaire} />
                      )}
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs text-neutral-400">{formatTimestamp(message.timestamp)}</span>
                        {renderMessageActions(message)}
                      </div>
                      {showApply && (
                        <button
                          type="button"
                          className="mt-3 inline-flex rounded-full bg-neutral-950 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
                          onClick={() => handleApplySuggestion(message.content)}
                        >
                          Apply to editor
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div key={index} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                <div className="flex w-full max-w-3xl">
                  {!isUser && (
                    <span
                      className="mr-3 mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-white"
                      aria-hidden="true"
                    >
                      <BrandMark size={15} />
                    </span>
                  )}
                  <div
                    className={`message-bubble flex-1 ${
                      isUser ? 'message-user' : message.isError ? 'message-error' : 'message-assistant'
                    }`}
                  >
                    <p className="whitespace-pre-wrap text-sm">{message.content}</p>
                    {message.questionnaire && (
                      <ChapterQuestionnaireReveal questionnaire={message.questionnaire} />
                    )}
                    <div className="mt-1 flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400">
                      <span>{formatTimestamp(message.timestamp)}</span>
                      {renderMessageActions(message)}
                    </div>
                    {showApply && (
                      <div className="mt-2">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleApplySuggestion(message.content)}
                        >
                          Apply to editor
                        </button>
                      </div>
                    )}
                  </div>
                  {isUser && (
                    <div className="ml-3 mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-950 text-xs font-semibold text-white dark:bg-white dark:text-neutral-950">
                      U
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {isLoading && generationTask && (
            <div className="flex justify-start">
              <div className={`flex ${isHero ? 'w-full gap-3' : 'w-full max-w-3xl'}`}>
                {isHero && (
                  <span
                    className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-neutral-400/50 bg-white dark:border-neutral-700 dark:bg-neutral-950"
                    aria-hidden="true"
                  >
                    <BrandMark size={15} />
                  </span>
                )}
                <div className={isHero ? 'min-w-0 flex-1 pt-0.5' : 'flex-1'}>
                  <GenerationProgressCard
                    task={generationTask}
                    compact={isHero}
                    onStepChange={(step) => setActiveStepLabel(step)}
                  />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
        </div>
      </div>

      <div className={`relative shrink-0 bg-white pb-[env(safe-area-inset-bottom)] dark:bg-neutral-950 ${isHero ? '' : 'border-t border-neutral-200 dark:border-neutral-800'}`}>
        {isHero && (
          <div className="pointer-events-none absolute inset-x-0 -top-10 h-10 bg-gradient-to-t from-white to-transparent dark:from-neutral-950" aria-hidden="true" />
        )}
        <div className="mx-auto max-w-3xl px-4 py-4 sm:px-6 lg:px-8">
          {renderComposerQuickReply()}
          {messageInputForm}
        </div>
      </div>
        </>
      )}

      <SaveContentModal
        isOpen={isSaveModalOpen}
        onClose={() => setIsSaveModalOpen(false)}
        projectId={projectId}
        contentToSave={contentToSave}
        preliminaryPage={preliminaryPageToSave}
      />
    </div>
  );
};

export default ChatUI;
