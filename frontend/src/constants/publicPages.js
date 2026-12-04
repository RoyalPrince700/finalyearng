/**
 * Full public SEO map for Node scripts (sitemap / prerender).
 * Browser Seo.jsx keeps site.js core pages + dynamic imports so the
 * homepage bundle does not ship blog/guide bodies up front.
 */
import { BLOG_SEO } from './blogPosts.js';
import { MARKETING_SEO } from './guidePages.js';
import { PUBLIC_PAGES_CORE } from './site.js';

export const PUBLIC_PAGES = {
  ...PUBLIC_PAGES_CORE,
  ...MARKETING_SEO,
  ...BLOG_SEO,
};
