import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { resolveDepartmentSeo } from '../constants/departmentPages';
import { resolveGeneratedTopicSeo } from '../constants/generatedTopicPages';
import { resolveTopicSeo } from '../constants/projectTopics';
import { resolveUniversitySeo } from '../constants/universityPages';
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_KEYWORDS,
  DEFAULT_TITLE,
  INDEX_ROBOTS,
  PRIVATE_PREFIXES,
  PUBLIC_PAGES,
  OG_IMAGE_ALT,
  SITE_NAME,
  SITE_URL,
} from '../constants/site';

const upsertMeta = (attribute, key, content) => {
  let el = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attribute, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

const upsertCanonical = (href) => {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
};

const upsertAlternate = (hreflang, href) => {
  let el = document.head.querySelector(`link[rel="alternate"][hreflang="${hreflang}"]`);
  if (!href) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'alternate');
    el.setAttribute('hreflang', hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
};

const upsertNamedLink = (rel, href) => {
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!href) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
};

const normalizePath = (pathname) => {
  if (!pathname || pathname === '/') return '/';
  return pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
};

const Seo = () => {
  const { pathname, search } = useLocation();

  useEffect(() => {
    const path = normalizePath(pathname);
    const topicPage =
      resolveTopicSeo(path, search) ||
      resolveGeneratedTopicSeo(path, search) ||
      resolveDepartmentSeo(path, search) ||
      resolveUniversitySeo(path);
    const page = topicPage || PUBLIC_PAGES[path];
    const isPrivate = PRIVATE_PREFIXES.some(
      (prefix) => path === prefix || path.startsWith(`${prefix}/`)
    );
    const listed = Boolean(page) && page.index !== false;
    const indexable = topicPage ? Boolean(topicPage.index) : listed && !isPrivate;
    const canonical = topicPage?.canonical || `${SITE_URL}${path === '/' ? '/' : path}`;
    const title = page?.title || DEFAULT_TITLE;
    const description = page?.description || DEFAULT_DESCRIPTION;
    const keywords = page?.keywords || DEFAULT_KEYWORDS;
    const robots = topicPage?.robots || (indexable ? INDEX_ROBOTS : 'noindex, nofollow');

    document.title = title;
    upsertMeta('name', 'description', description);
    if (indexable) {
      upsertMeta('name', 'keywords', keywords);
    } else {
      document.head.querySelector('meta[name="keywords"]')?.remove();
    }
    upsertMeta('name', 'robots', robots);
    upsertMeta('name', 'googlebot', robots);
    upsertMeta('property', 'og:type', page?.ogType || 'website');
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonical);
    if (page?.published) {
      upsertMeta('property', 'article:published_time', page.published);
      upsertMeta('property', 'article:modified_time', page.modified || page.published);
    } else {
      document.head.querySelector('meta[property="article:published_time"]')?.remove();
      document.head.querySelector('meta[property="article:modified_time"]')?.remove();
    }
    upsertMeta('property', 'og:site_name', SITE_NAME);
    upsertMeta('property', 'og:image', `${SITE_URL}/brand/og-image.png`);
    upsertMeta('property', 'og:image:alt', OG_IMAGE_ALT);
    upsertMeta('property', 'og:image:width', '1200');
    upsertMeta('property', 'og:image:height', '630');
    upsertMeta('property', 'og:image:type', 'image/png');
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', `${SITE_URL}/brand/og-image.png`);
    upsertMeta('name', 'twitter:image:alt', OG_IMAGE_ALT);
    upsertCanonical(canonical);
    upsertAlternate('en', indexable ? canonical : null);
    upsertAlternate('x-default', indexable ? canonical : null);
    upsertNamedLink('prev', topicPage?.prev || null);
    upsertNamedLink('next', topicPage?.next || null);
  }, [pathname, search]);

  return null;
};

export default Seo;
