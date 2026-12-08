/**
 * FYN retrieval engine.
 *
 * FYN is not an LLM: it answers from the help database. This module ranks the
 * stored guides against a student's question using keyword overlap, example
 * phrasings, synonyms and phrase bonuses. It is deterministic, free and works
 * even when the AI provider is unavailable.
 */

const STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'but', 'by', 'can', 'could', 'do',
  'does', 'for', 'from', 'get', 'got', 'had', 'has', 'have', 'how', 'i', 'if',
  'in', 'into', 'is', 'it', 'its', 'me', 'my', 'of', 'on', 'or', 'our', 'please',
  'should', 'so', 'some', 'that', 'the', 'their', 'them', 'then', 'there',
  'these', 'they', 'this', 'to', 'us', 'was', 'we', 'were', 'what', 'when',
  'where', 'which', 'who', 'why', 'will', 'with', 'would', 'you', 'your',
  'want', 'need', 'help', 'im', 'ive', 'dont', 'cant', 'u', 'am'
]);

// Student vocabulary -> platform vocabulary. Keyed by the word students type.
const SYNONYMS = {
  topic: ['topics', 'title', 'idea', 'ideas', 'subject', 'research'],
  topics: ['topic', 'title', 'idea', 'ideas', 'subject'],
  generate: ['create', 'make', 'get', 'find', 'suggest', 'produce', 'draft', 'start', 'build'],
  write: ['draft', 'compose', 'generate', 'type'],
  chapter: ['chapters', 'project', 'thesis'],
  thesis: ['project', 'chapter'],
  questionnaire: ['survey', 'instrument', 'questions'],
  survey: ['questionnaire', 'instrument', 'responses'],
  download: ['export', 'save', 'word', 'docx', 'pdf', 'print'],
  export: ['download', 'docx', 'pdf', 'save'],
  pdf: ['export', 'download', 'document'],
  docx: ['word', 'document', 'download'],
  limit: ['quota', 'allowance', 'cap'],
  quota: ['limit', 'allowance'],
  password: ['login', 'signin', 'reset'],
  login: ['signin', 'sign', 'password'],
  signin: ['login', 'sign', 'account'],
  signup: ['register', 'sign', 'account'],
  register: ['signup', 'sign', 'create'],
  ai: ['assistant', 'chat', 'bot'],
  upload: ['import', 'paste', 'file'],
  import: ['upload', 'paste'],
  delete: ['remove', 'erase'],
  settings: ['profile', 'account', 'preferences'],
  supervisor: ['teacher', 'lecturer'],
  project: ['thesis', 'work', 'research'],
  account: ['profile', 'signup', 'signin'],
  help: ['support', 'contact', 'guide', 'fyn'],
  error: ['problem', 'issue', 'failed', 'broken', 'stuck'],
  stuck: ['error', 'problem', 'failed', 'working'],
  university: ['school', 'institution', 'campus'],
  department: ['course', 'field', 'discipline'],
  outline: ['structure', 'plan', 'chapters'],
  verify: ['confirm', 'verification', 'email'],
  confirm: ['verify', 'verification'],
  missing: ['empty', 'gone'],
  reference: ['citation', 'source'],
  plagiarism: ['integrity', 'ethics', 'original']
};

const normalize = (value) =>
  String(value || '')
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const stem = (token) => {
  if (token.length > 5 && token.endsWith('ing')) return token.slice(0, -3);
  if (token.length > 4 && token.endsWith('ies')) return `${token.slice(0, -3)}y`;
  if (token.length > 4 && token.endsWith('ed')) return token.slice(0, -2);
  if (token.length > 4 && token.endsWith('s') && !token.endsWith('ss')) return token.slice(0, -1);
  return token;
};

const tokenize = (value) =>
  normalize(value)
    .split(' ')
    .filter((token) => token && !STOPWORDS.has(token))
    .map(stem)
    .filter(Boolean);

const unique = (tokens) => [...new Set(tokens)];

const expandQueryTokens = (tokens) => {
  const expanded = new Set(tokens);
  tokens.forEach((token) => {
    const synonyms = SYNONYMS[token];
    if (synonyms) synonyms.forEach((word) => expanded.add(stem(word)));
  });
  return [...expanded];
};

// Two tokens match when they are equal or share a meaningful prefix
// (generate / generated / generation, question / questionnaire).
const tokensMatch = (left, right) => {
  if (!left || !right) return false;
  if (left === right) return true;
  const minLength = Math.min(left.length, right.length);
  if (minLength < 4) return false;
  return left.startsWith(right) || right.startsWith(left);
};

const overlap = (queryTokens, docTokens, weight) => {
  let hits = 0;
  queryTokens.forEach((queryToken) => {
    const found = docTokens.some((docToken) => tokensMatch(queryToken, docToken));
    if (found) hits += weight;
  });
  return hits;
};

// Best match against the article's example phrasings. Covering most of an
// example question is a strong signal that the guide is the right one.
const questionSimilarity = (queryTokens, articleQuestions) => {
  let best = 0;
  (articleQuestions || []).forEach((phrase) => {
    const phraseTokens = unique(tokenize(phrase));
    if (!phraseTokens.length) return;
    const hits = phraseTokens.filter((token) => (
      queryTokens.some((queryToken) => tokensMatch(queryToken, token))
    )).length;
    const coverage = hits / phraseTokens.length;
    const score = hits * 2 + (coverage >= 0.7 ? 3 : 0);
    if (score > best) best = score;
  });
  return best;
};

const buildDoc = (article) => {
  const stepTitles = (article.steps || []).map((step) => step.title).join(' ');
  const stepBodies = (article.steps || []).map((step) => step.body).join(' ');
  return {
    title: unique(tokenize(article.title)),
    keywords: unique(tokenize((article.keywords || []).join(' '))),
    questions: unique(tokenize((article.questions || []).join(' '))),
    summary: unique(tokenize(article.summary)),
    category: unique(tokenize(article.category)),
    steps: unique(tokenize(`${stepTitles} ${stepBodies}`)),
    tips: unique(tokenize((article.tips || []).join(' ')))
  };
};

const phraseMatch = (question, phrase) => {
  const normalizedQuestion = normalize(question);
  const normalizedPhrase = normalize(phrase);
  if (!normalizedPhrase) return false;
  return normalizedQuestion.includes(normalizedPhrase) || normalizedPhrase.includes(normalizedQuestion);
};

/**
 * Score one article against a question.
 * Returns a number where anything above MIN_SCORE is a usable answer.
 */
const scoreArticle = (article, question) => {
  const rawTokens = unique(tokenize(question));
  if (rawTokens.length === 0) return 0;
  // High-signal fields match the student's exact words. Synonym expansion is
  // only used for prose, so a word like "AI" cannot pull every guide that
  // mentions the assistant to the top.
  const queryTokens = rawTokens;
  const expandedTokens = expandQueryTokens(rawTokens);
  const doc = buildDoc(article);

  let score = 0;
  score += overlap(queryTokens, doc.keywords, 5);
  score += overlap(queryTokens, doc.title, 4);
  score += questionSimilarity(queryTokens, article.questions);
  score += overlap(queryTokens, doc.category, 1.5);
  score += overlap(queryTokens, doc.summary, 1.5);
  score += overlap(expandedTokens, doc.summary, 0.5);
  score += overlap(queryTokens, doc.steps, 0.75);
  score += overlap(expandedTokens, doc.steps, 0.25);
  score += overlap(queryTokens, doc.tips, 0.5);

  // Exact / partial phrase matches lift the intended guide to the top.
  const fullPhraseBonus = (article.questions || []).reduce((best, phrase) => (
    phraseMatch(question, phrase) ? Math.max(best, 6) : best
  ), 0);
  score += fullPhraseBonus;
  if (phraseMatch(question, article.title)) score += 8;

  // Reward cover across the question instead of one repeated word.
  const coverage = rawTokens.filter((token) => (
    [...doc.title, ...doc.keywords, ...doc.questions, ...doc.summary].some((docToken) => tokensMatch(token, docToken))
  )).length;
  score += coverage * 1.5;

  return score / Math.sqrt(rawTokens.length + 1);
};

const MIN_SCORE = 2.2;

/**
 * @param {Array<Object>} articles Mongoose documents or plain help articles
 * @param {string} question Raw student question
 * @param {{limit?: number}} options
 */
const searchHelp = (articles, question, { limit = 4 } = {}) => {
  const ranked = (articles || [])
    .map((article) => ({
      article,
      score: Number(scoreArticle(article, question).toFixed(2))
    }))
    .filter((entry) => entry.score > 0)
    .sort((left, right) => {
      if (right.score !== left.score) return right.score - left.score;
      return (left.article.order || 0) - (right.article.order || 0);
    });

  const best = ranked[0] || null;
  const matched = Boolean(best && best.score >= MIN_SCORE);

  return {
    matched,
    best: matched ? best : null,
    alternatives: ranked
      .filter((entry) => entry !== best && entry.score >= 1.2)
      .slice(0, limit)
      .map((entry) => entry.article),
    ranked
  };
};

module.exports = {
  searchHelp,
  normalize,
  tokenize,
  MIN_SCORE
};
