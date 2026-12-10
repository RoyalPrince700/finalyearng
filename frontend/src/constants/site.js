export const SITE_URL = 'https://www.finalyearng.com';

export const SITE_NAME = 'FinalYearNG';

export const LOGO_URL = 'https://www.finalyearng.com/brand/finalyearng-logo.png';

export const LOGO_ALT = 'FinalYearNG logo';

export const OG_IMAGE_ALT = 'FinalYearNG — AI assistant for your final year project';

export const SOCIAL_LINKS = {
  facebook: 'https://www.facebook.com/finalyearng',
  instagram: 'https://www.instagram.com/finalyearng_/',
  tiktok: 'https://www.tiktok.com/@finalyearng',
  twitter: 'https://x.com/finalyearng_',
};

export const DEFAULT_TITLE = 'FinalYearNG: AI Final Year Project Assistant for Nigerian Students';

export const DEFAULT_DESCRIPTION =
  'Use FinalYearNG to generate final year project topics, draft chapters, plan literature reviews, refine methodology and manage your Nigerian university project with AI.';

export const DEFAULT_KEYWORDS =
  'final year project, final year project topics, Nigerian university project, project chapter writing, literature review, research methodology, project proposal, undergraduate project, AI project assistant, academic writing, DOCX export, PDF export';

export const INDEX_ROBOTS = 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';

/** Core marketing/auth pages only — blog + guide SEO load on demand (see Seo.jsx / publicPages.js). */
export const PUBLIC_PAGES_CORE = {
  '/': {
    title: 'FinalYearNG: AI Final Year Project Assistant for Nigerian Students',
    description:
      'Generate final year project topics, draft chapters, literature review outlines, methodology ideas and academic project content with the FinalYearNG AI chat workspace.',
    keywords:
      'FinalYearNG, final year project topics Nigeria, AI project assistant, Nigerian university project, undergraduate project writing, project chapter generator, literature review AI, research methodology assistant',
    index: true,
  },
  '/privacy-policy': {
    title: 'Privacy Policy | FinalYearNG',
    description:
      'How FinalYearNG uses your name, email, university, project drafts, saved content, and AI requests, and how that data is protected.',
    keywords: 'FinalYearNG privacy policy, student data, project drafts, account information',
    index: true,
  },
  '/terms': {
    title: 'Terms of Service | FinalYearNG',
    description:
      'The agreement for using FinalYearNG: what the workspace does, what you are responsible for, and the limits of liability.',
    keywords: 'FinalYearNG terms of service, terms and conditions, student workspace agreement',
    index: true,
  },
  '/signin': {
    title: 'Sign in | FinalYearNG',
    description: 'Sign in to FinalYearNG to continue your final year project topics, chapters, and saved drafts.',
    keywords: 'FinalYearNG sign in, final year project login, student project account',
    index: true,
  },
  '/contact': {
    title: 'Contact | FinalYearNG',
    description: 'Send a message to FinalYearNG about your account, the workspace, or your final year project.',
    keywords: 'FinalYearNG contact, support, final year project help',
    index: true,
  },
  '/signup': {
    title: 'Sign up | FinalYearNG',
    description:
      'Create a FinalYearNG account to generate project topics, write chapters, and manage your final year project.',
    keywords: 'FinalYearNG sign up, create project account, Nigerian final year project',
    index: true,
  },
  '/project-topic-generator': {
    title: 'Project Topic Generator for Nigerian Students | FinalYearNG',
    description:
      'Generate final year project topics from your university, faculty and department. Some topics are set in a local government near your campus.',
    keywords:
      'project topic generator, final year project topics Nigeria, university faculty department, local government project topic, FinalYearNG',
    index: false,
  },
};

/** @deprecated Prefer PUBLIC_PAGES_CORE in the browser; full map lives in publicPages.js for Node scripts. */
export const PUBLIC_PAGES = PUBLIC_PAGES_CORE;

export const PRIVATE_PREFIXES = [
  '/admin',
  '/settings',
  '/topics',
  '/project',
  '/edit-project',
  '/chat',
  '/dashboard',
  '/conversations',
];
