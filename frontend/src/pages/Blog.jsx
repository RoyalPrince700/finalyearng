import { useEffect, useLayoutEffect } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import { LuArrowUpRight } from 'react-icons/lu';
import MarketingPageShell from '../components/MarketingPageShell';
import { scrollToHash } from '../components/SiteLink';
import { ClosingCta, PageHero } from '../components/MarketingCta';
import { BLOG_POSTS, getBlogPost, headingId, readingMinutes } from '../constants/blogPosts';

const postsNewestFirst = [...BLOG_POSTS].sort((a, b) => b.date.localeCompare(a.date));
import { INDEX_ROBOTS, LOGO_ALT, LOGO_URL, SITE_NAME, SITE_URL } from '../constants/site';

const linkClass =
  'font-medium text-neutral-950 underline decoration-neutral-300 underline-offset-4 transition-colors hover:decoration-neutral-950 dark:text-white dark:decoration-neutral-600 dark:hover:decoration-white';

const formatDate = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

const Rich = ({ parts }) =>
  parts.map((part, index) =>
    typeof part === 'string' ? (
      <span key={index}>{part}</span>
    ) : (
      <Link key={`${part.to}-${index}`} to={part.to} rel="follow" className={linkClass}>
        {part.text}
      </Link>
    ),
  );

const pinRobotsMeta = () => {
  const charset = document.head.querySelector('meta[charset]');
  let cursor = charset ? charset.nextSibling : document.head.firstChild;

  ['robots', 'googlebot'].forEach((name) => {
    let el = document.head.querySelector(`meta[name="${name}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute('name', name);
    }
    el.id = name;
    el.setAttribute('content', INDEX_ROBOTS);
    document.head.insertBefore(el, cursor);
    cursor = el.nextSibling;
  });
};

const useJsonLd = (id, data) => {
  const serialized = data ? JSON.stringify(data) : '';

  useEffect(() => {
    if (!serialized) return undefined;
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = id;
    script.textContent = serialized;
    document.head.appendChild(script);
    return () => {
      document.getElementById(id)?.remove();
    };
  }, [id, serialized]);
};

const Blog = () => {
  useLayoutEffect(() => {
    pinRobotsMeta();
  }, []);

  useJsonLd('finalyearng-blog-schema', {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Blog',
        '@id': `${SITE_URL}/blog#blog`,
        name: `${SITE_NAME} Blog`,
        description:
          'Guides for final year students on project topics, literature reviews, research methodology, Chapter 4, APA referencing and the oral defence.',
        url: `${SITE_URL}/blog`,
        inLanguage: 'en',
        publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
        blogPost: postsNewestFirst.map((post) => ({
          '@type': 'BlogPosting',
          headline: post.title,
          url: `${SITE_URL}/blog/${post.slug}`,
          datePublished: post.date,
          description: post.description,
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
        ],
      },
    ],
  });

  return (
    <MarketingPageShell>
      <PageHero
        eyebrow="Blog"
        title="Guides for the final year project you are about to write."
        description="Practical writing on final year project topics, literature reviews, research methodology, Chapter 4, APA referencing and the oral defence."
      />

      <section className="border-t border-neutral-400/50 px-4 py-16 dark:border-neutral-800 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-4 md:grid-cols-2">
          {postsNewestFirst.map((post) => (
            <article
              key={post.slug}
              className="flex flex-col rounded-3xl border border-neutral-400/50 bg-neutral-100/60 p-6 dark:border-neutral-800 dark:bg-neutral-900/60 sm:p-8"
            >
              <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">{post.kicker}</p>
              <h2 className="mt-3 text-2xl font-medium tracking-tight text-neutral-950 dark:text-white">
                <Link to={`/blog/${post.slug}`} rel="follow" className="hover:underline">
                  {post.title}
                </Link>
              </h2>
              <p className="mt-4 flex-1 text-base leading-7 text-neutral-600 dark:text-neutral-400">{post.excerpt}</p>
                <p className="mt-6 text-sm text-neutral-500 dark:text-neutral-400">
                <time dateTime={post.date}>{formatDate(post.date)}</time>
              </p>
            </article>
          ))}
        </div>
      </section>

      <ClosingCta
        title="Bring the guide into your own project."
        copy="Pick a topic, outline a chapter, or turn a supervisor comment into the next draft. FinalYearNG is free to use for now."
      />
    </MarketingPageShell>
  );
};

export const BlogPost = () => {
  const { slug } = useParams();
  const { hash } = useLocation();
  const post = getBlogPost(slug);

  useLayoutEffect(() => {
    if (!post) return;
    pinRobotsMeta();
  }, [post]);

  useEffect(() => {
    if (!post || !hash) return undefined;
    const id = window.setTimeout(() => scrollToHash(hash), 60);
    return () => window.clearTimeout(id);
  }, [post, hash]);

  const schema = post
    ? {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'BlogPosting',
            '@id': `${SITE_URL}/blog/${post.slug}#article`,
            headline: post.title,
            description: post.description,
            datePublished: post.date,
            dateModified: post.modified,
            inLanguage: 'en',
            keywords: post.keywords,
            url: `${SITE_URL}/blog/${post.slug}`,
            mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
            image: `${SITE_URL}/brand/og-image.png`,
            author: { '@type': 'Organization', name: SITE_NAME, url: `${SITE_URL}/` },
            publisher: {
              '@type': 'Organization',
              name: SITE_NAME,
              url: `${SITE_URL}/`,
              logo: {
                '@type': 'ImageObject',
                url: LOGO_URL,
                contentUrl: LOGO_URL,
                width: 1200,
                height: 295,
                name: LOGO_ALT,
                caption: LOGO_ALT,
              },
            },
            isPartOf: { '@type': 'Blog', '@id': `${SITE_URL}/blog#blog`, name: `${SITE_NAME} Blog` },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
              { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
              { '@type': 'ListItem', position: 3, name: post.title, item: `${SITE_URL}/blog/${post.slug}` },
            ],
          },
        ],
      }
    : null;

  useJsonLd('finalyearng-blog-post-schema', schema);

  if (!post) return <Navigate to="/blog" replace />;

  const related = post.related.map((relatedSlug) => getBlogPost(relatedSlug)).filter(Boolean);

  return (
    <MarketingPageShell>
      <article className="px-4 pb-16 pt-12 sm:px-6 sm:pt-16 lg:px-8 lg:pb-24 lg:pt-20">
        <div className="mx-auto max-w-3xl">
          <nav aria-label="Breadcrumb" className="text-sm text-neutral-500 dark:text-neutral-400">
            <Link to="/" rel="follow" className="hover:text-neutral-950 dark:hover:text-white">
              Home
            </Link>
            <span aria-hidden className="px-2">
              /
            </span>
            <Link to="/blog" rel="follow" className="hover:text-neutral-950 dark:hover:text-white">
              Blog
            </Link>
          </nav>

          <p className="mt-8 text-sm font-medium text-neutral-500 dark:text-neutral-400">{post.kicker}</p>
          <h1 className="mt-3 text-4xl font-medium tracking-tight text-neutral-950 dark:text-white sm:text-5xl sm:leading-[1.08]">
            {post.title}
          </h1>
          <p className="mt-6 text-lg leading-8 text-neutral-600 dark:text-neutral-300">{post.excerpt}</p>
          <p className="mt-6 text-sm text-neutral-500 dark:text-neutral-400">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span aria-hidden className="px-2">
              ·
            </span>
            <span>{readingMinutes(post)} min read</span>
          </p>

          <div className="mt-12 space-y-6 border-t border-neutral-400/50 pt-10 dark:border-neutral-800">
            {post.blocks.map((block, index) => {
              if (block.type === 'h2') {
                return (
                  <h2
                    key={block.text}
                    id={headingId(block.text)}
                    className="scroll-mt-24 pt-4 text-2xl font-medium tracking-tight text-neutral-950 dark:text-white sm:text-3xl"
                  >
                    {block.text}
                  </h2>
                );
              }

              if (block.type === 'ul') {
                return (
                  <ul key={index} className="list-disc space-y-3 pl-5 text-base leading-7 text-neutral-600 dark:text-neutral-300">
                    {block.items.map((item) => (
                      <li key={item.map((part) => (typeof part === 'string' ? part : part.text)).join('')}>
                        <Rich parts={item} />
                      </li>
                    ))}
                  </ul>
                );
              }

              if (block.type === 'pitch') {
                return (
                  <aside
                    key={index}
                    className="rounded-3xl border border-neutral-400/50 bg-neutral-100/70 p-6 dark:border-neutral-800 dark:bg-neutral-900/70 sm:p-8"
                  >
                    <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">On FinalYearNG</p>
                    <p className="mt-3 text-base leading-7 text-neutral-700 dark:text-neutral-200">
                      <Rich parts={block.parts} />
                    </p>
                  </aside>
                );
              }

              return (
                <p key={index} className="text-base leading-7 text-neutral-600 dark:text-neutral-300 sm:text-lg sm:leading-8">
                  <Rich parts={block.parts} />
                </p>
              );
            })}
          </div>

          {related.length > 0 && (
            <aside className="mt-14 border-t border-neutral-400/50 pt-10 dark:border-neutral-800">
              <h2 className="text-xl font-medium text-neutral-950 dark:text-white">Keep reading</h2>
              <ul className="mt-5 divide-y divide-neutral-400/50 border-y border-neutral-400/50 dark:divide-neutral-800 dark:border-neutral-800">
                {related.map((item) => (
                  <li key={item.slug}>
                    <Link
                      to={`/blog/${item.slug}`}
                      rel="follow"
                      className="group flex items-start justify-between gap-4 py-4"
                    >
                      <span>
                        <span className="block text-sm text-neutral-500 dark:text-neutral-400">{item.kicker}</span>
                        <span className="mt-1 block text-base font-medium text-neutral-950 group-hover:underline dark:text-white">
                          {item.title}
                        </span>
                      </span>
                      <LuArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-neutral-400" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </aside>
          )}
        </div>
      </article>

      <ClosingCta
        title="Draft the next section of your final year project."
        copy="Use the topic, the proposal or the chapter you are stuck on. FinalYearNG helps you outline it, revise it and export a file your supervisor can open."
      />
    </MarketingPageShell>
  );
};

export default Blog;
