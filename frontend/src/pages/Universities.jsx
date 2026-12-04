import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { LuSearch } from 'react-icons/lu';
import MarketingPageShell from '../components/MarketingPageShell';
import { ClosingCta, MarketingSection, PageHero, PrimaryButton, SecondaryButton, useOpenChat } from '../components/MarketingCta';
import { UNIVERSITY_PAGES } from '../constants/universityPages';

const Universities = () => {
  const openChat = useOpenChat();
  const [query, setQuery] = useState('');

  const universities = useMemo(
    () => [...UNIVERSITY_PAGES].sort((a, b) => a.name.localeCompare(b.name)),
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return universities;
    return universities.filter((university) => {
      const haystack = `${university.name} ${university.abbreviation || ''}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [universities, query]);

  return (
    <MarketingPageShell>
      <PageHero
        eyebrow="Coverage"
        title={`Faculties and departments from ${universities.length} Nigerian universities.`}
        description="Open your university for its faculties, departments and final year project topics. You can choose the same institution when you create an account."
      >
        <PrimaryButton onClick={openChat}>Try FinalYearNG</PrimaryButton>
        <SecondaryButton to="/signup">Sign up</SecondaryButton>
      </PageHero>

      <MarketingSection
        eyebrow="Institutions"
        title="Find your university."
        description="Each university has its own page. Search by name or short name, such as UI, UNILAG or ABU."
      >
        <div className="mt-10 grid gap-8 lg:grid-cols-[22rem_1fr] lg:items-start">
          <div className="lg:sticky lg:top-20">
            <label htmlFor="university-search" className="sr-only">
              Search universities
            </label>
            <div className="flex items-center gap-2 rounded-full border border-neutral-400/50 bg-neutral-100 px-4 dark:border-neutral-800 dark:bg-neutral-900">
              <LuSearch className="h-4 w-4 text-neutral-500" aria-hidden />
              <input
                id="university-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search universities"
                className="h-12 w-full border-0 bg-transparent text-sm text-neutral-950 placeholder:text-neutral-500 focus:outline-none focus:ring-0 dark:text-white"
              />
            </div>
            <p className="mt-3 text-xs text-neutral-500 dark:text-neutral-400">
              {filtered.length} of {universities.length} universities
            </p>
            <ul className="mt-3 max-h-[28rem] space-y-1 overflow-y-auto pr-1">
              {filtered.map((university) => (
                <li key={university.slug}>
                  <Link
                    to={university.path}
                    className="flex w-full items-baseline justify-between gap-3 rounded-2xl px-3 py-2.5 text-left text-sm text-neutral-700 transition-colors hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-900"
                  >
                    <span>
                      {university.name}
                      {university.abbreviation ? (
                        <span className="text-neutral-500 dark:text-neutral-400"> ({university.abbreviation})</span>
                      ) : null}
                    </span>
                    <span className="shrink-0 text-xs text-neutral-500 dark:text-neutral-400">
                      {university.facultyCount} faculties
                    </span>
                  </Link>
                </li>
              ))}
              {filtered.length === 0 && (
                <li className="px-3 py-6 text-sm text-neutral-500 dark:text-neutral-400">
                  No university matches that search.
                </li>
              )}
            </ul>
          </div>

          <div className="min-h-[20rem] rounded-[2rem] border border-neutral-400/50 bg-neutral-100/40 p-6 dark:border-neutral-800 dark:bg-neutral-900/40 sm:p-8">
            <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">University pages</p>
            <h3 className="mt-3 max-w-md text-2xl font-medium tracking-tight text-neutral-950 dark:text-white">
              Each school links to its own faculties and project topics.
            </h3>
            <p className="mt-4 max-w-xl text-sm leading-6 text-neutral-600 dark:text-neutral-300">
              Open a university to see the departments included for that school. Departments that already have topic ideas link through to the catalogue.
            </p>
            <ul className="mt-8 flex flex-wrap gap-2">
              {['UI', 'UNILAG', 'ABU', 'UNN', 'OAU']
                .map((abbreviation) => universities.find((university) => university.abbreviation === abbreviation))
                .filter(Boolean)
                .map((university) => (
                  <li key={university.slug}>
                    <Link
                      to={university.path}
                      className="inline-flex rounded-full border border-neutral-400/50 bg-white px-3 py-1.5 text-sm text-neutral-800 transition-colors hover:border-neutral-950 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-200 dark:hover:border-white"
                    >
                      {university.abbreviation} final year project topics
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        </div>
      </MarketingSection>

      <ClosingCta
        title="Use your department as the starting point."
        copy="Create an account, pick your university, and ask for topics or a chapter that fit that context."
      />
    </MarketingPageShell>
  );
};

export default Universities;
