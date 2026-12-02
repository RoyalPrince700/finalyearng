import { LuMessageSquare } from 'react-icons/lu';
import MarketingPageShell from '../components/MarketingPageShell';
import { ClosingCta, MarketingSection, PageHero, PrimaryButton, useOpenChat } from '../components/MarketingCta';

const groups = [
  {
    title: 'Topics',
    prompts: [
      'Suggest computer science project topics for a university clinic',
      'Give me five education topics on reading habits I can finish this semester',
      'Narrow this idea: online voting system for student elections',
    ],
  },
  {
    title: 'Chapters',
    prompts: [
      'Write Chapter 1 introduction for online library management',
      'Outline Chapter 2 literature review for my project',
      'Draft Chapter 3 methodology for biometric attendance system',
      'Help me present and discuss results for Chapter 4',
      'Structure Chapter 5 summary and recommendations',
    ],
  },
  {
    title: 'References and revision',
    prompts: [
      'Help with references in APA for my final year report',
      'Rewrite this paragraph in simpler academic English',
      'Turn my supervisor’s comment into a revision checklist',
    ],
  },
];

const PromptExamples = () => {
  const openChat = useOpenChat();

  return (
    <MarketingPageShell>
      <PageHero
        eyebrow="Resources"
        title="Prompts students use to get a draft moving."
        description="Copy the shape of these prompts: name the chapter, name the topic, and say what you want back. An outline is usually a better first request than a full project."
      >
        <PrimaryButton onClick={openChat}>Try a prompt</PrimaryButton>
      </PageHero>

      {groups.map((group) => (
        <MarketingSection key={group.title} eyebrow="Examples" title={group.title}>
          <div className="mt-8 grid gap-3 md:grid-cols-2">
            {group.prompts.map((prompt) => (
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
      ))}

      <ClosingCta
        title="Bring your own topic into the chat."
        copy="These examples open the workspace. Replace them with your department, your title and your supervisor’s last comment."
      />
    </MarketingPageShell>
  );
};

export default PromptExamples;
