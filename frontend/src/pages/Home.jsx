import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LuArrowRight,
  LuArrowUp,
  LuArrowUpRight,
  LuBookMarked,
  LuChevronDown,
  LuDownload,
  LuFileText,
  LuLibrary,
  LuMessageSquare,
  LuPlus,
  LuSearch,
  LuShieldCheck,
} from 'react-icons/lu';
import PublicNavbar from '../components/PublicNavbar';
import PublicFooter from '../components/PublicFooter';
import { scrollToHash } from '../components/SiteLink';
import { useAuth } from '../context/AuthContext';
import { useTypewriterCycle } from '../hooks/useTypewriterCycle';
import { CHAT_PROMPT_EXAMPLES } from '../constants/chatPromptExamples';
import { UNIVERSITY_DATA } from '../constants/universities';
import { BLOG_POSTS } from '../constants/blogPosts';
import { SITE_NAME, SITE_URL } from '../constants/site';

const heroChips = [
  { label: 'Chat with FinalYearNG', action: 'chat' },
  { label: 'Topic ideas', action: 'chat' },
  { label: 'Chapter drafts', action: 'chat' },
  { label: 'Literature review', action: 'chat' },
  { label: 'Features', action: 'route', to: '/features' },
];

const featuredCards = [
  {
    tag: 'Topics',
    title: 'Project topics matched to your department, faculty and level.',
    to: '/topics',
    art: 'from-[#f97316] via-[#ec4899] to-[#8b5cf6]',
    size: 'large',
  },
  {
    tag: 'Dashboard',
    title: 'Draft Chapter 1 to 5 with structure your supervisor expects.',
    to: '/dashboard',
    art: 'from-[#0ea5e9] via-[#6366f1] to-[#1e1b4b]',
  },
  {
    tag: 'Saved content',
    title: 'Keep outlines, references and drafts in one place, then export.',
    to: '/saved-content',
    art: 'from-[#10b981] via-[#14b8a6] to-[#0f172a]',
  },
];

const chapters = [
  {
    number: '01',
    title: 'Introduction',
    to: '/use-cases/chapter-1',
    copy: 'Background of study, problem statement, objectives, significance and scope.',
    prompt: 'Write Chapter 1 introduction for online library management',
  },
  {
    number: '02',
    title: 'Literature review',
    to: '/use-cases/chapter-2',
    copy: 'Conceptual, theoretical and empirical review with a clear research gap.',
    prompt: 'Outline Chapter 2 literature review for my project',
  },
  {
    number: '03',
    title: 'Methodology',
    to: '/use-cases/chapter-3',
    copy: 'Research design, population, sampling, instruments and analysis method.',
    prompt: 'Draft Chapter 3 methodology for biometric attendance system',
  },
  {
    number: '04',
    title: 'Results and discussion',
    to: '/use-cases/chapter-4',
    copy: 'System implementation, data presentation, testing and interpretation.',
    prompt: 'Help me present and discuss results for Chapter 4',
  },
  {
    number: '05',
    title: 'Summary and conclusion',
    to: '/use-cases/chapter-5',
    copy: 'Summary of findings, conclusion, recommendations and future work.',
    prompt: 'Structure Chapter 5 summary and recommendations',
  },
];

const features = [
  {
    icon: LuSearch,
    title: 'Department-aware topic discovery',
    copy: 'Generate researchable topics filtered by your university, faculty and department, not generic lists.',
  },
  {
    icon: LuFileText,
    title: 'Structured chapter drafting',
    copy: 'Produce well-organised drafts for every chapter that follow the standard Nigerian five-chapter format.',
  },
  {
    icon: LuLibrary,
    title: 'Literature review planning',
    copy: 'Outline themes, identify gaps and summarise sources before you commit to deep writing.',
  },
  {
    icon: LuMessageSquare,
    title: 'Conversations that remember context',
    copy: 'Continue from your last session. Your project topic, chapters and decisions carry across chats.',
  },
  {
    icon: LuBookMarked,
    title: 'Saved content library',
    copy: 'Pin useful outlines, paragraphs and references, then reuse them inside your project editor.',
  },
  {
    icon: LuDownload,
    title: 'DOCX and PDF export',
    copy: 'Download formatted drafts ready for supervisor review or departmental submission.',
  },
];

const steps = [
  {
    title: 'Tell FinalYearNG about your project',
    copy: 'Share your department, interest area, supervisor feedback or an existing topic. The more context, the better the output.',
  },
  {
    title: 'Generate, refine and iterate',
    copy: 'Ask for topics, outlines or full chapter drafts. Push back, request changes and shape the writing in your own voice.',
  },
  {
    title: 'Save and export your work',
    copy: 'Keep the pieces you like, continue the conversation anytime and export clean DOCX or PDF files when you are ready.',
  },
];

const principles = [
  {
    title: 'Assistance, not substitution',
    copy: 'FinalYearNG helps you think, structure and draft faster. Your supervisor and departmental guidelines remain the final authority.',
  },
  {
    title: 'Built around the Nigerian format',
    copy: 'Five-chapter structure, APA referencing, project proposals and defence preparation are first-class, not afterthoughts.',
  },
  {
    title: 'Your work stays yours',
    copy: 'Drafts, saved content and conversations belong to your account. See the privacy policy for how data is handled.',
  },
];

const faqs = [
  {
    question: 'Is FinalYearNG free to use?',
    answer:
      'FinalYearNG is free to use for now. You can create an account and generate topics, outlines and chapter drafts at no cost. Pricing will be introduced soon. Sign in is required so your conversations and saved content are kept for you.',
  },
  {
    question: 'Is FinalYearNG only for Nigerian students?',
    answer:
      'It is built around Nigerian university project workflows, including the five-chapter format and local university and department lists, but any undergraduate can use it for topic planning, chapter drafting and research support.',
  },
  {
    question: 'Can I go straight to the AI chat?',
    answer:
      'Yes. Use any of the Try FinalYearNG buttons or visit /chat directly. You will be asked to sign in before your first message is sent.',
  },
  {
    question: 'Does the AI replace my supervisor?',
    answer:
      'No. FinalYearNG helps you draft, organise and iterate faster. Always align the output with your supervisor and departmental guidelines.',
  },
  {
    question: 'Can I export my chapters?',
    answer:
      'Yes. Drafts and saved content can be exported as DOCX or PDF directly from your workspace.',
  },
];

const Section = ({ id, eyebrow, title, description, children, className = '' }) => (
  <section id={id} className={`scroll-mt-24 px-4 py-20 sm:px-6 lg:px-8 lg:py-28 ${className}`}>
    <div className="mx-auto max-w-7xl">
      {(eyebrow || title) && (
        <div className="max-w-3xl">
          {eyebrow && <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">{eyebrow}</p>}
          {title && (
            <h2 className="mt-3 text-3xl font-medium tracking-tight text-neutral-950 dark:text-white sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">
              {title}
            </h2>
          )}
          {description && <p className="mt-5 text-base leading-7 text-neutral-600 dark:text-neutral-300 sm:text-lg">{description}</p>}
        </div>
      )}
      {children}
    </div>
  </section>
);

const Home = () => {
  const [openFaq, setOpenFaq] = useState(0);
  const [prompt, setPrompt] = useState('');
  const [promptFocused, setPromptFocused] = useState(false);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const typedPlaceholder = useTypewriterCycle(CHAT_PROMPT_EXAMPLES, !prompt && !promptFocused);

  const universityNames = useMemo(() => Object.keys(UNIVERSITY_DATA), []);
  const universityCount = universityNames.length;
  const marqueeRows = useMemo(() => {
    const half = Math.ceil(universityNames.length / 2);
    return [universityNames.slice(0, half), universityNames.slice(half)];
  }, [universityNames]);

  const openChatEntry = () => {
    if (isAuthenticated) {
      navigate('/chat');
      return;
    }
    navigate('/signin', { state: { from: '/chat' } });
  };

  const handlePromptSubmit = (event) => {
    event.preventDefault();
    openChatEntry();
  };

  useEffect(() => {
    if (!location.hash) return undefined;
    const id = window.setTimeout(() => scrollToHash(location.hash), 60);
    return () => window.clearTimeout(id);
  }, [location.hash]);

  useEffect(() => {
    const schema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'SoftwareApplication',
          name: SITE_NAME,
          applicationCategory: 'EducationalApplication',
          operatingSystem: 'Web',
          url: SITE_URL,
          description:
            'AI project assistant for Nigerian final year students to generate topics, draft chapters, plan literature reviews, and manage academic project work.',
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'NGN',
            description: 'Free for now. Pricing will be introduced soon.',
          },
        },
        {
          '@type': 'FAQPage',
          mainEntity: faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: { '@type': 'Answer', text: faq.answer },
          })),
        },
      ],
    };

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'finalyearng-home-schema';
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);

    return () => {
      document.getElementById('finalyearng-home-schema')?.remove();
    };
  }, []);

  return (
    <div className="h-full overflow-y-auto scroll-smooth bg-white text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
      <PublicNavbar />

      <main>
        {/* Hero */}
        <section className="relative flex min-h-[calc(100svh-4.5rem)] items-center px-4 py-20 sm:px-6 lg:px-8">
          <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
            <div className="absolute left-1/2 top-1/2 h-[42rem] w-[42rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(5,150,105,0.12),transparent)] dark:bg-[radial-gradient(closest-side,rgba(52,211,153,0.09),transparent)]" />
          </div>

          <div className="mx-auto flex w-full max-w-3xl flex-col items-center text-center">
            <h1 className="text-4xl font-medium tracking-tight text-neutral-950 dark:text-white sm:text-5xl lg:text-[3.25rem]">
              What can I help with?
            </h1>

            <form onSubmit={handlePromptSubmit} className="mt-8 w-full sm:mt-10">
              <label htmlFor="hero-prompt" className="sr-only">
                Ask FinalYearNG
              </label>
              <div className="rounded-[1.6rem] border border-neutral-400/50 bg-neutral-100 p-2 text-left shadow-[0_2px_20px_-8px_rgba(0,0,0,0.15)] transition-colors focus-within:border-neutral-400 focus-within:bg-white dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-black/40 dark:focus-within:border-neutral-600 dark:focus-within:bg-neutral-900">
                <input
                  id="hero-prompt"
                  type="text"
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  onFocus={() => setPromptFocused(true)}
                  onBlur={() => setPromptFocused(false)}
                  placeholder={prompt || promptFocused ? 'Ask anything about your final year project' : typedPlaceholder || ' '}
                  autoComplete="off"
                  className="block w-full border-0 bg-transparent px-4 pb-2 pt-3 text-base text-neutral-950 placeholder:text-neutral-500 focus:outline-none focus:ring-0 dark:text-white dark:placeholder:text-neutral-400 sm:text-[1.05rem]"
                  aria-label="Ask FinalYearNG"
                />
                <div className="flex items-center justify-between px-2 pb-1 pt-1">
                  <button
                    type="button"
                    onClick={openChatEntry}
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-sm text-neutral-600 transition-colors hover:bg-neutral-200/70 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
                  >
                    <LuPlus className="h-4 w-4" aria-hidden />
                    New project
                  </button>
                  <button
                    type="submit"
                    className="grid h-9 w-9 place-items-center rounded-full bg-neutral-950 text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
                    aria-label={isAuthenticated ? 'Open chat' : 'Sign in to chat'}
                  >
                    <LuArrowUp className="h-4 w-4" aria-hidden />
                  </button>
                </div>
              </div>
            </form>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              {heroChips.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => {
                    if (chip.action === 'hash') scrollToHash(chip.to);
                    else if (chip.action === 'route') navigate(chip.to);
                    else openChatEntry();
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-neutral-400/50 bg-white px-3.5 py-1.5 text-sm text-neutral-700 transition-colors hover:border-neutral-400 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300 dark:hover:border-neutral-600 dark:hover:text-white"
                >
                  {chip.label}
                  {chip.action === 'route' && <LuArrowUpRight className="h-3.5 w-3.5" aria-hidden />}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Featured grid */}
        <section className="px-4 pb-20 sm:px-6 lg:px-8 lg:pb-28">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-4 lg:grid-cols-3 lg:grid-rows-2">
              {featuredCards.map((card) => (
                <Link
                  key={card.tag}
                  to={card.to}
                  className={`group relative isolate flex min-h-[18rem] flex-col justify-end overflow-hidden rounded-3xl p-6 text-white shadow-[0_12px_40px_-28px_rgba(0,0,0,0.55)] transition-all duration-500 ease-out hover:-translate-y-1.5 hover:shadow-[0_28px_60px_-28px_rgba(0,0,0,0.7)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-8 ${
                    card.size === 'large' ? 'lg:col-span-2 lg:row-span-2 lg:min-h-[32rem]' : 'lg:min-h-0'
                  }`}
                >
                  <div className={`absolute inset-0 -z-10 bg-gradient-to-br ${card.art} transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100`} />
                  <div className="absolute inset-0 -z-10 bg-[radial-gradient(120%_80%_at_100%_0%,rgba(255,255,255,0.28),transparent_55%)]" />
                  <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
                  <div className="pointer-events-none absolute inset-y-0 -left-1/2 -z-10 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 transition-all duration-700 ease-out group-hover:left-[120%] group-hover:opacity-100 motion-reduce:hidden" />
                  <span className="absolute left-6 top-6 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur transition-colors duration-300 group-hover:bg-white/25 sm:left-8 sm:top-8">
                    {card.tag}
                  </span>
                  <h3 className={`max-w-xl font-medium tracking-tight transition-transform duration-500 group-hover:-translate-y-1 motion-reduce:group-hover:translate-y-0 ${card.size === 'large' ? 'text-2xl sm:text-4xl' : 'text-xl sm:text-2xl'}`}>
                    {card.title}
                  </h3>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-white/85 transition-colors duration-300 group-hover:text-white">
                    Open
                    <LuArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
                  </span>
                </Link>
              ))}
            </div>
            <p className="mx-auto mt-8 max-w-2xl text-center text-sm leading-6 text-neutral-600 dark:text-neutral-400">
              <Link
                to="/final-year-project-topics"
                className="font-medium text-neutral-950 underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-950 dark:text-white dark:decoration-neutral-600 dark:hover:decoration-white"
              >
                Browse final year project topics
              </Link>{' '}
              in science, arts and commercial departments.
            </p>
          </div>
        </section>

        {/* Chapters */}
        <Section
          id="chapters"
          eyebrow="Use cases"
          title="Built for every chapter of your project."
          description="From the problem statement to the final recommendation, FinalYearNG follows the five-chapter structure used across Nigerian universities."
          className="border-t border-neutral-400/50 dark:border-neutral-800"
        >
          <div className="mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:grid lg:grid-cols-5 lg:overflow-visible lg:pb-0">
            {chapters.map((chapter) => (
              <article
                key={chapter.number}
                className="group flex w-[17rem] shrink-0 snap-start flex-col rounded-3xl border border-neutral-400/50 bg-neutral-100/60 p-6 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-neutral-950 hover:bg-white hover:shadow-[0_24px_48px_-28px_rgba(0,0,0,0.45)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:border-neutral-800 dark:bg-neutral-900/60 dark:hover:border-white dark:hover:bg-neutral-900 dark:hover:shadow-[0_24px_48px_-28px_rgba(0,0,0,0.8)] lg:w-auto"
              >
                <span className="text-3xl font-light tracking-tight text-neutral-400 transition-colors duration-300 group-hover:text-neutral-950 dark:text-neutral-500 dark:group-hover:text-white">
                  {chapter.number}
                </span>
                <h3 className="mt-6 text-lg font-medium text-neutral-950 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0 dark:text-white">
                  {chapter.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-neutral-600 dark:text-neutral-400">{chapter.copy}</p>
                <button
                  type="button"
                  onClick={openChatEntry}
                  className="mt-6 inline-flex items-start gap-2 rounded-2xl border border-neutral-400/50 bg-white p-3 text-left text-xs leading-5 text-neutral-700 transition-all duration-300 hover:-translate-y-0.5 hover:border-neutral-950 hover:text-neutral-950 hover:shadow-sm motion-reduce:hover:translate-y-0 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300 dark:hover:border-white dark:hover:text-white"
                >
                  <LuMessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:scale-110 motion-reduce:group-hover:scale-100" aria-hidden />
                  “{chapter.prompt}”
                </button>
                <Link
                  to={chapter.to}
                  className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-neutral-950 transition-colors dark:text-white"
                >
                  Read the chapter guide
                  <LuArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden />
                </Link>
              </article>
            ))}
          </div>
        </Section>

        {/* Features */}
        <Section
          id="features"
          eyebrow="Product"
          title="Everything you need before the next supervisor meeting."
          className="border-t border-neutral-400/50 dark:border-neutral-800"
        >
          <div className="mt-12 grid gap-x-10 gap-y-0 md:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, copy }) => (
              <article
                key={title}
                className="group -mx-4 rounded-2xl border-t border-neutral-400/50 px-4 py-8 transition-colors duration-300 hover:bg-neutral-100/80 dark:border-neutral-800 dark:hover:bg-neutral-900/70"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-neutral-400/50 bg-white text-neutral-950 transition-all duration-300 group-hover:-translate-y-1 group-hover:border-neutral-950 group-hover:bg-neutral-950 group-hover:text-white motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white dark:group-hover:border-white dark:group-hover:bg-white dark:group-hover:text-neutral-950">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="mt-5 text-lg font-medium text-neutral-950 dark:text-white">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-neutral-600 transition-colors duration-300 group-hover:text-neutral-800 dark:text-neutral-400 dark:group-hover:text-neutral-200">
                  {copy}
                </p>
              </article>
            ))}
          </div>
        </Section>

        {/* Universities */}
        <section id="universities" className="scroll-mt-24 overflow-hidden border-t border-neutral-400/50 py-20 dark:border-neutral-800 lg:py-28">
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
              <div className="max-w-3xl">
                <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">Coverage</p>
                <h2 className="mt-3 text-3xl font-medium tracking-tight text-neutral-950 dark:text-white sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">
                  Faculties and departments from {universityCount}+ Nigerian universities.
                </h2>
                <p className="mt-5 text-base leading-7 text-neutral-600 dark:text-neutral-300 sm:text-lg">
                  Pick your institution, faculty and department during sign up so topics and drafts match your academic context.
                </p>
              </div>
              <dl className="grid grid-cols-2 gap-x-10 gap-y-6 sm:grid-cols-4 lg:grid-cols-2">
                {[
                  [`${universityCount}+`, 'Universities'],
                  ['5', 'Chapters covered'],
                  ['DOCX/PDF', 'Export formats'],
                  ['24/7', 'Availability'],
                ].map(([value, label]) => (
                  <div
                    key={label}
                    className="group -mx-3 rounded-2xl px-3 py-2 transition-colors duration-300 hover:bg-neutral-100 dark:hover:bg-neutral-900"
                  >
                    <dt className="text-sm text-neutral-500 transition-colors duration-300 group-hover:text-neutral-700 dark:text-neutral-400 dark:group-hover:text-neutral-200">
                      {label}
                    </dt>
                    <dd className="mt-1 text-2xl font-medium tracking-tight text-neutral-950 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0 dark:text-white">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="relative mt-14 space-y-3 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
            {marqueeRows.map((row, rowIndex) => (
              <div key={rowIndex} className="flex overflow-hidden">
                <ul
                  className={`flex shrink-0 gap-3 pr-3 motion-reduce:animate-none hover:[animation-play-state:paused] ${rowIndex === 0 ? 'animate-marquee' : 'animate-marquee-reverse'}`}
                >
                  {[...row, ...row].map((name, index) => (
                    <li
                      key={`${name}-${index}`}
                      aria-hidden={index >= row.length}
                      className="whitespace-nowrap rounded-full border border-neutral-400/50 bg-white px-4 py-2 text-sm text-neutral-700 transition-all duration-300 hover:-translate-y-0.5 hover:border-neutral-950 hover:text-neutral-950 hover:shadow-sm motion-reduce:hover:translate-y-0 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300 dark:hover:border-white dark:hover:text-white"
                    >
                      {name}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <Section id="how-it-works" className="border-t border-neutral-400/50 dark:border-neutral-800">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="lg:sticky lg:top-24 lg:self-start">
              <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">How it works</p>
              <h2 className="mt-3 text-3xl font-medium tracking-tight text-neutral-950 dark:text-white sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">
                From blank page to exported project in three steps.
              </h2>
              <button
                type="button"
                onClick={openChatEntry}
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-neutral-950 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
              >
                Start with your idea
                <LuArrowRight className="h-4 w-4" aria-hidden />
              </button>
            </div>
            <ol className="divide-y divide-neutral-400/50 border-y border-neutral-400/50 dark:divide-neutral-800 dark:border-neutral-800">
              {steps.map((step, index) => (
                <li
                  key={step.title}
                  className="group -mx-4 grid gap-4 rounded-2xl px-4 py-8 transition-colors duration-300 hover:bg-neutral-100/80 sm:grid-cols-[4rem_1fr] dark:hover:bg-neutral-900/70"
                >
                  <span className="text-sm font-medium text-neutral-400 transition-colors duration-300 group-hover:text-neutral-950 dark:text-neutral-500 dark:group-hover:text-white">
                    0{index + 1}
                  </span>
                  <div>
                    <h3 className="text-xl font-medium text-neutral-950 dark:text-white">{step.title}</h3>
                    <p className="mt-2 text-base leading-7 text-neutral-600 transition-colors duration-300 group-hover:text-neutral-800 dark:text-neutral-400 dark:group-hover:text-neutral-200">
                      {step.copy}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Section>

        {/* About / principles */}
        <section id="about" className="scroll-mt-24 px-4 pb-20 sm:px-6 lg:px-8 lg:pb-28">
          <div className="mx-auto max-w-7xl rounded-[2rem] bg-neutral-950 px-6 py-14 text-white dark:bg-neutral-900 sm:px-10 lg:px-16 lg:py-20">
            <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr]">
              <div>
                <p className="text-sm font-medium text-white/60">About FinalYearNG</p>
                <h2 className="mt-3 text-3xl font-medium tracking-tight sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">
                  Built to help you think and write better, not to write for you.
                </h2>
                <p className="mt-5 text-base leading-7 text-white/70 sm:text-lg">
                  FinalYearNG exists because undergraduate research in Nigeria is hard: scarce supervisor time, unclear formats and tight deadlines. We built a focused assistant that respects academic integrity.
                </p>
                <Link to="/about" className="mt-8 inline-flex items-center gap-1.5 text-sm font-medium text-white/90 transition-colors hover:text-white">
                  About FinalYearNG
                  <LuArrowUpRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
              <ul className="divide-y divide-white/10 border-y border-white/10">
                {principles.map((principle) => (
                  <li key={principle.title} className="group -mx-4 flex gap-4 rounded-2xl px-4 py-6 transition-colors duration-300 hover:bg-white/[0.06]">
                    <LuShieldCheck className="mt-1 h-5 w-5 shrink-0 text-white/70 transition-transform duration-300 group-hover:scale-110 group-hover:text-white motion-reduce:group-hover:scale-100" aria-hidden />
                    <div>
                      <h3 className="text-lg font-medium">{principle.title}</h3>
                      <p className="mt-1.5 text-sm leading-6 text-white/65 transition-colors duration-300 group-hover:text-white/85">{principle.copy}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <Section
          id="guides"
          className="border-t border-neutral-400/50 dark:border-neutral-800"
          eyebrow="Guides"
          title="Written for the search every final year student makes."
          description="Topics, ideas, the proposal, and how to write the project. Each guide links into the workspace so you can use it on your own work."
        >
          <ul className="mt-12 grid gap-4 md:grid-cols-2">
            {BLOG_POSTS.map((post) => (
              <li key={post.slug}>
                <Link
                  to={`/blog/${post.slug}`}
                  rel="follow"
                  className="group flex h-full flex-col rounded-3xl border border-neutral-400/50 bg-neutral-100/50 p-6 transition-colors hover:border-neutral-950 dark:border-neutral-800 dark:bg-neutral-900/40 dark:hover:border-white"
                >
                  <span className="text-sm font-medium text-neutral-500 dark:text-neutral-400">{post.kicker}</span>
                  <span className="mt-3 text-xl font-medium tracking-tight text-neutral-950 group-hover:underline dark:text-white">
                    {post.title}
                  </span>
                  <span className="mt-3 text-sm leading-6 text-neutral-600 dark:text-neutral-400">{post.excerpt}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link
            to="/blog"
            rel="follow"
            className="mt-8 inline-flex items-center gap-1.5 text-sm font-medium text-neutral-950 dark:text-white"
          >
            All final year project guides
            <LuArrowUpRight className="h-4 w-4" aria-hidden />
          </Link>
        </Section>

        {/* FAQ */}
        <Section id="faq" className="border-t border-neutral-400/50 dark:border-neutral-800">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">FAQ</p>
              <h2 className="mt-3 text-3xl font-medium tracking-tight text-neutral-950 dark:text-white sm:text-4xl">
                Questions before you begin?
              </h2>
              <p className="mt-5 text-base leading-7 text-neutral-600 dark:text-neutral-300">
                Still unsure? Open a chat and ask FinalYearNG directly.
              </p>
            </div>
            <div className="divide-y divide-neutral-400/50 border-y border-neutral-400/50 dark:divide-neutral-800 dark:border-neutral-800">
              {faqs.map((faq, index) => {
                const isOpen = openFaq === index;
                return (
                  <div key={faq.question} className="group">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : index)}
                      className="-mx-3 flex w-[calc(100%+1.5rem)] items-center justify-between gap-6 rounded-2xl px-3 py-5 text-left transition-colors duration-300 hover:bg-neutral-100/80 dark:hover:bg-neutral-900/70"
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${index}`}
                    >
                      <span className="text-base font-medium text-neutral-950 dark:text-white sm:text-lg">{faq.question}</span>
                      <LuChevronDown
                        className={`h-5 w-5 shrink-0 text-neutral-500 transition-transform duration-300 group-hover:text-neutral-950 motion-reduce:transition-none dark:group-hover:text-white ${isOpen ? 'rotate-180' : ''}`}
                        aria-hidden
                      />
                    </button>
                    <div
                      id={`faq-panel-${index}`}
                      role="region"
                      aria-hidden={!isOpen}
                      className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                    >
                      <div className="overflow-hidden">
                        <p className="pb-6 pr-10 text-sm leading-6 text-neutral-600 dark:text-neutral-400 sm:text-base sm:leading-7">
                          {faq.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Section>

        {/* Final CTA */}
        <section className="border-t border-neutral-400/50 px-4 py-24 sm:px-6 lg:px-8 lg:py-32 dark:border-neutral-800">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-medium tracking-tight text-neutral-950 dark:text-white sm:text-5xl">
              Start your final year project today.
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-neutral-600 dark:text-neutral-300 sm:text-lg">
              Bring a topic idea, a supervisor comment or a blank page. FinalYearNG will help you move forward.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={openChatEntry}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-neutral-950 px-6 py-3 text-base font-medium text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-neutral-800 hover:shadow-lg motion-reduce:hover:translate-y-0 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 sm:w-auto"
              >
                Try FinalYearNG
                <LuArrowUpRight className="h-4 w-4" aria-hidden />
              </button>
              {!isAuthenticated && (
                <Link
                  to="/signup"
                  className="inline-flex w-full items-center justify-center rounded-full border border-neutral-300 px-6 py-3 text-base font-medium text-neutral-950 transition-all duration-300 hover:-translate-y-0.5 hover:border-neutral-950 hover:bg-neutral-100 hover:shadow-sm motion-reduce:hover:translate-y-0 dark:border-neutral-700 dark:text-white dark:hover:border-white dark:hover:bg-neutral-900 sm:w-auto"
                >
                  Sign up
                </Link>
              )}
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
};

export default Home;
