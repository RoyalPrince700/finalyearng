import { Link } from 'react-router-dom';
import { LuArrowUpRight, LuMessageSquare } from 'react-icons/lu';
import MarketingPageShell from './MarketingPageShell';
import {
  ClosingCta,
  MarketingSection,
  PageHero,
  PrimaryButton,
  SecondaryButton,
  useOpenChat,
} from './MarketingCta';

const GuideView = ({ page }) => {
  const openChat = useOpenChat();

  return (
    <MarketingPageShell>
      <PageHero eyebrow={page.eyebrow} title={page.title} description={page.description}>
        <PrimaryButton onClick={openChat}>{page.primaryLabel || 'Try FinalYearNG'}</PrimaryButton>
        {page.secondary && <SecondaryButton to={page.secondary.to}>{page.secondary.label}</SecondaryButton>}
      </PageHero>

      {page.paragraphs?.length > 0 && (
        <MarketingSection>
          <div className="max-w-3xl space-y-5">
            {page.paragraphs.map((paragraph) => (
              <p key={paragraph} className="text-base leading-7 text-neutral-600 dark:text-neutral-300 sm:text-lg">
                {paragraph}
              </p>
            ))}
          </div>
        </MarketingSection>
      )}

      {page.points?.length > 0 && (
        <MarketingSection eyebrow={page.pointsEyebrow} title={page.pointsTitle} description={page.pointsDescription}>
          <ul className="mt-12 divide-y divide-neutral-400/50 border-y border-neutral-400/50 dark:divide-neutral-800 dark:border-neutral-800">
            {page.points.map((point) => (
              <li key={point.title} className="grid gap-3 py-8 sm:grid-cols-[16rem_1fr] sm:gap-10">
                <h3 className="text-lg font-medium text-neutral-950 dark:text-white">{point.title}</h3>
                <p className="text-base leading-7 text-neutral-600 dark:text-neutral-400">{point.copy}</p>
              </li>
            ))}
          </ul>
        </MarketingSection>
      )}

      {page.steps?.length > 0 && (
        <MarketingSection className="!py-0 lg:!py-0">
          <div className="grid gap-12 py-20 lg:grid-cols-[0.9fr_1.1fr] lg:py-28">
            <div className="lg:sticky lg:top-24 lg:self-start">
              <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">{page.stepsEyebrow || 'How to use it'}</p>
              <h2 className="mt-3 text-3xl font-medium tracking-tight text-neutral-950 dark:text-white sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">
                {page.stepsTitle || 'A clear path from idea to draft.'}
              </h2>
              {page.stepsDescription && (
                <p className="mt-5 text-base leading-7 text-neutral-600 dark:text-neutral-300 sm:text-lg">{page.stepsDescription}</p>
              )}
              <button
                type="button"
                onClick={openChat}
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-neutral-950 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
              >
                Start with your idea
                <LuArrowUpRight className="h-4 w-4" aria-hidden />
              </button>
            </div>
            <ol className="divide-y divide-neutral-400/50 border-y border-neutral-400/50 dark:divide-neutral-800 dark:border-neutral-800">
              {page.steps.map((step, index) => (
                <li key={step.title} className="grid gap-4 py-8 sm:grid-cols-[4rem_1fr]">
                  <span className="text-sm font-medium text-neutral-400 dark:text-neutral-500">0{index + 1}</span>
                  <div>
                    <h3 className="text-xl font-medium text-neutral-950 dark:text-white">{step.title}</h3>
                    <p className="mt-2 text-base leading-7 text-neutral-600 dark:text-neutral-400">{step.copy}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </MarketingSection>
      )}

      {page.prompts?.length > 0 && (
        <MarketingSection eyebrow="Prompts" title={page.promptsTitle || 'Start from a prompt students actually use.'}>
          <div className="mt-10 grid gap-3 md:grid-cols-2">
            {page.prompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={openChat}
                className="flex items-start gap-3 rounded-3xl border border-neutral-400/50 bg-neutral-100/60 p-5 text-left text-sm leading-6 text-neutral-700 transition-colors hover:border-neutral-950 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-300 dark:hover:border-white dark:hover:text-white"
              >
                <LuMessageSquare className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                “{prompt}”
              </button>
            ))}
          </div>
        </MarketingSection>
      )}

      {page.related?.length > 0 && (
        <MarketingSection eyebrow="Continue" title="Related pages">
          <ul className="mt-8 flex flex-wrap gap-3">
            {page.related.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className="inline-flex items-center gap-1.5 rounded-full border border-neutral-400/50 bg-white px-4 py-2 text-sm text-neutral-700 transition-colors hover:border-neutral-950 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300 dark:hover:border-white dark:hover:text-white"
                >
                  {link.label}
                  <LuArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </MarketingSection>
      )}

      <ClosingCta title={page.ctaTitle} copy={page.ctaCopy} />
    </MarketingPageShell>
  );
};

export default GuideView;
