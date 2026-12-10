import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PUBLIC_PAGES } from '../src/constants/publicPages.js';
import { SITE_URL } from '../src/constants/site.js';
import {
  PROJECT_TOPICS,
  TOPIC_FIELDS,
  TOPIC_INDEX_PATH,
  TOPIC_PAGE_SIZE,
  fieldPath,
  topicPath,
} from '../src/constants/projectTopics.js';
import { DEPARTMENT_INDEX_PATH, DEPARTMENTS } from '../src/constants/departmentPages.js';
import { INDEXABLE_GENERATED } from '../src/constants/generatedTopicPages.js';
import { UNIVERSITY_PAGES } from '../src/constants/universityPages.js';

const EXISTING_LASTMOD = '2026-12-02';
const TOPIC_LASTMOD = '2026-12-03';
const BLOG_LASTMOD = '2026-12-08';

const PRIORITY = {
  '/': ['1.0', 'weekly'],
  '/faq': ['0.8', 'monthly'],
  '/about': ['0.6', 'monthly'],
  '/features': ['0.7', 'monthly'],
  '/how-it-works': ['0.7', 'monthly'],
  '/prompt-examples': ['0.6', 'monthly'],
  '/universities': ['0.6', 'monthly'],
  '/blog': ['0.8', 'weekly'],
  '/academic-integrity': ['0.5', 'yearly'],
  '/privacy-policy': ['0.5', 'yearly'],
  '/terms': ['0.5', 'yearly'],
  '/signin': ['0.4', 'monthly'],
  '/signup': ['0.4', 'monthly'],
  '/contact': ['0.5', 'yearly'],
};

const KNOWN_ORDER = [
  '/',
  '/faq',
  '/about',
  '/features',
  '/how-it-works',
  '/prompt-examples',
  '/universities',
  '/academic-integrity',
  '/privacy-policy',
  '/terms',
  '/features/chapter-drafting',
  '/features/literature-review',
  '/features/methodology',
  '/features/apa-referencing',
  '/features/export',
  '/use-cases/chapter-1',
  '/use-cases/chapter-2',
  '/use-cases/chapter-3',
  '/use-cases/chapter-4',
  '/use-cases/chapter-5',
  '/use-cases/computer-science',
  '/use-cases/engineering',
  '/use-cases/business',
  '/use-cases/sciences',
  '/use-cases/education',
  '/blog',
  '/blog/final-year-project-topics',
  '/blog/final-year-student-guide',
  '/blog/how-to-write-a-final-year-project',
  '/blog/final-year-project-ideas',
  '/blog/final-year-project-proposal',
  '/blog/how-to-write-a-literature-review',
  '/blog/final-year-project-methodology',
  '/blog/statement-of-the-problem',
  '/blog/final-year-project-chapter-4',
  '/blog/apa-referencing-final-year-project',
  '/blog/how-to-defend-your-final-year-project',
  '/signin',
  '/signup',
  '/contact',
];

const metaFor = (path) => {
  if (path === '/blog') {
    return { priority: '0.8', changefreq: 'weekly', lastmod: BLOG_LASTMOD };
  }
  if (path === '/blog/how-to-write-a-final-year-project') {
    return { priority: '0.9', changefreq: 'weekly', lastmod: TOPIC_LASTMOD };
  }
  if (path.startsWith('/blog/')) {
    return { priority: '0.7', changefreq: 'monthly', lastmod: BLOG_LASTMOD };
  }
  if (path === '/academic-integrity') {
    return { priority: '0.6', changefreq: 'monthly', lastmod: BLOG_LASTMOD };
  }
  if (PRIORITY[path]) {
    return { priority: PRIORITY[path][0], changefreq: PRIORITY[path][1], lastmod: EXISTING_LASTMOD };
  }
  if (path.startsWith('/features/')) return { priority: '0.6', changefreq: 'monthly', lastmod: EXISTING_LASTMOD };
  if (path.startsWith('/use-cases/')) return { priority: '0.5', changefreq: 'monthly', lastmod: EXISTING_LASTMOD };
  return { priority: '0.6', changefreq: 'monthly', lastmod: TOPIC_LASTMOD };
};

const urlEntry = (loc, { lastmod, changefreq, priority }) => `  <url>
    <loc>${SITE_URL}${loc === '/' ? '/' : loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;

const indexable = new Map(
  Object.entries(PUBLIC_PAGES)
    .filter(([, page]) => page.index)
    .map(([path]) => [path, metaFor(path)]),
);

const orderedPaths = [
  ...KNOWN_ORDER.filter((path) => indexable.has(path)),
  ...[...indexable.keys()].filter((path) => !KNOWN_ORDER.includes(path)).sort(),
];

const hubPageCount = Math.max(1, Math.ceil(PROJECT_TOPICS.length / TOPIC_PAGE_SIZE));

const body = [
  ...orderedPaths.map((path) => urlEntry(path, indexable.get(path))),
  urlEntry(TOPIC_INDEX_PATH, { lastmod: TOPIC_LASTMOD, changefreq: 'weekly', priority: '0.9' }),
  ...Array.from({ length: hubPageCount - 1 }, (_, index) =>
    urlEntry(`${TOPIC_INDEX_PATH}?page=${index + 2}`, {
      lastmod: TOPIC_LASTMOD,
      changefreq: 'weekly',
      priority: '0.5',
    }),
  ),
  ...TOPIC_FIELDS.map((field) =>
    urlEntry(fieldPath(field), { lastmod: TOPIC_LASTMOD, changefreq: 'weekly', priority: '0.8' }),
  ),
  urlEntry(DEPARTMENT_INDEX_PATH, { lastmod: TOPIC_LASTMOD, changefreq: 'weekly', priority: '0.7' }),
  ...DEPARTMENTS.map((department) =>
    urlEntry(department.path, { lastmod: TOPIC_LASTMOD, changefreq: 'weekly', priority: '0.8' }),
  ),
  ...INDEXABLE_GENERATED.map((page) =>
    urlEntry(page.canonical, { lastmod: TOPIC_LASTMOD, changefreq: 'weekly', priority: '0.7' }),
  ),
  ...UNIVERSITY_PAGES.map((university) =>
    urlEntry(university.path, { lastmod: TOPIC_LASTMOD, changefreq: 'monthly', priority: '0.7' }),
  ),
  ...PROJECT_TOPICS.map((topic) =>
    urlEntry(topicPath(topic), { lastmod: TOPIC_LASTMOD, changefreq: 'monthly', priority: '0.7' }),
  ),
].join('\n');

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`;

const destination = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'sitemap.xml');
writeFileSync(destination, xml);
console.log(
  `Wrote ${orderedPaths.length + hubPageCount + TOPIC_FIELDS.length + 1 + DEPARTMENTS.length + INDEXABLE_GENERATED.length + UNIVERSITY_PAGES.length + PROJECT_TOPICS.length} URLs to sitemap.xml`,
);
