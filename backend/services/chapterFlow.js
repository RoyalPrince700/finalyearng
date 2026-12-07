const { formatGeoContextForPrompt } = require('../utils/geoContext');
const { ACADEMIC_OUTPUT_RULES, normalizeProjectTopic } = require('./academicIntegrity');

const CHAPTER_TITLES = {
  1: 'Introduction',
  2: 'Literature Review',
  3: 'Methodology',
  4: 'Results and Analysis',
  5: 'Conclusion and Recommendations'
};

const NUMBER_WORDS = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5
};

const chapterNumberToken = (token) => {
  if (token == null) return null;
  const value = String(token).toLowerCase();
  const number = NUMBER_WORDS[value] || Number.parseInt(value, 10);
  if (number >= 1 && number <= 5) return number;
  return null;
};

const normalizeText = (text) => String(text || '')
  .toLowerCase()
  .replace(/[–—]/g, '-')
  .replace(/\s+/g, ' ')
  .trim();

const savedChapterNumbers = (project) => {
  const saved = new Set();
  for (const chapter of project?.chapters || []) {
    const number = Number(chapter?.chapterNumber);
    if (number >= 1 && number <= 5 && String(chapter?.content || '').trim().length >= 40) {
      saved.add(number);
    }
  }
  return saved;
};

const firstUncompleted = (start, end, saved) => {
  const from = Math.max(1, Number(start) || 1);
  const to = Math.min(5, Number(end) || 5);
  for (let number = from; number <= to; number += 1) {
    if (!saved.has(number)) return number;
  }
  return null;
};

const previousAssistantText = (messages) => {
  const list = Array.isArray(messages) ? messages : [];
  for (let index = list.length - 1; index >= 0; index -= 1) {
    if (list[index]?.role === 'assistant') return String(list[index].content || '');
  }
  return '';
};

const isContinuationMessage = (text, messages) => {
  const value = normalizeText(text)
    .replace(/[.!?]+$/g, '')
    .replace(/\s+please$/, '')
    .trim();

  if (/^proceed with chapter (?:[1-5]|one|two|three|four|five)$/.test(value)) return true;
  if (/^(?:please\s+)?(?:continue|next chapter)$/.test(value)) return true;
  if (/^(?:yes|yeah|yep|yup|ok|okay|sure)$/.test(value)) {
    return /proceed with chapter\s+(?:\d|[1-5]|one|two|three|four|five)/i.test(previousAssistantText(messages));
  }
  return false;
};

const isPlanningRequest = (text) => {
  if (!/\b(outline|overview|plan|structure|breakdown|table of contents)\b/.test(text)) return false;
  return !/\b(?:write|draft|compose)\s+(?:me\s+)?(?:the\s+)?chapters?\b/.test(text);
};

const isExplanatory = (text) => /\b(explain|compare|difference|what is|what's|describe|summarise|summarize|outline)\b/.test(text);

const asksToDraft = (text) => /\b(write|draft|generate|create|send|compose|produce|complete|give|make)\b/.test(text);

const rangeBounds = (text) => {
  const match = text.match(/\b(?:chapters?|sections?)\s+(\d+|one|two|three|four|five)\s*(?:to|through|thru|-)\s*(?:(?:chapter|section)\s+)?(\d+|one|two|three|four|five)\b/);
  if (!match) return null;
  const start = chapterNumberToken(match[1]) || Number.parseInt(match[1], 10);
  const end = chapterNumberToken(match[2]) || Number.parseInt(match[2], 10);
  if (!start || !end || start === end) return null;
  if (start > 5 && end > 5) return { unsupported: true };
  const low = Math.max(1, Math.min(start, end));
  const high = Math.min(5, Math.max(start, end));
  if (low >= high) return { unsupported: true };
  return { start: low, end: high };
};

const listedChapters = (text) => {
  const chapters = new Set();
  const mentions = text.matchAll(/\b(?:chapter|section)\s+([1-5]|one|two|three|four|five)\b/g);
  for (const mention of mentions) {
    const number = chapterNumberToken(mention[1]);
    if (number) chapters.add(number);
  }

  const list = text.match(/\b(?:chapters?|sections?)\s+((?:[1-5]|one|two|three|four|five)(?:\s*(?:,|and)\s*(?:[1-5]|one|two|three|four|five))+)/);
  if (list) {
    const tokens = list[1].match(/\b([1-5]|one|two|three|four|five)\b/g) || [];
    tokens.forEach((token) => {
      const number = chapterNumberToken(token);
      if (number) chapters.add(number);
    });
  }

  return [...chapters].sort((left, right) => left - right);
};

const asksForWholeProject = (text) => {
  if (/\btopic\b/.test(text)) return false;
  if (/\b(?:write|draft|generate|create|compose|produce)\s+all\s+(?:the\s+)?(?:five\s+)?chapters\b/.test(text)) return true;
  return /\b(?:write|draft|generate|create|compose|produce)\s+(?:me\s+)?(?:a\s+|the\s+|my\s+)?(?:full\s+|entire\s+|whole\s+|complete\s+)?(?:project|thesis|dissertation)\b/.test(text);
};

/**
 * Decide whether a chat message should become a single chapter generation.
 * Ranges and "write the full project" stay here so the model never sees them.
 * @returns {{type:'continue'|'range'|'single', start?:number, end?:number, chapter?:number}|null}
 */
const resolveChapterIntent = (text, messages = []) => {
  const normalized = normalizeText(text);
  if (!normalized) return null;
  if (isContinuationMessage(normalized, messages)) {
    return { type: 'continue', start: 1, end: 5 };
  }
  if (isPlanningRequest(normalized)) return null;

  const range = rangeBounds(normalized);
  if (range?.unsupported) return { type: 'unsupported' };
  if (range && (asksToDraft(normalized) || !isExplanatory(normalized))) {
    return { type: 'range', start: range.start, end: range.end };
  }

  if (asksForWholeProject(normalized)) {
    return { type: 'range', start: 1, end: 5 };
  }

  const listed = listedChapters(normalized);
  if (listed.length >= 2 && (asksToDraft(normalized) || !isExplanatory(normalized))) {
    return { type: 'range', start: listed[0], end: listed[listed.length - 1] };
  }

  const single = normalized.match(/\b(?:write|generate|create|send|draft|compose|produce|make)\s+(?:me\s+)?(?:the\s+)?(?:chapter|section)\s+([1-5]|one|two|three|four|five)\b/)
    || normalized.match(/\bgive me\s+(?:the\s+)?(?:chapter|section)\s+([1-5]|one|two|three|four|five)\b/);
  if (!single) return null;
  const chapter = chapterNumberToken(single[1]);
  if (!chapter) return null;
  return { type: 'single', chapter };
};

const selectChapter = (intent, project) => {
  if (!intent) return null;
  const saved = savedChapterNumbers(project);
  if (intent.type === 'single') {
    return { chapterNumber: intent.chapter, saved };
  }
  return {
    chapterNumber: firstUncompleted(intent.start, intent.end, saved),
    saved,
    start: intent.start,
    end: intent.end
  };
};

const continuationFor = (chapterNumber, saved) => {
  const nextChapter = firstUncompleted(chapterNumber + 1, 5, saved);
  const continuationLabel = nextChapter ? `Proceed with Chapter ${nextChapter}` : null;
  const note = nextChapter
    ? `Chapter ${chapterNumber} is ready. Reply or click 'Proceed with Chapter ${nextChapter}' to continue.`
    : `Chapter ${chapterNumber} is ready. That completes the five-chapter draft.`;
  return { nextChapter, continuationLabel, note };
};

const alreadyDoneMessage = (intent) => {
  if (intent?.type === 'range' && intent.start && intent.end) {
    return `Chapters ${intent.start} to ${intent.end} are already saved. I write one chapter at a time, so I will not generate them again. Tell me the single chapter you want revised.`;
  }
  return 'All five chapters are already saved. Tell me the single chapter you want revised.';
};

const missingTopicMessage = () =>
  'Add your project topic under Current Project Topic before I draft a chapter. On desktop that is in the left sidebar. On mobile it is in the menu. Once the topic is saved, ask again and I will write only the next chapter.';

const wordList = (text) => String(text || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);

const clampWords = (text, maxWords) => wordList(text).slice(0, maxWords).join(' ');

const fitText = (text, maxWords, maxChars) => clampWords(text, maxWords).slice(0, maxChars);

const isHeadingLine = (line) => {
  const value = String(line || '').trim();
  if (!value || value.length > 140) return false;
  if (/^references\b/i.test(value)) return true;
  if (/^chapter\s+(one|two|three|four|five|\d+)\b/i.test(value)) return true;
  return /^(\d+(\.\d+)*)\s+[A-Za-z]/.test(value);
};

const extractLabeledSectionLines = (content, labelPattern) => {
  const lines = String(content || '').split(/\r?\n/);
  let start = -1;
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index].trim();
    if (line.length > 140 || !labelPattern.test(line)) continue;
    if (isHeadingLine(line) || labelPattern.test(line)) {
      start = index + 1;
      break;
    }
  }
  if (start < 0) return [];

  const body = [];
  for (let index = start; index < lines.length; index += 1) {
    const line = lines[index].trim();
    if (!line) continue;
    if (isHeadingLine(line)) break;
    body.push(line);
  }
  return body;
};

const extractLabeledSection = (content, labelPattern) =>
  extractLabeledSectionLines(content, labelPattern).join(' ').replace(/\s+/g, ' ').trim();

const stripListMarker = (text) => String(text || '')
  .replace(/^(?:[-*•]|\(?\d+\)?[.)]|[ivxlcdm]+[.)]|[a-z][.)])\s+/i, '')
  .trim();

const extractListItems = (text, { maxItems = 8, maxWords = 80, maxChars = 400 } = {}) => {
  const raw = String(text || '').replace(/\s+/g, ' ').trim();
  if (!raw) return [];

  const numbered = raw
    .split(/(?:(?:^|\s)(?:\(?\d+\)?[.)]|[ivxlcdm]+[.)]|[a-z][.)]|[-*•]))\s+/i)
    .map((part) => stripListMarker(part))
    .filter(Boolean);

  const source = numbered.length > 1 ? numbered : [stripListMarker(raw) || raw];
  const items = source
    .map((item) => fitText(item, maxWords, maxChars))
    .filter(Boolean);

  return items.slice(0, maxItems);
};

const extractAimSentence = (text) => {
  const value = String(text || '');
  const match = value.match(/\b(?:the\s+)?(?:main\s+)?aim\s+of\s+(?:this|the)\s+stud(?:y|ies)\s+is\b[^.?!]*[.?!]?/i)
    || value.match(/\b(?:this|the)\s+stud(?:y|ies)\s+(?:aims|seeks|intends)\s+to\b[^.?!]*[.?!]?/i)
    || value.match(/\bthe\s+purpose\s+of\s+(?:this|the)\s+stud(?:y|ies)\s+is\b[^.?!]*[.?!]?/i);
  return match?.[0] ? fitText(match[0], 70, 600) : '';
};

const extractAimText = (content) => {
  const aimOnly = extractLabeledSection(
    content,
    /(?:^|\b)(?:\d+(?:\.\d+)*\s+)?(?:the\s+)?aim\s+of\s+the\s+study\b(?!\s+and\s+objectives)/i
  );
  if (aimOnly && !/\bobjectives?\b/i.test(aimOnly)) {
    return fitText(aimOnly, 70, 600);
  }

  const combined = extractLabeledSection(
    content,
    /aim\s+and\s+objectives|objectives?\s+of\s+the\s+study|purpose\s+of\s+the\s+study/i
  );
  if (!combined) return aimOnly ? extractAimSentence(aimOnly) || fitText(aimOnly.split(/\bobjectives?\b/i)[0], 70, 600) : '';

  const fromSentence = extractAimSentence(combined);
  if (fromSentence) return fromSentence;

  const beforeObjectives = combined.split(/\bspecific\s+objectives?\b|\bthe\s+objectives?\b|\bobjectives?\s*(?:are|include|:)/i)[0];
  return fitText(beforeObjectives || '', 70, 600);
};

const hasChapter1SummaryContent = (summary) => {
  if (!summary || typeof summary !== 'object') return false;
  return Boolean(
    String(summary.problemSummary || '').trim()
    || String(summary.aim || '').trim()
    || (Array.isArray(summary.objectives) && summary.objectives.some((item) => String(item || '').trim()))
    || (Array.isArray(summary.researchQuestions) && summary.researchQuestions.some((item) => String(item || '').trim()))
    || (Array.isArray(summary.hypotheses) && summary.hypotheses.some((item) => String(item || '').trim()))
    || String(summary.scopeAndPopulation || '').trim()
  );
};

const extractChapter1Summary = (content) => {
  const withoutReferences = String(content || '').split(/\n\s*references\b/i)[0];
  const problemSummary = fitText(
    extractLabeledSection(withoutReferences, /statement\s+of\s+the\s+problem|problem\s+statement/i),
    140,
    1200
  );
  const aim = extractAimText(withoutReferences);
  const objectivesText = extractLabeledSection(
    withoutReferences,
    /(?:specific\s+)?objectives?(?:\s+of\s+the\s+study)?|aim\s+and\s+objectives/i
  );
  const researchQuestionsText = extractLabeledSection(
    withoutReferences,
    /research\s+questions?/i
  );
  const hypothesesText = extractLabeledSection(
    withoutReferences,
    /research\s+hypothes[ie]s|hypothes[ie]s\s+of\s+the\s+study|\bhypothes[ie]s\b/i
  );
  const scopeText = extractLabeledSection(
    withoutReferences,
    /scope\s+(?:and\s+limitations\s+)?of\s+the\s+study|scope\s+and\s+population|delimitation/i
  );
  const populationText = extractLabeledSection(
    withoutReferences,
    /population\s+of\s+the\s+study|study\s+population|target\s+population/i
  );
  const scopeAndPopulation = fitText(
    [scopeText, populationText].filter(Boolean).join(' '),
    120,
    1000
  );

  const anchorItems = (text) => extractListItems(text, { maxItems: 8, maxWords: 160, maxChars: 1000 });
  let objectives = anchorItems(objectivesText).filter((item) => {
    if (aim && fitText(item, 70, 600) === aim) return false;
    if (/^(?:the\s+)?(?:main\s+)?aim\b/i.test(item)) return false;
    if (/^(?:the\s+)?specific\s+objectives?\s+(?:are|include|of\b|:)/i.test(item)) return false;
    return true;
  });

  return {
    problemSummary,
    aim,
    objectives,
    researchQuestions: anchorItems(researchQuestionsText),
    hypotheses: anchorItems(hypothesesText),
    scopeAndPopulation
  };
};

const formatChapter1SummaryForPrompt = (summary) => {
  if (!hasChapter1SummaryContent(summary)) return '';

  const lines = ['Chapter 1 anchor (keep later chapters aligned to this):'];
  if (summary.problemSummary) {
    lines.push('', 'Problem summary:', summary.problemSummary);
  }
  if (summary.aim) {
    lines.push('', 'Aim:', summary.aim);
  }
  if (Array.isArray(summary.objectives) && summary.objectives.length) {
    lines.push('', 'Objectives:');
    summary.objectives.forEach((item, index) => {
      lines.push(`${index + 1}. ${item}`);
    });
  }
  if (Array.isArray(summary.researchQuestions) && summary.researchQuestions.length) {
    lines.push('', 'Research questions:');
    summary.researchQuestions.forEach((item, index) => {
      lines.push(`${index + 1}. ${item}`);
    });
  }
  if (Array.isArray(summary.hypotheses) && summary.hypotheses.length) {
    lines.push('', 'Hypotheses:');
    summary.hypotheses.forEach((item, index) => {
      lines.push(`${index + 1}. ${item}`);
    });
  }
  if (summary.scopeAndPopulation) {
    lines.push('', 'Scope and population:', summary.scopeAndPopulation);
  }
  return lines.join('\n');
};

const applyChapter1SummaryToProject = (project, content) => {
  if (!project) return null;
  const summary = extractChapter1Summary(content);
  project.chapter1Summary = summary;
  return summary;
};

const firstBodyParagraph = (content) => {
  const blocks = String(content || '').split(/\n\s*\n/);
  for (const block of blocks) {
    const text = block.replace(/\s+/g, ' ').trim();
    if (!text || isHeadingLine(text) || /^references\b/i.test(text)) continue;
    if (wordList(text).length >= 25) return text;
  }
  return '';
};

const extractChapterSummary = (content) => {
  const withoutReferences = String(content || '').split(/\n\s*references\b/i)[0];
  const opening = clampWords(firstBodyParagraph(withoutReferences), 55);
  const objectives = clampWords(extractLabeledSection(withoutReferences, /objectives/i), 45);
  const questions = clampWords(extractLabeledSection(withoutReferences, /research questions/i), 30);
  const conclusion = clampWords(extractLabeledSection(withoutReferences, /conclusion/i), 40);
  const summary = [opening, objectives, questions, conclusion].filter(Boolean).join(' ');
  if (wordList(summary).length < 40) return '';
  return fitText(summary, 150, 1600);
};

const chapterOneBrief = (chapters) => {
  const chapter = (chapters || []).find((item) => Number(item?.chapterNumber) === 1);
  if (!chapter) return { objectives: '', researchQuestions: '' };
  return {
    objectives: chapter.objectives || fitText(extractLabeledSection(chapter.content, /objectives/i), 120, 1000),
    researchQuestions: chapter.researchQuestions || fitText(extractLabeledSection(chapter.content, /research questions/i), 80, 800)
  };
};

const earlierChapterSummaries = (chapters, beforeNumber) => (chapters || [])
  .filter((chapter) => Number(chapter?.chapterNumber) > 0 && Number(chapter.chapterNumber) < beforeNumber)
  .filter((chapter) => chapter.summary || chapter.content)
  .sort((left, right) => left.chapterNumber - right.chapterNumber)
  .map((chapter) => {
    const summary = chapter.summary || extractChapterSummary(chapter.content);
    return `Chapter ${chapter.chapterNumber}: ${summary}`;
  });

const buildChapterUserPrompt = ({
  topic,
  department,
  domain = '',
  geoContext,
  chapter1Summary,
  surveyResultsSummary = '',
  chapterNumber,
  chapters = [],
  alignmentRule = ''
}) => {
  const brief = chapterOneBrief(chapters);
  const summaries = earlierChapterSummaries(chapters, chapterNumber);
  const title = CHAPTER_TITLES[chapterNumber] || `Chapter ${chapterNumber}`;
  const domainLabel = String(domain || '').trim();
  const geoBlock = formatGeoContextForPrompt(geoContext);
  const blueprint = formatChapter1SummaryForPrompt(chapter1Summary)
    || formatChapter1SummaryForPrompt(
      Number(chapterNumber) > 1 && (brief.objectives || brief.researchQuestions)
        ? {
          objectives: brief.objectives ? extractListItems(brief.objectives) : [],
          researchQuestions: brief.researchQuestions ? extractListItems(brief.researchQuestions) : []
        }
        : null
    );

  const lines = [
    `Project topic: ${normalizeProjectTopic(topic, geoContext)}`,
    `Department: ${department}`
  ];

  if (domainLabel) {
    lines.push(`Domain: ${domainLabel}`);
  }

  if (geoBlock) {
    lines.push('', geoBlock);
  }

  if (alignmentRule) {
    lines.push('', alignmentRule);
  }

  if (blueprint) {
    lines.push('', blueprint);
  } else {
    if (brief.objectives) {
      lines.push('', 'Chapter 1 objectives:', brief.objectives);
    }
    if (brief.researchQuestions) {
      lines.push('', 'Chapter 1 research questions:', brief.researchQuestions);
    }
  }

  if (summaries.length) {
    lines.push('', 'Summaries of completed chapters:', ...summaries);
  }

  if (Number(chapterNumber) === 4 && String(surveyResultsSummary || '').trim()) {
    lines.push('', String(surveyResultsSummary).trim());
  }

  lines.push(
    '',
    `Instruction: Write only Chapter ${chapterNumber}: ${title}.`,
    'Do not write any other chapter.',
    blueprint
      ? 'Stay consistent with the project topic, department, domain, the study area listed above, and the Chapter 1 anchor (problem, aim, objectives, research questions, hypotheses, and scope) when they are included above.'
      : 'Stay consistent with the project topic, department, domain, and Chapter 1 objectives and research questions when they are included above.',
    geoBlock
      ? 'Keep the study setting, population, and local references inside the study area listed above. Never drift to unrelated states or institutions.'
      : 'Keep the study setting and local references consistent with the project topic; do not invent unrelated Nigerian states or institutions.',
    Number(chapterNumber) === 4 && String(surveyResultsSummary || '').trim()
      ? 'When live questionnaire results are included above, report those real counts and percentages in Chapter 4. Do not invent conflicting figures.'
      : '',
    Number(chapterNumber) === 3
      ? [
        'If this study collects primary data with a questionnaire or survey, write the full instrument in plain text so each question and its options can be copied into a live form.',
        'Place the block after the instrument description and before Validity. Do not use markdown, bullets, or asterisks.',
        'QUESTIONNAIRE ITEMS',
        'Section A: Demographics',
        '1. Question text here',
        'Options: First choice | Second choice | Third choice',
        'Section B: exact objective text',
        '1. Question text here',
        'Options: Strongly Disagree | Disagree | Neutral | Agree | Strongly Agree',
        'Section A has 3 to 5 demographic items tied to the study population.',
        'Add one later section for each Chapter 1 objective, in the same order, with 3 or 4 items in each section.',
        'Title each of those sections with the exact objective sentence from the Chapter 1 anchor. Do not shorten or rewrite the objective.',
        'Every closed question has its own Options line. Separate options with a vertical bar.',
        'If the project does not use a questionnaire (software build, laboratory experiment, or secondary data only), write only these two lines and do not invent survey items:',
        'QUESTIONNAIRE ITEMS',
        'None'
      ].join('\n')
      : '',
    'End with a References section.',
    ACADEMIC_OUTPUT_RULES
  );
  return lines.filter(Boolean).join('\n');
};

const isChapterDraftMessage = (content) => {
  const text = String(content || '');
  if (/click 'Proceed with Chapter [1-5]' to continue\./.test(text)) return true;
  return text.length > 900 && /\breferences\b/i.test(text);
};

const compactMessagesForModel = (messages) => {
  const list = (Array.isArray(messages) ? messages : [])
    .filter((message) => message && (message.role === 'user' || message.role === 'assistant') && message.content);

  const hasChapterDraft = list.some((message) => message.role === 'assistant' && isChapterDraftMessage(message.content));
  if (hasChapterDraft) {
    const latestUser = [...list].reverse().find((message) => message.role === 'user');
    if (!latestUser) return [];
    return [{ role: 'user', content: String(latestUser.content).slice(0, 500) }];
  }

  return list.slice(-4).map((message) => ({
    role: message.role,
    content: String(message.content).slice(0, 500)
  }));
};

const backfillStoredBriefs = (project) => {
  let changed = false;
  for (const chapter of project?.chapters || []) {
    if (!String(chapter?.content || '').trim()) continue;
    if (!chapter.summary) {
      const summary = extractChapterSummary(chapter.content);
      if (summary) {
        chapter.summary = summary;
        changed = true;
      }
    }
    if (Number(chapter.chapterNumber) !== 1) continue;
    if (!chapter.objectives) {
      const objectives = fitText(extractLabeledSection(chapter.content, /objectives/i), 120, 1000);
      if (objectives) {
        chapter.objectives = objectives;
        changed = true;
      }
    }
    if (!chapter.researchQuestions) {
      const researchQuestions = fitText(extractLabeledSection(chapter.content, /research questions/i), 80, 800);
      if (researchQuestions) {
        chapter.researchQuestions = researchQuestions;
        changed = true;
      }
    }
    const summary = extractChapter1Summary(chapter.content);
    const stored = project.chapter1Summary || {};
    const missingObjectives = !(stored.objectives || []).some((item) => String(item || '').trim())
      && summary.objectives.length > 0;
    const missingHypotheses = !(stored.hypotheses || []).some((item) => String(item || '').trim())
      && summary.hypotheses.length > 0;
    const missingQuestions = !(stored.researchQuestions || []).some((item) => String(item || '').trim())
      && summary.researchQuestions.length > 0;
    if (!hasChapter1SummaryContent(stored) || missingObjectives || missingHypotheses || missingQuestions) {
      applyChapter1SummaryToProject(project, chapter.content);
      changed = true;
    }
  }
  return changed;
};

const numberedAnchor = (items) => (Array.isArray(items) ? items : [])
  .map((item) => String(item || '').trim())
  .filter(Boolean)
  .map((item, index) => `${index + 1}. ${item}`)
  .join('\n')
  .slice(0, 4000);

const applyChapterToProject = (project, chapterNumber, content, brief = {}) => {
  const title = `Chapter ${chapterNumber}: ${CHAPTER_TITLES[chapterNumber] || `Chapter ${chapterNumber}`}`;
  const wordCount = wordList(content).length;
  const summary = fitText(brief.summary || extractChapterSummary(content), 150, 1600);
  const existing = (project.chapters || []).find((chapter) => chapter.chapterNumber === chapterNumber);
  const chapter1Summary = chapterNumber === 1 ? applyChapter1SummaryToProject(project, content) : null;
  const objectives = chapterNumber === 1
    ? (numberedAnchor(chapter1Summary?.objectives) || fitText(brief.objectives || extractLabeledSection(content, /objectives/i), 120, 1000))
    : '';
  const researchQuestions = chapterNumber === 1
    ? (numberedAnchor(chapter1Summary?.researchQuestions) || fitText(brief.researchQuestions || extractLabeledSection(content, /research questions/i), 80, 800))
    : '';
  const hypotheses = chapterNumber === 1 ? numberedAnchor(chapter1Summary?.hypotheses) : '';

  if (existing) {
    existing.title = existing.title || title;
    existing.content = content;
    existing.wordCount = wordCount;
    existing.summary = summary;
    if (chapterNumber === 1) {
      existing.objectives = objectives;
      existing.researchQuestions = researchQuestions;
      existing.hypotheses = hypotheses;
    }
    existing.lastModified = new Date();
  } else {
    project.chapters.push({
      chapterNumber,
      title,
      content,
      wordCount,
      summary,
      objectives,
      researchQuestions,
      hypotheses,
      lastModified: new Date()
    });
  }

  const plan = project.outline?.chapters?.find((chapter) => chapter.chapterNumber === chapterNumber);
  if (plan) plan.status = 'completed';
  if (project.status === 'draft') project.status = 'in-progress';
  if (typeof project.calculateTotalWordCount === 'function') {
    project.calculateTotalWordCount();
  }
};

const CHAPTER_NAME_PATTERNS = [
  [1, /\bintroduction\b/],
  [2, /\bliterature review\b/],
  [3, /\b(?:research )?methodology\b|\bresearch design\b/],
  [4, /\bresults and (?:analysis|discussion)\b|\bdata analysis\b|\bpresentation of (?:data|results)\b/],
  [5, /\bconclusion and recommendations\b|\brecommendations\b/]
];

/**
 * Which saved chapter an edit request refers to.
 * An explicit chapter number wins, then a chapter name, then the chapter open in the editor.
 */
const resolveEditChapter = (text, fallback) => {
  const normalized = normalizeText(text);
  const listed = listedChapters(normalized);
  if (listed.length) return listed[0];
  for (const [chapter, pattern] of CHAPTER_NAME_PATTERNS) {
    if (pattern.test(normalized)) return chapter;
  }
  const hinted = Number(fallback);
  if (hinted >= 1 && hinted <= 5) return hinted;
  return null;
};

const excerptForEdit = (content, instruction, maxChars = 16000) => {
  const text = String(content || '').replace(/\u0000/g, '');
  if (text.length <= maxChars) return { text, trimmed: false };
  const stop = new Set([
    'chapter', 'please', 'rewrite', 'update', 'change', 'about', 'their', 'there',
    'which', 'would', 'could', 'should', 'introduction', 'literature', 'review', 'methodology'
  ]);
  const words = String(instruction || '').toLowerCase().match(/\b[a-z]{5,}\b/g) || [];
  let index = -1;
  for (const word of words) {
    if (stop.has(word)) continue;
    const at = text.toLowerCase().indexOf(word);
    if (at >= 0) {
      index = at;
      break;
    }
  }
  const start = index < 0 ? 0 : Math.max(0, index - Math.floor(maxChars / 3));
  return { text: text.slice(start, start + maxChars), trimmed: true };
};

const escapeRegExp = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const replacePassage = (content, find, replace) => {
  const exact = content.indexOf(find);
  if (exact >= 0) {
    return content.slice(0, exact) + replace + content.slice(exact + find.length);
  }
  const parts = find.trim().split(/\s+/).filter(Boolean);
  if (parts.length < 4) return null;
  const regex = new RegExp(parts.map(escapeRegExp).join('\\s+'));
  const match = content.match(regex);
  if (!match || match.index == null) return null;
  return content.slice(0, match.index) + replace + content.slice(match.index + match[0].length);
};

/**
 * Apply model edits onto the student's chapter. Unmatched passages are left unchanged.
 */
const applyChapterReplacements = (content, replacements) => {
  let next = String(content || '');
  let applied = 0;
  const missed = [];
  const items = Array.isArray(replacements) ? replacements : [];
  for (const item of items) {
    const find = String(item?.find || '').trim();
    const replace = String(item?.replace ?? '');
    if (find.length < 20) continue;
    if (find === replace.trim()) continue;
    const updated = replacePassage(next, find, replace);
    if (updated == null) {
      missed.push(find.slice(0, 80));
      continue;
    }
    next = updated;
    applied += 1;
  }
  return { content: next, applied, missed };
};

const parseRevisePayload = (text) => {
  const cleaned = String(text || '').replace(/```json|```/gi, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end <= start) {
    throw new Error('AI did not return a chapter edit');
  }
  const parsed = JSON.parse(cleaned.slice(start, end + 1));
  const note = String(parsed.note || parsed.summary || '').replace(/\s+/g, ' ').trim().slice(0, 600);
  const replacements = (Array.isArray(parsed.replacements) ? parsed.replacements : [])
    .slice(0, 6)
    .map((item) => ({
      find: String(item?.find || '').trim().slice(0, 4000),
      replace: String(item?.replace ?? '').slice(0, 6000)
    }))
    .filter((item) => item.find.length >= 20);
  return { note, replacements };
};

module.exports = {
  CHAPTER_TITLES,
  savedChapterNumbers,
  firstUncompleted,
  resolveChapterIntent,
  selectChapter,
  continuationFor,
  alreadyDoneMessage,
  missingTopicMessage,
  applyChapterToProject,
  applyChapter1SummaryToProject,
  extractChapterSummary,
  extractChapter1Summary,
  extractLabeledSection,
  extractListItems,
  formatChapter1SummaryForPrompt,
  hasChapter1SummaryContent,
  chapterOneBrief,
  earlierChapterSummaries,
  buildChapterUserPrompt,
  compactMessagesForModel,
  backfillStoredBriefs,
  wordList,
  fitText,
  normalizeText,
  isPlanningRequest,
  resolveEditChapter,
  excerptForEdit,
  applyChapterReplacements,
  parseRevisePayload
};
