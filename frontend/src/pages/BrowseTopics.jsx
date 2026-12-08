import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { LuChevronDown, LuChevronLeft, LuChevronRight, LuMessageSquare, LuSearch } from 'react-icons/lu';
import JsonLd from '../components/JsonLd';
import MarketingPageShell from '../components/MarketingPageShell';
import TopicFilterBar from '../components/TopicFilterBar';
import { PageHero } from '../components/MarketingCta';
import { useAuth } from '../context/AuthContext';
import {
  DEPARTMENT_INDEX_PATH,
  departmentPath,
  departmentsInField,
  getDepartmentByName,
} from '../constants/departmentPages';
import { openChatWithPrompt } from '../utils/chatStarter';
import {
  CATALOGUE_FAQS,
  CATALOGUE_INTRO,
  TOPIC_FIELDS,
  TOPIC_INDEX_PATH,
  TOPIC_PAGE_SIZE,
  breadcrumbsForField,
  breadcrumbsForIndex,
  catalogueJsonLd,
  catalogueView,
  fieldPath,
  getDepartments,
  getField,
  pageHref,
  topicFit,
  topicPath,
  topicPrompt,
  trendingTopicsByField,
} from '../constants/projectTopics';
import { POPULAR_DEPARTMENTS } from '../constants/generatedTopicPages';
import { useTopicFilters } from '../hooks/useTopicFilters';
import { isAwaitingTopicPick, PROJECT_INFO_RETURN_PATH, reopenProjectInfo } from '../utils/projectInfoReturn';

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

const fieldChipClass = (active) =>
  `inline-flex shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors ${
    active
      ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
      : 'border border-neutral-400/50 text-neutral-700 hover:border-neutral-950 hover:text-neutral-950 dark:border-neutral-700 dark:text-neutral-300 dark:hover:border-white dark:hover:text-white'
  }`;

const FieldNav = ({ activeSlug }) => (
  <nav aria-label="Fields" className="min-w-0">
    {/* One scrollable row on phones, wrapping into pills from sm upwards. */}
    <ul className="no-scrollbar -mx-4 flex flex-nowrap gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
      <li className="shrink-0">
        <Link
          to={TOPIC_INDEX_PATH}
          aria-current={activeSlug ? undefined : 'page'}
          className={fieldChipClass(!activeSlug)}
        >
          All topics
        </Link>
      </li>
      {TOPIC_FIELDS.map((field) => {
        const active = field.slug === activeSlug;
        return (
          <li key={field.slug} className="shrink-0">
            <Link
              to={fieldPath(field)}
              aria-current={active ? 'page' : undefined}
              className={fieldChipClass(active)}
            >
              {field.name}
            </Link>
          </li>
        );
      })}
    </ul>
  </nav>
);

export const TopicCard = ({ topic, heading = 'h3' }) => {
  const Heading = heading;
  const [open, setOpen] = useState(false);
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const fit = topicFit(topic, user);
  const departmentRecord = getDepartmentByName(topic.department);

  return (
    <article className="flex h-full flex-col rounded-2xl border border-neutral-400/50 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950 sm:rounded-3xl sm:p-5">
      <p className="text-xs font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400">{topic.faculty}</p>
      {departmentRecord ? (
        <Link to={departmentPath(departmentRecord)} className="mt-1 text-sm font-medium text-neutral-950 hover:underline dark:text-white">
          {topic.department}
        </Link>
      ) : (
        <p className="mt-1 text-sm font-medium text-neutral-950 dark:text-white">{topic.department}</p>
      )}
      <Heading className="mt-3 text-base font-medium leading-6 tracking-tight text-neutral-950 dark:text-white sm:text-lg">
        <Link to={topicPath(topic)} className="break-words transition-colors hover:text-neutral-600 dark:hover:text-neutral-300">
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
      <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-neutral-300 px-3 text-sm font-medium text-neutral-950 transition-colors hover:border-neutral-950 hover:bg-neutral-100 dark:border-neutral-700 dark:text-white dark:hover:border-white dark:hover:bg-neutral-900 sm:px-4"
        >
          Summary
          <LuChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => openChatWithPrompt(navigate, topicPrompt(topic), isAuthenticated)}
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-neutral-950 px-3 text-sm font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 sm:px-4"
        >
          <LuMessageSquare className="h-4 w-4 shrink-0" aria-hidden />
          Start in chat
        </button>
      </div>
    </article>
  );
};

const pageLinkClass = (current) =>
  `inline-flex h-10 min-w-[2.5rem] items-center justify-center rounded-full px-2.5 text-sm font-medium sm:px-3 ${
    current
      ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
      : 'border border-neutral-400/50 text-neutral-700 hover:border-neutral-950 dark:border-neutral-700 dark:text-neutral-300 dark:hover:border-white'
  }`;

const visiblePages = (page, totalPages) => {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, index) => index + 1);
  const pages = new Set([1, totalPages]);
  for (let number = page - 1; number <= page + 1; number += 1) {
    if (number >= 1 && number <= totalPages) pages.add(number);
  }
  if (page <= 3) {
    pages.add(2);
    pages.add(3);
    pages.add(4);
  }
  if (page >= totalPages - 2) {
    pages.add(totalPages - 1);
    pages.add(totalPages - 2);
    pages.add(totalPages - 3);
  }
  return [...pages].filter((number) => number >= 1 && number <= totalPages).sort((a, b) => a - b);
};

const pickerSelectClass =
  'h-12 w-full rounded-full border border-neutral-400/50 bg-white px-4 text-sm text-neutral-950 focus:border-neutral-950 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-white dark:focus:border-white disabled:cursor-not-allowed disabled:opacity-60';
const pickerLabelClass = 'mb-1.5 block text-xs font-medium text-neutral-500 dark:text-neutral-400';

/**
 * Keeps the 90-odd departments out of the page body: the student picks a
 * field first, then a department inside that field, and lands on its page.
 */
const DepartmentPicker = () => {
  const navigate = useNavigate();
  const [fieldSlug, setFieldSlug] = useState('');
  const fields = useMemo(
    () => TOPIC_FIELDS.filter((item) => departmentsInField(item.slug).length > 0),
    [],
  );
  const departments = fieldSlug ? departmentsInField(fieldSlug) : [];

  return (
    <div className="mt-6 flex max-w-2xl flex-col gap-3 sm:flex-row sm:items-end">
      <div className="w-full sm:max-w-xs">
        <label htmlFor="department-field" className={pickerLabelClass}>
          Field
        </label>
        <select
          id="department-field"
          value={fieldSlug}
          onChange={(event) => setFieldSlug(event.target.value)}
          className={pickerSelectClass}
        >
          <option value="">Choose a field</option>
          {fields.map((item) => (
            <option key={item.slug} value={item.slug}>
              {item.name}
            </option>
          ))}
        </select>
      </div>
      <div className="w-full sm:max-w-xs">
        <label htmlFor="department-pick" className={pickerLabelClass}>
          Department
        </label>
        <select
          id="department-pick"
          value=""
          disabled={!fieldSlug}
          onChange={(event) => {
            const record = departments.find((item) => item.slug === event.target.value);
            if (record) navigate(departmentPath(record));
          }}
          className={pickerSelectClass}
        >
          <option value="">{fieldSlug ? 'Choose a department' : 'Choose a field first'}</option>
          {departments.map((department) => (
            <option key={department.slug} value={department.slug}>
              {department.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

const Pager = ({ field, view }) => {
  if (view.totalPages < 2) return null;
  const pages = visiblePages(view.page, view.totalPages);
  const edgeClass =
    'inline-flex h-10 shrink-0 items-center justify-center gap-1 rounded-full border border-neutral-400/50 px-3 text-sm font-medium text-neutral-700 hover:border-neutral-950 dark:border-neutral-700 dark:text-neutral-300 dark:hover:border-white sm:px-4';
  const edgeDisabledClass =
    'inline-flex h-10 shrink-0 items-center justify-center gap-1 rounded-full border border-neutral-400/30 px-3 text-sm font-medium text-neutral-400 dark:border-neutral-800 dark:text-neutral-600 sm:px-4';
  const hasPrevious = view.page > 1;
  const hasNext = view.page < view.totalPages;

  return (
    <nav aria-label="Pagination" className="mt-10">
      {/* Phones: one compact row so the pager never wraps into a block of numbers. */}
      <div className="flex items-center justify-between gap-2 sm:hidden">
        {hasPrevious ? (
          <Link to={pageHref(field, view.page - 1, view.state)} rel="prev" className={edgeClass} aria-label="Previous page">
            <LuChevronLeft className="h-4 w-4" aria-hidden />
            Previous
          </Link>
        ) : (
          <span className={edgeDisabledClass} aria-hidden="true">
            <LuChevronLeft className="h-4 w-4" />
            Previous
          </span>
        )}
        <p className="text-sm font-medium text-neutral-600 dark:text-neutral-300" aria-current="page">
          Page {view.page} of {view.totalPages}
        </p>
        {hasNext ? (
          <Link to={pageHref(field, view.page + 1, view.state)} rel="next" className={edgeClass} aria-label="Next page">
            Next
            <LuChevronRight className="h-4 w-4" aria-hidden />
          </Link>
        ) : (
          <span className={edgeDisabledClass} aria-hidden="true">
            Next
            <LuChevronRight className="h-4 w-4" />
          </span>
        )}
      </div>

      {/* Tablet and up: numbered pager. */}
      <div className="hidden flex-wrap items-center gap-2 sm:flex">
        {hasPrevious ? (
          <Link to={pageHref(field, view.page - 1, view.state)} rel="prev" className={edgeClass}>
            Previous
          </Link>
        ) : (
          <span className={edgeDisabledClass}>Previous</span>
        )}
        {pages.map((page, index) => {
          const previous = pages[index - 1];
          const current = page === view.page;
          return (
            <span key={page} className="inline-flex items-center gap-2">
              {previous && page - previous > 1 && (
                <span aria-hidden="true" className="px-1 text-neutral-400">
                  …
                </span>
              )}
              <Link
                to={pageHref(field, page, view.state)}
                aria-current={current ? 'page' : undefined}
                className={pageLinkClass(current)}
              >
                {page}
              </Link>
            </span>
          );
        })}
        {hasNext ? (
          <Link to={pageHref(field, view.page + 1, view.state)} rel="next" className={edgeClass}>
            Next
          </Link>
        ) : (
          <span className={edgeDisabledClass}>Next</span>
        )}
      </div>
    </nav>
  );
};

const BrowseTopics = () => {
  const { fieldSlug } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const field = fieldSlug ? getField(fieldSlug) : null;
  const skipScroll = useRef(true);
  const filters = useTopicFilters(null);
  const trending = useMemo(() => trendingTopicsByField(3), []);
  const returning = isAwaitingTopicPick();

  const view = useMemo(
    () => (fieldSlug && !field ? null : catalogueView(fieldSlug, searchParams)),
    [field, fieldSlug, searchParams],
  );

  const departments = useMemo(() => getDepartments(field?.slug), [field]);
  const departmentGroups = useMemo(() => {
    const names = new Set(departments);
    return TOPIC_FIELDS.map((item) => ({
      field: item,
      names: getDepartments(item.slug).filter((name) => names.has(name)),
    })).filter((group) => group.names.length > 0);
  }, [departments]);

  const schema = useMemo(() => {
    if (!view || view.state.filtered) return null;
    return catalogueJsonLd({
      field: view.field,
      topics: view.topics,
      includeFaq: Boolean(view.hub && view.page === 1),
      page: view.page,
    });
  }, [view]);

  useEffect(() => {
    if (skipScroll.current) {
      skipScroll.current = false;
      return;
    }
    // The marketing shell owns the scroll, so window.scrollTo() does nothing here.
    const scroller = document.getElementById('marketing-scroll');
    if (scroller) scroller.scrollTo({ top: 0, behavior: 'smooth' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [view?.page, fieldSlug]);

  if (fieldSlug && !field) return <CatalogueMissing />;

  const setParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setSearchParams(next, { replace: true });
  };

  const crumbs = field ? breadcrumbsForField(field) : breadcrumbsForIndex();
  const rangeStart = view.total === 0 ? 0 : (view.page - 1) * TOPIC_PAGE_SIZE + 1;
  const rangeEnd = Math.min(view.page * TOPIC_PAGE_SIZE, view.total);
  const resultLabel =
    view.total === 0
      ? 'No topics match this search.'
      : view.state.filtered
        ? `${rangeStart}–${rangeEnd} of ${view.total} matching ${view.total === 1 ? 'topic' : 'topics'}.`
        : field
          ? `${rangeStart}–${rangeEnd} of ${view.total} ${field.name.toLowerCase()} ${view.total === 1 ? 'topic' : 'topics'}.`
          : `${rangeStart}–${rangeEnd} of ${view.total} undergraduate project topics.`;
  const listHeading = view.state.filtered ? 'Matching topics' : field ? `${field.name} topics` : 'All topics';
  const backToProjectInfo = () => {
    reopenProjectInfo();
    navigate(PROJECT_INFO_RETURN_PATH);
  };

  return (
    <MarketingPageShell>
      <JsonLd id="finalyearng-topic-catalogue-schema" data={schema} />
      <TopicFilterBar
        heading={field ? 'p' : 'h1'}
        tall={Boolean(view.hub && view.page === 1)}
        title="Final year project topics in Nigeria"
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
      {/* Phones: the bar scrolls away with the page. Sticking a 400px-tall filter
          block to the top of a 844px viewport covers the topic list it filters. */}
      <div
        id="topic-directory"
        className="z-30 border-b border-neutral-400/40 bg-white/95 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/95 md:sticky md:top-[4.5rem]"
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
            {field ? (
              <h1 className="text-lg font-medium tracking-tight text-neutral-950 dark:text-white sm:text-xl">
                {`${field.name} final year project topics`}
              </h1>
            ) : (
              <p className="text-lg font-medium tracking-tight text-neutral-950 dark:text-white sm:text-xl">
                Browse the catalogue
              </p>
            )}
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
              onChange={(event) => {
                const name = event.target.value;
                if (!name) {
                  setParam('department', '');
                  return;
                }
                const record = getDepartmentByName(name);
                if (record) {
                  navigate(departmentPath(record));
                  return;
                }
                setParam('department', name);
              }}
              className="h-12 w-full rounded-full border border-neutral-400/50 bg-white px-4 text-sm text-neutral-950 sm:w-64 dark:border-neutral-800 dark:bg-neutral-950 dark:text-white"
            >
              <option value="">All departments</option>
              {departmentGroups.map((group) => (
                <optgroup key={group.field.slug} label={group.field.name}>
                  {group.names.map((department) => (
                    <option key={department} value={department}>
                      {department}
                    </option>
                  ))}
                </optgroup>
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
          {view.hub && view.page === 1 && (
            <div className="mb-10 space-y-10">
              <div>
                <h2 className="text-xl font-medium tracking-tight text-neutral-950 dark:text-white">Popular departments</h2>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-neutral-600 dark:text-neutral-400">
                  Computer science, nursing, mass communication, accounting and law are the departments students open first. Each link is its own page.
                </p>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  {POPULAR_DEPARTMENTS.map((item) => (
                    <li key={item.slug}>
                      <Link
                        to={item.to}
                        className="flex h-full flex-col rounded-3xl border border-neutral-400/50 bg-white p-5 transition-colors hover:border-neutral-950 dark:border-neutral-800 dark:bg-neutral-950 dark:hover:border-white"
                      >
                        <h3 className="text-lg font-medium tracking-tight text-neutral-950 dark:text-white">{item.label}</h3>
                        <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">{item.note}</p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="text-xl font-medium tracking-tight text-neutral-950 dark:text-white">Trending topics</h2>
                <div className="mt-6 space-y-8">
                  {trending.map((group) => (
                    <section key={group.field.slug} aria-labelledby={`trending-${group.field.slug}`}>
                      <h3 id={`trending-${group.field.slug}`} className="text-base font-medium text-neutral-950 dark:text-white">
                        <Link to={fieldPath(group.field)} className="hover:underline">
                          {group.field.name}
                        </Link>
                      </h3>
                      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">{group.field.faculty}</p>
                      <ul className="mt-3 grid gap-3 md:grid-cols-3">
                        {group.topics.map((topic) => (
                          <li key={topic.slug}>
                            <article className="flex h-full flex-col rounded-3xl border border-neutral-400/50 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-950">
                              <h4 className="text-base font-medium tracking-tight text-neutral-950 dark:text-white">
                                <Link to={topicPath(topic)} className="transition-colors hover:text-neutral-600 dark:hover:text-neutral-300">
                                  {topic.title}
                                </Link>
                              </h4>
                              <p className="mt-2 text-sm leading-6 text-neutral-600 dark:text-neutral-400">{topic.summary}</p>
                            </article>
                          </li>
                        ))}
                      </ul>
                    </section>
                  ))}
                </div>
              </div>
              <div className="max-w-3xl space-y-4 text-base leading-7 text-neutral-600 dark:text-neutral-300">
                {CATALOGUE_INTRO.split(/(?<=\.)\s+/).map((sentence) => (
                  <p key={sentence}>{sentence}</p>
                ))}
              </div>
              <div>
                <h2 className="text-xl font-medium tracking-tight text-neutral-950 dark:text-white">Top categories</h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {view.categories.map((category) => (
                    <li key={category.slug}>
                      <Link
                        to={fieldPath(getField(category.slug))}
                        className="flex h-full flex-col rounded-3xl border border-neutral-400/50 bg-white p-5 transition-colors hover:border-neutral-950 dark:border-neutral-800 dark:bg-neutral-950 dark:hover:border-white"
                      >
                        <h3 className="text-lg font-medium tracking-tight text-neutral-950 dark:text-white">{category.name}</h3>
                        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">{category.faculty}</p>
                        <p className="mt-4 text-sm font-medium text-neutral-950 dark:text-white">
                          {category.count} {category.count === 1 ? 'topic' : 'topics'}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <h2 className="text-xl font-medium tracking-tight text-neutral-950 dark:text-white">Departments</h2>
                  <Link
                    to={DEPARTMENT_INDEX_PATH}
                    className="text-sm font-medium text-neutral-950 underline decoration-neutral-300 underline-offset-4 dark:text-white dark:decoration-neutral-600"
                  >
                    All departments
                  </Link>
                </div>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-neutral-600 dark:text-neutral-400">
                  Most searches name a department: final year project topics for computer science students, or biochemistry project topics in Nigeria.
                </p>
                <DepartmentPicker />
              </div>
            </div>
          )}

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

          {field && !view.state.filtered && (
            <div className="mb-8">
              <h2 className="text-xl font-medium tracking-tight text-neutral-950 dark:text-white">{field.name} departments</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {departmentsInField(field.slug).map((department) => (
                  <li key={department.slug}>
                    <Link
                      to={department.path}
                      className="inline-flex rounded-full border border-neutral-400/50 px-3 py-1.5 text-sm text-neutral-800 transition-colors hover:border-neutral-950 hover:text-neutral-950 dark:border-neutral-700 dark:text-neutral-200 dark:hover:border-white dark:hover:text-white"
                    >
                      {department.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {view.total > 0 && (
            <div id="topic-results" className="scroll-mt-20 sm:scroll-mt-28">
              <h2 className="text-xl font-medium tracking-tight text-neutral-950 dark:text-white">{listHeading}</h2>
              <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                {view.topics.map((topic) => (
                  <li key={topic.slug}>
                    <TopicCard topic={topic} />
                  </li>
                ))}
              </ul>
              <Pager field={field} view={view} />
            </div>
          )}

          {view.hub && view.page === 1 && (
            <section aria-labelledby="catalogue-faq-heading" className="mt-16 border-t border-neutral-400/50 pt-12 dark:border-neutral-800">
              <h2 id="catalogue-faq-heading" className="text-2xl font-medium tracking-tight text-neutral-950 dark:text-white">
                Questions about these topics
              </h2>
              <div className="mt-8 max-w-3xl space-y-8">
                {CATALOGUE_FAQS.map((faq) => (
                  <div key={faq.question}>
                    <h3 className="text-lg font-medium tracking-tight text-neutral-950 dark:text-white">{faq.question}</h3>
                    <p className="mt-2 text-base leading-7 text-neutral-600 dark:text-neutral-300">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </section>
    </MarketingPageShell>
  );
};

export default BrowseTopics;
