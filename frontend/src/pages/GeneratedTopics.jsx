import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { LuArrowUpRight, LuCheck, LuCopy, LuMapPin } from 'react-icons/lu';
import JsonLd from '../components/JsonLd';
import MarketingPageShell from '../components/MarketingPageShell';
import TopicFilterBar from '../components/TopicFilterBar';
import { useAuth } from '../context/AuthContext';
import {
  generatedIntro,
  generatedJsonLd,
  relatedGenerated,
  resolveGenerated,
} from '../constants/generatedTopicPages';
import { topicsForDepartment } from '../constants/departmentPages';
import { TOPIC_INDEX_PATH, topicPath } from '../constants/projectTopics';
import { useGeneratedTopics } from '../hooks/useGeneratedTopics';
import { useTopicFilters } from '../hooks/useTopicFilters';
import { openChatWithPrompt } from '../utils/chatStarter';
import {
  isAwaitingTopicPick,
  PROJECT_INFO_RETURN_PATH,
  reopenProjectInfo,
  selectTopicForProjectInfo,
} from '../utils/projectInfoReturn';
import { CatalogueMissing } from './BrowseTopics';

const crumbLinkClass =
  'text-neutral-500 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white';

const TopicCard = ({ topic, onCopy, copied, onChat, onUse }) => (
  <article className="flex flex-col rounded-2xl border border-neutral-400/50 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-950 sm:rounded-3xl sm:p-6">
    <div className="flex flex-wrap gap-2">
      {topic.locationSpecific && (
        <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-700 dark:bg-neutral-900 dark:text-neutral-300">
          <LuMapPin className="h-3.5 w-3.5" aria-hidden />
          Near the campus
        </span>
      )}
    </div>
    <h2 className="mt-3 break-words text-lg font-medium leading-7 tracking-tight text-neutral-950 dark:text-white">{topic.title}</h2>
    <p className="mt-2 text-sm leading-6 text-neutral-600 dark:text-neutral-300">{topic.summary || topic.description}</p>
    {topic.keywords?.length > 0 && (
      <p className="mt-3 text-xs leading-5 text-neutral-500 dark:text-neutral-400">{topic.keywords.join(' · ')}</p>
    )}
    <div className="mt-5 flex flex-wrap gap-2">
      {onUse ? (
        <button
          type="button"
          onClick={() => onUse(topic)}
          className="inline-flex min-h-[2.25rem] items-center gap-1.5 rounded-full bg-neutral-950 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
        >
          Use this topic
        </button>
      ) : null}
      <button
        type="button"
        onClick={() => onCopy(topic)}
        className="inline-flex min-h-[2.25rem] items-center gap-1.5 rounded-full border border-neutral-300 px-3.5 py-2 text-sm text-neutral-800 transition-colors hover:border-neutral-950 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-200 dark:hover:border-white dark:hover:bg-neutral-900"
      >
        {copied ? <LuCheck className="h-3.5 w-3.5" aria-hidden /> : <LuCopy className="h-3.5 w-3.5" aria-hidden />}
        {copied ? 'Copied' : 'Copy title'}
      </button>
      <button
        type="button"
        onClick={() => onChat(topic)}
        className={`inline-flex min-h-[2.25rem] items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
          onUse
            ? 'border border-neutral-300 text-neutral-800 hover:border-neutral-950 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-200 dark:hover:border-white dark:hover:bg-neutral-900'
            : 'bg-neutral-950 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200'
        }`}
      >
        Develop in chat
        <LuArrowUpRight className="h-3.5 w-3.5" aria-hidden />
      </button>
    </div>
  </article>
);

const batchFrom = (query) => {
  const setRaw = new URLSearchParams(query).get('set');
  return setRaw && /^\d+$/.test(setRaw) ? Number(setRaw) : 0;
};

const REVEAL_MS = 3200;
const REVEAL_CAP_MS = 7200;

const writingLines = (resolved, focusQuery) => {
  const interest = focusQuery.trim();
  return [
    `Reading ${resolved.department}`,
    interest ? `Working through ${interest}` : `Looking at ${resolved.faculty}`,
    `Writing topics for ${resolved.short || resolved.university}`,
    'Finishing the list',
  ];
};

const GeneratedTopics = () => {
  const { institutionSlug, departmentSlug } = useParams();
  const [searchParams] = useSearchParams();
  const query = searchParams.toString();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const resolved = useMemo(
    () => resolveGenerated(`/project-topics/${institutionSlug}/${departmentSlug}`, query),
    [institutionSlug, departmentSlug, query],
  );
  const filters = useTopicFilters(resolved);
  const focusQuery = new URLSearchParams(query).get('focus') || '';
  const batch = batchFrom(query);
  const { topics, geminiTopics, gapStatus } = useGeneratedTopics({
    university: resolved?.university || '',
    faculty: resolved?.faculty || '',
    department: resolved?.department || '',
    focus: focusQuery,
    batch,
    enabled: Boolean(resolved),
  });
  const [copiedId, setCopiedId] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [writingStep, setWritingStep] = useState(0);
  const returning = isAwaitingTopicPick();
  const resultsRef = useRef(null);
  const gapRef = useRef(gapStatus);
  gapRef.current = gapStatus;
  const revealKey = `${resolved?.canonical || ''}|${focusQuery}|${batch}`;

  useEffect(() => {
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [revealKey]);

  useEffect(() => {
    if (!resolved) return undefined;
    setRevealed(false);
    setWritingStep(0);
    let cancelled = false;
    let timer = 0;
    const started = Date.now();
    const stepTimer = window.setInterval(() => {
      if (!cancelled) setWritingStep((step) => step + 1);
    }, 800);
    const check = () => {
      if (cancelled) return;
      const elapsed = Date.now() - started;
      const stillWriting = gapRef.current === 'loading' && elapsed < REVEAL_CAP_MS;
      if (elapsed >= REVEAL_MS && !stillWriting) {
        setRevealed(true);
        return;
      }
      timer = window.setTimeout(check, 180);
    };
    timer = window.setTimeout(check, 180);
    return () => {
      cancelled = true;
      window.clearInterval(stepTimer);
      window.clearTimeout(timer);
    };
  }, [revealKey, resolved]);

  const schema = useMemo(() => {
    if (!resolved || focusQuery || batch > 0) return null;
    return generatedJsonLd(resolved, topics);
  }, [resolved, focusQuery, batch, topics]);

  if (!resolved) return <CatalogueMissing />;

  const formMatches =
    filters.university === resolved.university &&
    filters.faculty === resolved.faculty &&
    filters.department === resolved.department;
  const written = resolved.catalogueName ? topicsForDepartment(resolved.catalogueName).slice(0, 4) : [];
  const related = relatedGenerated(resolved);
  const label = resolved.short || resolved.university;
  const displayTopics = [...topics, ...geminiTopics];
  const lines = writingLines(resolved, focusQuery);
  const writingLine = lines[writingStep % lines.length];

  const copyTitle = async (topic) => {
    try {
      await navigator.clipboard.writeText(topic.title);
      setCopiedId(topic.id);
      window.setTimeout(() => setCopiedId(''), 1600);
    } catch {
      setCopiedId('');
    }
  };

  const openChat = (topic) => {
    openChatWithPrompt(
      navigate,
      `Help me develop this final year project topic for ${resolved.department} at ${resolved.university}: ${topic.title}`,
      isAuthenticated,
    );
  };

  const useTopic = (topic) => {
    selectTopicForProjectInfo({
      title: topic.title,
      university: resolved.university,
      faculty: resolved.faculty,
      department: resolved.department,
    });
    navigate(PROJECT_INFO_RETURN_PATH);
  };

  const backToProjectInfo = () => {
    reopenProjectInfo();
    navigate(PROJECT_INFO_RETURN_PATH);
  };

  return (
    <MarketingPageShell>
      <JsonLd id="finalyearng-generated-topics-schema" data={schema} />
      <TopicFilterBar
        heading="p"
        title="Project topics"
        description="What topics do you need?"
        university={filters.university}
        faculty={filters.faculty}
        department={filters.department}
        focus={filters.focus}
        formError={filters.formError}
        onUniversity={filters.onUniversity}
        onFaculty={filters.onFaculty}
        onDepartment={filters.onDepartment}
        onFocus={filters.setFocus}
        onSubmit={filters.onSubmit}
        onPreset={filters.onPreset}
        notice={returning ? 'Choose a topic and it goes back into your project info form.' : ''}
        onNoticeBack={returning ? backToProjectInfo : undefined}
      />
      {formMatches && (
        <section ref={resultsRef} className="scroll-mt-24 px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8 lg:pb-28">
          <div className="mx-auto max-w-7xl">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                <li>
                  <Link to="/" className={crumbLinkClass}>
                    Home
                  </Link>
                </li>
                <li aria-hidden="true" className="text-neutral-300 dark:text-neutral-600">
                  /
                </li>
                <li>
                  <Link to={TOPIC_INDEX_PATH} className={crumbLinkClass}>
                    Final year project topics
                  </Link>
                </li>
                <li aria-hidden="true" className="text-neutral-300 dark:text-neutral-600">
                  /
                </li>
                <li>
                  <span aria-current="page" className="text-neutral-950 dark:text-white">
                    {resolved.department} at {label}
                  </span>
                </li>
              </ol>
            </nav>
            <div className="mt-8 max-w-3xl">
              <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
                {resolved.department} · {resolved.faculty} · {resolved.university}
              </p>
              <h1 className="mt-3 text-3xl font-medium tracking-tight text-neutral-950 dark:text-white sm:text-4xl">
                {resolved.h1}
              </h1>
              <p className="mt-4 text-base leading-7 text-neutral-600 dark:text-neutral-300">{generatedIntro(resolved)}</p>
            </div>
            {revealed ? (
              <div className="mt-8 grid gap-4 lg:grid-cols-2">
                {displayTopics.map((topic) => (
                  <TopicCard
                    key={topic.id}
                    topic={topic}
                    copied={copiedId === topic.id}
                    onCopy={copyTitle}
                    onChat={openChat}
                    onUse={returning ? useTopic : undefined}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-8" role="status" aria-live="polite">
                <div className="flex items-center gap-3">
                  <span className="flex gap-1" aria-hidden="true">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-neutral-400" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-neutral-400" style={{ animationDelay: '0.12s' }} />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-neutral-400" style={{ animationDelay: '0.24s' }} />
                  </span>
                  <p className="text-sm font-medium text-neutral-600 dark:text-neutral-300">{writingLine}</p>
                </div>
                <div className="mt-6 grid gap-4 lg:grid-cols-2" aria-hidden="true">
                  {[0, 1, 2, 3].map((slot) => (
                    <div
                      key={slot}
                      className="rounded-3xl border border-neutral-400/50 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950"
                    >
                      <div className="h-4 w-2/3 animate-pulse rounded-full bg-neutral-200 dark:bg-neutral-800" />
                      <div className="mt-4 h-3 w-full animate-pulse rounded-full bg-neutral-100 dark:bg-neutral-900" />
                      <div className="mt-2 h-3 w-5/6 animate-pulse rounded-full bg-neutral-100 dark:bg-neutral-900" />
                      <div className="mt-6 h-8 w-28 animate-pulse rounded-full bg-neutral-200 dark:bg-neutral-800" />
                    </div>
                  ))}
                </div>
              </div>
            )}
            {revealed && written.length > 0 && (
              <div className="mt-14 max-w-3xl">
                <h2 className="text-2xl font-medium tracking-tight text-neutral-950 dark:text-white">
                  Written {resolved.catalogueName} topics
                </h2>
                <p className="mt-3 text-base leading-7 text-neutral-600 dark:text-neutral-300">
                  These titles are already in the catalogue. Each one has its own page.
                </p>
                <ul className="mt-4 divide-y divide-neutral-400/40 dark:divide-neutral-800">
                  {written.map((topic) => (
                    <li key={topic.slug} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <Link
                          to={topicPath(topic)}
                          className="break-words text-base font-medium text-neutral-950 hover:underline dark:text-white"
                        >
                          {topic.title}
                        </Link>
                        {returning ? (
                          <button
                            type="button"
                            onClick={() => useTopic(topic)}
                            className="inline-flex min-h-[2rem] items-center text-sm font-medium text-neutral-950 underline decoration-neutral-300 underline-offset-4 dark:text-white dark:decoration-neutral-600"
                          >
                            Use this topic
                          </button>
                        ) : null}
                      </div>
                      <p className="mt-1.5 text-sm leading-6 text-neutral-600 dark:text-neutral-400">{topic.summary}</p>
                    </li>
                  ))}
                </ul>
                {resolved.cataloguePath && (
                  <Link
                    to={resolved.cataloguePath}
                    className="mt-4 inline-flex text-sm font-medium text-neutral-950 underline decoration-neutral-300 underline-offset-4 dark:text-white dark:decoration-neutral-600"
                  >
                    All {resolved.catalogueName} topics
                  </Link>
                )}
              </div>
            )}
            {revealed && related.length > 0 && (
              <div className="mt-14">
                <h2 className="text-2xl font-medium tracking-tight text-neutral-950 dark:text-white">More topic pages</h2>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {related.map((page) => (
                    <li key={page.canonical}>
                      <Link
                        to={page.canonical}
                        className="inline-flex rounded-full border border-neutral-400/50 px-3 py-1.5 text-sm text-neutral-800 transition-colors hover:border-neutral-950 hover:text-neutral-950 dark:border-neutral-700 dark:text-neutral-200 dark:hover:border-white dark:hover:text-white"
                      >
                        {page.department} at {page.short || page.university}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}
    </MarketingPageShell>
  );
};

export default GeneratedTopics;
