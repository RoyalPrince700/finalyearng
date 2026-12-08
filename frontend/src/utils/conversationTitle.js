/**
 * Builds a readable conversation title from the first user message.
 *
 * A raw first message such as "draft chapter 1" makes a poor title, so the
 * title reuses the project topic and names the chapter or section that was
 * requested: "Chapter 1: Effect of Social Media on Students".
 */

const MAX_TITLE_LENGTH = 100;
const SUMMARY_MAX_LENGTH = 60;

const CHAPTER_WORD_NUMBERS = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
};

const CHAPTER_PATTERN = /\b(?:chapter|chap\.?|ch\.?)\s*([1-5]|one|two|three|four|five)\b/i;

const GREETING_PATTERN =
  /^(?:hi|hello|hey|good\s+(?:morning|afternoon|evening)|thanks|thank\s+you|ok(?:ay)?)[\s!.?]*$/i;

const INTENT_LABELS = [
  [/\bpreliminary\s+pages?\b|\bpreliminaries\b/i, 'Preliminary Pages'],
  [/\btable\s+of\s+contents?\b/i, 'Table of Contents'],
  [/\b(?:project\s+)?topics?\s+(?:ideas|suggestions)\b|\bsuggest\s+(?:me\s+)?(?:some\s+)?(?:project\s+)?topics?\b/i, 'Project Topic Ideas'],
  [/\babstract\b/i, 'Abstract'],
  [/\b(?:references?|bibliography)\b/i, 'References'],
  [/\bproposal\b/i, 'Project Proposal'],
];

const REQUEST_PREFIXES = [
  /^(?:please|kindly)\s+/i,
  /^(?:can|could|would|will)\s+you\s+(?:please\s+)?/i,
  /^i(?:'m| am)\s+(?:trying\s+to|wanting\s+to)\s+/i,
  /^i\s+(?:want|need|would\s+like|'?d\s+like)\s+(?:you\s+)?to\s+/i,
  /^i\s+(?:want|need|'?d\s+like)\s+(?:some\s+)?help\s+(?:with|on)?\s*/i,
  /^(?:help|assist)\s+me\s+(?:to\s+|with\s+)?/i,
  /^go\s+ahead\s+and\s+/i,
  /^(?:tell|show)\s+me\s+(?:about\s+)?/i,
  /^(?:draft|write|generate|create|produce|prepare|compose|develop|make|give\s+me|show\s+me)\s+(?:me\s+|up\s+)?(?:a|an|the|my|some|this|that)?\s*/i,
  /^(?:explain|describe|outline|summari[sz]e)\s+(?:to\s+me\s+)?/i,
  /^for\s+me\s+/i,
];

const normalizeSpace = (value) => String(value || '').replace(/\s+/g, ' ').trim();

const stripEdges = (value) =>
  normalizeSpace(value)
    .replace(/^[\s:;,.\-–—!?]+/, '')
    .replace(/[\s,;:.\-–—!?]+$/, '');

const clampTitle = (value, maxLength = MAX_TITLE_LENGTH) => {
  const text = stripEdges(value);
  if (text.length <= maxLength) return text;
  const clipped = text.slice(0, maxLength - 1);
  const lastSpace = clipped.lastIndexOf(' ');
  const safe = lastSpace > maxLength * 0.55 ? clipped.slice(0, lastSpace) : clipped;
  return `${stripEdges(safe)}…`;
};

const projectMentionPattern = /^(?:my|the)\s+(?:final\s+year\s+|school\s+|research\s+)?project\b[\s:,-]*/i;

const connectorPrefix = /^(?:on|about|of|for|covering|regarding|concerning)\s+(?:the\s+)?(?:topic\s+of\s+)?/i;
const topicStatementPrefix = /^(?:is|was)\s+(?:about|on|regarding|concerning)\s+/i;
const focusPrefix = /^(?:focus(?:es)?|centres?|centers?)\s+(?:on\s+)?/i;

const findChapterNumber = (message) => {
  const match = normalizeSpace(message).match(CHAPTER_PATTERN);
  if (!match) return 0;
  const raw = match[1].toLowerCase();
  return CHAPTER_WORD_NUMBERS[raw] || Number(raw) || 0;
};

/** Text that follows "chapter 1", minus filler like "of my project" or "on". */
const chapterPhrase = (message) => {
  const text = normalizeSpace(message);
  const match = text.match(CHAPTER_PATTERN);
  if (!match) return '';

  let rest = text.slice(match.index + match[0].length);
  for (let pass = 0; pass < 3; pass += 1) {
    const before = rest;
    rest = stripEdges(rest)
      .replace(connectorPrefix, '')
      .replace(/^(?:titled|with\s+the\s+topic\s+of)\b[\s:,-]*/i, '')
      .replace(projectMentionPattern, '')
      .replace(topicStatementPrefix, '')
      .replace(focusPrefix, '')
      .trim();
    if (rest === before) break;
  }

  rest = stripEdges(
    rest.replace(/\s+(?:please|for\s+me|asap|now|today|in\s+my\s+own\s+words)\s*$/i, '')
  );
  if (rest.split(' ').length < 2) return '';
  return rest;
};

const shortMessageTitle = (message, maxLength = SUMMARY_MAX_LENGTH) => {
  const text = normalizeSpace(message);
  if (!text) return '';

  let result = stripEdges(text);
  for (let pass = 0; pass < 6; pass += 1) {
    const before = result;
    REQUEST_PREFIXES.forEach((pattern) => {
      result = result.replace(pattern, '');
    });
    result = result.trim();
    if (result === before) break;
  }

  for (let pass = 0; pass < 3; pass += 1) {
    const before = result;
    result = stripEdges(result)
      .replace(connectorPrefix, '')
      .replace(projectMentionPattern, '')
      .replace(topicStatementPrefix, '')
      .replace(focusPrefix, '')
      .trim();
    if (result === before) break;
  }

  result = stripEdges(
    result.replace(/\s+(?:please|for\s+me|asap|now|today|in\s+my\s+own\s+words)\s*$/i, '')
  );

  if (!result || GREETING_PATTERN.test(result)) return '';
  return clampTitle(result, maxLength);
};

const findIntentLabel = (message) => {
  const text = normalizeSpace(message);
  if (!text) return '';
  const found = INTENT_LABELS.find(([pattern]) => pattern.test(text));
  return found ? found[1] : '';
};

/**
 * @param {{ message?: string, topic?: string }} input
 * @returns {string} title of at most 100 characters
 */
export const buildConversationTitle = ({ message = '', topic = '' } = {}) => {
  const rawMessage = stripEdges(message);
  const projectTopic = stripEdges(topic).replace(/\.$/, '');

  if (!rawMessage && !projectTopic) return 'New Conversation';

  const chapterNumber = findChapterNumber(rawMessage);
  if (chapterNumber) {
    const label = `Chapter ${chapterNumber}`;
    const body = projectTopic || chapterPhrase(rawMessage) || shortMessageTitle(rawMessage);
    return body ? clampTitle(`${label}: ${body}`) : label;
  }

  const intent = findIntentLabel(rawMessage);
  if (intent) {
    return clampTitle(projectTopic ? `${intent}: ${projectTopic}` : intent);
  }

  const summary = shortMessageTitle(rawMessage);
  if (summary) return clampTitle(summary);
  return projectTopic ? clampTitle(projectTopic) : 'New Conversation';
};

/**
 * True when a stored title is just the truncated first message, which is how
 * earlier versions titled conversations. Used to repair old titles on open.
 */
export const isLegacyAutoTitle = (title, message) => {
  const stored = normalizeSpace(title).toLowerCase().replace(/[.…]+$/, '').trim();
  const text = normalizeSpace(message).toLowerCase();
  if (!stored || !text) return false;
  if (['new conversation', 'new chat', 'untitled'].includes(stored)) return true;

  const prefix = text.slice(0, 50).trim().replace(/[.…]+$/, '');
  if (stored === prefix) return true;
  return prefix.startsWith(stored) && stored.length >= Math.min(20, text.length);
};
