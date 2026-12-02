import { useEffect, useState } from 'react';
import { LuChevronDown } from 'react-icons/lu';
import MarketingPageShell from '../components/MarketingPageShell';
import { ClosingCta, PageHero, PrimaryButton, SecondaryButton, useOpenChat } from '../components/MarketingCta';
import { SITE_URL } from '../constants/site';

const faqs = [
  {
    question: 'Is FinalYearNG free to use?',
    answer:
      'FinalYearNG is free to use for now. You can create an account and generate topics, outlines and chapter drafts at no cost. Pricing will be introduced soon. Sign in is required so your conversations and saved content are kept for you.',
  },
  {
    question: 'Is FinalYearNG only for Nigerian students?',
    answer:
      'It is built around Nigerian university project workflows, including the five-chapter format and local university and department lists, but any undergraduate can use it for topic planning, chapter drafting and research support.',
  },
  {
    question: 'Can I go straight to the AI chat?',
    answer:
      'Yes. Use Try FinalYearNG or open the AI chat from the product menu. You will be asked to sign in before your first message is sent.',
  },
  {
    question: 'Does the AI replace my supervisor?',
    answer:
      'No. FinalYearNG helps you draft, organise and iterate faster. Always align the output with your supervisor and departmental guidelines.',
  },
  {
    question: 'Can I export my chapters?',
    answer:
      'Yes. Drafts and saved content can be exported as DOCX or PDF directly from your workspace.',
  },
  {
    question: 'Will this match my department’s exact format?',
    answer:
      'The assistant follows the common five-chapter structure and APA referencing. Preliminary pages, heading styles and any local rules still need to be checked against your department’s handbook.',
  },
  {
    question: 'What if my university is not on the list?',
    answer:
      'You can still use the chat and drafting tools. The university list is there so sign-up can store your faculty and department when we already have them.',
  },
  {
    question: 'Can I submit the draft unchanged?',
    answer:
      'You should not. Read every section, replace anything you cannot explain, cite only sources you have read, and use your own results. See the academic integrity page.',
  },
];

const Faq = () => {
  const [openFaq, setOpenFaq] = useState(0);
  const openChat = useOpenChat();

  useEffect(() => {
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      '@id': `${SITE_URL}/faq#faq`,
      url: `${SITE_URL}/faq`,
      mainEntity: faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    };

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'finalyearng-faq-schema';
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);

    return () => {
      document.getElementById('finalyearng-faq-schema')?.remove();
    };
  }, []);

  return (
    <MarketingPageShell>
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
