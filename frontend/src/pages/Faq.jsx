import { useMemo, useState } from 'react';
import { LuBot, LuChevronDown } from 'react-icons/lu';
import JsonLd from '../components/JsonLd';
import MarketingPageShell from '../components/MarketingPageShell';
import { ClosingCta, PageHero, PrimaryButton, SecondaryButton, useOpenChat } from '../components/MarketingCta';
import { FAQ_PAGE_ITEMS, faqPageSchema } from '../constants/faqPage';
import { openFyn } from '../utils/fyn';

const faqs = FAQ_PAGE_ITEMS;

const Faq = () => {
  const [openFaq, setOpenFaq] = useState(0);
  const openChat = useOpenChat();
  const schema = useMemo(() => faqPageSchema(), []);

  return (
    <MarketingPageShell>
      <JsonLd id="finalyearng-faq-schema" data={schema} />
      <PageHero
        eyebrow="FAQ"
        title="Questions before you begin."
        description="Pricing, sign-in, export and what the assistant will not do for you."
      >
        <PrimaryButton onClick={openChat}>Try FinalYearNG</PrimaryButton>
        <SecondaryButton to="/academic-integrity">Academic integrity</SecondaryButton>
      </PageHero>

      <section className="border-t border-neutral-400/50 px-4 py-20 dark:border-neutral-800 sm:px-6 lg:px-8 lg:py-28">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">Common questions</p>
            <h2 className="mt-3 text-3xl font-medium tracking-tight text-neutral-950 dark:text-white sm:text-4xl">
              Still unsure? Ask in the chat.
            </h2>
            <p className="mt-5 text-base leading-7 text-neutral-600 dark:text-neutral-300">
              These answers cover the product. Your department’s rules are the ones that decide a submission.
            </p>
            <button
              type="button"
              onClick={() => openFyn()}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-neutral-950 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
            >
              <LuBot className="h-4 w-4" aria-hidden />
              Ask FYN instead
            </button>
          </div>
          <div className="divide-y divide-neutral-400/50 border-y border-neutral-400/50 dark:divide-neutral-800 dark:border-neutral-800">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div key={faq.question}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : index)}
                    className="flex w-full items-center justify-between gap-6 py-5 text-left"
                    aria-expanded={isOpen}
                    aria-controls={`faq-page-${index}`}
                  >
                    <span className="text-base font-medium text-neutral-950 dark:text-white sm:text-lg">{faq.question}</span>
                    <LuChevronDown className={`h-5 w-5 shrink-0 text-neutral-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden />
                  </button>
                  <p
                    id={`faq-page-${index}`}
                    hidden={!isOpen}
                    className="pb-6 pr-10 text-sm leading-6 text-neutral-600 dark:text-neutral-400 sm:text-base sm:leading-7"
                  >
                    {faq.answer}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <ClosingCta />
    </MarketingPageShell>
  );
};

export default Faq;
