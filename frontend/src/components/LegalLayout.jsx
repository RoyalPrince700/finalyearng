/**
 * Shared building blocks for legal/trust pages (privacy, terms).
 * Keeps heading, paragraph and list styling identical across pages.
 */

export const LegalParagraph = ({ children }) => (
  <p className="leading-7 text-neutral-600 dark:text-neutral-300">{children}</p>
);

export const LegalSection = ({ title, children }) => (
  <section className="space-y-3">
    <h2 className="text-xl font-medium tracking-tight text-neutral-950 dark:text-white">{title}</h2>
    {children}
  </section>
);

export const LegalSubheading = ({ children }) => (
  <h3 className="pt-2 text-base font-medium text-neutral-950 dark:text-white">{children}</h3>
);

export const LegalList = ({ items }) => (
  <ul className="list-disc space-y-2 pl-5 leading-7 text-neutral-600 dark:text-neutral-300">
    {items.map((item, index) => (
      <li key={index}>{item}</li>
    ))}
  </ul>
);

export const LegalSummary = ({ updated, title, items, footnote }) => (
  <div className="rounded-[2rem] border border-neutral-400/50 bg-neutral-100/60 p-6 sm:p-8 dark:border-neutral-800 dark:bg-neutral-900/60">
    <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">Effective {updated}</p>
    <h2 className="mt-2 text-xl font-medium tracking-tight text-neutral-950 dark:text-white">{title}</h2>
    <LegalList items={items} />
    {footnote && <LegalParagraph>{footnote}</LegalParagraph>}
  </div>
);
