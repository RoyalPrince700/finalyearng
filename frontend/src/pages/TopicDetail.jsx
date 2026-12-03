import { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import JsonLd from '../components/JsonLd';
import MarketingPageShell from '../components/MarketingPageShell';
import { ClosingCta } from '../components/MarketingCta';
import { useAuth } from '../context/AuthContext';
import { openChatWithPrompt } from '../utils/chatStarter';
import { CatalogueMissing } from './BrowseTopics';
import {
  TOPIC_INDEX_PATH,
  TOPICS_UPDATED_LABEL,
  breadcrumbsForTopic,
  fieldPath,
  getField,
  getTopic,
  relatedTopics,
  topicJsonLd,
  topicPath,
  topicPrompt,
} from '../constants/projectTopics';

const crumbLinkClass =
  'text-neutral-500 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white';

const TopicDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const topic = getTopic(slug);
  const field = topic ? getField(topic.field) : null;
  const related = topic ? relatedTopics(topic) : [];
  const prompt = topic ? topicPrompt(topic) : '';
  const schema = useMemo(() => (topic ? topicJsonLd(topic) : null), [topic]);

  if (!topic || !field) return <CatalogueMissing />;

  const crumbs = breadcrumbsForTopic(topic);

  return (
    <MarketingPageShell>
      <JsonLd id="finalyearng-topic-schema" data={schema} />
      <article className="px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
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

          <dl className="mt-8 grid gap-4 rounded-3xl border border-neutral-400/50 bg-neutral-100/50 p-5 sm:grid-cols-2 dark:border-neutral-800 dark:bg-neutral-900/40">
            <div>
              <dt className="text-xs font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400">Faculty</dt>
              <dd className="mt-1 text-base font-medium text-neutral-950 dark:text-white">{topic.faculty}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400">Department</dt>
              <dd className="mt-1 text-base font-medium text-neutral-950 dark:text-white">{topic.department}</dd>
            </div>
          </dl>
          <p className="mt-4 text-sm leading-6 text-neutral-500 dark:text-neutral-400">
            Faculty names vary by university. Confirm this department against your own faculty list before you register the topic.
            Updated {TOPICS_UPDATED_LABEL}.
          </p>

          <h2 className="mt-12 text-2xl font-medium tracking-tight text-neutral-950 dark:text-white">About this topic</h2>
          <div className="mt-4 space-y-4 text-base leading-7 text-neutral-700 dark:text-neutral-300">
            {topic.description.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <h2 className="mt-12 text-2xl font-medium tracking-tight text-neutral-950 dark:text-white">What the project can cover</h2>
          <ul className="mt-4 space-y-3">
            {topic.focus.map((item) => (
              <li key={item} className="rounded-2xl border border-neutral-400/50 px-4 py-3 text-sm leading-6 text-neutral-700 dark:border-neutral-800 dark:text-neutral-300">
                {item}
              </li>
            ))}
          </ul>

          <h2 className="mt-12 text-2xl font-medium tracking-tight text-neutral-950 dark:text-white">Start this topic in chat</h2>
          <p className="mt-4 text-base leading-7 text-neutral-600 dark:text-neutral-300">
            The assistant opens on this title, with a problem statement, objectives and a method you can edit.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => openChatWithPrompt(navigate, prompt, isAuthenticated)}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-neutral-950 px-6 py-3 text-base font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
            >
              Start in chat
            </button>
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
        <section className="border-t border-neutral-400/50 px-4 py-16 dark:border-neutral-800 sm:px-6 lg:px-8">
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

export default TopicDetail;
