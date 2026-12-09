/**
 * Preliminary pages engine.
 *
 * A Nigerian final year project opens with a fixed set of preliminary pages.
 * This module owns the order, the page-by-page prompts, and the deterministic
 * pages (title, certification, declaration, table of contents, lists) so a
 * student can generate one page at a time and never gets a hallucinated name,
 * university, or heading that is not in their own chapters.
 */

const { normalizeProjectTopic, stripInstructionLeakage } = require('./academicIntegrity');
const {
  CHAPTER_TITLES,
  formatChapter1SummaryForPrompt,
  buildAbstractEvidence,
  cleanSummaryLine,
  wordList
} = require('./chapterFlow');

// Order used by most Nigerian departments: title, certification, declaration,
// dedication, acknowledgements, abstract, table of contents, then the lists.
const PRELIMINARY_PAGES = Object.freeze([
  { key: 'title-page', label: 'Title Page', heading: 'TITLE PAGE', roman: 'i', source: 'built' },
  { key: 'certification', label: 'Certification', heading: 'CERTIFICATION', roman: 'ii', source: 'built' },
  { key: 'declaration', label: 'Declaration', heading: 'DECLARATION', roman: 'iii', source: 'built' },
  { key: 'dedication', label: 'Dedication', heading: 'DEDICATION', roman: 'iv', source: 'ai' },
  { key: 'acknowledgements', label: 'Acknowledgements', heading: 'ACKNOWLEDGEMENTS', roman: 'v', source: 'ai' },
  { key: 'abstract', label: 'Abstract', heading: 'ABSTRACT', roman: 'vi', source: 'ai' },
  { key: 'table-of-contents', label: 'Table of Contents', heading: 'TABLE OF CONTENTS', roman: 'vii', source: 'built' },
  { key: 'list-of-tables', label: 'List of Tables', heading: 'LIST OF TABLES', roman: 'viii', source: 'built' },
  { key: 'list-of-figures', label: 'List of Figures', heading: 'LIST OF FIGURES', roman: 'ix', source: 'built' }
]);

const PAGE_BY_KEY = new Map(PRELIMINARY_PAGES.map((page, index) => [page.key, { ...page, index }]));

const PAGE_ALIASES = [
  { key: 'title-page', patterns: [/\btitle\s*page\b/, /\bcover\s*page\b/, /\btitle\s*sheet\b/] },
  { key: 'certification', patterns: [/\bcertification\b/, /\bcertificate\s*page\b/, /\bcertificate\b/] },
  { key: 'declaration', patterns: [/\bdeclaration\b/, /\bdeclaration\s*page\b/] },
  { key: 'dedication', patterns: [/\bdedication\b/, /\bdedication\s*page\b/] },
  {
    key: 'acknowledgements',
    patterns: [/\backnowledge?ments?\b/, /\backnowledgement\s*page\b/, /\backnowledgment\s*page\b/]
  },
  { key: 'abstract', patterns: [/\babstract\b/] },
  { key: 'table-of-contents', patterns: [/\btable\s+of\s+contents?\b/, /\btoc\b/] },
  { key: 'list-of-tables', patterns: [/\blist\s+of\s+tables?\b/, /\btables?\s+list\b/] },
  { key: 'list-of-figures', patterns: [/\blist\s+of\s+figures?\b/, /\bfigures?\s+list\b/] }
];

const DRAFT_VERB = /\b(?:write|draft|generate|create|compose|produce|give|send|make|build|prepare|start|do|add|update|revise|rewrite|regenerate|redo|fix)\b/;
const REGENERATE_VERB = /\b(?:regenerate|regenerating|rewrite|rewriting|redo|revise|revising|update|updating|fix|fixing|change|edit)\b/;
const EXPLANATORY = /\b(?:how\s+(?:do|can|should|would)\b|explain|what\s+is|what'?s|meaning\s+of|difference\s+between|example\s+of)\b/;
const PRELIMINARY_TRIGGER = /\b(?:preliminary\s*(?:pages?|sections?|part)|preliminaries|front\s*(?:matter|pages?))\b/;
const CHAPTER_MENTION = /\bchapter\s*(?:[1-5]|one|two|three|four|five)\b/;
const MATRIC_PATTERN = /\bmatric(?:ulation)?(?:\s*(?:number|no\.?|num))?\s*(?:is|:|-|–)\s*([A-Za-z0-9][A-Za-z0-9/.\\-]{2,30})/i;

const VAGUE_PAGE_LABELS = new Set(['page', 'the page', 'next', 'the next page', 'next page', 'the next']);

const squash = (value) => String(value || '').replace(/\s+/g, ' ').trim();

const cleanDetail = (value) => {
  const text = squash(value);
  if (!text) return '';
  if (/^\[.*\]$/.test(text)) return '';
  if (/^(?:not specified|n\/?a|none|unknown|-)$/i.test(text)) return '';
  return text;
};

/** "Faculty of Science" becomes "Science" so the page never prints "Faculty of Faculty of Science". */
const stripOrgPrefix = (value, prefixes) => {
  let text = squash(value);
  let changed = true;
  while (changed) {
    changed = false;
    for (const prefix of prefixes) {
      const expression = new RegExp(`^${prefix}\\s+of\\s+`, 'i');
      if (expression.test(text)) {
        text = text.replace(expression, '').trim();
        changed = true;
      }
    }
  }
  return text;
};

const pageLabel = (key) => PAGE_BY_KEY.get(key)?.label || '';

const pageHeading = (key) => PAGE_BY_KEY.get(key)?.heading || '';

const isPreliminaryKey = (key) => PAGE_BY_KEY.has(String(key || '').trim());

const pageIndex = (key) => PAGE_BY_KEY.get(key)?.index ?? -1;

const pageSource = (key) => PAGE_BY_KEY.get(key)?.source || 'ai';

/** Pull the first preliminary page mentioned in a message. */
const resolvePageKey = (text) => {
  const lowered = squash(text).toLowerCase();
  if (!lowered) return '';
  for (const alias of PAGE_ALIASES) {
    if (alias.patterns.some((pattern) => pattern.test(lowered))) return alias.key;
  }
  return '';
};

const savedPreliminaryKeys = (project) => {
  const keys = new Set();
  (project?.preliminaryPages || []).forEach((page) => {
    const key = String(page?.key || '').trim();
    if (!isPreliminaryKey(key)) return;
    if (String(page?.content || '').trim().length >= 20) keys.add(key);
  });
  return keys;
};

const preliminaryStatus = (project) => {
  const saved = savedPreliminaryKeys(project);
  return PRELIMINARY_PAGES.map((page) => ({
    key: page.key,
    label: page.label,
    saved: saved.has(page.key)
  }));
};

const firstUnsavedPage = (project) => {
  const saved = savedPreliminaryKeys(project);
  return PRELIMINARY_PAGES.find((page) => !saved.has(page.key))?.key || '';
};

const nextPreliminaryFor = (pageKey, project) => {
  const from = pageIndex(pageKey);
  if (from < 0) return { nextKey: '', nextLabel: '' };
  const saved = savedPreliminaryKeys(project);
  for (let index = from + 1; index < PRELIMINARY_PAGES.length; index += 1) {
    const page = PRELIMINARY_PAGES[index];
    if (!saved.has(page.key)) {
      return { nextKey: page.key, nextLabel: page.label };
    }
  }
  return { nextKey: '', nextLabel: '' };
};

/**
 * Decide whether a chat message is a preliminary-pages request.
 * Returns null for chapters, questions, and general chat.
 * @returns {{mode:'start'|'next'|'page'|'proceed'|'regenerate'|'matric'|'restart', page?:string, value?:string}|null}
 */
const resolvePreliminaryIntent = (rawText) => {
  const text = squash(rawText);
  if (!text) return null;
  const lowered = text.toLowerCase();

  const matric = text.match(MATRIC_PATTERN);
  if (matric) {
    const candidate = String(matric[1] || '').replace(/[.,;:]+$/, '');
    // A real matriculation number carries digits; "matriculation platform" does not.
    if (candidate.length >= 5 && /\d/.test(candidate) && !/^(?:number|no|num|is)$/i.test(candidate)) {
      return { mode: 'matric', value: candidate };
    }
  }

  if (/\b(?:restart|start\s+over|from\s+the\s+(?:beginning|top)|regenerate\s+(?:all|everything))\b/.test(lowered)
    && (PRELIMINARY_TRIGGER.test(lowered) || /\bpreliminary\b/.test(lowered))) {
    return { mode: 'restart' };
  }

  const explicitPage = resolvePageKey(lowered);
  const mentionsChapter = CHAPTER_MENTION.test(lowered);

  // "Proceed to Certification" / "Continue with the declaration"
  if (/\b(?:proceed|continue|carry\s+on)\b/.test(lowered)) {
    if (explicitPage) return { mode: 'proceed', page: explicitPage };
    if (PRELIMINARY_TRIGGER.test(lowered) || /\bnext\b|\bpage\b/.test(lowered)) {
      return { mode: 'next' };
    }
    return null;
  }

  if (/\bnext\s+(?:preliminary\s+)?page\b/.test(lowered) && !mentionsChapter) {
    return { mode: 'next' };
  }

  if (PRELIMINARY_TRIGGER.test(lowered)) {
    if (explicitPage && DRAFT_VERB.test(lowered) && REGENERATE_VERB.test(lowered)) {
      return { mode: 'regenerate', page: explicitPage };
    }
    if (explicitPage && DRAFT_VERB.test(lowered)) {
      return { mode: 'page', page: explicitPage };
    }
    if (explicitPage && !EXPLANATORY.test(lowered)) {
      return { mode: 'page', page: explicitPage };
    }
    if (DRAFT_VERB.test(lowered) || /\bpreliminary\s*pages?\b|\bpreliminaries\b|\bfront\s*matter\b/.test(lowered)) {
      return { mode: 'start' };
    }
    return null;
  }

  if (!explicitPage || !DRAFT_VERB.test(lowered) || EXPLANATORY.test(lowered)) return null;
  if (mentionsChapter) return null;
  // A page request must read like a request for that page, not a passing mention.
  if (VAGUE_PAGE_LABELS.has(lowered)) return null;

  if (REGENERATE_VERB.test(lowered)) return { mode: 'regenerate', page: explicitPage };
  return { mode: 'page', page: explicitPage };
};

const formatMonthYear = (date = new Date()) => {
  const months = [
    'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
    'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'
  ];
  return `${months[date.getMonth()]}, ${date.getFullYear()}`;
};

const inferDegree = (faculty, department) => {
  const field = `${faculty} ${department}`.toLowerCase();
  if (/\blaw\b|jurisprudence/.test(field)) return 'Bachelor of Laws (LL.B.)';
  if (/medicine|surgery|medical/.test(field)) return 'Bachelor of Medicine and Surgery (MBBS)';
  if (/pharmacy|pharmaceutical/.test(field)) return 'Bachelor of Pharmacy (B.Pharm.)';
  if (/engineering/.test(field)) return 'Bachelor of Engineering (B.Eng.)';
  if (/technology/.test(field)) return 'Bachelor of Technology (B.Tech.)';
  if (/agricultur|animal|agronomy|soil|fisher|crop/.test(field)) return 'Bachelor of Agriculture (B.Agric.)';
  if (/education|curriculum/.test(field)) return 'Bachelor of Education (B.Ed.)';
  if (/nursing|midwifery/.test(field)) return 'Bachelor of Nursing Science (B.N.Sc.)';
  if (/\barts?\b|english|history|linguistic|philosophy|religion|theatre|language/.test(field)) {
    return 'Bachelor of Arts (B.A.)';
  }
  if (/architecture|estate|quantity|surveying|urban|building/.test(field)) return 'Bachelor of Science (B.Sc.)';
  if (/account|business|management|marketing|banking|finance|administration|economics|sociology|psychology|political|mass\s*comm/.test(field)) {
    return 'Bachelor of Science (B.Sc.)';
  }
  return 'Bachelor of Science (B.Sc.)';
};

/** Everything printed on a preliminary page comes from here. */
const resolveStudentDetails = ({ project, user, overrides = {} }) => {
  const settings = project?.preliminarySettings || {};
  const pick = (value) => cleanDetail(value);
  const department = stripOrgPrefix(pick(overrides.department || project?.department || user?.department), ['department']);
  const faculty = stripOrgPrefix(pick(overrides.faculty || user?.faculty), ['faculty']);
  const university = pick(overrides.university || user?.university);

  return {
    topic: pick(overrides.topic || project?.topic || project?.title),
    name: pick(overrides.name || user?.name),
    matricNumber: pick(overrides.matricNumber || settings.matricNumber),
    department,
    faculty,
    university,
    degree: pick(overrides.degree || settings.degree)
      || inferDegree(faculty, department),
    supervisorName: pick(overrides.supervisorName || settings.supervisorName || user?.supervisorName),
    monthYear: pick(overrides.monthYear || settings.submissionMonthYear) || formatMonthYear(),
    reportTitle: pick(project?.title)
  };
};

const TOPIC_PREFIX = /^(?:a\s+|an\s+|the\s+)?(?:(?:study|investigation|assessment|analysis|appraisal|evaluation|examination|review)\s+(?:of|into)\s+)?/i;

const displayTopic = (topic, geoContext) => {
  const normalized = squash(normalizeProjectTopic(topic, geoContext));
  return normalized || squash(topic);
};

const displayName = (name) => squash(name)
  .split(' ')
  .map((part) => {
    if (!part) return part;
    // Keep names the student already wrote in mixed case (McDonald, O'Neil).
    if (part !== part.toUpperCase() && part !== part.toLowerCase()) return part;
    return `${part.charAt(0).toUpperCase()}${part.slice(1).toLowerCase()}`;
  })
  .join(' ');

const dotted = (width = 44) => '.'.repeat(width);

const buildTitlePage = (details, geoContext) => {
  const topic = displayTopic(details.topic, geoContext).toUpperCase();
  const lines = [topic, '', 'BY', '', displayName(details.name).toUpperCase()];
  if (details.matricNumber) lines.push(details.matricNumber.toUpperCase());
  if (details.department || details.faculty || details.university) {
    const submittedTo = [
      details.department ? `THE DEPARTMENT OF ${details.department.toUpperCase()}` : '',
      details.faculty ? `FACULTY OF ${details.faculty.toUpperCase()}` : '',
      details.university ? details.university.toUpperCase() : ''
    ].filter(Boolean).join(', ');
    const award = [
      details.degree ? `THE AWARD OF ${details.degree.toUpperCase()}` : '',
      details.department ? `IN ${details.department.toUpperCase()}` : ''
    ].filter(Boolean).join(' ');
    lines.push(
      '',
      `A PROJECT SUBMITTED TO ${submittedTo}, IN PARTIAL FULFILMENT OF THE REQUIREMENT FOR ${award}.`
    );
  }
  lines.push('', details.monthYear);
  return lines.join('\n').replace(/\n{3,}/g, '\n\n');
};

const signatureBlock = (role, name, extra = '') => [
  dotted(40),
  role,
  name ? `Name: ${name}` : 'Name: ................................',
  ...(extra ? [extra] : []),
  'Signature and Date:',
  ''
].join('\n');

const buildCertification = (details, geoContext) => {
  const topic = displayTopic(details.topic, geoContext);
  const matricLine = details.matricNumber ? `, Matriculation Number ${details.matricNumber}` : '';
  const place = [details.department ? `the Department of ${details.department}` : 'the Department',
    details.faculty ? `Faculty of ${details.faculty}` : '',
    details.university || ''].filter(Boolean).join(', ');

  return [
    'CERTIFICATION',
    '',
    `This is to certify that this project titled "${topic}" was carried out by ${displayName(details.name)}${matricLine} in ${place}${details.degree ? `, in partial fulfilment of the requirement for the award of ${details.degree}` : ''}, under my supervision.`,
    '',
    signatureBlock('Project Supervisor', details.supervisorName),
    signatureBlock('Head of Department', '', details.department ? `Department of ${details.department}` : ''),
    signatureBlock('External Examiner', '')
  ].join('\n').replace(/\n{3,}/g, '\n\n').trim();
};

const buildDeclaration = (details, geoContext) => {
  const topic = displayTopic(details.topic, geoContext);
  const place = [details.department ? `the Department of ${details.department}` : '',
    details.faculty ? `Faculty of ${details.faculty}` : '',
    details.university || ''].filter(Boolean).join(', ');

  return [
    'DECLARATION',
    '',
    `I hereby declare that this project titled "${topic}" was carried out by me, ${displayName(details.name)}${details.matricNumber ? ` (Matriculation Number: ${details.matricNumber})` : ''}, in ${place || 'my department'}. It is my original work, and it has not been submitted, in part or in full, for the award of any other degree or diploma in this or any other institution. All sources of information used have been acknowledged by means of complete references.`,
    '',
    `${dotted(32)}${' '.repeat(6)}${dotted(20)}`,
    `${displayName(details.name).padEnd(32)}${' '.repeat(6)}Date`,
    ''
  ].join('\n').replace(/\n{3,}/g, '\n\n').trim();
};

const savedChapters = (project) => (project?.chapters || [])
  .filter((chapter) => {
    const number = Number(chapter?.chapterNumber);
    return number >= 1 && number <= 5 && String(chapter?.content || '').trim().length >= 40;
  })
  .sort((left, right) => Number(left.chapterNumber) - Number(right.chapterNumber));

const NUMBER_WORDS = ['', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE'];

const HEADING_LINE = /^\s*(\d{1,2}(?:\.\d{1,2}){1,2})\.?\s+(\S[^\n]{2,110})$/;
const WORDS_PER_PAGE = 280;

const cleanHeading = (value) => squash(value)
  .replace(/[.:;,]+$/, '')
  .replace(/\s+\.$/, '')
  .trim();

const sectionEntries = (content) => {
  const lines = String(content || '').split('\n');
  const found = [];
  lines.forEach((line, index) => {
    const match = line.match(HEADING_LINE);
    if (!match) return;
    const title = cleanHeading(match[2]);
    if (!title || !/[A-Za-z]/.test(title)) return;
    if (/^references$/i.test(title)) return;
    found.push({ number: match[1], title, line: index });
  });

  return found.map((item, index) => {
    const end = index + 1 < found.length ? found[index + 1].line : lines.length;
    const words = wordList(lines.slice(item.line + 1, end).join(' ')).length;
    return { ...item, words };
  });
};

/**
 * Estimate where each chapter and section starts, from the word count of the
 * saved chapters. The numbers are a draft the student confirms in Word.
 */
const buildPageEstimates = (project) => {
  const chapterPages = {};
  const sectionPages = {};
  let page = 1;

  savedChapters(project).forEach((chapter) => {
    const number = Number(chapter.chapterNumber);
    chapterPages[number] = page;
    const sections = sectionEntries(chapter.content);
    sections.forEach((section) => {
      sectionPages[`${number}:${section.number}`] = page;
      page += Math.max(1, Math.ceil(section.words / WORDS_PER_PAGE));
    });
    if (!sections.length) page += 1;
    page += 1;
  });

  return { chapterPages, sectionPages, endPage: Math.max(1, page) };
};

const tocLine = (left, right, width = 74) => {
  const label = squash(left);
  const page = String(right ?? '');
  const gap = Math.max(3, width - label.length - page.length);
  return `${label} ${'.'.repeat(gap)} ${page}`;
};

const buildTableOfContents = (project) => {
  const chapters = savedChapters(project);
  const { chapterPages, sectionPages, endPage } = buildPageEstimates(project);
  const lines = ['TABLE OF CONTENTS', ''];

  PRELIMINARY_PAGES.forEach((page) => {
    lines.push(tocLine(page.heading, page.roman));
  });
  lines.push('');

  if (!chapters.length) {
    [1, 2, 3, 4, 5].forEach((number) => {
      lines.push(tocLine(`CHAPTER ${NUMBER_WORDS[number]}: ${String(CHAPTER_TITLES[number] || '').toUpperCase()}`, '-'));
    });
    return lines.join('\n');
  }

  chapters.forEach((chapter) => {
    const number = Number(chapter.chapterNumber);
    const title = `CHAPTER ${NUMBER_WORDS[number]}: ${String(CHAPTER_TITLES[number] || chapter.title || '').toUpperCase()}`;
    lines.push(tocLine(title, chapterPages[number] || '-'));
    sectionEntries(chapter.content).forEach((section) => {
      lines.push(tocLine(`${section.number} ${section.title}`, sectionPages[`${number}:${section.number}`] || '-'));
    });
    lines.push('');
  });

  lines.push(tocLine('REFERENCES', endPage));
  return lines.join('\n');
};

const CAPTION_MAX = 110;

const captionEntries = (project, word) => {
  const expression = new RegExp(`\\b${word}\\s+(\\d{1,2}\\.\\d{1,2})\\s*[:\\-–—.]?\\s*([^\\n]{3,${CAPTION_MAX}})`, 'gi');
  const { chapterPages } = buildPageEstimates(project);
  const seen = new Set();
  const entries = [];

  savedChapters(project).forEach((chapter) => {
    const number = Number(chapter.chapterNumber);
    const text = String(chapter.content || '');
    let match = expression.exec(text);
    let offset = 0;
    while (match) {
      const id = match[1];
      const caption = cleanHeading(match[2]);
      if (!seen.has(id) && caption) {
        seen.add(id);
        const guess = (chapterPages[number] || 1) + offset;
        entries.push({ id, caption, page: guess });
        offset += 1;
      }
      match = expression.exec(text);
    }
  });

  return entries;
};

const captionCount = (project, word) => captionEntries(project, word).length;

const buildTableList = (project, word, heading) => {  const entries = captionEntries(project, word);
  const lines = [heading, ''];
  if (!entries.length) {
    lines.push(`None. No ${word.toLowerCase()}s were found in the saved chapters.`);
    return lines.join('\n');
  }
  entries.forEach((entry) => {
    lines.push(tocLine(`${word} ${entry.id}: ${entry.caption}`, entry.page));
  });
  return lines.join('\n');
};

const buildDeterministicPage = ({ key, project, user, overrides = {} }) => {
  const details = resolveStudentDetails({ project, user, overrides });
  const geoContext = project?.geoContext;
  switch (key) {
    case 'title-page':
      return buildTitlePage(details, geoContext);
    case 'certification':
      return buildCertification(details, geoContext);
    case 'declaration':
      return buildDeclaration(details, geoContext);
    case 'table-of-contents':
      return buildTableOfContents(project);
    case 'list-of-tables':
      return buildTableList(project, 'Table', 'LIST OF TABLES');
    case 'list-of-figures':
      return buildTableList(project, 'Figure', 'LIST OF FIGURES');
    default:
      return null;
  }
};

const detailBlock = (details, geoContext) => [
  `Project topic: ${displayTopic(details.topic, geoContext)}`,
  details.name ? `Student name: ${displayName(details.name)}` : '',
  details.matricNumber ? `Matriculation number: ${details.matricNumber}` : '',
  details.department ? `Department: ${details.department}` : '',
  details.faculty ? `Faculty: ${details.faculty}` : '',
  details.university ? `University: ${details.university}` : '',
  details.degree ? `Degree: ${details.degree}` : '',
  details.monthYear ? `Month and year of submission: ${details.monthYear}` : '',
  details.supervisorName ? `Project supervisor: ${details.supervisorName}` : ''
].filter(Boolean).join('\n');

const chapterSummaryBlock = (project) => {
  const summaries = savedChapters(project)
    // Chapter 1 is already in the anchor below in a cleaner form: its problem,
    // aim, objectives, questions and scope. Repeating it only adds truncation.
    .filter((chapter) => Number(chapter.chapterNumber) > 1)
    .map((chapter) => {
      const text = squash(chapter.summary);
      if (!text) return '';
      return `Chapter ${chapter.chapterNumber} summary: ${cleanSummaryLine(text)}`;
    })
    .filter(Boolean);

  const anchor = formatChapter1SummaryForPrompt(project?.chapter1Summary);
  const overview = squash(project?.outline?.overview);
  return [
    overview ? `Project overview: ${overview}` : '',
    anchor || '',
    ...summaries
  ].filter(Boolean).join('\n');
};

/**
 * Prompt for one AI-written preliminary page. The deterministic pages never
 * reach the model.
 */
const buildPreliminaryPrompt = ({ key, project, user, overrides = {} }) => {
  const details = resolveStudentDetails({ project, user, overrides });
  const geoContext = project?.geoContext;
  const heading = pageHeading(key);
  const header = [
    'Return plain text only. No markdown, no asterisks, and no commentary.',
    `Write only the ${pageLabel(key).toUpperCase()} page of a Nigerian final year project.`,
    `Begin with the heading ${heading} on its own line.`,
    '',
    detailBlock(details, geoContext)
  ];

  const saved = savedChapters(project);
  const evidence = chapterSummaryBlock(project);

  if (key === 'dedication') {
    return [
      ...header,
      '',
      'Dedication rules:',
      '- One short paragraph of 25 to 60 words, written as the student speaking.',
      '- Dedicate the work to God first, then to parents or guardian and family.',
      '- Do not invent personal names, dates, or events that are not supplied above.',
      '- Do not mention the research problem, methodology, or findings.',
      '- End with "Amen." only when the paragraph naturally closes a prayer.'
    ].join('\n');
  }

  if (key === 'acknowledgements') {
    return [
      ...header,
      '',
      'Acknowledgements rules:',
      '- Two or three short paragraphs, 120 to 180 words in total, in the student\'s voice.',
      '- Thank God first, then parents or guardian, then the project supervisor by name when supplied above, then the Head of Department and other lecturers, then friends and colleagues.',
      '- Keep it professional and specific to the department named above.',
      '- Do not introduce the research problem, the methodology, or the findings.',
      '- Do not invent titles, names, or institutions that are not supplied above.'
    ].join('\n');
  }

  if (key === 'abstract') {
    // The abstract must report five specific things. Each is supplied from the
    // chapter that owns it, by section, so the model never has to guess or
    // invent a sample size, an instrument, or a finding.
    const abstractEvidence = buildAbstractEvidence(project);
    // Chapter 1's problem, aim, objectives and questions come from the anchor;
    // Chapters 3, 4 and 5 come from their own named sections.
    const anchor = formatChapter1SummaryForPrompt(project?.chapter1Summary);
    const notes = [anchor, abstractEvidence].filter(Boolean).join('\n\n');
    const has = (number) => saved.some((chapter) => Number(chapter.chapterNumber) === number);
    return [
      ...header,
      '',
      'Abstract rules:',
      '- One paragraph of 200 to 250 words under the ABSTRACT heading.',
      '- Start with "This study assessed" or "This study investigated".',
      '- Every abstract of this kind must contain all of the following, in this order:',
      '  1. the problem statement (from Chapter 1),',
      '  2. the aim and the objectives (from Chapter 1),',
      '  3. the research design and the study area (from Chapter 3),',
      '  4. the population and the sample (from Chapter 3),',
      '  5. the instrument and the method of data analysis (from Chapter 3),',
      '  6. the main findings (from Chapter 4),',
      '  7. the conclusion and one or two recommendations (from Chapter 5).',
      '- Use only the facts supplied below. Do not invent sample sizes, percentages, statistics, or findings that are not in the notes.',
      saved.length
        ? '- The chapter notes below are the student\'s own work. Report their findings faithfully and do not contradict them.'
        : '- The chapters are not saved yet. Write the abstract from the topic and the project overview only, in general terms, without inventing numbers or findings.',
      has(4)
        ? '- State at least one concrete finding from the Chapter 4 notes, keeping its exact figures where given.'
        : '- Chapter 4 is not saved, so do not state findings or figures.',
      has(5)
        ? '- Close with the conclusion and recommendations from the Chapter 5 notes.'
        : '- Chapter 5 is not saved, so write a cautious general conclusion without inventing recommendations.',
      '- If a required element is genuinely absent from the notes below, leave it out rather than inventing it.',
      '- No citations, no reference list, and no subheadings.',
      '',
      notes || evidence || 'No chapter notes are available yet.'
    ].filter(Boolean).join('\n');
  }

  return [
    ...header,
    '',
    `Write the ${pageLabel(key)} page only. Do not write any other page.`,
    evidence || ''
  ].filter(Boolean).join('\n');
};

const preliminaryNote = ({ key, nextLabel, status, caution = '' }) => {
  const label = pageLabel(key);
  const done = status.filter((page) => page.saved).length;
  const step = `Preliminary page ${Math.max(1, pageIndex(key) + 1)} of ${status.length}. ${done} of ${status.length} preliminary pages now saved.`;

  const parts = [step];
  if (caution) parts.push(caution);
  parts.push(
    nextLabel
      ? `${label} is ready. Reply or click 'Proceed to ${nextLabel}' to continue.`
      : `${label} is ready. That completes the preliminary pages.`
  );
  return parts.filter(Boolean).join('\n');
};

const alreadySavedPreliminaryNote = ({ key, nextLabel }) => {
  const label = pageLabel(key);
  if (nextLabel) {
    return [
      `${label} is already saved. If you want changes, ask me to regenerate it.`,
      `Reply or click 'Proceed to ${nextLabel}' to continue.`
    ].join('\n');
  }
  return `${label} is already saved. That completes the preliminary pages. Ask me to regenerate any page you want to change.`;
};

const allPreliminaryDoneMessage = () => 'All nine preliminary pages are already saved. Tell me which one to regenerate, for example "regenerate the abstract".';

const applyPreliminaryPageToProject = (project, key, content) => {
  if (!project || !isPreliminaryKey(key)) return null;
  const cleaned = String(content || '').replace(/\u0000/g, '').trim();
  if (!cleaned) return null;
  if (!Array.isArray(project.preliminaryPages)) project.preliminaryPages = [];
  const entry = {
    key,
    label: pageLabel(key),
    content: cleaned,
    order: pageIndex(key),
    updatedAt: new Date()
  };
  const index = project.preliminaryPages.findIndex((page) => String(page?.key) === key);
  if (index >= 0) project.preliminaryPages[index] = entry;
  else project.preliminaryPages.push(entry);
  return entry;
};

const storedPreliminaryContent = (project, key) => String(
  (project?.preliminaryPages || []).find((page) => String(page?.key) === key)?.content || ''
).trim();

const tidyPreliminaryContent = (value) => stripInstructionLeakage(
  String(value || '').replace(/\r\n/g, '\n')
).replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n').trim();

module.exports = {
  PRELIMINARY_PAGES,
  PAGE_BY_KEY,
  pageLabel,
  pageHeading,
  pageIndex,
  pageSource,
  isPreliminaryKey,
  resolvePageKey,
  resolvePreliminaryIntent,
  savedPreliminaryKeys,
  preliminaryStatus,
  firstUnsavedPage,
  nextPreliminaryFor,
  resolveStudentDetails,
  buildDeterministicPage,
  buildPreliminaryPrompt,
  preliminaryNote,
  alreadySavedPreliminaryNote,
  allPreliminaryDoneMessage,
  applyPreliminaryPageToProject,
  storedPreliminaryContent,
  tidyPreliminaryContent,
  formatMonthYear,
  inferDegree,
  savedChapters,
  captionCount
};
