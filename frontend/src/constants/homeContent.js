import { SITE_NAME, SITE_URL } from './site.js';

export const HOME_H1 = 'AI Final Year Project Assistant for Nigerian Students';

// Each chip starts real project work: it sends the prompt straight into chat
// instead of dropping the student on an empty conversation.
export const HOME_HERO_CHIPS = [
  {
    label: 'Find my project topic',
    prompt: 'Suggest 5 final year project topics for my department',
  },
  {
    label: 'Draft Chapter 1',
    prompt: 'Write Chapter 1 for my project topic',
  },
  {
    label: 'Outline Chapters 1 to 5',
    prompt: 'Give me an outline for Chapters 1 to 5 of my project',
  },
  {
    label: 'Plan my literature review',
    prompt: 'Outline my Chapter 2 literature review with themes and a research gap',
  },
  {
    label: 'Generate my abstract',
    prompt: 'Generate an abstract for my project',
  },
];

export const HOME_FEATURED_CARDS = [
  {
    tag: 'Topics',
    title: 'Project topics matched to your department, faculty and level.',
    to: '/final-year-project-topics',
    art: 'from-[#f97316] via-[#ec4899] to-[#8b5cf6]',
    size: 'large',
  },
  {
    tag: 'Dashboard',
    title: 'Draft Chapter 1 to 5 with structure your supervisor expects.',
    to: '/dashboard',
    art: 'from-[#0ea5e9] via-[#6366f1] to-[#1e1b4b]',
  },
  {
    tag: 'Project editor',
    title: 'Keep outlines, references and drafts in one place, then export.',
    to: '/edit-project',
    art: 'from-[#10b981] via-[#14b8a6] to-[#0f172a]',
  },
];

export const HOME_CHAPTERS = [
  {
    number: '01',
    title: 'Introduction',
    to: '/blog/statement-of-the-problem',
    linkLabel: 'How to write a statement of the problem',
    copy: 'Background of study, problem statement, objectives, significance and scope.',
    prompt: 'Write Chapter 1 for my project topic',
  },
  {
    number: '02',
    title: 'Literature review',
    to: '/blog/how-to-write-a-literature-review',
    linkLabel: 'How to write a literature review',
    copy: 'Conceptual, theoretical and empirical review with a clear research gap.',
    prompt: 'Outline Chapter 2 literature review for my project',
  },
  {
    number: '03',
    title: 'Methodology',
    to: '/blog/final-year-project-methodology',
    linkLabel: 'How to write the methodology chapter',
    copy: 'Research design, population, sampling, instruments and analysis method.',
    prompt: 'Draft Chapter 3 methodology for my project topic',
  },
  {
    number: '04',
    title: 'Results and discussion',
    to: '/blog/final-year-project-chapter-4',
    linkLabel: 'How to write Chapter 4 of a final year project',
    copy: 'System implementation, data presentation, testing and interpretation.',
    prompt: 'Help me present and discuss results for Chapter 4',
  },
  {
    number: '05',
    title: 'Summary and conclusion',
    to: '/blog/how-to-write-a-final-year-project#chapter-5-close-only-what-you-opened',
    linkLabel: 'How to write the summary and conclusion',
    copy: 'Summary of findings, conclusion, recommendations and future work.',
    prompt: 'Structure Chapter 5 summary and recommendations',
  },
];

export const HOME_DISCIPLINES = [
  {
    title: 'Computer Science and IT',
    copy: 'Design and implementation projects.',
    to: '/blog/final-year-project-ideas#computer-science-and-information-technology',
    linkLabel: 'Computer science final year project ideas',
  },
  {
    title: 'Engineering',
    copy: 'Design problems with results you can show.',
    to: '/blog/final-year-project-ideas#engineering',
    linkLabel: 'Engineering final year project ideas',
  },
  {
    title: 'Business and Management',
    copy: 'Evidence and a recommendation.',
    to: '/blog/final-year-project-ideas#business-accounting-and-management',
    linkLabel: 'Business administration project ideas',
  },
  {
    title: 'Sciences',
    copy: 'A question you can test.',
    to: '/blog/final-year-project-ideas#sciences',
    linkLabel: 'Science final year project ideas',
  },
  {
    title: 'Education and Social Sciences',
    copy: 'Respondents, instruments and findings.',
    to: '/blog/final-year-project-ideas#education-and-the-social-sciences',
    linkLabel: 'Education final year project ideas',
  },
];

export const HOME_FEATURES = [
  {
    title: 'Department-aware topic discovery',
    copy: 'Generate researchable topics filtered by your university, faculty and department, not generic lists.',
  },
  {
    title: 'Structured chapter drafting',
    copy: 'Produce well-organised drafts for every chapter that follow the standard Nigerian five-chapter format.',
  },
  {
    title: 'Literature review planning',
    copy: 'Outline themes, identify gaps and summarise sources before you commit to deep writing.',
  },
  {
    title: 'Conversations that remember context',
    copy: 'Continue from your last session. Your project topic, chapters and decisions carry across chats.',
  },
  {
    title: 'Reusable saved sections',
    copy: 'Save useful outlines, paragraphs and references straight into the matching chapter or preliminary page of your project.',
  },
  {
    title: 'DOCX and PDF export',
    copy: 'Download formatted drafts ready for supervisor review or departmental submission.',
  },
];

export const HOME_STEPS = [
  {
    title: 'Tell FinalYearNG about your project',
    copy: 'Share your department, interest area, supervisor feedback or an existing topic. The more context, the better the output.',
  },
  {
    title: 'Generate, refine and iterate',
    copy: 'Ask for topics, outlines or full chapter drafts. Push back, request changes and shape the writing in your own voice.',
  },
  {
    title: 'Save and export your work',
    copy: 'Keep the pieces you like, continue the conversation anytime and export clean DOCX or PDF files when you are ready.',
  },
];

export const HOME_PRINCIPLES = [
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

export const HOME_FAQS = [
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
      'Yes. Use any of the Try FinalYearNG buttons or visit /chat directly. You will be asked to sign in before your first message is sent.',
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
];

export const faqEntities = (items) =>
  items.map((faq) => ({
    '@type': 'Question',
    name: faq.question,
    acceptedAnswer: { '@type': 'Answer', text: faq.answer },
  }));

export const homeSchema = () => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'SoftwareApplication',
      name: SITE_NAME,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Web',
      url: SITE_URL,
      description:
        'AI project assistant for Nigerian final year students to generate topics, draft chapters, plan literature reviews, and manage academic project work.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'NGN',
        description: 'Free for now. Pricing will be introduced soon.',
      },
    },
    {
      '@type': 'FAQPage',
      mainEntity: faqEntities(HOME_FAQS),
    },
  ],
});
