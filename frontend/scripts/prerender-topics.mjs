import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { HOME_APP_SHELL, ROUTE_APP_SHELL } from './app-shell-html.mjs';
import { prerenderShell } from './prerender-shell.mjs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BLOG_POSTS, BLOG_SEO } from '../src/constants/blogPosts.js';
import { INDEX_ROBOTS, SITE_NAME, SITE_URL } from '../src/constants/site.js';
import {
  CATALOGUE_DESCRIPTION,
  CATALOGUE_KEYWORDS,
  CATALOGUE_TITLE,
  PROJECT_TOPICS,
  TOPIC_FIELDS,
  TOPIC_INDEX_PATH,
  catalogueJsonLd,
  catalogueView,
  fieldPath,
  pageHref,
  topicJsonLd,
  topicPath,
  topicsByField,
} from '../src/constants/projectTopics.js';
import {
  DEPARTMENT_INDEX_PATH,
  DEPARTMENTS,
  departmentJsonLd,
  topicsForDepartment,
} from '../src/constants/departmentPages.js';
import {
  INDEXABLE_GENERATED,
  generatedJsonLd,
} from '../src/constants/generatedTopicPages.js';
import { campusFor } from '../src/constants/topicBank/institutions.js';
import { generateLocalTopics } from '../src/constants/topicBank/generateLocalTopics.js';
import {
  UNIVERSITY_INDEX_PATH,
  UNIVERSITY_PAGES,
  universityJsonLd,
} from '../src/constants/universityPages.js';

const distDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const template = readFileSync(join(distDir, 'index.html'), 'utf8');

const esc = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const json = (data) => JSON.stringify(data).replace(/</g, '\\u003c');

const setMeta = (html, attr, key, content) => {
  const pattern = new RegExp(`<meta ${attr}="${key}" content="[^"]*"\\s*/?>`);
  const tag = `<meta ${attr}="${key}" content="${esc(content)}" />`;
  if (!pattern.test(html)) return html.replace('</head>', `    ${tag}\n  </head>`);
  return html.replace(pattern, tag);
};

const setLink = (html, rel, extra, href) => {
  const pattern = new RegExp(`<link rel="${rel}"${extra} href="[^"]*"\\s*/?>`);
  const tag = `<link rel="${rel}"${extra} href="${esc(href)}" />`;
  if (!pattern.test(html)) return html.replace('</head>', `    ${tag}\n  </head>`);
  return html.replace(pattern, tag);
};

/**
 * Head SEO + lightweight #root shell.
 * Home keeps the hero headline; other routes keep the navbar + subtle skeleton
 * so lazy mounts never flash the homepage hero.
 */
const renderDocument = ({
  title,
  description,
  keywords,
  canonical,
  robots,
  ogType,
  jsonLd,
  prev,
  next,
  schemaId = 'finalyearng-prerender-schema',
  shell = 'route',
}) => {
  let html = template;
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  html = setMeta(html, 'name', 'description', description);
  html = setMeta(html, 'name', 'keywords', keywords);
  html = setMeta(html, 'name', 'robots', robots);
  html = setMeta(html, 'name', 'googlebot', robots);
  html = setLink(html, 'canonical', '', canonical);
  html = setLink(html, 'alternate', ' hreflang="en"', canonical);
  html = setLink(html, 'alternate', ' hreflang="x-default"', canonical);
  html = setMeta(html, 'property', 'og:type', ogType);
  html = setMeta(html, 'property', 'og:title', title);
  html = setMeta(html, 'property', 'og:description', description);
  html = setMeta(html, 'property', 'og:url', canonical);
  html = setMeta(html, 'name', 'twitter:title', title);
  html = setMeta(html, 'name', 'twitter:description', description);
  if (prev) html = setLink(html, 'prev', '', prev);
  if (next) html = setLink(html, 'next', '', next);
  const ld = `<script type="application/ld+json" id="${schemaId}">${json(jsonLd)}</script>`;
  const noscript =
    '<noscript><style>html,body,#root{height:auto!important;overflow:auto!important;position:static!important}</style></noscript>';
  html = html.replace('</head>', `    ${ld}\n    ${noscript}\n  </head>`);
  if (!html.includes('<div id="root">')) throw new Error('dist/index.html is missing <div id="root">');
  const shellHtml = shell === 'home' ? HOME_APP_SHELL : ROUTE_APP_SHELL;
  if (html.includes('<!--app-shell-start-->')) {
    html = html.replace(/<!--app-shell-start-->[\s\S]*?<!--app-shell-end-->/, shellHtml);
  } else {
    html = html.replace(
      /<div id="root">[\s\S]*?<\/div>(\s*<script)/,
      `<div id="root">${shellHtml}</div>$1`,
    );
  }
  return html;
};

const writePage = (routePath, html) => {
  const parts = routePath.split('/').filter(Boolean);
  const directory = join(distDir, ...parts);
  mkdirSync(directory, { recursive: true });
  writeFileSync(join(directory, 'index.html'), html);
};

const hub = catalogueView(null, '');
const hubNext = hub.totalPages > 1 ? `${SITE_URL}${pageHref(null, 2, hub.state)}` : null;

writePage(
  TOPIC_INDEX_PATH,
  renderDocument({
    title: CATALOGUE_TITLE,
    description: CATALOGUE_DESCRIPTION,
    keywords: CATALOGUE_KEYWORDS,
    canonical: `${SITE_URL}${TOPIC_INDEX_PATH}`,
    robots: INDEX_ROBOTS,
    ogType: 'website',
    prev: null,
    next: hubNext,
    jsonLd: catalogueJsonLd({ field: null, topics: hub.topics, includeFaq: true, page: 1 }),
  }),
);

for (const field of TOPIC_FIELDS) {
  const topics = topicsByField(field.slug);
  writePage(
    fieldPath(field),
    renderDocument({
      title: `${field.name} Final Year Project Topics | FinalYearNG`,
      description: field.description,
      keywords: field.keywords,
      canonical: `${SITE_URL}${fieldPath(field)}`,
      robots: INDEX_ROBOTS,
      ogType: 'website',
      jsonLd: catalogueJsonLd({ field, topics, includeFaq: false }),
    }),
  );
}

for (const topic of PROJECT_TOPICS) {
  writePage(
    topicPath(topic),
    renderDocument({
      title: `${topic.title} | FinalYearNG`,
      description: topic.summary,
      keywords: topic.keywords,
      canonical: `${SITE_URL}${topicPath(topic)}`,
      robots: INDEX_ROBOTS,
      ogType: 'article',
      jsonLd: topicJsonLd(topic),
    }),
  );
}

const withRobotsId = (html) =>
  html.replace(
    /<meta name="robots" content="[^"]*"\s*\/?>/,
    `<meta id="robots" name="robots" content="${esc(INDEX_ROBOTS)}" />`,
  );

writePage(
  '/blog',
  withRobotsId(
    renderDocument({
      title: BLOG_SEO['/blog'].title,
      description: BLOG_SEO['/blog'].description,
      keywords: BLOG_SEO['/blog'].keywords,
      canonical: `${SITE_URL}/blog`,
      robots: INDEX_ROBOTS,
      ogType: 'website',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: `${SITE_NAME} Blog`,
        url: `${SITE_URL}/blog`,
        blogPost: BLOG_POSTS.map((post) => ({
          '@type': 'BlogPosting',
          headline: post.title,
          url: `${SITE_URL}/blog/${post.slug}`,
          datePublished: post.date,
        })),
      },
    }),
  ),
);

for (const post of BLOG_POSTS) {
  writePage(
    `/blog/${post.slug}`,
    withRobotsId(
      renderDocument({
        title: `${post.title} | FinalYearNG`,
        description: post.description,
        keywords: post.keywords,
        canonical: `${SITE_URL}/blog/${post.slug}`,
        robots: INDEX_ROBOTS,
        ogType: 'article',
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.description,
          datePublished: post.date,
          dateModified: post.modified,
          url: `${SITE_URL}/blog/${post.slug}`,
          author: { '@type': 'Organization', name: SITE_NAME, url: `${SITE_URL}/` },
        },
      }),
    ),
  );
}

writePage(
  DEPARTMENT_INDEX_PATH,
  renderDocument({
    title: 'Final Year Project Topics by Department in Nigeria | FinalYearNG',
    description:
      'Browse undergraduate project topics by department, from computer science and accounting to nursing, law, engineering and the other departments taught in Nigerian universities.',
    keywords:
      'project topics by department, final year project topics for computer science students, biochemistry project topics in Nigeria, accounting project topics, FinalYearNG',
    canonical: `${SITE_URL}${DEPARTMENT_INDEX_PATH}`,
    robots: INDEX_ROBOTS,
    ogType: 'website',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Final year project topics by department',
      url: `${SITE_URL}${DEPARTMENT_INDEX_PATH}`,
      description:
        'Browse undergraduate project topics by department, from computer science and accounting to nursing, law, engineering and the other departments taught in Nigerian universities.',
    },
  }),
);

for (const department of DEPARTMENTS) {
  const topics = topicsForDepartment(department.name);
  writePage(
    department.path,
    renderDocument({
      title: department.title,
      description: department.description,
      keywords: department.keywords,
      canonical: `${SITE_URL}${department.path}`,
      robots: INDEX_ROBOTS,
      ogType: 'website',
      jsonLd: departmentJsonLd(department, topics),
    }),
  );
}

writePage(
  UNIVERSITY_INDEX_PATH,
  renderDocument({
    title: `Universities | ${SITE_NAME}`,
    description:
      'FinalYearNG includes faculties and departments from Nigerian universities so topics and drafts can match your academic context.',
    keywords: 'Nigerian universities, faculties, departments, FinalYearNG',
    canonical: `${SITE_URL}${UNIVERSITY_INDEX_PATH}`,
    robots: INDEX_ROBOTS,
    ogType: 'website',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Nigerian universities',
      url: `${SITE_URL}${UNIVERSITY_INDEX_PATH}`,
      description:
        'Faculties and departments from Nigerian universities, each with its own final year project topics page.',
    },
  }),
);

for (const university of UNIVERSITY_PAGES) {
  writePage(
    university.path,
    renderDocument({
      title: university.title,
      description: university.description,
      keywords: university.keywords,
      canonical: `${SITE_URL}${university.path}`,
      robots: INDEX_ROBOTS,
      ogType: 'website',
      jsonLd: universityJsonLd(university),
      schemaId: 'finalyearng-university-schema',
    }),
  );
}

for (const page of INDEXABLE_GENERATED) {
  const topics = generateLocalTopics({
    university: page.university,
    faculty: page.faculty,
    department: page.department,
    focus: '',
    batch: 0,
    campus: campusFor(page.university),
  });
  writePage(
    page.path,
    renderDocument({
      title: page.title,
      description: page.description,
      keywords: page.keywords,
      canonical: `${SITE_URL}${page.canonical}`,
      robots: INDEX_ROBOTS,
      ogType: 'website',
      jsonLd: generatedJsonLd(page, topics),
      schemaId: 'finalyearng-generated-topics-schema',
    }),
  );
}

console.log(
  `Prerendered head SEO for ${1 + TOPIC_FIELDS.length + PROJECT_TOPICS.length + 1 + DEPARTMENTS.length + INDEXABLE_GENERATED.length} topic pages, ${1 + UNIVERSITY_PAGES.length} university pages and ${1 + BLOG_POSTS.length} blog pages into dist/`,
);

prerenderShell({ renderDocument, writePage });
