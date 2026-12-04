import { Link } from 'react-router-dom';
import { LuArrowUpRight, LuShieldCheck } from 'react-icons/lu';
import MarketingPageShell from '../components/MarketingPageShell';
import { ClosingCta, MarketingSection, PageHero, PrimaryButton, SecondaryButton, useOpenChat } from '../components/MarketingCta';

const principles = [
  {
    title: 'Assistance, not substitution',
    copy: 'FinalYearNG helps you think, structure and draft faster. Your supervisor and departmental guidelines remain the final authority.',
  },
  {
    title: 'Built around the Nigerian format',
    copy: 'Five-chapter structure, APA referencing, project proposals and defence preparation are first-class, not afterthoughts.',
  },
  {
    title: 'Your work stays yours',
    copy: 'Drafts, saved content and conversations belong to your account. See the privacy policy for how data is handled.',
  },
];

const reasons = [
  {
    title: 'Supervisor time is limited',
    copy: 'A meeting can settle a direction. It rarely leaves enough time to rebuild a chapter from a blank page. The workspace is there between meetings.',
  },
  {
    title: 'The format is specific',
    copy: 'General writing tools do not know a Nigerian five-chapter project, a departmental preliminary page, or an APA reference list.',
  },
  {
    title: 'The deadline does not move',
    copy: 'Students need a way to produce a structured draft early enough to revise it, not a single paragraph the night before submission.',
  },
];

const About = () => {
  const openChat = useOpenChat();

  return (
    <MarketingPageShell>
      <PageHero
        eyebrow="About FinalYearNG"
        title="Built to help you think and write better, not to write for you."
        description="FinalYearNG is an AI workspace for undergraduate research. It is shaped around the way Nigerian students actually finish a project: a department, a five-chapter report, and a supervisor who has more students than hours."
      >
        <PrimaryButton onClick={openChat}>Try FinalYearNG</PrimaryButton>
        <SecondaryButton to="/academic-integrity">Academic integrity</SecondaryButton>
      </PageHero>

      <MarketingSection eyebrow="Why it exists" title="Undergraduate research is hard in ordinary ways.">
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {reasons.map((reason) => (
            <article
              key={reason.title}
              className="rounded-3xl border border-neutral-400/50 bg-neutral-100/60 p-6 dark:border-neutral-800 dark:bg-neutral-900/60"
            >
              <h3 className="text-lg font-medium text-neutral-950 dark:text-white">{reason.title}</h3>
              <p className="mt-3 text-sm leading-6 text-neutral-600 dark:text-neutral-400">{reason.copy}</p>
            </article>
          ))}
        </div>
      </MarketingSection>

      <section className="px-4 pb-20 sm:px-6 lg:px-8 lg:pb-28">
        <div className="mx-auto max-w-7xl rounded-[2rem] bg-neutral-950 px-6 py-14 text-white dark:bg-neutral-900 sm:px-10 lg:px-16 lg:py-20">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr]">
            <div>
              <p className="text-sm font-medium text-white/60">What we believe</p>
              <h2 className="mt-3 text-3xl font-medium tracking-tight sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">
                A faster draft is only useful if you can defend it.
              </h2>
              <p className="mt-5 text-base leading-7 text-white/70 sm:text-lg">
                We built FinalYearNG because scarce supervisor time, unclear formats and tight deadlines should not be the reason a project stalls. The assistant respects the fact that the student is still the author.
              </p>
              <Link
                to="/how-it-works"
                className="mt-8 inline-flex items-center gap-1.5 text-sm font-medium text-white/90 transition-colors hover:text-white"
              >
                See how it works
                <LuArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
            <ul className="divide-y divide-white/10 border-y border-white/10">
              {principles.map((principle) => (
                <li key={principle.title} className="flex gap-4 py-6">
                  <LuShieldCheck className="mt-1 h-5 w-5 shrink-0 text-white/70" aria-hidden />
                  <div>
                    <h3 className="text-lg font-medium">{principle.title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-white/65">{principle.copy}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <MarketingSection
        eyebrow="Who it is for"
        title="Undergraduates with a project still in progress."
        description="Sign up with your university, faculty and department so topics and drafts sit closer to your academic context."
      >
        <div className="mt-10 flex flex-wrap gap-3">
          {[
            { label: 'How to write a final year project', to: '/blog/how-to-write-a-final-year-project' },
            { label: 'Final year project topics', to: '/blog/final-year-project-topics' },
            { label: 'How to write a literature review', to: '/blog/how-to-write-a-literature-review' },
            { label: 'How to write the methodology chapter', to: '/blog/final-year-project-methodology' },
            { label: 'Universities', to: '/universities' },
          ].map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="inline-flex items-center gap-1.5 rounded-full border border-neutral-400/50 px-4 py-2 text-sm text-neutral-700 transition-colors hover:border-neutral-950 hover:text-neutral-950 dark:border-neutral-800 dark:text-neutral-300 dark:hover:border-white dark:hover:text-white"
            >
              {link.label}
              <LuArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          ))}
        </div>
      </MarketingSection>

      <ClosingCta
        title="Bring the project you already have."
        copy="A topic, a rejected paragraph, or a supervisor’s comment is enough to start."
      />
    </MarketingPageShell>
  );
};

export default About;
