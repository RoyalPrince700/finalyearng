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

const extractLabeledSection = (content, labelPattern) => {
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
  if (start < 0) return '';

  const body = [];
  for (let index = start; index < lines.length; index += 1) {
    const line = lines[index].trim();
    if (!line) {
      if (body.length) break;
      continue;
    }
    if (isHeadingLine(line)) break;
    body.push(line);
  }
  return body.join(' ').replace(/\s+/g, ' ').trim();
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

const buildChapterUserPrompt = ({ topic, department, chapterNumber, chapters = [], alignmentRule = '' }) => {
  const brief = chapterOneBrief(chapters);
  const summaries = earlierChapterSummaries(chapters, chapterNumber);
  const title = CHAPTER_TITLES[chapterNumber] || `Chapter ${chapterNumber}`;
  const lines = [
    `Project topic: ${topic}`,
    `Department: ${department}`
  ];

  if (alignmentRule) {
    lines.push('', alignmentRule);
  }

  if (chapterNumber > 1 && brief.objectives) {
    lines.push('', 'Chapter 1 objectives:', brief.objectives);
  }
  if (chapterNumber > 1 && brief.researchQuestions) {
    lines.push('', 'Chapter 1 research questions:', brief.researchQuestions);
  }
  if (summaries.length) {
    lines.push('', 'Summaries of completed chapters:', ...summaries);
  }

  lines.push(
    '',
    `Instruction: Write only Chapter ${chapterNumber}: ${title}.`,
    'Do not write any other chapter.',
    'Stay consistent with the Chapter 1 objectives and research questions when they are included above.',
    'End with a References section.'
  );
  return lines.join('\n');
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
  }
  return changed;
};

const applyChapterToProject = (project, chapterNumber, content, brief = {}) => {
  const title = `Chapter ${chapterNumber}: ${CHAPTER_TITLES[chapterNumber] || `Chapter ${chapterNumber}`}`;
  const wordCount = wordList(content).length;
  const summary = fitText(brief.summary || extractChapterSummary(content), 150, 1600);
  const existing = (project.chapters || []).find((chapter) => chapter.chapterNumber === chapterNumber);
  const objectives = chapterNumber === 1 ? fitText(brief.objectives || extractLabeledSection(content, /objectives/i), 120, 1000) : '';
  const researchQuestions = chapterNumber === 1 ? fitText(brief.researchQuestions || extractLabeledSection(content, /research questions/i), 80, 800) : '';

  if (existing) {
    existing.title = existing.title || title;
    existing.content = content;
    existing.wordCount = wordCount;
    existing.summary = summary;
    if (chapterNumber === 1) {
      existing.objectives = objectives;
      existing.researchQuestions = researchQuestions;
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
  extractChapterSummary,
  extractLabeledSection,
  chapterOneBrief,
  earlierChapterSummaries,
  buildChapterUserPrompt,
  compactMessagesForModel,
  backfillStoredBriefs,
  wordList,
  fitText,
  normalizeText,
  isPlanningRequest
};
