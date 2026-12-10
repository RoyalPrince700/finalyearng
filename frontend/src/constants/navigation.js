/**
 * Shared public navigation. Marketing links go to their own pages.
 * Product tools that already exist (chat, topics, editor, saved content,
 * account) keep those routes.
 */
export const NAV_MENUS = [
  {
    id: 'project-topics',
    label: 'Project topics',
    description: 'Browse written topics, or generate a set from your university, faculty and department.',
    to: '/final-year-project-topics',
    match: ['/final-year-project-topics', '/project-topics'],
  },
  {
    id: 'blog',
    label: 'Blog',
    description: 'Guides on topics, literature reviews, methodology and the defence.',
    to: '/blog',
  },
  {
    id: 'resources',
    label: 'Resources',
    columns: [
      {
        heading: 'Learn',
        links: [
          { label: 'How to write a final year project', description: 'Chapter 1 to Chapter 5, in the order departments mark.', to: '/blog/how-to-write-a-final-year-project' },
          { label: 'How it works', description: 'From idea to exported project in three steps.', to: '/how-it-works' },
          { label: 'Prompt examples', description: 'Real prompts students use every day.', to: '/prompt-examples' },
          { label: 'FAQ', description: 'Common questions before you start.', to: '/faq' },
        ],
      },
      {
        heading: 'Trust',
        links: [
          { label: 'Privacy policy', description: 'What the account stores and why.', to: '/privacy-policy' },
          { label: 'Terms of service', description: 'What the service does, and what it does not.', to: '/terms' },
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
      { label: 'Project topics', to: '/final-year-project-topics' },
      { label: 'Topics', to: '/topics' },
      { label: 'Dashboard', to: '/dashboard' },
      { label: 'Project editor', to: '/edit-project' },
      { label: 'Features', to: '/features' },
    ],
  },
  {
    heading: 'Guides',
    links: [
      { label: 'How to write a final year project', to: '/blog/how-to-write-a-final-year-project' },
      { label: 'How to write a literature review', to: '/blog/how-to-write-a-literature-review' },
      { label: 'How to write the methodology chapter', to: '/blog/final-year-project-methodology' },
      { label: 'How to write Chapter 4', to: '/blog/final-year-project-chapter-4' },
      { label: 'How to write a project proposal', to: '/blog/final-year-project-proposal' },
      { label: 'Final year project topics', to: '/blog/final-year-project-topics' },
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
      { label: 'Terms of service', to: '/terms' },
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
