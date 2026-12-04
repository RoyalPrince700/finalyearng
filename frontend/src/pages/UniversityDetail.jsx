import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import JsonLd from '../components/JsonLd';
import { ClosingCta, PageHero } from '../components/MarketingCta';
import MarketingPageShell from '../components/MarketingPageShell';
import {
  UNIVERSITY_INDEX_PATH,
  breadcrumbsForUniversity,
  getUniversityPage,
  relatedUniversities,
  universityJsonLd,
} from '../constants/universityPages';
import { TOPIC_INDEX_PATH } from '../constants/projectTopics';

const crumbLinkClass =
  'text-neutral-500 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white';

const linkedPillClass =
  'inline-flex rounded-full border border-neutral-400/50 bg-white px-3 py-1.5 text-sm text-neutral-800 transition-colors hover:border-neutral-950 hover:text-neutral-950 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-200 dark:hover:border-white dark:hover:text-white';

const staticPillClass =
  'inline-flex rounded-full border border-neutral-400/50 bg-white px-3 py-1.5 text-sm text-neutral-500 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400';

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

const UniversityMissing = () => (
  <MarketingPageShell>
    <PageHero
      eyebrow="Universities"
      title="That university is not in the list."
      description="The name may have changed. Browse the universities FinalYearNG currently includes."
    >
      <Link
        to={UNIVERSITY_INDEX_PATH}
        className="inline-flex items-center justify-center rounded-full bg-neutral-950 px-6 py-3 text-base font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
      >
        Browse universities
      </Link>
    </PageHero>
  </MarketingPageShell>
);

const UniversityDetail = () => {
  const { slug } = useParams();
  const university = getUniversityPage(slug);
  const related = useMemo(() => (university ? relatedUniversities(university) : []), [university]);
  const schema = useMemo(() => (university ? universityJsonLd(university) : null), [university]);

  if (!university) return <UniversityMissing />;

  const searchLabel = university.abbreviation || university.name;

  return (
    <MarketingPageShell>
      <JsonLd id="finalyearng-university-schema" data={schema} />
      <article className="px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-3xl">
          <Breadcrumbs crumbs={breadcrumbsForUniversity(university)} />
          <p className="mt-8 text-sm font-medium text-neutral-500 dark:text-neutral-400">
            {university.facultyCount} faculties · {university.departmentCount} departments
          </p>
          <h1 className="mt-3 text-3xl font-medium tracking-tight text-neutral-950 dark:text-white sm:text-4xl lg:text-5xl lg:leading-[1.12]">
            {university.h1}
          </h1>
          <div className="mt-6 space-y-4 text-base leading-7 text-neutral-700 dark:text-neutral-300 sm:text-lg sm:leading-8">
            {university.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {university.computerSciencePath && (
              <p>
                For {searchLabel} computer science project topics, open the{' '}
                <Link
                  to={university.computerSciencePath}
                  className="font-medium text-neutral-950 underline decoration-neutral-300 underline-offset-4 dark:text-white dark:decoration-neutral-600"
                >
                  Computer Science
                </Link>{' '}
                department.
              </p>
            )}
          </div>
        </div>
      </article>

      <section className="border-t border-neutral-400/50 px-4 py-12 dark:border-neutral-800 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-2xl font-medium tracking-tight text-neutral-950 dark:text-white">
            {university.name} faculties and departments
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-neutral-500 dark:text-neutral-400">
            Linked departments have final year project topics in the catalogue. The other names are the faculties and
            departments currently included for this university.
          </p>
          <div className="mt-10 space-y-10">
            {university.faculties.map((faculty) => (
              <section key={faculty.name}>
                <h3 className="text-lg font-medium text-neutral-950 dark:text-white">{faculty.name}</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {faculty.departments.map((department) => (
                    <li key={department.name}>
                      {department.topicPath ? (
                        <Link to={department.topicPath} className={linkedPillClass}>
                          {department.name}
                        </Link>
                      ) : (
                        <span className={staticPillClass}>{department.name}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-neutral-400/50 px-4 py-12 dark:border-neutral-800 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <h2 className="text-2xl font-medium tracking-tight text-neutral-950 dark:text-white">Other universities</h2>
            <ul className="mt-6 flex flex-wrap gap-2">
              {related.map((item) => (
                <li key={item.slug}>
                  <Link to={item.path} className={linkedPillClass}>
                    {item.abbreviation ? `${item.name} (${item.abbreviation})` : item.name}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-sm">
              <Link
                to={UNIVERSITY_INDEX_PATH}
                className="font-medium text-neutral-950 underline decoration-neutral-300 underline-offset-4 dark:text-white dark:decoration-neutral-600"
              >
                All universities
              </Link>
              <Link
                to={TOPIC_INDEX_PATH}
                className="font-medium text-neutral-950 underline decoration-neutral-300 underline-offset-4 dark:text-white dark:decoration-neutral-600"
              >
                Browse project topics
              </Link>
            </p>
          </div>
        </section>
      )}

      <ClosingCta
        title={`Start a ${searchLabel} final year project.`}
        copy={`Set ${university.name} when you create an account, then ask for topics or a chapter that fit your department.`}
      />
    </MarketingPageShell>
  );
};

export default UniversityDetail;
