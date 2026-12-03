import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BLOG_POSTS } from '../src/constants/blogPosts.js';
import { INDEX_ROBOTS, SITE_NAME, SITE_URL } from '../src/constants/site.js';
import {
  CATALOGUE_DESCRIPTION,
  CATALOGUE_KEYWORDS,
  CATALOGUE_TITLE,
  PROJECT_TOPICS,
  TOPIC_FIELDS,
  TOPIC_INDEX_PATH,
  TOPICS_UPDATED_LABEL,
  catalogueJsonLd,
  fieldPath,
  getField,
  indexGroups,
  relatedTopics,
  topicJsonLd,
  topicPath,
  topicPrompt,
  topicsByField,
} from '../src/constants/projectTopics.js';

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

const renderDocument = ({ title, description, keywords, canonical, robots, ogType, jsonLd, body }) => {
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
  const ld = `<script type="application/ld+json" id="finalyearng-prerender-schema">${json(jsonLd)}</script>`;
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
  return `<article style="${articleStyle}">
    <p style="font-size:.85rem;letter-spacing:.08em;text-transform:uppercase">${esc(topic.faculty)}</p>
    <p><strong>${esc(topic.department)}</strong></p>
    <h1>${esc(topic.title)}</h1>
    <p>${esc(topic.summary)}</p>
    <h2>About this topic</h2>
    ${topic.description.map((paragraph) => `<p>${esc(paragraph)}</p>`).join('')}
    <h2>What the project can cover</h2>
    <ul>${topic.focus.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
    <h2>Continue in chat</h2>
    <p>${esc(topicPrompt(topic))}</p>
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

const groups = indexGroups();
const allListed = groups.flatMap((group) => group.topics);

writePage(
  TOPIC_INDEX_PATH,
  renderDocument({
    title: CATALOGUE_TITLE,
    description: CATALOGUE_DESCRIPTION,
    keywords: CATALOGUE_KEYWORDS,
    canonical: `${SITE_URL}${TOPIC_INDEX_PATH}`,
    robots: INDEX_ROBOTS,
    ogType: 'website',
    jsonLd: catalogueJsonLd({ field: null, topics: allListed, includeFaq: false }),
    body: catalogueArticle({
      title: 'Final year project topics',
      intro: 'Final year project topics for Nigerian universities, listed by faculty and department.',
      groups,
      faqs: null,
    }),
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
  if (block.type === 'h2') return `<h2>${esc(block.text)}</h2>`;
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
      title: 'Final year project guides | FinalYearNG',
      description:
        'Guides for final year students on project topics, project ideas, proposals and how to write a final year project.',
      keywords:
        'final year project, final year project topics, final year student, final year project ideas, final year project proposal, FinalYearNG',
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

console.log(`Prerendered ${1 + TOPIC_FIELDS.length + PROJECT_TOPICS.length} topic pages and ${1 + BLOG_POSTS.length} blog pages into dist/`);
