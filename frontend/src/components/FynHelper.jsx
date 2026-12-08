import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  LuArrowLeft,
  LuArrowRight,
  LuBookOpen,
  LuBot,
  LuCheck,
  LuChevronRight,
  LuLightbulb,
  LuLoader,
  LuSend,
  LuThumbsDown,
  LuThumbsUp,
  LuX
} from 'react-icons/lu';
import { helpAPI } from '../api/api';
import { FYN_OPEN_EVENT } from '../utils/fyn';

// Pages where FYN should stay out of the way (auth, public survey capture).
const HIDDEN_PREFIXES = [
  '/signin',
  '/login',
  '/signup',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/confirm-email',
  '/s/'
];

// Pages with a chat composer at the bottom; the floating robot would cover the
// send button, so those pages use the navbar and sidebar launchers instead.
const COMPOSER_PREFIXES = ['/chat', '/dashboard', '/topics', '/project/', '/edit-project'];

const DEFAULT_STARTERS = [
  'How do I generate project topics?',
  'How do I write my chapters?',
  'How do I create a questionnaire?',
  'How do I download my project?'
];

let messageId = 0;
const nextId = () => {
  messageId += 1;
  return `fyn-${Date.now()}-${messageId}`;
};

const categoryLabel = (category) => String(category || '').toUpperCase();

const FynAvatar = ({ size = 'md' }) => (
  <span
    className={`relative grid shrink-0 place-items-center rounded-2xl bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 ${
      size === 'sm' ? 'h-7 w-7' : 'h-10 w-10'
    }`}
    aria-hidden="true"
  >
    <LuBot className={size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'} />
    <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-accent-500 dark:border-neutral-950" />
  </span>
);

const StepList = ({ steps = [] }) => {
  if (!steps.length) return null;
  return (
    <ol className="mt-3 space-y-3">
      {steps.map((step, index) => (
        <li key={`${step.title || 'step'}-${index}`} className="flex gap-2.5">
          <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-neutral-950 text-[11px] font-semibold text-white dark:bg-white dark:text-neutral-950">
            {index + 1}
          </span>
          <div className="min-w-0">
            {step.title ? (
              <p className="text-sm font-medium leading-6 text-neutral-950 dark:text-white">{step.title}</p>
            ) : null}
            <p className="text-sm leading-6 text-neutral-600 dark:text-neutral-300">{step.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
};

const TipsBlock = ({ tips = [] }) => {
  if (!tips.length) return null;
  return (
    <div className="mt-3 rounded-2xl bg-neutral-100 px-3 py-2.5 dark:bg-neutral-900">
      <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-neutral-500 dark:text-neutral-400">
        <LuLightbulb className="h-3.5 w-3.5" aria-hidden />
        Good to know
      </p>
      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-5 text-neutral-600 dark:text-neutral-300">
        {tips.map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
      </ul>
    </div>
  );
};

const StarterChips = ({ starters = [], onPick }) => {
  if (!starters.length) return null;
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {starters.map((starter) => (
        <button
          key={starter}
          type="button"
          onClick={() => onPick(starter)}
          className="rounded-full border border-neutral-300 bg-white px-3 py-1.5 text-left text-xs font-medium text-neutral-800 transition-colors hover:border-neutral-950 hover:text-neutral-950 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-200 dark:hover:border-white dark:hover:text-white"
        >
          {starter}
        </button>
      ))}
    </div>
  );
};

// "Was this helpful?" — one vote per answer, stored against the logged question.
const FeedbackBar = ({ value = null, saving = false, error = false, onVote }) => {
  const answered = value !== null && value !== undefined;

  return (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
        {error
          ? 'Could not save that vote — try again.'
          : answered
            ? 'Thanks for the feedback'
            : 'Was this helpful?'}
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onVote(true)}
          disabled={saving}
          aria-pressed={value === true}
          aria-label="Yes, this answer helped"
          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
            value === true
              ? 'border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-neutral-950'
              : 'border-neutral-300 bg-white text-neutral-600 hover:border-neutral-950 hover:text-neutral-950 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-white dark:hover:text-white'
          }`}
        >
          {value === true ? <LuCheck className="h-3 w-3" aria-hidden /> : <LuThumbsUp className="h-3 w-3" aria-hidden />}
          Yes
        </button>
        <button
          type="button"
          onClick={() => onVote(false)}
          disabled={saving}
          aria-pressed={value === false}
          aria-label="No, this answer did not help"
          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
            value === false
              ? 'border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-neutral-950'
              : 'border-neutral-300 bg-white text-neutral-600 hover:border-neutral-950 hover:text-neutral-950 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-white dark:hover:text-white'
          }`}
        >
          {value === false ? <LuCheck className="h-3 w-3" aria-hidden /> : <LuThumbsDown className="h-3 w-3" aria-hidden />}
          No
        </button>
        {saving ? <LuLoader className="h-3.5 w-3.5 animate-spin text-neutral-400" aria-hidden /> : null}
      </div>
    </div>
  );
};

const GuideCard = ({ article, onOpenArticle, onNavigate }) => {
  if (!article) return null;

  const related = (article.related || []).filter((item) => item && item.slug !== article.slug);

  return (
    <div className="rounded-3xl border border-neutral-400/40 bg-white p-4 shadow-[0_18px_40px_-32px_rgba(0,0,0,0.45)] dark:border-neutral-800 dark:bg-neutral-900">
      <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400">
        {categoryLabel(article.category)}
      </p>
      <h3 className="mt-1 text-base font-medium tracking-tight text-neutral-950 dark:text-white">
        {article.title}
      </h3>
      <p className="mt-1.5 text-sm leading-6 text-neutral-600 dark:text-neutral-300">{article.summary}</p>

      <StepList steps={article.steps} />
      <TipsBlock tips={article.tips} />

      {article.links?.length ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {article.links.map((link) => (
            <button
              key={`${link.label}-${link.path}`}
              type="button"
              onClick={() => onNavigate(link.path)}
              className="inline-flex items-center gap-1.5 rounded-full bg-neutral-950 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
            >
              {link.label}
              <LuArrowRight className="h-3.5 w-3.5" aria-hidden />
            </button>
          ))}
        </div>
      ) : null}

      {related.length ? (
        <div className="mt-3 border-t border-neutral-200 pt-2.5 dark:border-neutral-800">
          <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-neutral-500 dark:text-neutral-400">
            Related guides
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {related.map((item) => (
              <button
                key={item.slug}
                type="button"
                onClick={() => onOpenArticle(item)}
                className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-1 text-xs text-neutral-700 transition-colors hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700"
              >
                {item.title}
                <LuChevronRight className="h-3 w-3" aria-hidden />
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
};

const FynHelper = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState('chat');
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [starters, setStarters] = useState(DEFAULT_STARTERS);
  const [guides, setGuides] = useState([]);
  const [guideCategories, setGuideCategories] = useState([]);
  const [guidesLoading, setGuidesLoading] = useState(false);
  const [guidesError, setGuidesError] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [questionTick, setQuestionTick] = useState(0);

  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const loadedRef = useRef(false);
  const previousFocusRef = useRef(null);
  const pendingQuestionRef = useRef('');
  const sendingRef = useRef(false);

  const pathname = location.pathname || '/';
  const hidden = HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  const hasComposer = COMPOSER_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  const handleNavigate = useCallback((path) => {
    navigate(path);
    setOpen(false);
  }, [navigate]);

  const pushAssistantGuide = useCallback((article) => {
    setMessages((prev) => [
      ...prev,
      { id: nextId(), role: 'assistant', kind: 'guide', article, alternatives: [] }
    ]);
  }, []);

  const openArticle = useCallback((article) => {
    if (!article) return;
    setView('chat');
    pushAssistantGuide(article);
  }, [pushAssistantGuide]);

  const loadGuides = useCallback(async () => {
    if (loadedRef.current) return;
    loadedRef.current = true;
    setGuidesLoading(true);
    setGuidesError('');
    try {
      const response = await helpAPI.getArticles();
      const data = response.data?.data || {};
      setGuides(Array.isArray(data.articles) ? data.articles : []);
      setGuideCategories(Array.isArray(data.categories) ? data.categories : []);
      if (Array.isArray(data.starters) && data.starters.length) {
        setStarters(data.starters);
      }
    } catch (error) {
      console.error('Failed to load FYN guides:', error);
      setGuidesError('Could not reach the help database. Check your connection and try again.');
      loadedRef.current = false;
    } finally {
      setGuidesLoading(false);
      setLoaded(true);
    }
  }, []);

  const askFyn = useCallback(async (rawQuestion) => {
    const question = String(rawQuestion || '').trim();
    if (!question || sendingRef.current) return;

    sendingRef.current = true;
    setSending(true);
    setInput('');
    setView('chat');
    setMessages((prev) => [
      ...prev,
      { id: nextId(), role: 'user', kind: 'text', text: question }
    ]);

    try {
      const response = await helpAPI.ask(question);
      const data = response.data?.data || {};
      const article = data.article
        ? {
          ...data.article,
          related: Array.isArray(data.alternatives) ? data.alternatives : []
        }
        : null;

      if (Array.isArray(data.starters) && data.starters.length) {
        setStarters(data.starters);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: nextId(),
          role: 'assistant',
          kind: data.matched && article ? 'guide' : 'fallback',
          article,
          questionId: data.questionId || '',
          feedback: null,
          feedbackSaving: false,
          feedbackError: false,
          message: data.message || '',
          alternatives: Array.isArray(data.alternatives) ? data.alternatives : [],
          starters: Array.isArray(data.starters) ? data.starters : []
        }
      ]);
    } catch (error) {
      console.error('FYN could not answer:', error);
      setMessages((prev) => [
        ...prev,
        {
          id: nextId(),
          role: 'assistant',
          kind: 'fallback',
          article: null,
          message:
            error.response?.data?.message
            || 'I could not reach the help database just now. Please try again in a moment.',
          alternatives: [],
          starters
        }
      ]);
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  }, [starters]);

  // Save a "Was this helpful?" vote against the logged question.
  const voteFeedback = useCallback(async (messageId, questionId, helpful) => {
    if (!questionId) return;

    setMessages((prev) => prev.map((message) => (
      message.id === messageId
        ? { ...message, feedback: helpful, feedbackSaving: true, feedbackError: false }
        : message
    )));

    try {
      await helpAPI.submitFeedback(questionId, helpful);
      setMessages((prev) => prev.map((message) => (
        message.id === messageId ? { ...message, feedbackSaving: false } : message
      )));
    } catch (error) {
      console.error('Could not save FYN feedback:', error);
      setMessages((prev) => prev.map((message) => (
        message.id === messageId
          ? { ...message, feedback: null, feedbackSaving: false, feedbackError: true }
          : message
      )));
    }
  }, []);

  // Load the guide list the first time FYN opens.
  useEffect(() => {
    if (!open || loadedRef.current) return;
    loadGuides();
  }, [open, loadGuides]);

  // Any launcher can open FYN, optionally with a question.
  useEffect(() => {
    const handleOpen = (event) => {
      const question = String(event.detail?.question || '').trim();
      if (question) {
        pendingQuestionRef.current = question;
        setQuestionTick((tick) => tick + 1);
      }
      setOpen(true);
    };
    window.addEventListener(FYN_OPEN_EVENT, handleOpen);
    return () => window.removeEventListener(FYN_OPEN_EVENT, handleOpen);
  }, []);

  // Once open, run a question passed by a launcher (for example a FAQ link).
  useEffect(() => {
    if (!open) return;
    const question = pendingQuestionRef.current;
    pendingQuestionRef.current = '';
    if (question) askFyn(question);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, questionTick]);

  useEffect(() => {
    if (!open) return undefined;

    previousFocusRef.current = document.activeElement;
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 80);

    const handleKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
      }
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const node = scrollRef.current;
    if (!node) return;
    node.scrollTop = node.scrollHeight;
  }, [messages, sending, open, view]);

  useEffect(() => {
    if (hidden && open) setOpen(false);
  }, [hidden, open]);

  if (hidden) return null;

  const renderAnswer = (message) => {
    const feedback = message.questionId ? (
      <FeedbackBar
        value={message.feedback}
        saving={message.feedbackSaving}
        error={message.feedbackError}
        onVote={(helpful) => voteFeedback(message.id, message.questionId, helpful)}
      />
    ) : null;

    if (message.kind === 'guide' && message.article) {
      return (
        <div className="flex gap-2.5">
          <FynAvatar size="sm" />
          <div className="min-w-0 flex-1">
            <GuideCard article={message.article} onOpenArticle={openArticle} onNavigate={handleNavigate} />
            {feedback}
          </div>
        </div>
      );
    }

    // Fallback: no confident article, offer guides instead of guessing.
    return (
      <div className="flex gap-2.5">
        <FynAvatar size="sm" />
        <div className="min-w-0 flex-1">
          <div className="rounded-3xl border border-neutral-300 bg-neutral-50 px-4 py-3 dark:border-neutral-700 dark:bg-neutral-900">
            <p className="text-sm leading-6 text-neutral-700 dark:text-neutral-200">{message.message}</p>
            <StarterChips starters={message.starters || starters} onPick={askFyn} />
            {message.alternatives?.length ? (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {message.alternatives.slice(0, 3).map((article) => (
                  <button
                    key={article.slug}
                    type="button"
                    onClick={() => openArticle(article)}
                    className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs text-neutral-700 ring-1 ring-neutral-200 transition-colors hover:text-neutral-950 dark:bg-neutral-950 dark:text-neutral-300 dark:ring-neutral-700 dark:hover:text-white"
                  >
                    {article.title}
                    <LuChevronRight className="h-3 w-3" aria-hidden />
                  </button>
                ))}
              </div>
            ) : null}
            <button
              type="button"
              onClick={() => setView('browse')}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-950 underline decoration-neutral-300 underline-offset-4 dark:text-white dark:decoration-neutral-600"
            >
              <LuBookOpen className="h-3.5 w-3.5" aria-hidden />
              Browse all guides
            </button>
          </div>
          {feedback}
        </div>
      </div>
    );
  };

  const renderBrowse = () => {
    if (guidesLoading) {
      return (
        <div className="flex h-full items-center justify-center py-12">
          <LuLoader className="h-5 w-5 animate-spin text-neutral-500" aria-hidden />
        </div>
      );
    }

    if (guidesError) {
      return (
        <div className="rounded-3xl border border-neutral-300 p-4 text-sm text-neutral-600 dark:border-neutral-700 dark:text-neutral-300">
          <p>{guidesError}</p>
          <button
            type="button"
            onClick={() => {
              loadedRef.current = false;
              loadGuides();
            }}
            className="mt-3 rounded-full bg-neutral-950 px-3 py-1.5 text-xs font-medium text-white dark:bg-white dark:text-neutral-950"
          >
            Try again
          </button>
        </div>
      );
    }

    const groups = guideCategories.length
      ? guideCategories.map((group) => [group.name, group.articles || []])
      : [...guides.reduce((map, article) => {
        const key = article.category || 'Guides';
        if (!map.has(key)) map.set(key, []);
        map.get(key).push(article);
        return map;
      }, new Map()).entries()];

    return (
      <div className="space-y-5">
        <div>
          <p className="text-sm leading-6 text-neutral-600 dark:text-neutral-300">
            Every answer FYN gives comes from this help database. Open any guide to read it here,
            or ask a question in chat.
          </p>
          <button
            type="button"
            onClick={() => setView('chat')}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-950 underline decoration-neutral-300 underline-offset-4 dark:text-white dark:decoration-neutral-600"
          >
            <LuArrowLeft className="h-3.5 w-3.5" aria-hidden />
            Back to chat
          </button>
        </div>

        {guides.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-neutral-300 p-4 text-sm text-neutral-500 dark:border-neutral-700">
            No guides are available yet.
          </p>
        ) : (
          groups.map(([category, articles]) => (
            <div key={category}>
              <h4 className="text-[11px] font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400">
                {category}
              </h4>
              <div className="mt-2 space-y-1.5">
                {articles.map((article) => (
                  <button
                    key={article.slug}
                    type="button"
                    onClick={() => openArticle(article)}
                    className="flex w-full items-center justify-between gap-3 rounded-2xl border border-neutral-300 bg-white px-3 py-2.5 text-left transition-colors hover:border-neutral-950 dark:border-neutral-700 dark:bg-neutral-900 dark:hover:border-white"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-neutral-950 dark:text-white">
                        {article.title}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-neutral-500 dark:text-neutral-400">
                        {article.summary}
                      </span>
                    </span>
                    <LuChevronRight className="h-4 w-4 shrink-0 text-neutral-400" aria-hidden />
                  </button>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    );
  };

  const greeting = (
    <div className="flex gap-2.5">
      <FynAvatar size="sm" />
      <div className="min-w-0 flex-1 rounded-3xl border border-neutral-300 bg-neutral-50 px-4 py-3 dark:border-neutral-700 dark:bg-neutral-900">
        <p className="text-sm font-medium text-neutral-950 dark:text-white">
          Hi, I am FYN — your FinalYearNG guide.
        </p>
        <p className="mt-1 text-sm leading-6 text-neutral-600 dark:text-neutral-300">
          Ask me how to generate topics, write chapters, build a questionnaire, download your work
          or fix a problem. I answer from the platform help database.
        </p>
        <StarterChips starters={starters} onPick={askFyn} />
      </div>
    </div>
  );

  const launcher = !hasComposer && !open ? (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className="fixed bottom-5 right-4 z-[60] inline-flex items-center gap-2 rounded-full border border-neutral-300/70 bg-neutral-950 py-2.5 pl-2.5 pr-3 text-sm font-medium text-white shadow-[0_18px_45px_-14px_rgba(0,0,0,0.55)] transition-transform hover:-translate-y-0.5 hover:bg-neutral-800 dark:border-neutral-700 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 sm:bottom-6 sm:right-6"
      aria-label="Ask FYN, the FinalYearNG guide"
    >
      <span className="relative grid h-8 w-8 place-items-center rounded-full bg-white/15 dark:bg-neutral-950/10">
        <LuBot className="h-4 w-4" aria-hidden />
        <span className="absolute right-0 top-0 h-2 w-2 rounded-full bg-accent-400 ring-2 ring-neutral-950 dark:ring-white" />
      </span>
      <span className="hidden sm:inline">Ask FYN</span>
    </button>
  ) : null;

  const panel = open
    ? createPortal(
      <div
        className="fixed inset-0 z-[65] flex items-end justify-end bg-neutral-950/40 backdrop-blur-[2px] dark:bg-black/60 sm:items-center sm:p-6"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) setOpen(false);
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="fyn-title"
          className="flex h-[100dvh] w-full flex-col overflow-hidden border-neutral-400/40 bg-white shadow-2xl dark:border-neutral-800 dark:bg-neutral-950 sm:h-[min(680px,86vh)] sm:max-w-md sm:rounded-[2rem] sm:border"
        >
          <div className="flex shrink-0 items-center gap-3 border-b border-neutral-200 px-4 py-3 dark:border-neutral-800">
            <FynAvatar />
            <div className="min-w-0 flex-1">
              <h2 id="fyn-title" className="text-base font-medium tracking-tight text-neutral-950 dark:text-white">
                FYN
              </h2>
              <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                FinalYearNG guide · answers from the help database
              </p>
            </div>
            <button
              type="button"
              onClick={() => setView(view === 'browse' ? 'chat' : 'browse')}
              className={`grid h-9 w-9 place-items-center rounded-full transition-colors ${
                view === 'browse'
                  ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                  : 'text-neutral-500 hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-white'
              }`}
              aria-label={view === 'browse' ? 'Back to FYN chat' : 'Browse all help guides'}
              title={view === 'browse' ? 'Back to chat' : 'Browse all guides'}
            >
              <LuBookOpen className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="grid h-9 w-9 place-items-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-white"
              aria-label="Close FYN"
            >
              <LuX className="h-5 w-5" />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4" aria-live="polite">
            {view === 'browse' ? renderBrowse() : (
              <div className="space-y-4">
                {greeting}
                {messages.map((message) => (
                  message.role === 'user' ? (
                    <div key={message.id} className="flex justify-end">
                      <p className="max-w-[85%] rounded-3xl bg-neutral-950 px-4 py-2.5 text-sm leading-6 text-white dark:bg-white dark:text-neutral-950">
                        {message.text}
                      </p>
                    </div>
                  ) : (
                    <div key={message.id}>{renderAnswer(message)}</div>
                  )
                ))}
                {sending ? (
                  <div className="flex gap-2.5" role="status" aria-label="FYN is looking up an answer">
                    <FynAvatar size="sm" />
                    <div className="rounded-3xl border border-neutral-300 bg-neutral-50 px-4 py-3 dark:border-neutral-700 dark:bg-neutral-900">
                      <span className="flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-neutral-500 [animation-delay:-0.3s]" />
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-neutral-500 [animation-delay:-0.15s]" />
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-neutral-500" />
                        <span className="ml-2 text-xs text-neutral-500 dark:text-neutral-400">Checking the help database...</span>
                      </span>
                    </div>
                  </div>
                ) : null}
              </div>
            )}
          </div>

          {view === 'browse' ? (
            <div className="border-t border-neutral-200 px-4 py-3 dark:border-neutral-800">
              <button
                type="button"
                onClick={() => setView('chat')}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-neutral-950 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
              >
                Ask a question instead
              </button>
            </div>
          ) : (
            <form
              className="border-t border-neutral-200 px-3 py-3 dark:border-neutral-800"
              onSubmit={(event) => {
                event.preventDefault();
                askFyn(input);
              }}
            >
              <div className="flex items-end gap-2 rounded-[1.4rem] border border-neutral-300 bg-neutral-100 p-1.5 pl-3 transition-colors focus-within:border-neutral-500 focus-within:bg-white dark:border-neutral-700 dark:bg-neutral-900 dark:focus-within:border-neutral-500 dark:focus-within:bg-neutral-900">
                <label htmlFor="fyn-question" className="sr-only">
                  Ask FYN how to use FinalYearNG
                </label>
                <input
                  id="fyn-question"
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Ask FYN how to..."
                  maxLength={400}
                  autoComplete="off"
                  disabled={sending}
                  className="min-w-0 flex-1 border-0 bg-transparent py-2 text-sm text-neutral-950 placeholder:text-neutral-500 focus:outline-none focus:ring-0 disabled:opacity-60 dark:text-white dark:placeholder:text-neutral-400"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || sending}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-neutral-950 text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
                  aria-label="Send question to FYN"
                >
                  {sending ? <LuLoader className="h-4 w-4 animate-spin" /> : <LuSend className="h-4 w-4" />}
                </button>
              </div>
              <p className="mt-1.5 text-center text-[11px] text-neutral-400 dark:text-neutral-500">
                {loaded ? 'FYN answers from the platform help database.' : 'Connecting to the help database...'}
              </p>
            </form>
          )}
        </div>
      </div>,
      document.body
    )
    : null;

  return (
    <>
      {launcher}
      {panel}
    </>
  );
};

export default FynHelper;
