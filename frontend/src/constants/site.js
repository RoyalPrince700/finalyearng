export const SITE_URL = 'https://finalyearng.com';

export const SITE_NAME = 'FinalYearNG';

export const DEFAULT_TITLE = 'FinalYearNG: Write, Research and Manage Final Year Projects';

export const DEFAULT_DESCRIPTION =
  'Generate final year project topics, draft chapters, literature reviews and methodology, then edit and export your Nigerian university project.';

export const DEFAULT_KEYWORDS =
  'final year project, final year project topics, Nigerian university project, project chapter writing, literature review, research methodology, project proposal, undergraduate project, AI project assistant, academic writing, DOCX export, PDF export';

export const INDEX_ROBOTS = 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';

export const PUBLIC_PAGES = {
  '/': {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    keywords: DEFAULT_KEYWORDS,
    index: true,
  },
  '/privacy-policy': {
    title: 'Privacy Policy | FinalYearNG',
    description:
      'How FinalYearNG uses your name, email, university, project drafts, saved content, and AI requests, and how that data is protected.',
    keywords: 'FinalYearNG privacy policy, student data, project drafts, account information',
    index: true,
  },
  '/signin': {
    title: 'Sign in | FinalYearNG',
    description: 'Sign in to FinalYearNG to continue your final year project topics, chapters, and saved drafts.',
    keywords: 'FinalYearNG sign in, final year project login, student project account',
    index: true,
  },
  '/signup': {
    title: 'Sign up | FinalYearNG',
    description:
      'Create a FinalYearNG account to generate project topics, write chapters, and manage your final year project.',
    keywords: 'FinalYearNG sign up, create project account, Nigerian final year project',
    index: true,
  },
};

export const PRIVATE_PREFIXES = [
  '/admin',
  '/settings',
  '/topics',
  '/project',
  '/conversations',
  '/saved-content',
];
