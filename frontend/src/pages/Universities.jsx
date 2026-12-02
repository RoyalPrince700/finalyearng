import { useMemo, useState } from 'react';
import { LuSearch } from 'react-icons/lu';
import MarketingPageShell from '../components/MarketingPageShell';
import { ClosingCta, MarketingSection, PageHero, PrimaryButton, SecondaryButton, useOpenChat } from '../components/MarketingCta';
import { UNIVERSITY_DATA } from '../constants/universities';

const Universities = () => {
  const openChat = useOpenChat();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState('');

  const names = useMemo(
    () => Object.keys(UNIVERSITY_DATA).sort((a, b) => a.localeCompare(b)),
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return names;
    return names.filter((name) => name.toLowerCase().includes(q));
  }, [names, query]);

  const active = UNIVERSITY_DATA[selected];
  const faculties = active ? Object.entries(active.faculties || {}) : [];
  const departmentCount = faculties.reduce((total, [, departments]) => total + departments.length, 0);

  return (
    <MarketingPageShell>
      <PageHero
        eyebrow="Coverage"
        title={`Faculties and departments from ${names.length} Nigerian universities.`}
        description="Choose your institution when you create an account. Topics and drafts can then sit closer to your faculty and department, instead of a generic list."
      >
        <PrimaryButton onClick={openChat}>Try FinalYearNG</PrimaryButton>
        <SecondaryButton to="/signup">Create an account</SecondaryButton>
      </PageHero>

      <MarketingSection
        eyebrow="Institutions"
        title="Find your university."
        description="Search the list, then open a school to see the faculties and departments currently included."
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
              {filtered.length} of {names.length} universities
            </p>
            <ul className="mt-3 max-h-[28rem] space-y-1 overflow-y-auto pr-1">
              {filtered.map((name) => {
                const isSelected = name === selected;
                return (
                  <li key={name}>
                    <button
                      type="button"
                      onClick={() => setSelected(name)}
                      aria-pressed={isSelected}
                      className={`w-full rounded-2xl px-3 py-2.5 text-left text-sm transition-colors ${
                        isSelected
                          ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                          : 'text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-900'
                      }`}
                    >
                      {name}
                    </button>
                  </li>
                );
              })}
              {filtered.length === 0 && (
                <li className="px-3 py-6 text-sm text-neutral-500 dark:text-neutral-400">
                  No university matches that search.
                </li>
              )}
            </ul>
          </div>

          <div className="min-h-[20rem] rounded-[2rem] border border-neutral-400/50 bg-neutral-100/40 p-6 dark:border-neutral-800 dark:bg-neutral-900/40 sm:p-8">
            {!active && (
              <div className="flex h-full min-h-[16rem] flex-col justify-end">
                <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">Select a university</p>
                <h3 className="mt-3 max-w-md text-2xl font-medium tracking-tight text-neutral-950 dark:text-white">
                  Faculties and departments appear here.
                </h3>
              </div>
            )}
            {active && (
              <div>
                <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
                  {faculties.length} faculties · {departmentCount} departments
                </p>
                <h3 className="mt-2 text-2xl font-medium tracking-tight text-neutral-950 dark:text-white sm:text-3xl">
                  {selected}
                </h3>
                <div className="mt-8 space-y-8">
                  {faculties.map(([faculty, departments]) => (
                    <div key={faculty}>
                      <h4 className="text-base font-medium text-neutral-950 dark:text-white">{faculty}</h4>
                      <ul className="mt-3 flex flex-wrap gap-2">
                        {departments.map((department) => (
                          <li
                            key={department}
                            className="rounded-full border border-neutral-400/50 bg-white px-3 py-1.5 text-xs text-neutral-700 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-300"
                          >
                            {department}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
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
