import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { prerenderShell } from './prerender-shell.mjs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BLOG_POSTS, BLOG_SEO, headingId } from '../src/constants/blogPosts.js';
import { INDEX_ROBOTS, SITE_NAME, SITE_URL } from '../src/constants/site.js';
import {
  CATALOGUE_DESCRIPTION,
  CATALOGUE_FAQS,
  CATALOGUE_INTRO,
  CATALOGUE_KEYWORDS,
  CATALOGUE_TITLE,
  PROJECT_TOPICS,
  TOPIC_FIELDS,
  TOPIC_INDEX_PATH,
  TOPICS_UPDATED_LABEL,
  catalogueJsonLd,
  catalogueView,
  fieldPath,
  getField,
  pageHref,
  relatedTopics,
  topicJsonLd,
  topicPath,
  topicPrompt,
  topicsByField,
  trendingTopicsByField,
} from '../src/constants/projectTopics.js';
import { STUDY_HEADINGS, topicStudy } from '../src/constants/topicStudy.js';
import {
  DEPARTMENT_INDEX_PATH,
  DEPARTMENTS,
  departmentJsonLd,
  departmentsInField,
  topicsForDepartment,
} from '../src/constants/departmentPages.js';
import {
  INDEXABLE_GENERATED,
  POPULAR_DEPARTMENTS,
  generatedIntro,
  generatedJsonLd,
} from '../src/constants/generatedTopicPages.js';
import { campusFor } from '../src/constants/topicBank/institutions.js';
import { generateLocalTopics } from '../src/constants/topicBank/generateLocalTopics.js';
import {
  UNIVERSITY_INDEX_PATH,
  UNIVERSITY_PAGES,
  relatedUniversities,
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

const renderDocument = ({ title, description, keywords, canonical, robots, ogType, jsonLd, body, prev, next, schemaId = 'finalyearng-prerender-schema' }) => {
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
  html = html.replace(/<div id="root">\s*<\/div>/, `<div id="root">${body}</div>`);
  return html;
};

const articleStyle = 'max-width:48rem;margin:0 auto;padding:3rem 1.25rem 4rem;font-family:Georgia,serif;line-height:1.6;color:#171717';
const linkStyle = 'color:#171717';

const topicArticle = (topic) => {
  const field = getField(topic.field);
  const related = relatedTopics(topic);
  const study = topicStudy(topic);
  const paragraphs = (items) => items.map((paragraph) => `<p>${esc(paragraph)}</p>`).join('');
  const steps = (items) =>
    `<ol>${items.map((item) => `<li>${esc(item)}</li>`).join('')}</ol>`;
  return `<article style="${articleStyle}">
    <p style="font-size:.85rem;letter-spacing:.08em;text-transform:uppercase">${esc(topic.faculty)}</p>
    <p><strong>${esc(topic.department)}</strong></p>
    <h1>${esc(topic.title)}</h1>
    <p>${esc(topic.summary)}</p>
    <p><button type="button">Start in chat</button></p>
    <h2>${esc(STUDY_HEADINGS.background)}</h2>
    ${paragraphs(study.background)}
    <h2>${esc(STUDY_HEADINGS.aim)}</h2>
    <p>${esc(study.aim)}</p>
    ${steps(study.objectives)}
    <h2>${esc(STUDY_HEADINGS.methodology)}</h2>
    ${paragraphs(study.methodology)}
    <h2>${esc(STUDY_HEADINGS.chapter)}</h2>
    <p>${esc(study.chapterIntro)}</p>
    ${study.chapterOne
      .map(
        (section) => `<section>
      <h3>${esc(section.heading)}</h3>
      ${paragraphs(section.paragraphs)}
      ${section.items ? steps(section.items) : ''}
    </section>`,
      )
      .join('')}
    <h2>Start this topic in chat</h2>
    <p>${esc(topicPrompt(topic))}</p>
    <p><button type="button">Start in chat</button></p>
    <p><a href="${esc(fieldPath(field))}" style="${linkStyle}">More ${esc(field.name.toLowerCase())} topics</a></p>
    <h2>Related topics</h2>
    <ul>${related
      .map(
        (item) =>
          `<li><a href="${esc(topicPath(item))}" style="${linkStyle}">${esc(item.title)}</a> — ${esc(item.department)}, ${esc(item.faculty)}. ${esc(item.summary)}</li>`,
      )
      .join('')}</ul>
    <p>Updated ${esc(TOPICS_UPDATED_LABEL)}.</p>
  </article>`;
};

const catalogueArticle = ({ title, intro, groups, faqs }) => `<article style="${articleStyle}">
  <h1>${esc(title)}</h1>
  <p>${esc(intro)}</p>
  <p>Updated ${esc(TOPICS_UPDATED_LABEL)}.</p>
  ${groups
    .map(
      (group) => `<section>
      <h2><a href="${esc(fieldPath(group.field))}" style="${linkStyle}">${esc(group.field.name)} final year project topics</a></h2>
      <p>${esc(group.field.faculty)}. ${esc(group.field.intro)}</p>
      <ul>${group.topics
        .map(
          (topic) =>
            `<li><a href="${esc(topicPath(topic))}" style="${linkStyle}">${esc(topic.title)}</a> — ${esc(topic.department)}, ${esc(topic.faculty)}. ${esc(topic.summary)}</li>`,
        )
        .join('')}</ul>
    </section>`,
    )
    .join('')}
  ${
    faqs
      ? `<h2>Questions about these topics</h2>${faqs
          .map((faq) => `<h3>${esc(faq.question)}</h3><p>${esc(faq.answer)}</p>`)
          .join('')}`
      : ''
  }
</article>`;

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
    body: `<article style="${articleStyle}">
  <h1>Final year project topics in Nigeria</h1>
  <p>${esc(CATALOGUE_INTRO)}</p>
  <p>Updated ${esc(TOPICS_UPDATED_LABEL)}. Showing ${hub.topics.length} of ${hub.total} undergraduate project topics.</p>
  <h2>Departments</h2>
  <ul>${DEPARTMENTS.map(
    (department) =>
      `<li><a href="${esc(department.path)}" style="${linkStyle}">${esc(department.h1)}</a></li>`,
  ).join('')}</ul>
  <h2>Popular departments</h2>
  <ul>${POPULAR_DEPARTMENTS.map(
    (item) =>
      `<li><a href="${esc(item.to)}" style="${linkStyle}">${esc(item.label)}</a> — ${esc(item.note)}.</li>`,
  ).join('')}</ul>
  <h2>Trending topics</h2>
  ${trendingTopicsByField(3)
    .map(
      (group) => `<section>
      <h3><a href="${esc(fieldPath(group.field))}" style="${linkStyle}">${esc(group.field.name)}</a></h3>
      <p>${esc(group.field.faculty)}</p>
      <ul>${group.topics
        .map(
          (topic) =>
            `<li><a href="${esc(topicPath(topic))}" style="${linkStyle}">${esc(topic.title)}</a> — ${esc(topic.department)}. ${esc(topic.summary)}</li>`,
        )
        .join('')}</ul>
    </section>`,
    )
    .join('')}
  <h2>Top categories</h2>
  <ul>${hub.categories
    .map((category) => {
      const field = getField(category.slug);
      return `<li><a href="${esc(fieldPath(field))}" style="${linkStyle}">${esc(category.name)} final year project topics</a> — ${esc(category.faculty)}. ${category.count} ${category.count === 1 ? 'topic' : 'topics'}.</li>`;
    })
    .join('')}</ul>
  <h2>Featured topics</h2>
  <ul>${hub.featured
    .map(
      (topic) =>
        `<li><a href="${esc(topicPath(topic))}" style="${linkStyle}">${esc(topic.title)}</a> — ${esc(topic.department)}, ${esc(topic.faculty)}. ${esc(topic.summary)}</li>`,
    )
    .join('')}</ul>
  <h2>All topics</h2>
  <ul>${hub.topics
    .map(
      (topic) =>
        `<li><a href="${esc(topicPath(topic))}" style="${linkStyle}">${esc(topic.title)}</a> — ${esc(topic.department)}, ${esc(topic.faculty)}. ${esc(topic.summary)}</li>`,
    )
    .join('')}</ul>
  ${hubNext ? `<p><a href="${esc(pageHref(null, 2, hub.state))}" rel="next" style="${linkStyle}">Page 2</a></p>` : ''}
  <h2>Questions about these topics</h2>
  ${CATALOGUE_FAQS.map((faq) => `<h3>${esc(faq.question)}</h3><p>${esc(faq.answer)}</p>`).join('')}
</article>`,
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
      body: catalogueArticle({
        title: `${field.name} final year project topics.`,
        intro: field.intro,
        groups: [{ field, topics }],
        faqs: null,
      }),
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
      body: topicArticle(topic),
    }),
  );
}

const richHtml = (parts) =>
  parts
    .map((part) =>
      typeof part === 'string'
        ? esc(part)
        : `<a href="${esc(part.to)}" rel="follow">${esc(part.text)}</a>`,
    )
    .join('');

const blogBlock = (block) => {
  if (block.type === 'h2') return `<h2 id="${esc(headingId(block.text))}">${esc(block.text)}</h2>`;
  if (block.type === 'ul') {
    return `<ul>${block.items.map((item) => `<li>${richHtml(item)}</li>`).join('')}</ul>`;
  }
  if (block.type === 'pitch' || block.type === 'p') return `<p>${richHtml(block.parts)}</p>`;
  return '';
};

const withRobotsId = (html) =>
  html.replace(
    /<meta name="robots" content="[^"]*"\s*\/?>/,
    `<meta id="robots" name="robots" content="${esc(INDEX_ROBOTS)}" />`,
  );

const blogIndexBody = () => `<article style="${articleStyle}">
  <h1>Guides for the final year project you are about to write.</h1>
  <ul>${BLOG_POSTS.map(
    (post) =>
      `<li><a href="/blog/${esc(post.slug)}" rel="follow" style="${linkStyle}">${esc(post.title)}</a> — ${esc(post.excerpt)}</li>`,
  ).join('')}</ul>
</article>`;

const blogPostBody = (post) => `<article style="${articleStyle}">
  <p><a href="/blog" rel="follow" style="${linkStyle}">Blog</a></p>
  <h1>${esc(post.title)}</h1>
  <p>${esc(post.excerpt)}</p>
  ${post.blocks.map((block) => blogBlock(block)).join('')}
</article>`;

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
      body: blogIndexBody(),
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
        body: blogPostBody(post),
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
    body: `<article style="${articleStyle}">
  <h1>Final year project topics by department</h1>
  <p>Nigerian students usually search by department. Each department below has its own introduction and topic list.</p>
  ${TOPIC_FIELDS.map((field) => {
    const departments = departmentsInField(field.slug);
    return `<h2>${esc(field.name)}</h2><ul>${departments
      .map(
        (department) =>
          `<li><a href="${esc(department.path)}" style="${linkStyle}">${esc(department.h1)}</a></li>`,
      )
      .join('')}</ul>`;
  }).join('')}
</article>`,
  }),
);

for (const department of DEPARTMENTS) {
  const topics = topicsForDepartment(department.name);
  const related = departmentsInField(department.field).filter((item) => item.slug !== department.slug);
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
      body: `<article style="${articleStyle}">
  <p>${esc(department.faculty)}</p>
  <h1>${esc(department.h1)}</h1>
  ${department.intro
    .split(/\n\n+/)
    .filter(Boolean)
    .map((paragraph) => `<p>${esc(paragraph)}</p>`)
    .join('')}
  <h2>${esc(department.name)} topics</h2>
  <ul>${topics
    .map(
      (topic) =>
        `<li><a href="${esc(topicPath(topic))}" style="${linkStyle}">${esc(topic.title)}</a> — ${esc(topic.summary)}</li>`,
    )
    .join('')}</ul>
  <h2>Other departments</h2>
  <ul>${related
    .map(
      (item) =>
        `<li><a href="${esc(item.path)}" style="${linkStyle}">${esc(item.h1)}</a></li>`,
    )
    .join('')}</ul>
</article>`,
    }),
  );
}

const universityArticle = (university) => {
  const related = relatedUniversities(university);
  const searchLabel = university.abbreviation || university.name;
  return `<article style="${articleStyle}">
  <p><a href="/" style="${linkStyle}">Home</a> / <a href="${UNIVERSITY_INDEX_PATH}" style="${linkStyle}">Universities</a> / ${esc(university.name)}</p>
  <h1>${esc(university.h1)}</h1>
  ${university.paragraphs.map((paragraph) => `<p>${esc(paragraph)}</p>`).join('')}
  ${
    university.computerSciencePath
      ? `<p>For ${esc(searchLabel)} computer science project topics, open the <a href="${esc(university.computerSciencePath)}" style="${linkStyle}">Computer Science</a> department.</p>`
      : ''
  }
  <h2>${esc(university.name)} faculties and departments</h2>
  ${university.faculties
    .map(
      (faculty) => `<section>
      <h3>${esc(faculty.name)}</h3>
      <ul>${faculty.departments
        .map((department) =>
          department.topicPath
            ? `<li><a href="${esc(department.topicPath)}" style="${linkStyle}">${esc(department.name)}</a></li>`
            : `<li>${esc(department.name)}</li>`,
        )
        .join('')}</ul>
    </section>`,
    )
    .join('')}
  <h2>Other universities</h2>
  <ul>${related
    .map(
      (item) =>
        `<li><a href="${esc(item.path)}" style="${linkStyle}">${esc(item.abbreviation ? `${item.name} (${item.abbreviation}) final year project topics` : `${item.name} final year project topics`)}</a></li>`,
    )
    .join('')}</ul>
  <p><a href="${UNIVERSITY_INDEX_PATH}" style="${linkStyle}">All universities</a></p>
  <p><a href="${TOPIC_INDEX_PATH}" style="${linkStyle}">Browse project topics</a></p>
</article>`;
};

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
    body: `<article style="${articleStyle}">
  <h1>Faculties and departments from ${UNIVERSITY_PAGES.length} Nigerian universities.</h1>
  <p>Open a university for its faculties, departments and final year project topics.</p>
  <ul>${UNIVERSITY_PAGES.map(
    (university) =>
      `<li><a href="${esc(university.path)}" style="${linkStyle}">${esc(university.h1)}</a> — ${university.facultyCount} faculties, ${university.departmentCount} departments.</li>`,
  ).join('')}</ul>
</article>`,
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
      body: universityArticle(university),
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
  const written = page.catalogueName ? topicsForDepartment(page.catalogueName).slice(0, 4) : [];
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
      body: `<article style="${articleStyle}">
  <p><a href="${esc(TOPIC_INDEX_PATH)}" style="${linkStyle}">Final year project topics</a></p>
  <h1>${esc(page.h1)}</h1>
  <p>${esc(page.department)}. ${esc(page.faculty)}. ${esc(page.university)}.</p>
  <p>${esc(generatedIntro(page))}</p>
  <h2>Topics</h2>
  <ul>${topics
    .map((topic) => `<li>${esc(topic.title)}. ${esc(topic.summary || '')}</li>`)
    .join('')}</ul>
  ${
    written.length
      ? `<h2>Written ${esc(page.catalogueName)} topics</h2><ul>${written
          .map(
            (topic) =>
              `<li><a href="${esc(topicPath(topic))}" style="${linkStyle}">${esc(topic.title)}</a> — ${esc(topic.summary)}</li>`,
          )
          .join('')}</ul>${page.cataloguePath ? `<p><a href="${esc(page.cataloguePath)}" style="${linkStyle}">All ${esc(page.catalogueName)} topics</a></p>` : ''}`
      : ''
  }
  <p><a href="${esc(TOPIC_INDEX_PATH)}" style="${linkStyle}">Browse all final year project topics</a></p>
</article>`,
    }),
  );
}

console.log(`Prerendered ${1 + TOPIC_FIELDS.length + PROJECT_TOPICS.length + 1 + DEPARTMENTS.length + INDEXABLE_GENERATED.length} topic pages, ${1 + UNIVERSITY_PAGES.length} university pages and ${1 + BLOG_POSTS.length} blog pages into dist/`);

prerenderShell({ esc, renderDocument, writePage });
