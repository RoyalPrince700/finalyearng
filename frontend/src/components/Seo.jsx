import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_KEYWORDS,
  DEFAULT_TITLE,
  INDEX_ROBOTS,
  PRIVATE_PREFIXES,
  PUBLIC_PAGES,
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
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'alternate');
    el.setAttribute('hreflang', hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
};

const normalizePath = (pathname) => {
  if (!pathname || pathname === '/') return '/';
  return pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
};

const Seo = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const path = normalizePath(pathname);
    const page = PUBLIC_PAGES[path];
    const isPrivate = PRIVATE_PREFIXES.some(
      (prefix) => path === prefix || path.startsWith(`${prefix}/`)
    );
    const indexable = Boolean(page) && !isPrivate;
    const canonical = `${SITE_URL}${path === '/' ? '/' : path}`;
    const title = page?.title || DEFAULT_TITLE;
    const description = page?.description || DEFAULT_DESCRIPTION;
    const keywords = page?.keywords || DEFAULT_KEYWORDS;
    const robots = indexable ? INDEX_ROBOTS : 'noindex, nofollow';

    document.title = title;
    upsertMeta('name', 'description', description);
    if (indexable) {
      upsertMeta('name', 'keywords', keywords);
    } else {
      document.head.querySelector('meta[name="keywords"]')?.remove();
    }
    upsertMeta('name', 'robots', robots);
    upsertMeta('name', 'googlebot', robots);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonical);
    upsertMeta('property', 'og:site_name', SITE_NAME);
    upsertMeta('property', 'og:image', `${SITE_URL}/brand/og-image.png`);
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', `${SITE_URL}/brand/og-image.png`);
    upsertCanonical(canonical);
    if (indexable) {
      upsertAlternate('en', canonical);
      upsertAlternate('x-default', canonical);
    }
  }, [pathname]);

  return null;
};

export default Seo;
