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

/**
 * Drop a dangling final clause, e.g. "...sampling. 3.5 Instrument for Data
 * Collection A structured questionnaire titled". A summary that stops in the
 * middle of a clause reads as broken text in the prompt, so the incomplete tail
 * is removed when there is already a complete sentence to end on. A long tail is
 * left alone: it is more likely real content than a leftover fragment.
 */
const sentenceTrim = (text, maxTail = 160) => {
  const value = String(text || '').trim();
  if (!value || /[.!?]$/.test(value)) return value;
  const lastStop = Math.max(
    value.lastIndexOf('. '),
    value.lastIndexOf('? '),
    value.lastIndexOf('! ')
  );
  if (lastStop < 0) return value;
  const tail = value.slice(lastStop + 1).trim();
  if (tail.length >= maxTail) return value;
  const head = value.slice(0, lastStop + 1).trim();
  return head.length >= 40 ? head : value;
};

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
  // The opening paragraph is cut at a sentence end: clamping it to a word count
  // is what stored "A structured questionnaire titled" as a whole summary line.
  const opening = sentenceTrim(clampWords(firstBodyParagraph(withoutReferences), 55));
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

const earlierChapterSummaries = (chapters, beforeNumber, options = {}) => (chapters || [])
  .filter((chapter) => Number(chapter?.chapterNumber) > 0 && Number(chapter.chapterNumber) < beforeNumber)
  // Chapter 1 is already supplied as the anchor in a cleaner form, so repeating
  // it as a truncated summary only wastes the window and adds a broken sentence.
  .filter((chapter) => !(options.skipChapterOne && Number(chapter.chapterNumber) === 1))
  .filter((chapter) => chapter.summary || chapter.content)
  .sort((left, right) => left.chapterNumber - right.chapterNumber)
  .map((chapter) => {
    const summary = String(chapter.summary || extractChapterSummary(chapter.content) || '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!summary) return '';
    // Cut at a sentence end: a fixed word limit used to leave "... despite".
    return `Chapter ${chapter.chapterNumber}: ${cleanSummaryLine(summary)}`;
  })
  .filter(Boolean);

/* ------------------------------------------------------------------------- */
/* Does a message point AT another chapter, or merely REFERENCE it?           */
/* ------------------------------------------------------------------------- */

/**
 * A message on the Chapter 3 page can name Chapter 1 for two very different
 * reasons:
 *
 *   "rewrite chapter 1"                      -> that chapter is the target
 *   "use my chapter 1 objectives to ..."     -> Chapter 1 is only evidence
 *
 * The first must still be refused (this page writes one chapter), the second
 * must go through, with the other chapter supplied as context. Words alone
 * cannot always decide, so the rule is:
 *   1. "this chapter" / "here" means the page's chapter is the target;
 *   2. a write verb attached to a chapter number ("rewrite chapter 2",
 *      "in chapter 2 tighten ...") makes that chapter the target;
 *   3. vocabulary from Chapter 1's own sections (objectives, aim, research
 *      questions, hypotheses, align, based on ...) makes it evidence;
 *   4. anything else stays ambiguous, and the caller still asks.
 */
const CHAPTER_MENTION_PATTERN = /\b(?:chapter|chap|ch)\.?\s+(?:number\s+)?([1-5]|one|two|three|four|five)\b/gi;

const CHAPTER_WORD_NUMBERS = { one: 1, two: 2, three: 3, four: 4, five: 5 };

const thisChapterCue = /\b(?:this|the|current)\s+chapter\b|\bthis\s+section\b|\bhere\b|\bon\s+this\s+page\b/i;

const referenceCue = /\b(?:objectives?|aim|research\s+questions?|hypothes[ei]s|scope|significance|align|aligned|aligning|match|matching|consistent|consistency|context|based\s+on|according\s+to|refer(?:ring)?\s+to|reference|reflect|tailor(?:ed)?|consider|follow|guided\s+by|in\s+line\s+with|use|using|from)\b/i;

const writeVerbCue = /\b(?:rewrite|redraft|write|edit|change|update|revise|fix|correct|expand|shorten|tighten|trim|replace|remove|add|insert|improve|polish|restructure|reorgani[sz]e|delete)\b/i;

const chapterNumbersIn = (text) => {
  const found = [];
  for (const match of String(text || '').matchAll(CHAPTER_MENTION_PATTERN)) {
    const token = String(match[1] || '').toLowerCase();
    const number = CHAPTER_WORD_NUMBERS[token] || Number(token);
    if (number >= 1 && number <= 5 && !found.includes(number)) found.push(number);
  }
  return found;
};

/** Is a write verb aimed straight at chapter N? ("rewrite chapter 2", "in chapter 2, tighten ...") */
const writeVerbAimedAt = (text, number) => {
  const raw = String(text || '');
  const word = Object.keys(CHAPTER_WORD_NUMBERS).find((token) => CHAPTER_WORD_NUMBERS[token] === number);
  const named = new RegExp(`\\b(?:chapter|chap|ch)\\.?\\s+(?:number\\s+)?(?:${number}|${word})\\b`, 'i');
  const match = named.exec(raw);
  if (!match) return false;

  const before = raw.slice(0, match.index).slice(-48);
  const after = raw.slice(match.index + match[0].length).slice(0, 18);

  // "Based on chapter 1, tighten 3.4": the framing word marks Chapter 1 as
  // evidence, and the verb that follows belongs to the chapter being edited.
  if (referenceCue.test(before)) return false;

  // "rewrite chapter 2" (verb first) or "in chapter 2, tighten..." (verb next).
  return writeVerbCue.test(before) || writeVerbCue.test(after);
};

/**
 * Classify the chapter numbers a message names.
 *   target     - the chapter the student wants written (may not be this page's)
 *   referenced - chapters quoted only as evidence
 *   ambiguous  - mentions that could be either; the caller should ask
 */
const chapterMentionIntent = (text, currentChapter) => {
  const mentioned = chapterNumbersIn(text);
  const current = Number(currentChapter) || 0;
  const others = mentioned.filter((number) => number !== current);

  if (!others.length) {
    return { target: current || null, referenced: [], ambiguous: [] };
  }

  if (thisChapterCue.test(String(text || ''))) {
    return { target: current || null, referenced: others, ambiguous: [] };
  }

  const aimed = others.filter((number) => writeVerbAimedAt(text, number));
  if (aimed.length) {
    return {
      target: aimed[0],
      referenced: others.filter((number) => number !== aimed[0]),
      ambiguous: []
    };
  }

  if (referenceCue.test(String(text || ''))) {
    return { target: current || null, referenced: others, ambiguous: [] };
  }

  return { target: null, referenced: [], ambiguous: others };
};

/**
 * One summary line, cut at a sentence end rather than mid-word or mid-sentence.
 * A hard character cut is what turned "despite the emphasis..." into a fragment
 * and "A structured questionnaire titled" into a dangling clause.
 */
const cleanSummaryLine = (text, maxWords = 110, maxChars = 900) => {
  const full = String(text || '').replace(/\s+/g, ' ').trim();
  if (!full) return '';
  const words = full.split(' ').filter(Boolean);
  if (words.length <= maxWords && full.length <= maxChars) return sentenceTrim(full);

  // Add whole sentences while both budgets allow, so the result never ends on a
  // half sentence. A sentence that alone exceeds the budget falls through to a
  // word-boundary cut instead.
  const sentences = full.match(/[^.!?]*[.!?]+/g) || [];
  let out = '';
  for (const sentence of sentences) {
    const next = `${out} ${sentence}`.trim();
    if (next.length > maxChars) break;
    if (next.split(' ').filter(Boolean).length > maxWords) break;
    out = next;
  }
  if (out.length >= Math.min(200, Math.floor(maxChars / 3))) return out;

  const slice = words.slice(0, maxWords).join(' ').slice(0, maxChars);
  const lastSpace = slice.lastIndexOf(' ');
  return sentenceTrim(lastSpace > 0 ? slice.slice(0, lastSpace) : slice);
};

/**
 * Every section whose heading matches, joined. Unlike extractLabeledSection,
 * which stops at the first match, this collects all of them, so Chapter 4's
 * findings are picked up whether they are under "Presentation of Results",
 * "Answer to Research Question One", or "Discussion of Findings".
 */
const extractMatchingSections = (content, labelPattern) => {
  const lines = String(content || '').split(/\r?\n/);
  const picked = [];
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index].trim();
    if (!line || !isHeadingLine(line) || !labelPattern.test(line)) continue;
    for (let next = index + 1; next < lines.length; next += 1) {
      const body = lines[next].trim();
      if (!body) continue;
      if (isHeadingLine(body)) break;
      picked.push(body);
    }
  }
  return picked.join(' ').replace(/\s+/g, ' ').trim();
};

/**
 * The sections an abstract is required to report, chapter by chapter. This is
 * deliberately targeted rather than a flat summary: a methodology chapter
 * summarised as "opening paragraph + objectives + conclusion" never yields the
 * sample size, the instrument, or the method of analysis, which is exactly what
 * the abstract must state.
 */
const ABSTRACT_SECTIONS = {
  3: [
    ['Research design', /\bdesign\b/i],
    ['Study area', /\b(?:area\s+of\s+the\s+study|study\s+area|scope)\b/i],
    ['Population', /\bpopulation\b/i],
    ['Sample', /\bsampl/i],
    ['Instrument', /\binstrument\b/i],
    ['Data analysis', /\banalysis\b/i]
  ],
  4: [
    ['Findings', /\b(?:findings?|results?|answer\s+to\s+research\s+question)\b/i]
  ],
  5: [
    ['Summary of findings', /\bsummary\b/i],
    ['Conclusion', /\bconclusion\b/i],
    ['Recommendations', /\brecommendation/i]
  ]
};

/**
 * What the abstract needs from Chapters 2-5, in the order an abstract reports it.
 * Chapter 1 is handled by the anchor, which already carries the problem, aim,
 * objectives and research questions verbatim.
 */
const buildAbstractEvidence = (project) => {
  const blocks = [];

  // Import order is arbitrary (a student can paste Chapter 5 first), but an
  // abstract reports the chapters in order, so sort before reading.
  const chapters = [...(project?.chapters || [])].sort(
    (left, right) => Number(left?.chapterNumber) - Number(right?.chapterNumber)
  );

  for (const chapter of chapters) {
    const number = Number(chapter?.chapterNumber);
    if (!(number > 1) || !String(chapter?.content || '').trim()) continue;

    const spec = ABSTRACT_SECTIONS[number];
    if (!spec) {
      const summary = String(chapter.summary || extractChapterSummary(chapter.content) || '').replace(/\s+/g, ' ').trim();
      if (summary) blocks.push(`Chapter ${number}: ${cleanSummaryLine(summary, 70, 500)}`);
      continue;
    }

    const lines = spec
      .map(([label, pattern]) => {
        const section = extractMatchingSections(chapter.content, pattern);
        if (!section) return '';
        return `${label}: ${cleanSummaryLine(section, number === 4 ? 90 : 45, number === 4 ? 700 : 380)}`;
      })
      .filter(Boolean);

    // A chapter with none of the expected headings still contributes something:
    // its extracted summary, or failing that the body text with the headings
    // stripped, so a non-standard structure never leaves the abstract empty.
    if (!lines.length) {
      const body = String(chapter.content || '')
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line && !isHeadingLine(line))
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      const fallback = String(
        chapter.summary
        || extractChapterSummary(chapter.content)
        || body
        || ''
      ).replace(/\s+/g, ' ').trim();
      if (fallback) blocks.push(`Chapter ${number} notes: ${cleanSummaryLine(fallback, 70, 500)}`);
      continue;
    }
    blocks.push(`Chapter ${number} (${CHAPTER_TITLES[number] || `Chapter ${number}`}):`, ...lines);
  }

  return blocks.join('\n').slice(0, 6000).trim();
};

/**
 * What Chapter 3 (Methodology) is required to contain, and the parts of it that
 * must come from Chapter 1.
 *
 * Chapter 3 is the chapter most likely to be marked down for missing pieces:
 * no research design, no sample size justification, no validity, no reliability,
 * and a data analysis section that never says which test answers which
 * hypothesis. The Chapter 1 anchor alone does not prevent that, so the standard
 * section order is stated explicitly, together with the Chapter 1 facts each
 * section has to stay consistent with.
 */
const METHODOLOGY_SECTIONS = [
  ['3.1 Research Design', 'name the design and justify it in one or two sentences.'],
  ['3.2 Area of the Study', 'state the study area from above and nothing outside it.'],
  ['3.3 Population of the Study', 'state the population and its source.'],
  ['3.4 Sample and Sampling Technique', 'name the technique, give the sample size, and justify the size.'],
  ['3.5 Instrument for Data Collection', 'describe the instrument and what each part measures.'],
  ['3.6 Validation of the Instrument', 'say who validated it and how.'],
  ['3.7 Reliability of the Instrument', 'name the method and report a reliability coefficient.'],
  ['3.8 Method of Data Analysis', 'name the statistic for every research question and the test for every hypothesis.'],
  ['3.9 Ethical Considerations', 'consent, confidentiality, and voluntary participation.']
];

const listOr = (items) => (Array.isArray(items) ? items : [])
  .map((item) => String(item || '').replace(/\s+/g, ' ').trim())
  .filter(Boolean);

/**
 * The Chapter 1 facts later chapters must stay consistent with. The stored
 * anchor is used when it is complete; otherwise Chapter 1's own text is read
 * with the same extractor, so an older project still gets the requirements and
 * a lead-in line like "The specific objectives are:" is never taken as one.
 */
const chapterOneAnchors = (chapter1Summary, chapters = []) => {
  const summary = chapter1Summary && typeof chapter1Summary === 'object' ? chapter1Summary : {};
  const chapterOne = (chapters || []).find((chapter) => Number(chapter?.chapterNumber) === 1);

  const ready = {
    objectives: listOr(summary.objectives),
    questions: listOr(summary.researchQuestions),
    hypotheses: listOr(summary.hypotheses),
    scope: String(summary.scopeAndPopulation || '').replace(/\s+/g, ' ').trim()
  };

  if (!chapterOne || !String(chapterOne.content || '').trim()) return ready;
  if (ready.objectives.length && ready.questions.length && ready.hypotheses.length && ready.scope) return ready;

  const fromChapter = extractChapter1Summary(String(chapterOne.content));
  return {
    objectives: ready.objectives.length ? ready.objectives : listOr(fromChapter.objectives),
    questions: ready.questions.length ? ready.questions : listOr(fromChapter.researchQuestions),
    hypotheses: ready.hypotheses.length ? ready.hypotheses : listOr(fromChapter.hypotheses),
    scope: ready.scope || String(fromChapter.scopeAndPopulation || '').replace(/\s+/g, ' ').trim()
  };
};

const buildMethodologyBlueprint = (chapter1Summary, chapters = []) => {
  const { objectives, questions, hypotheses, scope } = chapterOneAnchors(chapter1Summary, chapters);

  const lines = [
    'Chapter 3 standard (write these sections, in this order, as plain numbered headings):',
    ...METHODOLOGY_SECTIONS.map(([heading, guidance]) => `${heading}: ${guidance}`),
    'If this is a software build, a laboratory experiment, or a secondary-data study rather than a survey, keep the equivalent sections your department expects (for example system analysis and design, implementation, and testing), and still state the design, the data source or population, the instrument or tools, the validation, and the method of analysis.'
  ];

  const tied = [];
  if (scope) {
    tied.push(`The population in 3.3 must be exactly this, taken from Chapter 1: ${cleanSummaryLine(scope, 70, 400)} Do not change the figure, the institutions, or the local government areas.`);
  }
  if (objectives.length) {
    tied.push('The design in 3.1 and the instrument in 3.5 must be able to answer every Chapter 1 objective. If the study uses a questionnaire, give one section per objective.');
  }
  if (questions.length) {
    tied.push('3.8 must answer every Chapter 1 research question with a named statistic, usually mean and standard deviation.');
  }
  if (hypotheses.length) {
    tied.push('3.8 must test every Chapter 1 hypothesis with a named inferential test (chi-square, t-test, ANOVA, Pearson correlation, or regression) at the 0.05 level of significance, and say which test answers which hypothesis.');
  }
  tied.push('Do not invent a population, sample size, or study area that is not in the Chapter 1 anchor above.');

  lines.push('', 'Chapter 3 requirements tied to Chapter 1:', ...tied);

  if (objectives.length) {
    lines.push('', 'Chapter 1 objectives that the instrument must cover, in this order:', ...objectives.map((item, index) => `${index + 1}. ${item}`));
  }
  if (questions.length) {
    lines.push('', 'Chapter 1 research questions that 3.8 must answer:', ...questions.map((item, index) => `${index + 1}. ${item}`));
  }
  if (hypotheses.length) {
    lines.push('', 'Chapter 1 hypotheses that 3.8 must test:', ...hypotheses.map((item, index) => `${index + 1}. ${item}`));
  }

  return lines.join('\n').trim();
};

/**
 * What Chapter 4 (Results and Analysis) is required to contain.
 *
 * The usual failure is a chapter that lists percentages and stops: no
 * demographic table, no mean and standard deviation per research question, no
 * decision rule, no test of hypotheses, and a discussion that never returns to
 * Chapter 2. The data alone does not prevent that, so the section order and the
 * reporting rules are stated explicitly.
 */
const RESULTS_SECTIONS = [
  ['4.1 Introduction', 'state the response rate and how the data are presented.'],
  ['4.2 Presentation of Results', 'demographics of respondents in a table with frequency and percentage.'],
  ['4.3 Answer to Research Questions', 'one subsection per research question, each with a table of mean, standard deviation and decision.'],
  ['4.4 Test of Hypotheses', 'one subsection per hypothesis, stating the test, the statistic, the degrees of freedom, the p-value, and the decision at 0.05.'],
  ['4.5 Discussion of Findings', 'one paragraph per research question, comparing the finding with the Chapter 2 literature.']
];

const buildResultsBlueprint = ({ chapter1Summary, chapters = [], hasLiveResults = false } = {}) => {
  const { questions, hypotheses, objectives, scope } = chapterOneAnchors(chapter1Summary, chapters);

  const lines = [
    'Chapter 4 standard (write these sections, in this order, as plain numbered headings):',
    ...RESULTS_SECTIONS.map(([heading, guidance]) => `${heading}: ${guidance}`),
    'Present every result in a table and then describe the table in sentences. Do not report a figure in prose that is absent from its table.'
  ];

  const report = [];
  if (hasLiveResults) {
    report.push('The real questionnaire figures supplied in this prompt are the only results you may report. Every count, percentage, mean and standard deviation in the chapter must match them exactly.');
    report.push('Do not invent extra respondents, extra questions, or different percentages to make a finding stronger.');
  } else {
    report.push('No questionnaire responses were collected for this project yet. Do NOT invent respondents, frequencies, percentages, means, or a significant test result.');
    report.push('Write the structure and the tables with their headings, and state plainly that the data are presented as collected by the researcher. Never write a number that is not supplied in this prompt.');
  }
  report.push('The mean and standard deviation are what answers a research question: the criterion mean is 2.50 for a four-point scale and 3.00 for a five-point scale. State the criterion mean once, then apply it item by item.');
  report.push('A hypothesis is only decided from the test statistic and its p-value. Do not declare a hypothesis rejected or accepted unless the numbers to support it are supplied, and never write a p-value that was not computed.');
  report.push('In the discussion, name the research question each finding answers and how it agrees or disagrees with the literature reviewed in Chapter 2.');

  lines.push('', 'Chapter 4 reporting rules:', ...report);

  if (scope) {
    lines.push('', `Respondents (from Chapter 1): ${cleanSummaryLine(scope, 60, 350)} Report the number of questionnaires distributed and the number returned.`);
  }
  if (questions.length) {
    lines.push(
      '',
      'Chapter 1 research questions that 4.3 must answer, one subsection each, in this order:',
      ...questions.map((item, index) => `${index + 1}. ${item}`)
    );
  }
  if (hypotheses.length) {
    lines.push(
      '',
      'Chapter 1 hypotheses that 4.4 must test, one subsection each, in this order:',
      ...hypotheses.map((item, index) => `${index + 1}. ${item}`)
    );
  }
  if (objectives.length) {
    lines.push(
      '',
      'Chapter 1 objectives that 4.5 must refer back to:',
      ...objectives.map((item, index) => `${index + 1}. ${item}`)
    );
  }

  return lines.join('\n').trim();
};

const standardSectionGaps = (content, sections) => {
  const text = String(content || '');
  if (wordList(text).length < 80) return [];
  return sections
    .filter(([heading]) => {
      const label = heading.replace(/^\d+(?:\.\d+)*\s+/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return !new RegExp(label, 'i').test(text);
    })
    .map(([heading]) => heading);
};

/**
 * Which standard methodology sections a saved Chapter 3 does not yet contain.
 * Headings are matched by title only, so different numbering still counts.
 */
const missingMethodologySections = (content) => standardSectionGaps(content, METHODOLOGY_SECTIONS);

/** The same check for a saved Chapter 4. */
const missingResultsSections = (content) => standardSectionGaps(content, RESULTS_SECTIONS);

/**
 * The read-only part of the project that an edit on one chapter should see:
 * the Chapter 1 anchor (aim, objectives, research questions, hypotheses,
 * scope) plus a clean summary of every other saved chapter.
 *
 * Summaries are used rather than raw text because each one already carries the
 * chapter's opening, objectives and conclusion in a few sentences, and because
 * slicing raw text cuts sentences in half and can drop objectives entirely.
 * Chapter 1 is not repeated as a summary: the anchor above already carries
 * everything that matters from it.
 */
const buildEditContextBlock = (project, chapterNumber, { surveyResultsSummary = '' } = {}) => {
  const current = Number(chapterNumber);
  // Editing Chapter 1 itself: its own text is already in the prompt, and the
  // anchor would only repeat it. Later chapters still provide summaries.
  const anchor = current === 1 ? '' : formatChapter1SummaryForPrompt(project?.chapter1Summary);

  const summaries = (project?.chapters || [])
    .filter((chapter) => Number(chapter?.chapterNumber) > 1)
    .filter((chapter) => Number(chapter.chapterNumber) !== current)
    .filter((chapter) => String(chapter?.content || '').trim())
    .sort((left, right) => left.chapterNumber - right.chapterNumber)
    .map((chapter) => {
      const text = String(chapter.summary || extractChapterSummary(chapter.content) || '')
        .replace(/\s+/g, ' ')
        .trim();
      if (!text) return '';
      return `Chapter ${chapter.chapterNumber}: ${cleanSummaryLine(text)}`;
    })
    .filter(Boolean);

  const parts = [];
  if (anchor) parts.push(anchor);
  // A methodology edit must not silently lose a required section or change the
  // Chapter 1 population, so the standard travels with the edit too.
  if (current === 3) {
    parts.push(buildMethodologyBlueprint(project?.chapter1Summary, project?.chapters || []));
    // A saved chapter that predates the standard is the common case, and a
    // parser cannot add a section that is not there. Name the gaps so a
    // "make this robust" request can actually close them.
    const saved = (project?.chapters || []).find((chapter) => Number(chapter?.chapterNumber) === 3);
    const missing = missingMethodologySections(saved?.content);
    if (missing.length) {
      parts.push(
        `The saved Chapter 3 does not yet contain: ${missing.join('; ')}. `
        + 'If the student asks for a fuller or more robust methodology, add those sections in order, '
        + 'using the existing headings as anchors for the replacements.'
      );
    }
  }
  if (current === 4) {
    const saved = (project?.chapters || []).find((chapter) => Number(chapter?.chapterNumber) === 4);
    const live = String(surveyResultsSummary || '').trim();
    // Real figures travel with the edit, so "make 4.3 sharper" cannot silently
    // invent a mean that contradicts the questionnaire.
    if (live) parts.push(live);
    parts.push(buildResultsBlueprint({
      chapter1Summary: project?.chapter1Summary,
      chapters: project?.chapters || [],
      hasLiveResults: Boolean(live)
    }));
    const missing = missingResultsSections(saved?.content);
    if (missing.length) {
      parts.push(
        `The saved Chapter 4 does not yet contain: ${missing.join('; ')}. `
        + 'If the student asks for a fuller or more robust analysis, add those sections in order, '
        + 'using the existing headings as anchors for the replacements.'
      );
    }
  }
  if (summaries.length) {
    parts.push('Summaries of the other saved chapters (read-only):', ...summaries);
  }
  return parts.join('\n\n').slice(0, 9000).trim();
};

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
  // With the anchor in place, Chapter 1 no longer needs to appear again as a
  // summary; only the other completed chapters are useful background.
  const summaries = earlierChapterSummaries(chapters, chapterNumber, { skipChapterOne: Boolean(blueprint) });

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
      ? buildMethodologyBlueprint(chapter1Summary, chapters)
      : '',
    Number(chapterNumber) === 4
      ? buildResultsBlueprint({
        chapter1Summary,
        chapters,
        hasLiveResults: Boolean(String(surveyResultsSummary || '').trim())
      })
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
  // The chapter named FIRST is the one being edited. The list used to be sorted
  // numerically, so "in chapter 4, keep chapter 1 consistent" resolved to
  // Chapter 1 and the wrong chapter was rewritten.
  const inTextOrder = chapterNumbersIn(normalized);
  if (inTextOrder.length) return inTextOrder[0];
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
  parseRevisePayload,
  chapterNumbersIn,
  chapterMentionIntent,
  buildEditContextBlock,
  buildAbstractEvidence,
  buildMethodologyBlueprint,
  buildResultsBlueprint,
  missingMethodologySections,
  missingResultsSections,
  chapterOneAnchors,
  cleanSummaryLine
};
