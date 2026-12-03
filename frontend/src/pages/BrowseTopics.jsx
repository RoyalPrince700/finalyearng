import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { LuChevronDown, LuMessageSquare, LuSearch } from 'react-icons/lu';
import JsonLd from '../components/JsonLd';
import MarketingPageShell from '../components/MarketingPageShell';
import { PageHero } from '../components/MarketingCta';
import { useAuth } from '../context/AuthContext';
import { openChatWithPrompt } from '../utils/chatStarter';
import {
  TOPIC_FIELDS,
  TOPIC_INDEX_PATH,
  breadcrumbsForField,
  breadcrumbsForIndex,
  catalogueJsonLd,
  catalogueView,
  fieldPath,
  getDepartments,
  getField,
  indexGroups,
  pageHref,
  topicFit,
  topicPath,
  topicPrompt,
} from '../constants/projectTopics';

const crumbLinkClass =
  'text-neutral-500 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white';

export const CatalogueMissing = () => (
  <MarketingPageShell>
    <PageHero
      eyebrow="Project topics"
      title="That page is not in the catalogue."
      description="The topic or field may have been renamed. Browse the full list of final year project topics."
    >
      <Link
        to={TOPIC_INDEX_PATH}
        className="inline-flex items-center justify-center rounded-full bg-neutral-950 px-6 py-3 text-base font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
      >
        Browse project topics
      </Link>
    </PageHero>
  </MarketingPageShell>
);

const Breadcrumbs = ({ crumbs }) => (
  <nav aria-label="Breadcrumb">
    <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
      {crumbs.map((crumb, index) => {
        const isLast = index === crumbs.length - 1;
        return (
          <li key={crumb.path} className="flex items-center gap-2">
            {index > 0 && (
              <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-600">
                /
              </span>
            )}
            {isLast ? (
              <span aria-current="page" className="text-neutral-950 dark:text-white">
                {crumb.name}
              </span>
            ) : (
              <Link to={crumb.path} className={crumbLinkClass}>
                {crumb.name}
              </Link>
            )}
          </li>
        );
      })}
    </ol>
  </nav>
);

const FieldNav = ({ activeSlug }) => (
  <nav aria-label="Fields">
    <ul className="flex flex-wrap gap-2">
      <li>
        <Link
          to={TOPIC_INDEX_PATH}
          aria-current={activeSlug ? undefined : 'page'}
          className={`inline-flex rounded-full px-4 py-2 text-sm font-medium transition-colors ${
            activeSlug
              ? 'border border-neutral-400/50 text-neutral-700 hover:border-neutral-950 hover:text-neutral-950 dark:border-neutral-700 dark:text-neutral-300 dark:hover:border-white dark:hover:text-white'
              : 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
          }`}
        >
          All topics
        </Link>
      </li>
      {TOPIC_FIELDS.map((field) => {
        const active = field.slug === activeSlug;
        return (
          <li key={field.slug}>
            <Link
              to={fieldPath(field)}
              aria-current={active ? 'page' : undefined}
              className={`inline-flex rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                active
                  ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                  : 'border border-neutral-400/50 text-neutral-700 hover:border-neutral-950 hover:text-neutral-950 dark:border-neutral-700 dark:text-neutral-300 dark:hover:border-white dark:hover:text-white'
              }`}
            >
              {field.name}
            </Link>
          </li>
        );
      })}
    </ul>
  </nav>
);

const TopicCard = ({ topic, heading = 'h3' }) => {
  const Heading = heading;
  const [open, setOpen] = useState(false);
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const fit = topicFit(topic, user);

  return (
    <article className="flex h-full flex-col rounded-3xl border border-neutral-400/50 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-950">
      <p className="text-xs font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400">{topic.faculty}</p>
      <p className="mt-1 text-sm font-medium text-neutral-950 dark:text-white">{topic.department}</p>
      <Heading className="mt-3 text-lg font-medium tracking-tight text-neutral-950 dark:text-white">
        <Link to={topicPath(topic)} className="transition-colors hover:text-neutral-600 dark:hover:text-neutral-300">
          {topic.title}
        </Link>
      </Heading>
      <p className="mt-2 text-sm leading-6 text-neutral-600 dark:text-neutral-400">{topic.summary}</p>
      {open && (
        <div className="mt-4 rounded-2xl bg-neutral-100 px-4 py-3 dark:bg-neutral-900">
          <p className="text-sm leading-6 text-neutral-800 dark:text-neutral-200">{fit}</p>
          <ul className="mt-3 space-y-1.5 text-sm leading-6 text-neutral-600 dark:text-neutral-400">
            {topic.focus.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-neutral-300 px-4 text-sm font-medium text-neutral-950 transition-colors hover:border-neutral-950 hover:bg-neutral-100 dark:border-neutral-700 dark:text-white dark:hover:border-white dark:hover:bg-neutral-900"
        >
          Summary
          <LuChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => openChatWithPrompt(navigate, topicPrompt(topic), isAuthenticated)}
          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-neutral-950 px-4 text-sm font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
        >
          <LuMessageSquare className="h-4 w-4" aria-hidden />
          Start in chat
        </button>
      </div>
    </article>
  );
};

const Pager = ({ field, view }) => {
  if (view.totalPages < 2) return null;
  const pages = Array.from({ length: view.totalPages }, (_, index) => index + 1);
  return (
    <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center gap-2">
      {pages.map((page) => {
        const href = pageHref(field, page, view.state);
        const current = page === view.page;
        return (
          <Link
            key={page}
            to={href}
            aria-current={current ? 'page' : undefined}
            rel={page === view.page + 1 ? 'next' : page === view.page - 1 ? 'prev' : undefined}
            className={`inline-flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-sm font-medium ${
              current
                ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                : 'border border-neutral-400/50 text-neutral-700 hover:border-neutral-950 dark:border-neutral-700 dark:text-neutral-300 dark:hover:border-white'
            }`}
          >
            {page}
          </Link>
        );
      })}
    </nav>
  );
};

const BrowseTopics = () => {
  const { fieldSlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const field = fieldSlug ? getField(fieldSlug) : null;

  const view = useMemo(
    () => (fieldSlug && !field ? null : catalogueView(fieldSlug, searchParams)),
    [field, fieldSlug, searchParams],
  );

  const departments = useMemo(() => getDepartments(field?.slug), [field]);

  const schema = useMemo(() => {
    if (!view || view.state.filtered) return null;
    if (view.grouped) {
      const topics = indexGroups().flatMap((group) => group.topics);
      return catalogueJsonLd({ field: null, topics, includeFaq: false });
    }
    return catalogueJsonLd({ field: view.field, topics: view.topics, includeFaq: false });
  }, [view]);

  if (fieldSlug && !field) return <CatalogueMissing />;

  const setParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setSearchParams(next, { replace: true });
  };

  const crumbs = field ? breadcrumbsForField(field) : breadcrumbsForIndex();
  const resultLabel = view.state.filtered
    ? `${view.total} ${view.total === 1 ? 'topic matches' : 'topics match'} this search.`
    : field
      ? `${view.total} ${field.name.toLowerCase()} ${view.total === 1 ? 'topic' : 'topics'}.`
      : `${view.total} topics.`;

  return (
    <MarketingPageShell>
      <JsonLd id="finalyearng-topic-catalogue-schema" data={schema} />
      <div className="sticky top-[4.5rem] z-30 border-b border-neutral-400/40 bg-white/95 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/95">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="text-lg font-medium tracking-tight text-neutral-950 dark:text-white sm:text-xl">
              {field ? `${field.name} final year project topics` : 'Final year project topics'}
            </h1>
            <Breadcrumbs crumbs={crumbs} />
          </div>
          <form role="search" className="flex flex-col gap-3 sm:flex-row" onSubmit={(event) => event.preventDefault()}>
            <div className="flex h-12 flex-1 items-center gap-2 rounded-full border border-neutral-400/50 bg-neutral-100 px-4 dark:border-neutral-800 dark:bg-neutral-900">
              <LuSearch className="h-4 w-4 shrink-0 text-neutral-500" aria-hidden />
              <label htmlFor="topic-search" className="sr-only">
                Search final year project topics
              </label>
              <input
                id="topic-search"
                type="search"
                value={view.state.q}
                onChange={(event) => setParam('q', event.target.value)}
                placeholder="Search topics, departments or faculties"
                autoComplete="off"
                className="h-full w-full border-0 bg-transparent text-sm text-neutral-950 placeholder:text-neutral-500 focus:outline-none focus:ring-0 dark:text-white"
              />
            </div>
            <label htmlFor="topic-department" className="sr-only">
              Filter by department
            </label>
            <select
              id="topic-department"
              value={departments.includes(view.state.department) ? view.state.department : ''}
              onChange={(event) => setParam('department', event.target.value)}
              className="h-12 w-full rounded-full border border-neutral-400/50 bg-white px-4 text-sm text-neutral-950 sm:w-64 dark:border-neutral-800 dark:bg-neutral-950 dark:text-white"
            >
              <option value="">All departments</option>
              {departments.map((department) => (
                <option key={department} value={department}>
                  {department}
                </option>
              ))}
            </select>
          </form>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <FieldNav activeSlug={field?.slug} />
            <p className="text-sm text-neutral-500 dark:text-neutral-400" aria-live="polite">
              {resultLabel}
            </p>
          </div>
        </div>
      </div>

      <section className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          {view.total === 0 && (
            <p className="max-w-xl text-base leading-7 text-neutral-600 dark:text-neutral-300">
              No topic matches that search.{' '}
              <button
                type="button"
                onClick={() => setSearchParams(new URLSearchParams(), { replace: true })}
                className="font-medium text-neutral-950 underline decoration-neutral-300 underline-offset-4 dark:text-white"
              >
                Clear the search
              </button>
              .
            </p>
          )}

          {view.grouped &&
            view.groups.map((group) => (
              <div key={group.field.slug} className="mt-8 first:mt-0">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h2 className="text-xl font-medium tracking-tight text-neutral-950 dark:text-white">
                    <Link to={fieldPath(group.field)} className="hover:underline">
                      {group.field.name}
                    </Link>
                  </h2>
                  <Link
                    to={fieldPath(group.field)}
                    className="text-sm font-medium text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                  >
                    {group.total} topics
                  </Link>
                </div>
                <ul className="mt-4 grid gap-4 md:grid-cols-2">
                  {group.topics.map((topic) => (
                    <li key={topic.slug}>
                      <TopicCard topic={topic} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}

          {!view.grouped && view.total > 0 && (
            <>
              <h2 className="sr-only">{view.state.filtered ? 'Matching topics' : `${field.name} topics`}</h2>
              <ul className="grid gap-4 md:grid-cols-2">
                {view.topics.map((topic) => (
                  <li key={topic.slug}>
                    <TopicCard topic={topic} />
                  </li>
                ))}
              </ul>
              <Pager field={field} view={view} />
            </>
          )}
        </div>
      </section>
    </MarketingPageShell>
  );
};

export default BrowseTopics;
