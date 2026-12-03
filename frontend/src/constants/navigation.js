/**
 * Shared public navigation. Marketing links go to their own pages.
 * Product tools that already exist (chat, topics, editor, saved content,
 * account) keep those routes.
 */
export const NAV_MENUS = [
  {
    id: 'product',
    label: 'Product',
    columns: [
      {
        heading: 'Workspace',
        links: [
          { label: 'AI chat', description: 'Ask anything about your final year project.', to: '/chat' },
          { label: 'Topics', description: 'Department-specific project ideas in seconds.', to: '/topics' },
          { label: 'Dashboard', description: 'Write, refine and export chapters.', to: '/dashboard' },
          { label: 'Saved content', description: 'Keep outlines, drafts and references together.', to: '/saved-content' },
        ],
      },
      {
        heading: 'Capabilities',
        links: [
          { label: 'Chapter drafting', description: 'Structured drafts for every chapter.', to: '/features/chapter-drafting' },
          { label: 'Literature review planning', description: 'Themes, theory and a research gap.', to: '/features/literature-review' },
          { label: 'Methodology guidance', description: 'A design you can actually carry out.', to: '/features/methodology' },
          { label: 'APA referencing help', description: 'Format sources you have really read.', to: '/features/apa-referencing' },
          { label: 'DOCX and PDF export', description: 'Download a draft for supervisor review.', to: '/features/export' },
        ],
      },
    ],
  },
  {
    id: 'use-cases',
    label: 'Use cases',
    columns: [
      {
        heading: 'By chapter',
        links: [
          { label: 'Chapter 1: Introduction', description: 'Background, problem, aim and scope.', to: '/use-cases/chapter-1' },
          { label: 'Chapter 2: Literature review', description: 'Concepts, theory and the gap.', to: '/use-cases/chapter-2' },
          { label: 'Chapter 3: Methodology', description: 'Design, sample and analysis.', to: '/use-cases/chapter-3' },
          { label: 'Chapter 4: Results and discussion', description: 'Findings, implementation and testing.', to: '/use-cases/chapter-4' },
          { label: 'Chapter 5: Summary and conclusion', description: 'Close the project you actually did.', to: '/use-cases/chapter-5' },
        ],
      },
      {
        heading: 'By discipline',
        links: [
          { label: 'Computer Science and IT', description: 'Design and implementation projects.', to: '/use-cases/computer-science' },
          { label: 'Engineering', description: 'Design problems with results you can show.', to: '/use-cases/engineering' },
          { label: 'Business and Management', description: 'Evidence and a recommendation.', to: '/use-cases/business' },
          { label: 'Sciences', description: 'A question you can test.', to: '/use-cases/sciences' },
          { label: 'Education and Social Sciences', description: 'Respondents, instruments and findings.', to: '/use-cases/education' },
        ],
      },
    ],
  },
  {
    id: 'resources',
    label: 'Resources',
    columns: [
      {
        heading: 'Learn',
        links: [
          { label: 'Blog', description: 'Guides on topics, proposals and the project year.', to: '/blog' },
          { label: 'How it works', description: 'From idea to exported project in three steps.', to: '/how-it-works' },
          { label: 'Browse project topics', description: 'Science, arts and commercial topics by department.', to: '/final-year-project-topics' },
          { label: 'Prompt examples', description: 'Real prompts students use every day.', to: '/prompt-examples' },
          { label: 'FAQ', description: 'Common questions before you start.', to: '/faq' },
        ],
      },
      {
        heading: 'Trust',
        links: [
          { label: 'Privacy policy', description: 'What the account stores and why.', to: '/privacy-policy' },
          { label: 'Academic integrity', description: 'How to use the assistant and stay the author.', to: '/academic-integrity' },
        ],
      },
    ],
  },
  {
    id: 'company',
    label: 'Company',
    columns: [
      {
        heading: 'FinalYearNG',
        links: [
          { label: 'About', description: 'Why we built an AI assistant for Nigerian students.', to: '/about' },
          { label: 'Contact', description: 'Questions about the workspace or your account.', to: '/contact' },
          { label: 'Universities', description: 'Coverage across Nigerian institutions.', to: '/universities' },
          { label: 'Features', description: 'Drafting, reviews, references and export.', to: '/features' },
          { label: 'Sign up', description: 'Free for now.', to: '/signup' },
        ],
      },
    ],
  },
];

export const FOOTER_COLUMNS = [
  {
    heading: 'Product',
    links: [
      { label: 'AI chat', to: '/chat' },
      { label: 'Topics', to: '/topics' },
      { label: 'Dashboard', to: '/dashboard' },
      { label: 'Saved content', to: '/saved-content' },
      { label: 'Features', to: '/features' },
    ],
  },
  {
    heading: 'Use cases',
    links: [
      { label: 'Chapter 1: Introduction', to: '/use-cases/chapter-1' },
      { label: 'Chapter 2: Literature review', to: '/use-cases/chapter-2' },
      { label: 'Chapter 3: Methodology', to: '/use-cases/chapter-3' },
      { label: 'Chapter 4: Results', to: '/use-cases/chapter-4' },
      { label: 'Chapter 5: Conclusion', to: '/use-cases/chapter-5' },
    ],
  },
  {
    heading: 'Resources',
    links: [
      { label: 'Blog', to: '/blog' },
      { label: 'How it works', to: '/how-it-works' },
      { label: 'Project topics', to: '/final-year-project-topics' },
      { label: 'Prompt examples', to: '/prompt-examples' },
      { label: 'Universities', to: '/universities' },
      { label: 'FAQ', to: '/faq' },
      { label: 'Privacy policy', to: '/privacy-policy' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'About', to: '/about' },
      { label: 'Contact', to: '/contact' },
      { label: 'Academic integrity', to: '/academic-integrity' },
      { label: 'Sign in', to: '/signin' },
      { label: 'Sign up', to: '/signup' },
    ],
  },
];
