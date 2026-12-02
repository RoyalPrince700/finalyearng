import { Link, Navigate, useParams } from 'react-router-dom';
import { LuArrowUpRight } from 'react-icons/lu';
import GuideView from '../components/GuideView';
import MarketingPageShell from '../components/MarketingPageShell';
import { ClosingCta, MarketingSection, PageHero, PrimaryButton, useOpenChat } from '../components/MarketingCta';
import { FEATURE_PAGES } from '../constants/guidePages';

const featureCards = [
  {
    tag: 'Chapter drafting',
    title: 'Structured drafts for every chapter of the five-chapter format.',
    to: '/features/chapter-drafting',
    art: 'from-[#0ea5e9] via-[#6366f1] to-[#1e1b4b]',
    size: 'large',
  },
  {
    tag: 'Literature review',
    title: 'Themes, theory and a gap before you write Chapter 2.',
    to: '/features/literature-review',
    art: 'from-[#f97316] via-[#ec4899] to-[#8b5cf6]',
  },
  {
    tag: 'Methodology',
    title: 'A research design you can actually carry out.',
    to: '/features/methodology',
    art: 'from-[#10b981] via-[#14b8a6] to-[#0f172a]',
  },
  {
    tag: 'APA referencing',
    title: 'Format citations from sources you have actually read.',
    to: '/features/apa-referencing',
    art: 'from-[#f59e0b] via-[#ea580c] to-[#7c2d12]',
  },
  {
    tag: 'Export',
    title: 'Download DOCX or PDF when the draft is ready for review.',
    to: '/features/export',
    art: 'from-[#64748b] via-[#334155] to-[#0f172a]',
  },
];

const FeaturesIndex = () => {
  const openChat = useOpenChat();

  return (
    <MarketingPageShell>
      <PageHero
        eyebrow="Product"
        title="Everything you need before the next supervisor meeting."
        description="Draft chapters, plan a literature review, choose a method, format references you supply, and export the work you decide to keep."
      >
        <PrimaryButton onClick={openChat}>Try FinalYearNG</PrimaryButton>
      </PageHero>

      <section className="px-4 pb-20 sm:px-6 lg:px-8 lg:pb-28">
        <div className="mx-auto grid max-w-7xl gap-4 md:grid-cols-2 lg:grid-cols-3">
          {featureCards.map((card) => (
            <Link
              key={card.to}
              to={card.to}
              className={`group relative isolate flex min-h-[18rem] flex-col justify-end overflow-hidden rounded-3xl p-6 text-white sm:p-8 ${
                card.size === 'large' ? 'md:col-span-2 lg:col-span-2 lg:min-h-[24rem]' : ''
              }`}
            >
              <div className={`absolute inset-0 -z-10 bg-gradient-to-br ${card.art} transition-transform duration-700 ease-out group-hover:scale-105`} />
              <div className="absolute inset-0 -z-10 bg-[radial-gradient(120%_80%_at_100%_0%,rgba(255,255,255,0.28),transparent_55%)]" />
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
              <span className="absolute left-6 top-6 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur sm:left-8 sm:top-8">
                {card.tag}
              </span>
              <h2 className={`max-w-xl font-medium tracking-tight ${card.size === 'large' ? 'text-2xl sm:text-4xl' : 'text-xl sm:text-2xl'}`}>
                {card.title}
              </h2>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-white/85">
                Open
                <LuArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <MarketingSection eyebrow="Workspace" title="The tools behind the pages.">
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'AI chat', to: '/chat', copy: 'Ask about the project you are writing now.' },
            { label: 'Topic generator', to: '/topics', copy: 'Ideas filtered by department and faculty.' },
            { label: 'Project editor', to: '/dashboard', copy: 'Write and refine chapters in one place.' },
            { label: 'Saved content', to: '/saved-content', copy: 'Keep outlines, drafts and references.' },
          ].map((item) => (
            <li key={item.to}>
              <Link
                to={item.to}
                className="block h-full rounded-3xl border border-neutral-400/50 p-5 transition-colors hover:border-neutral-950 dark:border-neutral-800 dark:hover:border-white"
              >
                <span className="text-base font-medium text-neutral-950 dark:text-white">{item.label}</span>
                <span className="mt-2 block text-sm leading-6 text-neutral-600 dark:text-neutral-400">{item.copy}</span>
              </Link>
            </li>
          ))}
        </ul>
      </MarketingSection>

      <ClosingCta />
    </MarketingPageShell>
  );
};

const Features = () => {
  const { slug } = useParams();
  if (!slug) return <FeaturesIndex />;
  const page = FEATURE_PAGES[slug];
  if (!page) return <Navigate to="/features" replace />;
  return <GuideView page={page} />;
};

export default Features;
