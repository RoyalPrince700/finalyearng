import { faqPageSchema } from '../src/constants/faqPage.js';
import { FEATURE_PAGES, SIMPLE_GUIDES, USE_CASE_PAGES } from '../src/constants/guidePages.js';
import { homeSchema } from '../src/constants/homeContent.js';
import { PUBLIC_PAGES } from '../src/constants/publicPages.js';
import { INDEX_ROBOTS, SITE_URL } from '../src/constants/site.js';

const webPage = (path, title, description) => ({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: title,
  description,
  url: `${SITE_URL}${path === '/' ? '/' : path}`,
  isPartOf: { '@id': `${SITE_URL}/#website` },
});

/** Marketing routes: head SEO + navbar shell (home keeps hero; others use skeleton). */
export const prerenderShell = ({ renderDocument, writePage }) => {
  let count = 0;

  const publish = (routePath, { title, description, keywords, jsonLd, schemaId, robots = INDEX_ROBOTS, canonical }) => {
    const html = renderDocument({
      title,
      description,
      keywords,
      canonical: canonical || `${SITE_URL}${routePath === '/' ? '/' : routePath}`,
      robots,
      ogType: 'website',
      jsonLd,
      schemaId,
    });
    writePage(routePath, html);
    count += 1;
  };

  const pageMeta = (routePath) => {
    const page = PUBLIC_PAGES[routePath];
    if (!page) throw new Error(`Missing PUBLIC_PAGES entry for ${routePath}`);
    return page;
  };

  const home = pageMeta('/');
  const homeHtml = renderDocument({
    title: home.title,
    description: home.description,
    keywords: home.keywords,
    canonical: `${SITE_URL}/`,
    robots: INDEX_ROBOTS,
    ogType: 'website',
    jsonLd: homeSchema(),
    schemaId: 'finalyearng-home-schema',
    shell: 'home',
  });
  // Overwrite dist/index.html so `/` keeps the home hero shell.
  writePage('/', homeHtml);
  count += 1;

  for (const page of [...Object.values(FEATURE_PAGES), ...Object.values(USE_CASE_PAGES), ...Object.values(SIMPLE_GUIDES)]) {
    publish(page.path, {
      title: page.seo.title,
      description: page.seo.description,
      keywords: page.seo.keywords,
      jsonLd: webPage(page.path, page.seo.title, page.seo.description),
    });
  }

  const features = pageMeta('/features');
  publish('/features', {
    title: features.title,
    description: features.description,
    keywords: features.keywords,
    jsonLd: webPage('/features', features.title, features.description),
  });

  const about = pageMeta('/about');
  publish('/about', {
    title: about.title,
    description: about.description,
    keywords: about.keywords,
    jsonLd: webPage('/about', about.title, about.description),
  });

  const faq = pageMeta('/faq');
  publish('/faq', {
    title: faq.title,
    description: faq.description,
    keywords: faq.keywords,
    jsonLd: faqPageSchema(),
    schemaId: 'finalyearng-faq-schema',
  });

  const prompts = pageMeta('/prompt-examples');
  publish('/prompt-examples', {
    title: prompts.title,
    description: prompts.description,
    keywords: prompts.keywords,
    jsonLd: webPage('/prompt-examples', prompts.title, prompts.description),
  });

  const privacy = pageMeta('/privacy-policy');
  publish('/privacy-policy', {
    title: privacy.title,
    description: privacy.description,
    keywords: privacy.keywords,
    jsonLd: webPage('/privacy-policy', privacy.title, privacy.description),
  });

  const terms = pageMeta('/terms');
  publish('/terms', {
    title: terms.title,
    description: terms.description,
    keywords: terms.keywords,
    jsonLd: webPage('/terms', terms.title, terms.description),
  });

  const contact = pageMeta('/contact');
  publish('/contact', {
    title: contact.title,
    description: contact.description,
    keywords: contact.keywords,
    jsonLd: webPage('/contact', contact.title, contact.description),
  });

  const generator = pageMeta('/project-topic-generator');
  publish('/project-topic-generator', {
    title: generator.title,
    description: generator.description,
    keywords: generator.keywords,
    robots: 'noindex, follow',
    canonical: `${SITE_URL}/final-year-project-topics`,
    jsonLd: webPage('/final-year-project-topics', 'Final year project topics in Nigeria', generator.description),
  });

  const signIn = pageMeta('/signin');
  publish('/signin', {
    title: signIn.title,
    description: signIn.description,
    keywords: signIn.keywords,
    jsonLd: webPage('/signin', signIn.title, signIn.description),
  });

  const signUp = pageMeta('/signup');
  publish('/signup', {
    title: signUp.title,
    description: signUp.description,
    keywords: signUp.keywords,
    jsonLd: webPage('/signup', signUp.title, signUp.description),
  });

  console.log(`Prerendered head SEO for ${count} marketing pages, including the home page, into dist/`);
};
