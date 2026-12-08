import { useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import JsonLd from '../components/JsonLd';
import { ClosingCta } from '../components/MarketingCta';
import MarketingPageShell from '../components/MarketingPageShell';
import {
  DEPARTMENT_INDEX_PATH,
  breadcrumbsForDepartment,
  departmentJsonLd,
  departmentPath,
  departmentView,
  departmentsInField,
} from '../constants/departmentPages';
import { TOPIC_FIELDS, TOPIC_INDEX_PATH, TOPICS_UPDATED_LABEL, fieldPath } from '../constants/projectTopics';
import { CatalogueMissing, TopicCard } from './BrowseTopics';

const crumbLinkClass =
  'text-neutral-500 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white';

const Breadcrumbs = ({ crumbs }) => (
  <nav aria-label="Breadcrumb">
    <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
      {crumbs.map((crumb, index) => {
        const isLast = index === crumbs.length - 1;
        return (
          <li key={`${crumb.path}-${crumb.name}`} className="flex min-w-0 items-center gap-2">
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

const DepartmentLinks = ({ departments }) => (
  <ul className="mt-3 flex flex-wrap gap-2">
    {departments.map((department) => (
      <li key={department.slug}>
        <Link
          to={departmentPath(department)}
          className="inline-flex rounded-full border border-neutral-400/50 px-3 py-1.5 text-sm text-neutral-800 transition-colors hover:border-neutral-950 hover:text-neutral-950 dark:border-neutral-700 dark:text-neutral-200 dark:hover:border-white dark:hover:text-white"
        >
          {department.name}
        </Link>
      </li>
    ))}
  </ul>
);

export const DepartmentIndex = () => (
  <MarketingPageShell>
    <article className="px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-7xl">
        <Breadcrumbs
          crumbs={[
            { name: 'Home', path: '/' },
            { name: 'Final year project topics', path: TOPIC_INDEX_PATH },
            { name: 'Departments', path: DEPARTMENT_INDEX_PATH },
          ]}
        />
        <h1 className="mt-8 max-w-3xl text-3xl font-medium tracking-tight text-neutral-950 dark:text-white sm:text-4xl lg:text-5xl lg:leading-[1.12]">
          Final year project topics by department
        </h1>
        <p className="mt-6 max-w-3xl text-base leading-7 text-neutral-600 dark:text-neutral-300 sm:text-lg">
          Nigerian students usually search by department, not by a whole faculty. Open the department you are registered in, from computer science and accounting to biochemistry, nursing, law and engineering.
        </p>
        <div className="mt-12 space-y-10">
          {TOPIC_FIELDS.map((field) => {
            const departments = departmentsInField(field.slug);
            if (!departments.length) return null;
            return (
              <section key={field.slug}>
                <h2 className="text-xl font-medium tracking-tight text-neutral-950 dark:text-white">
                  <Link to={fieldPath(field)} className="hover:underline">
                    {field.name}
                  </Link>
                </h2>
                <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">{field.faculty}</p>
                <DepartmentLinks departments={departments} />
              </section>
            );
          })}
        </div>
      </div>
    </article>
  </MarketingPageShell>
);

const DepartmentTopics = () => {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const view = useMemo(() => departmentView(slug, searchParams), [slug, searchParams]);
  const schema = useMemo(
    () => (view ? departmentJsonLd(view.department, view.topics) : null),
    [view],
  );

  if (!view) return <CatalogueMissing />;

  const { department, field, topics, total, related } = view;
  const paragraphs = department.intro.split(/\n\n+/).filter(Boolean);

  return (
    <MarketingPageShell>
      <JsonLd id="finalyearng-department-schema" data={schema} />
      <article className="px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-3xl">
          <Breadcrumbs crumbs={breadcrumbsForDepartment(department)} />
          <p className="mt-8 text-sm font-medium text-neutral-500 dark:text-neutral-400">
            {department.faculty}
            {field ? ` · ${field.name}` : ''}
          </p>
          <h1 className="mt-3 text-3xl font-medium tracking-tight text-neutral-950 dark:text-white sm:text-4xl lg:text-5xl lg:leading-[1.12]">
            {department.h1}
          </h1>
          <div className="mt-6 space-y-4 text-base leading-7 text-neutral-700 dark:text-neutral-300 sm:text-lg sm:leading-8">
            {paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <p className="mt-6 text-sm leading-6 text-neutral-500 dark:text-neutral-400">
            {total} {total === 1 ? 'topic' : 'topics'} in this department. Faculty names differ by university, so confirm the department against your own faculty list. Updated {TOPICS_UPDATED_LABEL}.
          </p>
        </div>
      </article>

      <section className="border-t border-neutral-400/50 px-4 py-10 dark:border-neutral-800 sm:px-6 sm:py-12 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-2xl font-medium tracking-tight text-neutral-950 dark:text-white">{department.name} topics</h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {topics.map((topic) => (
              <li key={topic.slug}>
                <TopicCard topic={topic} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-neutral-400/50 px-4 py-10 dark:border-neutral-800 sm:px-6 sm:py-12 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <h2 className="text-2xl font-medium tracking-tight text-neutral-950 dark:text-white">Other {field?.name.toLowerCase()} departments</h2>
            <DepartmentLinks departments={related} />
            <p className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-sm">
              {field && (
                <Link
                  to={fieldPath(field)}
                  className="font-medium text-neutral-950 underline decoration-neutral-300 underline-offset-4 dark:text-white dark:decoration-neutral-600"
                >
                  All {field.name.toLowerCase()} topics
                </Link>
              )}
              <Link
                to={DEPARTMENT_INDEX_PATH}
                className="font-medium text-neutral-950 underline decoration-neutral-300 underline-offset-4 dark:text-white dark:decoration-neutral-600"
              >
                All departments
              </Link>
              <Link
                to={TOPIC_INDEX_PATH}
                className="font-medium text-neutral-950 underline decoration-neutral-300 underline-offset-4 dark:text-white dark:decoration-neutral-600"
              >
                Browse the full catalogue
              </Link>
            </p>
          </div>
        </section>
      )}
      <ClosingCta />
    </MarketingPageShell>
  );
};

export default DepartmentTopics;
