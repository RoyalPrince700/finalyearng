import { BLOG_POSTS } from '../src/constants/blogPosts.js';
import { FAQ_PAGE_ITEMS, faqPageSchema } from '../src/constants/faqPage.js';
import { FEATURE_PAGES, SIMPLE_GUIDES, USE_CASE_PAGES } from '../src/constants/guidePages.js';
import {
  HOME_CHAPTERS,
  HOME_DISCIPLINES,
  HOME_FAQS,
  HOME_FEATURES,
  HOME_FEATURED_CARDS,
  HOME_H1,
  HOME_PRINCIPLES,
  HOME_STEPS,
  homeSchema,
} from '../src/constants/homeContent.js';
import { FOOTER_COLUMNS } from '../src/constants/navigation.js';
import { INDEX_ROBOTS, PUBLIC_PAGES, SITE_URL } from '../src/constants/site.js';
import { UNIVERSITY_DATA } from '../src/constants/universities.js';
import { UNIVERSITY_PAGES } from '../src/constants/universityPages.js';

const assertSingleH1 = (body, label) => {
  const count = (body.match(/<h1\b/g) || []).length;
  if (count !== 1) throw new Error(`${label} prerender has ${count} <h1> tags`);
};

const list = (items) => `<ul>${items.join('')}</ul>`;

const nav = (esc) =>
  `<nav aria-label="Site">${FOOTER_COLUMNS.map(
    (column) =>
      `<p>${esc(column.heading)}</p>${list(
        column.links.map(
          (link) => `<li><a href="${esc(link.to)}">${esc(link.label)}</a></li>`,
        ),
      )}`,
  ).join('')}</nav>`;

const webPage = (path, title, description) => ({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: title,
  description,
  url: `${SITE_URL}${path === '/' ? '/' : path}`,
  isPartOf: { '@id': `${SITE_URL}/#website` },
});

const guideBody = (esc, page) => {
  const points = page.points?.length
    ? `<h2>${esc(page.pointsTitle || 'Details')}</h2>${page.points
        .map((point) => `<h3>${esc(point.title)}</h3><p>${esc(point.copy)}</p>`)
        .join('')}`
    : '';
  const steps = page.steps?.length
    ? `<h2>${esc(page.stepsTitle || 'A clear path from idea to draft.')}</h2>${page.steps
        .map((step, index) => `<h3>${esc(`0${index + 1}`)} ${esc(step.title)}</h3><p>${esc(step.copy)}</p>`)
        .join('')}`
    : '';
  const prompts = page.prompts?.length
    ? `<h2>${esc(page.promptsTitle || 'Start from a prompt students actually use.')}</h2>${list(
        page.prompts.map((prompt) => `<li>${esc(prompt)}</li>`),
      )}`
    : '';
  const related = page.related?.length
    ? `<h2>Related pages</h2>${list(
        page.related.map(
          (link) => `<li><a href="${esc(link.to)}">${esc(link.label)}</a></li>`,
        ),
      )}`
    : '';
  const paragraphs = (page.paragraphs || []).map((paragraph) => `<p>${esc(paragraph)}</p>`).join('');
  return `<article>
    ${page.eyebrow ? `<p>${esc(page.eyebrow)}</p>` : ''}
    <h1>${esc(page.title)}</h1>
    ${page.description ? `<p>${esc(page.description)}</p>` : ''}
    ${paragraphs}
    ${points}
    ${steps}
    ${prompts}
    ${related}
    <h2>${esc(page.ctaTitle || 'Start your final year project today.')}</h2>
    <p>${esc(page.ctaCopy || 'Bring a topic idea, a supervisor comment or a blank page. FinalYearNG will help you move forward.')}</p>
    <p><a href="/chat">Try FinalYearNG</a></p>
  </article>`;
};

const homeBody = (esc) => {
  const universityCount = UNIVERSITY_PAGES.length;
  return `<article>
    <h1>${esc(HOME_H1)}</h1>
    <p>What can I help with?</p>
    <p>Ask anything about your final year project.</p>
    ${HOME_FEATURED_CARDS.map(
      (card) => `<h3><a href="${esc(card.to)}">${esc(card.title)}</a></h3>`,
    ).join('')}
    <p><a href="/final-year-project-topics">Browse final year project topics</a> in science, arts, commercial, agriculture, law, health, engineering, pharmacy and environmental departments.</p>
    <h2>Built for every chapter of your project.</h2>
    <p>From the problem statement to the final recommendation, FinalYearNG follows the five-chapter structure used across Nigerian universities.</p>
    <p>The full order is in <a href="/blog/how-to-write-a-final-year-project">how to write a final year project</a> from Chapter 1 to Chapter 5.</p>
    ${HOME_CHAPTERS.map(
      (chapter) => `<h3>${esc(chapter.title)}</h3><p>${esc(chapter.copy)}</p><p><a href="${esc(chapter.to)}">${esc(chapter.linkLabel)}</a></p>`,
    ).join('')}
    <h3>By discipline</h3>
    ${HOME_DISCIPLINES.map(
      (item) => `<h3>${esc(item.title)}</h3><p>${esc(item.copy)}</p><p><a href="${esc(item.to)}">${esc(item.linkLabel)}</a></p>`,
    ).join('')}
    <h2>Everything you need before the next supervisor meeting.</h2>
    ${HOME_FEATURES.map((feature) => `<h3>${esc(feature.title)}</h3><p>${esc(feature.copy)}</p>`).join('')}
    <h2>Faculties and departments from ${universityCount}+ Nigerian universities.</h2>
    <p>Open your university for its faculties, departments and project topics. You can pick the same institution when you sign up so drafts match that context.</p>
    ${list(
      [...UNIVERSITY_PAGES]
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((university) => `<li><a href="${esc(university.path)}">${esc(university.name)}</a></li>`),
    )}
    <p><a href="/universities">Browse all ${universityCount} universities</a></p>
    <h2>From blank page to exported project in three steps.</h2>
    ${HOME_STEPS.map((step, index) => `<h3>0${index + 1} ${esc(step.title)}</h3><p>${esc(step.copy)}</p>`).join('')}
    <h2>Built to help you think and write better, not to write for you.</h2>
    <p>FinalYearNG exists because undergraduate research in Nigeria is hard: scarce supervisor time, unclear formats and tight deadlines. We built a focused assistant that respects academic integrity.</p>
    <p><a href="/about">About FinalYearNG</a></p>
    ${HOME_PRINCIPLES.map((principle) => `<h3>${esc(principle.title)}</h3><p>${esc(principle.copy)}</p>`).join('')}
    <h2>Written for the search every final year student makes.</h2>
    <p>Topics, the literature review, methodology, Chapter 4 and the oral defence. Each guide links into the workspace so you can use it on your own work.</p>
    ${list(
      [...BLOG_POSTS]
        .sort((a, b) => b.date.localeCompare(a.date))
        .map(
          (post) =>
            `<li><a href="/blog/${esc(post.slug)}">${esc(post.title)}</a> — ${esc(post.excerpt)}</li>`,
        ),
    )}
    <p><a href="/blog">All final year project guides</a></p>
    <h2>Questions before you begin?</h2>
    <p>Still unsure? Open a chat and ask FinalYearNG directly.</p>
    ${HOME_FAQS.map((faq) => `<h3>${esc(faq.question)}</h3><p>${esc(faq.answer)}</p>`).join('')}
    <h2>Start your final year project today.</h2>
    <p>Bring a topic idea, a supervisor comment or a blank page. FinalYearNG will help you move forward.</p>
    <p><a href="/chat">Try FinalYearNG</a> <a href="/signup">Sign up</a></p>
  </article>`;
};

const faqBody = (esc) => `<article>
  <p>FAQ</p>
  <h1>Questions before you begin.</h1>
  <p>Pricing, sign-in, export and what the assistant will not do for you.</p>
  <h2>Still unsure? Ask in the chat.</h2>
  <p>These answers cover the product. Your department’s rules are the ones that decide a submission.</p>
  ${FAQ_PAGE_ITEMS.map((faq) => `<h3>${esc(faq.question)}</h3><p>${esc(faq.answer)}</p>`).join('')}
  <h2>Start your final year project today.</h2>
  <p>Bring a topic idea, a supervisor comment or a blank page. FinalYearNG will help you move forward.</p>
</article>`;

const aboutBody = (esc) => `<article>
  <p>About FinalYearNG</p>
  <h1>Built to help you think and write better, not to write for you.</h1>
  <p>FinalYearNG is an AI workspace for undergraduate research. It is shaped around the way Nigerian students actually finish a project: a department, a five-chapter report, and a supervisor who has more students than hours.</p>
  <h2>Undergraduate research is hard in ordinary ways.</h2>
  <h3>Supervisor time is limited</h3>
  <p>A meeting can settle a direction. It rarely leaves enough time to rebuild a chapter from a blank page. The workspace is there between meetings.</p>
  <h3>The format is specific</h3>
  <p>General writing tools do not know a Nigerian five-chapter project, a departmental preliminary page, or an APA reference list.</p>
  <h3>The deadline does not move</h3>
  <p>Students need a way to produce a structured draft early enough to revise it, not a single paragraph the night before submission.</p>
  <h2>A faster draft is only useful if you can defend it.</h2>
  <p>We built FinalYearNG because scarce supervisor time, unclear formats and tight deadlines should not be the reason a project stalls. The assistant respects the fact that the student is still the author.</p>
  <h3>Assistance, not substitution</h3>
  <p>FinalYearNG helps you think, structure and draft faster. Your supervisor and departmental guidelines remain the final authority.</p>
  <h3>Built around the Nigerian format</h3>
  <p>Five-chapter structure, APA referencing, project proposals and defence preparation are first-class, not afterthoughts.</p>
  <h3>Your work stays yours</h3>
  <p>Drafts, saved content and conversations belong to your account. See the privacy policy for how data is handled.</p>
  <h2>Undergraduates with a project still in progress.</h2>
  <p>Sign up with your university, faculty and department so topics and drafts sit closer to your academic context.</p>
  <p><a href="/how-it-works">See how it works</a></p>
  <h2>Bring the project you already have.</h2>
  <p>A topic, a rejected paragraph, or a supervisor’s comment is enough to start.</p>
</article>`;

const promptBody = (esc) => {
  const groups = [
    {
      title: 'Topics',
      prompts: [
        'Suggest computer science project topics for a university clinic',
        'Give me five education topics on reading habits I can finish this semester',
        'Narrow this idea: online voting system for student elections',
      ],
    },
    {
      title: 'Chapters',
      prompts: [
        'Write Chapter 1 introduction for online library management',
        'Outline Chapter 2 literature review for my project',
        'Draft Chapter 3 methodology for biometric attendance system',
        'Help me present and discuss results for Chapter 4',
        'Structure Chapter 5 summary and recommendations',
      ],
    },
    {
      title: 'References and revision',
      prompts: [
        'Help with references in APA for my final year report',
        'Rewrite this paragraph in simpler academic English',
        'Turn my supervisor’s comment into a revision checklist',
      ],
    },
  ];
  return `<article>
    <p>Resources</p>
    <h1>Prompts students use to get a draft moving.</h1>
    <p>Copy the shape of these prompts: name the chapter, name the topic, and say what you want back. An outline is usually a better first request than a full project.</p>
    ${groups
      .map(
        (group) =>
          `<h2>${esc(group.title)}</h2>${list(group.prompts.map((prompt) => `<li>${esc(prompt)}</li>`))}`,
      )
      .join('')}
    <h2>Bring your own topic into the chat.</h2>
    <p>These examples open the workspace. Replace them with your department, your title and your supervisor’s last comment.</p>
  </article>`;
};

const privacyBody = () => `<article>
  <p>Trust</p>
  <h1>Privacy Policy</h1>
  <p>This page explains what information FinalYearNG uses, why it is needed, and the measures used in the app to help protect it.</p>
  <h2>Information we use</h2>
  <p>FinalYearNG uses the details you provide during registration, such as your name, email address, university, faculty, and department, to create and manage your account.</p>
  <p>The app also uses the project content, saved drafts, generated topics, conversations, and other writing inputs you create so features like project editing, saved content, and AI-assisted generation can work as expected.</p>
  <h2>How your data is used</h2>
  <ul>
    <li>To create your account and sign you in securely.</li>
    <li>To personalize your workspace with your academic profile details.</li>
    <li>To save your projects, drafts, and saved content for later access.</li>
    <li>To process AI requests when you ask the platform to generate topics, outlines, chapters, or chat responses.</li>
    <li>To support administration features such as account and project oversight for authorized admins.</li>
  </ul>
  <p>We do not sell, share, or disclose your personal information to third parties or to anyone outside the platform except where disclosure is required by law. Your information is used only to provide and support the FinalYearNG service.</p>
  <h2>How your data is protected</h2>
  <p>FinalYearNG uses authenticated requests for protected areas of the app. After sign in, an access token is stored on your device and sent with authorized API requests so restricted pages and account data are only available to signed-in users.</p>
  <p>The app removes invalid sessions automatically when authorization fails, which helps prevent continued access with expired or rejected tokens.</p>
  <p>Protection in transit also depends on how the app is deployed. Using a secure HTTPS connection for production deployments is strongly recommended so data sent between your browser and the server stays encrypted in transit.</p>
  <p>You can rest assured that we take the safety of your data seriously and work to keep your information secure within the platform.</p>
  <h2>Your choices</h2>
  <p>You can review and update some account information from your profile settings. Logging out removes the stored session token from this device.</p>
  <h2>Contact and updates</h2>
  <p>If your privacy practices change, this page should be updated to reflect the latest handling of user data and security protections.</p>
</article>`;

const contactBody = () => `<article>
  <p>Contact</p>
  <h1>Send a message.</h1>
  <p>Questions about your account or the workspace come straight to FinalYearNG.</p>
  <form action="/contact" method="post">
    <label for="name">Name</label>
    <input id="name" name="name" type="text" />
    <label for="email">Email address</label>
    <input id="email" name="email" type="email" />
    <label for="message">Message</label>
    <textarea id="message" name="message"></textarea>
    <button type="submit">Send message</button>
  </form>
</article>`;

const featuresIndexBody = (esc) => {
  const cards = [
    { title: 'Structured drafts for every chapter of the five-chapter format.', to: '/features/chapter-drafting' },
    { title: 'Themes, theory and a gap before you write Chapter 2.', to: '/features/literature-review' },
    { title: 'A research design you can actually carry out.', to: '/features/methodology' },
    { title: 'Format citations from sources you have actually read.', to: '/features/apa-referencing' },
    { title: 'Download DOCX or PDF when the draft is ready for review.', to: '/features/export' },
  ];
  return `<article>
    <p>Product</p>
    <h1>Everything you need before the next supervisor meeting.</h1>
    <p>Draft chapters, plan a literature review, choose a method, format references you supply, and export the work you decide to keep.</p>
    ${cards.map((card) => `<h2><a href="${esc(card.to)}">${esc(card.title)}</a></h2>`).join('')}
    <h2>The tools behind the pages.</h2>
    <ul>
      <li><a href="/chat">AI chat</a> — Ask about the project you are writing now.</li>
      <li><a href="/topics">Topics</a> — Ideas filtered by department and faculty.</li>
      <li><a href="/dashboard">Dashboard</a> — Write and refine chapters in one place.</li>
      <li><a href="/saved-content">Saved content</a> — Keep outlines, drafts and references.</li>
    </ul>
    <h2>Start your final year project today.</h2>
  </article>`;
};

const simpleArticle = (eyebrow, title, description, extra = '') => `<article>
  <p>${eyebrow}</p>
  <h1>${title}</h1>
  <p>${description}</p>
  ${extra}
</article>`;

export const prerenderShell = ({ esc, renderDocument, writePage }) => {
  let count = 0;

  const publish = (routePath, { title, description, keywords, jsonLd, body, schemaId, robots = INDEX_ROBOTS, canonical }) => {
    assertSingleH1(body, routePath);
    const html = renderDocument({
      title,
      description,
      keywords,
      canonical: canonical || `${SITE_URL}${routePath === '/' ? '/' : routePath}`,
      robots,
      ogType: 'website',
      jsonLd,
      schemaId,
      body: `${nav(esc)}${body}`,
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
  publish('/', {
    title: home.title,
    description: home.description,
    keywords: home.keywords,
    jsonLd: homeSchema(),
    body: homeBody(esc),
    schemaId: 'finalyearng-home-schema',
  });

  for (const page of [...Object.values(FEATURE_PAGES), ...Object.values(USE_CASE_PAGES), ...Object.values(SIMPLE_GUIDES)]) {
    publish(page.path, {
      title: page.seo.title,
      description: page.seo.description,
      keywords: page.seo.keywords,
      jsonLd: webPage(page.path, page.seo.title, page.seo.description),
      body: guideBody(esc, page),
    });
  }

  const features = pageMeta('/features');
  publish('/features', {
    title: features.title,
    description: features.description,
    keywords: features.keywords,
    jsonLd: webPage('/features', features.title, features.description),
    body: featuresIndexBody(esc),
  });

  const about = pageMeta('/about');
  publish('/about', {
    title: about.title,
    description: about.description,
    keywords: about.keywords,
    jsonLd: webPage('/about', about.title, about.description),
    body: aboutBody(esc),
  });

  const faq = pageMeta('/faq');
  publish('/faq', {
    title: faq.title,
    description: faq.description,
    keywords: faq.keywords,
    jsonLd: faqPageSchema(),
    body: faqBody(esc),
    schemaId: 'finalyearng-faq-schema',
  });

  const prompts = pageMeta('/prompt-examples');
  publish('/prompt-examples', {
    title: prompts.title,
    description: prompts.description,
    keywords: prompts.keywords,
    jsonLd: webPage('/prompt-examples', prompts.title, prompts.description),
    body: promptBody(esc),
  });

  const privacy = pageMeta('/privacy-policy');
  publish('/privacy-policy', {
    title: privacy.title,
    description: privacy.description,
    keywords: privacy.keywords,
    jsonLd: webPage('/privacy-policy', privacy.title, privacy.description),
    body: privacyBody(),
  });

  const contact = pageMeta('/contact');
  publish('/contact', {
    title: contact.title,
    description: contact.description,
    keywords: contact.keywords,
    jsonLd: webPage('/contact', contact.title, contact.description),
    body: contactBody(),
  });

  const generator = pageMeta('/project-topic-generator');
  publish('/project-topic-generator', {
    title: generator.title,
    description: generator.description,
    keywords: generator.keywords,
    robots: 'noindex, follow',
    canonical: `${SITE_URL}/final-year-project-topics`,
    jsonLd: webPage('/final-year-project-topics', 'Final year project topics in Nigeria', generator.description),
    body: simpleArticle(
      'Project topics',
      'Project topics for your department',
      generator.description,
      '<p><a href="/final-year-project-topics">Open final year project topics</a> to browse the catalogue or generate a set for your university, faculty and department.</p>',
    ),
  });

  const signIn = pageMeta('/signin');
  publish('/signin', {
    title: signIn.title,
    description: signIn.description,
    keywords: signIn.keywords,
    jsonLd: webPage('/signin', signIn.title, signIn.description),
    body: simpleArticle(
      'Account',
      'Sign in to continue your project.',
      'Conversations, chapter drafts and saved content stay with this account.',
      '<h2>Pick up the last conversation</h2><p>Your project context carries across chats, so you can continue from the last session.</p><h2>Open saved drafts</h2><p>Outlines, paragraphs and references you pinned are waiting in your library.</p><h2>Export when you are ready</h2><p>Download formatted DOCX or PDF drafts for supervisor review.</p>',
    ),
  });

  const signUp = pageMeta('/signup');
  publish('/signup', {
    title: signUp.title,
    description: signUp.description,
    keywords: signUp.keywords,
    jsonLd: webPage('/signup', signUp.title, signUp.description),
    body: simpleArticle(
      'Get started',
      'Create your FinalYearNG account.',
      'Pick your institution, faculty and department so topics and drafts match your academic context.',
      `<p>${Object.keys(UNIVERSITY_DATA).length} Nigerian universities are available when you register.</p>`,
    ),
  });

  console.log(`Prerendered ${count} marketing pages, including the home page, into dist/`);
};
