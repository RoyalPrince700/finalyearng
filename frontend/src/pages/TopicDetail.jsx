import { useMemo } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import JsonLd from '../components/JsonLd';
import MarketingPageShell from '../components/MarketingPageShell';
import { ClosingCta } from '../components/MarketingCta';
import { useAuth } from '../context/AuthContext';
import { openChatWithPrompt } from '../utils/chatStarter';
import { departmentPath, getDepartmentByName } from '../constants/departmentPages';
import { STUDY_HEADINGS, topicStudy } from '../constants/topicStudy';
import { CatalogueMissing } from './BrowseTopics';
import {
  TOPIC_INDEX_PATH,
  TOPICS_UPDATED_LABEL,
  breadcrumbsForTopic,
  fieldPath,
  getField,
  getTopic,
  getTopicByPath,
  relatedTopics,
  topicJsonLd,
  topicPath,
  topicPrompt,
} from '../constants/projectTopics';

const crumbLinkClass =
  'text-neutral-500 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white';

const sectionTitleClass = 'mt-12 text-2xl font-medium tracking-tight text-neutral-950 dark:text-white';
const proseClass = 'mt-4 space-y-4 text-base leading-7 text-neutral-700 dark:text-neutral-300';
const itemClass =
  'rounded-2xl border border-neutral-400/50 px-4 py-3 text-sm leading-6 text-neutral-700 dark:border-neutral-800 dark:text-neutral-300';

const StartChatButton = ({ onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex items-center justify-center gap-1.5 rounded-full bg-neutral-950 px-6 py-3 text-base font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
  >
    Start in chat
  </button>
);

const TopicDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const topic = getTopicByPath(slug);
  const field = topic ? getField(topic.field) : null;
  const departmentRecord = topic ? getDepartmentByName(topic.department) : null;
  const related = topic ? relatedTopics(topic) : [];
  const prompt = topic ? topicPrompt(topic) : '';
  const study = topic ? topicStudy(topic) : null;
  const schema = useMemo(() => (topic ? topicJsonLd(topic) : null), [topic]);

  if (!topic || !field || !study) return <CatalogueMissing />;

  const crumbs = breadcrumbsForTopic(topic);
  const start = () => openChatWithPrompt(navigate, prompt, isAuthenticated);

  return (
    <MarketingPageShell>
      <JsonLd id="finalyearng-topic-schema" data={schema} />
      <article className="px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-3xl">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
              {crumbs.map((crumb, index) => {
                const isLast = index === crumbs.length - 1;
                return (
                  <li key={`${crumb.path}-${index}`} className="flex min-w-0 items-center gap-2">
                    {index > 0 && (
                      <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-600">
                        /
                      </span>
                    )}
                    {isLast ? (
                      <span aria-current="page" className="truncate text-neutral-950 dark:text-white">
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

          <p className="mt-8 text-sm font-medium text-neutral-500 dark:text-neutral-400">{field.name}</p>
          <h1 className="mt-3 text-3xl font-medium tracking-tight text-neutral-950 dark:text-white sm:text-4xl lg:text-5xl lg:leading-[1.12]">
            {topic.title}
          </h1>
          <p className="mt-6 text-lg leading-8 text-neutral-600 dark:text-neutral-300">{topic.summary}</p>
          <div className="mt-6">
            <StartChatButton onClick={start} />
          </div>

          <dl className="mt-8 grid gap-4 rounded-3xl border border-neutral-400/50 bg-neutral-100/50 p-5 sm:grid-cols-2 dark:border-neutral-800 dark:bg-neutral-900/40">
            <div>
              <dt className="text-xs font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400">Faculty</dt>
              <dd className="mt-1 text-base font-medium text-neutral-950 dark:text-white">{topic.faculty}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400">Department</dt>
              <dd className="mt-1 text-base font-medium text-neutral-950 dark:text-white">
                {departmentRecord ? (
                  <Link to={departmentPath(departmentRecord)} className="hover:underline">
                    {topic.department}
                  </Link>
                ) : (
                  topic.department
                )}
              </dd>
            </div>
          </dl>
          <p className="mt-4 text-sm leading-6 text-neutral-500 dark:text-neutral-400">
            Faculty names vary by university. Confirm this department against your own faculty list before you register the topic.
            Updated {TOPICS_UPDATED_LABEL}.
          </p>

          <h2 id="abstract" className={sectionTitleClass}>{STUDY_HEADINGS.background}</h2>
          <div className={proseClass}>
            {study.background.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <h2 id="aim" className={sectionTitleClass}>{STUDY_HEADINGS.aim}</h2>
          <div className={proseClass}>
            <p>{study.aim}</p>
          </div>
          <ol className="mt-4 space-y-3">
            {study.objectives.map((item, index) => (
              <li key={item} className={itemClass}>
                <span className="font-medium text-neutral-950 dark:text-white">{index + 1}. </span>
                {item}
              </li>
            ))}
          </ol>

          <h2 id="methodology" className={sectionTitleClass}>{STUDY_HEADINGS.methodology}</h2>
          <div className={proseClass}>
            {study.methodology.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <h2 id="chapter-1" className={sectionTitleClass}>{STUDY_HEADINGS.chapter}</h2>
          <p className="mt-4 text-base leading-7 text-neutral-600 dark:text-neutral-300">
            {study.chapterIntro}
          </p>
          <div className="mt-6 space-y-8">
            {study.chapterOne.map((section) => (
              <section key={section.heading}>
                <h3 className="text-lg font-medium tracking-tight text-neutral-950 dark:text-white">{section.heading}</h3>
                <div className="mt-3 space-y-3 text-base leading-7 text-neutral-700 dark:text-neutral-300">
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
                {section.items && (
                  <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-neutral-700 dark:text-neutral-300">
                    {section.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ol>
                )}
              </section>
            ))}
          </div>

          <h2 className={sectionTitleClass}>Start this topic in chat</h2>
          <p className="mt-4 text-base leading-7 text-neutral-600 dark:text-neutral-300">
            The assistant opens on this title, with the problem, the objectives and a method you can edit.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <StartChatButton onClick={start} />
            {departmentRecord && (
              <Link
                to={departmentPath(departmentRecord)}
                className="inline-flex items-center justify-center rounded-full border border-neutral-300 px-6 py-3 text-base font-medium text-neutral-950 transition-colors hover:border-neutral-950 hover:bg-neutral-100 dark:border-neutral-700 dark:text-white dark:hover:border-white dark:hover:bg-neutral-900"
              >
                More {topic.department.toLowerCase()} topics
              </Link>
            )}
            <Link
              to={fieldPath(field)}
              className="inline-flex items-center justify-center rounded-full border border-neutral-300 px-6 py-3 text-base font-medium text-neutral-950 transition-colors hover:border-neutral-950 hover:bg-neutral-100 dark:border-neutral-700 dark:text-white dark:hover:border-white dark:hover:bg-neutral-900"
            >
              More {field.name.toLowerCase()} topics
            </Link>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="border-t border-neutral-400/50 px-4 py-12 dark:border-neutral-800 sm:px-6 sm:py-16 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <h2 className="text-2xl font-medium tracking-tight text-neutral-950 dark:text-white">Related topics</h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-3">
              {related.map((item) => (
                <li key={item.slug}>
                  <article className="h-full rounded-3xl border border-neutral-400/50 p-5 dark:border-neutral-800">
                    <p className="text-xs font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400">
                      {item.department}
                    </p>
                    <h3 className="mt-3 text-lg font-medium tracking-tight text-neutral-950 dark:text-white">
                      <Link to={topicPath(item)} className="hover:underline">
                        {item.title}
                      </Link>
                    </h3>
                    <p className="mt-3 text-sm leading-6 text-neutral-600 dark:text-neutral-400">{item.summary}</p>
                  </article>
                </li>
              ))}
            </ul>
            <p className="mt-8 text-sm">
              <Link
                to={TOPIC_INDEX_PATH}
                className="font-medium text-neutral-950 underline decoration-neutral-300 underline-offset-4 dark:text-white dark:decoration-neutral-600"
              >
                Browse all final year project topics
              </Link>
            </p>
          </div>
        </section>
      )}

      <ClosingCta />
    </MarketingPageShell>
  );
};

export const LegacyTopicRedirect = () => {
  const { slug } = useParams();
  const topic = getTopic(slug);
  if (!topic) return <CatalogueMissing />;
  return <Navigate to={topicPath(topic)} replace />;
};

export default TopicDetail;
