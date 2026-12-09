const crypto = require('crypto');
const { generateWithFallback } = require('./aiService');
const { formatGeoContextForPrompt } = require('../utils/geoContext');
const { hasChapter1SummaryContent } = require('./chapterFlow');
const { normalizeProjectTopic } = require('./academicIntegrity');

const LIKERT_OPTIONS = Object.freeze([
  'Strongly Disagree',
  'Disagree',
  'Neutral',
  'Agree',
  'Strongly Agree'
]);

// A four-point scale has no midpoint, so every respondent takes a side. It is
// the scale education departments usually expect, and its criterion mean is 2.50
// rather than 3.00.
const FOUR_POINT_OPTIONS = Object.freeze([
  'Strongly Agree',
  'Agree',
  'Disagree',
  'Strongly Disagree'
]);

/**
 * The questionnaire standard this service generates to.
 *
 * These are not preferences. A section with three items cannot carry a stable
 * mean, a 60-item instrument gets careless answers, and an item that restates a
 * research objective cannot be answered by a respondent at all. Chapter 4 then
 * reports means per section, so the shape decided here is what makes 4.3
 * possible.
 */
const QUESTIONNAIRE_STANDARD = Object.freeze({
  demographicsMin: 4,
  demographicsMax: 6,
  itemsPerSectionMin: 5,
  itemsPerSectionMax: 8,
  totalMax: 45
});

const SECTION_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

const SLUG_MAX_LENGTH = 60;

const clip = (value, max) => String(value || '').replace(/\s+/g, ' ').trim().slice(0, max);

// Turn a topic/title into a readable URL slug such as
// "effect-of-social-media-on-students" instead of random characters.
const slugifySurveyName = (value, { maxLength = SLUG_MAX_LENGTH } = {}) => {
  const base = String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    // A survey titled "Questionnaire: <topic>" should not start with
    // "questionnaire-"; the topic itself is the meaningful part of the link.
    .replace(/^(questionnaires?|surveys?|forms?)-/, '');

  if (!base) return '';
  if (base.length <= maxLength) return base;

  const clipped = base.slice(0, maxLength);
  const lastDash = clipped.lastIndexOf('-');
  const trimmed = lastDash > 12 ? clipped.slice(0, lastDash) : clipped;
  return trimmed.replace(/-+$/, '');
};

const createSurveySlug = (source = '') => slugifySurveyName(source) || 'questionnaire';

const questionId = (section, index) => `q_${String(section).toLowerCase()}_${index + 1}`;

const parseJsonObject = (raw) => {
  const cleaned = String(raw || '').replace(/```json|```/gi, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    throw new Error('AI did not return valid questionnaire JSON');
  }
  return JSON.parse(cleaned.slice(start, end + 1));
};

const normalizeQuestionType = (value) => {
  const type = String(value || '').toLowerCase().trim();
  if (type === 'likert' || type === 'scale' || type === 'rating') return 'likert';
  if (type === 'text' || type === 'open' || type === 'open_ended') return 'text';
  return 'single_choice';
};

const normalizeOptions = (type, options) => {
  if (type === 'text') return [];
  if (type === 'likert') {
    const cleaned = (Array.isArray(options) ? options : [])
      .map((item) => clip(item, 120))
      .filter(Boolean);
    return cleaned.length >= 3 ? cleaned.slice(0, 7) : [...LIKERT_OPTIONS];
  }
  const cleaned = (Array.isArray(options) ? options : [])
    .map((item) => clip(item, 120))
    .filter(Boolean)
    .slice(0, 8);
  return cleaned.length >= 2 ? cleaned : ['Yes', 'No', 'Not sure'];
};

const normalizeQuestions = (questions) => {
  if (!Array.isArray(questions)) return [];
  const seen = new Set();
  return questions
    .map((question, index) => {
      const section = clip(question?.section || 'A', 8).toUpperCase() || 'A';
      const type = normalizeQuestionType(question?.type);
      let id = clip(question?.id || questionId(section, index), 40);
      if (!id || seen.has(id)) id = `${questionId(section, index)}_${crypto.randomBytes(2).toString('hex')}`;
      seen.add(id);
      return {
        id,
        section,
        objectiveRef: clip(question?.objectiveRef || (section === 'A' ? 'demographics' : ''), 1000),
        // The research question this section answers. Chapter 4 turns each one
        // into a 4.3 subsection, so the link has to survive normalisation.
        researchQuestion: clip(question?.researchQuestion || (section === 'A' ? 'demographics' : ''), 1000),
        text: clip(question?.text, 500),
        type,
        options: normalizeOptions(type, question?.options),
        required: question?.required !== false
      };
    })
    .filter((question) => question.text.length >= 8)
    .slice(0, 60);
};

const stripMarkup = (value) => String(value || '')
  .replace(/<br\s*\/?>/gi, '\n')
  .replace(/<\/(p|div|li|h[1-6]|tr)>/gi, '\n')
  .replace(/<[^>]+>/g, '')
  .replace(/&nbsp;/gi, ' ')
  .replace(/&amp;/gi, '&')
  .replace(/&lt;/gi, '<')
  .replace(/&gt;/gi, '>');

const isDemographicLabel = (value) => /demographic|personal data|bio-?data|respondent background|background information/i.test(String(value || ''));

const isLikertOptions = (options) => {
  const joined = (options || []).join(' ').toLowerCase();
  return /disagree/.test(joined) && /agree/.test(joined);
};

/**
 * The scale a questionnaire actually uses, read from its own options so that an
 * imported or older questionnaire reports the right criterion mean (2.50 for
 * four points, 3.00 for five) instead of assuming one.
 */
const detectScale = (questions = []) => {
  const likert = (questions || []).find((question) => question?.type === 'likert' && isLikertOptions(question.options));
  if (!likert) return null;
  const points = (likert.options || []).length >= 5 ? 5 : 4;
  return {
    points,
    options: [...(likert.options || [])],
    criterionMean: points === 5 ? 3 : 2.5,
    label: `${points}-point Likert scale`
  };
};

/**
 * Read the measurement target out of a research objective.
 *
 * "To determine the availability of instructional materials in Enugu North"
 * becomes "availability of instructional materials". Turning the objective into
 * a statement this way is what stops the fallback writing items a respondent
 * cannot answer, such as "To what extent do you agree that: To determine ...".
 */
const objectiveConstruct = (objective, scope = '') => {
  let text = String(objective || '')
    .replace(/\s+/g, ' ')
    .replace(/^(?:chapter\s+\w+\s+)?/i, '')
    .trim()
    .replace(/[.?!;:]+$/, '');
  text = text.replace(
    /^to\s+(?:determine|examine|assess|evaluate|investigate|find\s*out|ascertain|establish|identify|compare|measure|explore|analyse|analyze|describe|determine\s+whether)\s+/i,
    ''
  );
  text = text.replace(/^(?:the|a|an)\s+/i, '').trim();

  // Drop a trailing study location when the same place already appears in the
  // scope. The section heading carries it, and repeating it in every item makes
  // the statements unreadable.
  const scopeWords = new Set(String(scope || '').toLowerCase().match(/[a-z]{4,}/g) || []);
  if (scopeWords.size) {
    // Twice, because "... in secondary schools in Enugu North LGA" carries both
    // a population phrase and a place phrase.
    for (let pass = 0; pass < 2; pass += 1) {
      const index = text.toLowerCase().lastIndexOf(' in ');
      if (index <= 10) break;
      const tailWords = text.slice(index + 4).toLowerCase().match(/[a-z]{4,}/g) || [];
      const overlap = tailWords.filter((word) => scopeWords.has(word)).length;
      if (!tailWords.length || overlap < Math.ceil(tailWords.length / 2)) break;
      text = text.slice(0, index).trim();
    }
  }

  return text.replace(/[.?!;:]+$/, '').trim();
};

const isEffectConstruct = (construct) => (
  /^(?:effect|impact|influence|relationship|association|role|contribution|determinants?|nexus|link)\b/i.test(construct)
);

/**
 * Declarative Likert statements for one construct. Each item carries one idea,
 * contains no negation, and is neutral rather than leading, which is what the
 * item-writing rules require.
 */
const constructStatements = (construct) => {
  if (!construct) return [];
  if (isEffectConstruct(construct)) {
    return [
      `There is a noticeable ${construct}.`,
      `The ${construct} is significant in my setting.`,
      `I have observed the ${construct}.`,
      `The ${construct} is given adequate attention.`,
      `Improvement is needed in the ${construct}.`,
      `The ${construct} is felt in my setting.`
    ];
  }
  return [
    `The ${construct} is satisfactory.`,
    `The ${construct} meets the standard expected.`,
    `The ${construct} is given adequate attention.`,
    `Improvement is needed in the ${construct}.`,
    `The ${construct} is significant in my setting.`,
    `The ${construct} is adequate in my setting.`
  ];
};

const OBJECTIVE_RESTATEMENT = /^to\s+(?:determine|examine|assess|evaluate|investigate|find\s*out|ascertain|establish|identify|compare|measure|explore|analyse|analyze|describe)\b/i;
const LEADING_ITEM = /\b(?:don'?t you think|isn'?t it|wouldn'?t you|do you agree that .{4,60}\bis (?:good|important|necessary|right))\b/i;
const NEGATED_ITEM = /\b(?:do not|does not|did not|never|cannot|can'?t|no longer|not\s+\w+)\b/i;

/**
 * Problems with one item, graded by severity. Objective restatements and leading
 * wording are fatal because the respondent cannot answer them; the rest are
 * warnings used only when a section has to be trimmed.
 */
const itemIssues = (question) => {
  const text = String(question?.text || '').trim();
  const words = text.split(/\s+/).filter(Boolean);
  const fatal = [];
  const warning = [];

  // An objective is the researcher's aim, not something a respondent can rate.
  if (OBJECTIVE_RESTATEMENT.test(text)) fatal.push('restates_objective');
  if (LEADING_ITEM.test(text)) fatal.push('leading');
  // A Likert item is a statement to agree with, never a question.
  if (question?.type === 'likert' && /\?\s*$/.test(text)) fatal.push('question_not_statement');

  if (NEGATED_ITEM.test(text)) warning.push('negated');
  if (words.length < 4) warning.push('too_short');
  if (words.length > 32) warning.push('too_long');

  return { fatal, warning };
};

const splitOptionText = (raw) => {
  const text = clip(raw, 800);
  if (!text) return [];
  let parts = text.split(/\s*(?:\||;)\s*/).map((item) => clip(item, 120)).filter(Boolean);
  if (parts.length < 2 && text.includes(',')) {
    const commaParts = text.split(/\s*,\s*/).map((item) => clip(item, 120)).filter(Boolean);
    if (commaParts.length >= 2 && commaParts.length <= 8) parts = commaParts;
  }
  return parts.slice(0, 8);
};

const extractQuestionnaireFromChapter3 = (content, { topic = '' } = {}) => {
  const text = stripMarkup(content);
  const marker = text.search(/QUESTIONNAIRE ITEMS/i);
  if (marker === -1) return null;

  let body = text.slice(marker).replace(/^QUESTIONNAIRE ITEMS\s*/i, '');
  const stop = body.search(/\n\s*(?:REFERENCES|BIBLIOGRAPHY|VALIDITY\b|RELIABILITY\b|METHOD OF DATA|3\.\d+\s+\S)/i);
  if (stop !== -1) body = body.slice(0, stop);

  const compact = body.replace(/\s+/g, ' ').trim();
  if (/^(none|not applicable|n\/a|no questionnaire)\b/i.test(compact) && compact.length < 80) {
    return { needed: false };
  }

  const lines = body.split(/\n/).map((line) => line.trim()).filter(Boolean);
  let section = 'A';
  let objectiveRef = 'demographics';
  let current = null;
  const questions = [];

  const pushCurrent = () => {
    if (!current?.text) return;
    const options = Array.isArray(current.options) ? current.options.filter(Boolean) : [];
    if (current.type === 'text' || options.length < 2) {
      current.type = 'text';
      current.options = [];
    } else if (isLikertOptions(options)) {
      current.type = 'likert';
      current.options = options;
    } else {
      current.type = 'single_choice';
      current.options = options;
    }
    questions.push(current);
    current = null;
  };

  lines.forEach((line) => {
    const sectionMatch = line.match(/^Section\s+([A-Z])\b\s*[:.\-–]?\s*(.*)$/i);
    if (sectionMatch) {
      pushCurrent();
      section = sectionMatch[1].toUpperCase();
      const title = clip(sectionMatch[2], 500);
      objectiveRef = !title || isDemographicLabel(title) || (section === 'A' && !title)
        ? 'demographics'
        : title;
      if (section === 'A' && (!title || isDemographicLabel(title))) objectiveRef = 'demographics';
      return;
    }

    const optionLine = line.match(/^Options\s*:\s*(.+)$/i);
    if (optionLine && current) {
      const raw = optionLine[1].trim();
      if (/^(open|open[- ]ended|text|free response)\b/i.test(raw)) {
        current.type = 'text';
        current.options = [];
      } else {
        current.options = splitOptionText(raw);
        current.type = 'single_choice';
      }
      return;
    }

    const letterOption = line.match(/^(?:\(?[a-h]\)|[a-h][.)])\s+(.+)$/i);
    if (letterOption && current) {
      current.options = [...(current.options || []), clip(letterOption[1], 120)].filter(Boolean).slice(0, 8);
      current.type = 'single_choice';
      return;
    }

    const questionMatch = line.match(/^(?:Q(?:uestion)?\s*)?(\d+)\s*[.)]\s+(.+)$/i);
    if (questionMatch) {
      pushCurrent();
      current = {
        section,
        objectiveRef: objectiveRef || (section === 'A' ? 'demographics' : ''),
        text: clip(questionMatch[2], 500),
        type: 'single_choice',
        options: [],
        required: true
      };
    }
  });
  pushCurrent();

  const normalized = normalizeQuestions(questions);
  if (normalized.length < 3) return null;

  return {
    needed: true,
    title: clip(`Questionnaire: ${topic || 'Final year project'}`, 200),
    description: clip(
      `Questions and options copied from Chapter 3${topic ? ` for "${topic}"` : ''}. Share the published link for respondents to fill.`,
      1000
    ),
    questions: normalized
  };
};

/**
 * The demographic block, chosen from the study population. Shared by the
 * deterministic builder and the enforcer so a short Section A is topped up with
 * the same standard items.
 */
const standardDemographicItems = (scope = '') => {
  const population = String(scope || '').toLowerCase();
  const studentPopulation = /\b(?:students?|pupils?|learners?|undergraduates?)\b/.test(population);
  const staffPopulation = /\b(?:staff|teachers?|lecturers?|workers?|employees?|civil servants?)\b/.test(population);
  const roleOptions = studentPopulation && staffPopulation
    ? ['Student', 'Teacher/Lecturer', 'Non-teaching staff', 'Other']
    : studentPopulation
      ? ['Student', 'Other']
      : staffPopulation
        ? ['Teaching staff', 'Non-teaching staff', 'Other']
        : ['Student', 'Staff', 'Community member', 'Other'];

  return [
    {
      text: 'What is your age group?',
      options: ['15–19 years', '20–24 years', '25–29 years', '30–34 years', '35 years and above']
    },
    {
      text: 'What is your gender?',
      options: ['Male', 'Female']
    },
    {
      text: 'What is your highest educational qualification?',
      options: ['SSCE/WAEC', 'ND/NCE', 'HND/Bachelor’s degree', 'Postgraduate degree']
    },
    {
      text: studentPopulation ? 'What is your level of study?' : 'How long have you worked in this setting?',
      options: studentPopulation
        ? ['JSS 1–JSS 3', 'SSS 1–SSS 3', 'Year 1–2', 'Year 3–4', 'Postgraduate']
        : ['Less than 2 years', '2–5 years', '6–10 years', 'More than 10 years']
    },
    {
      text: 'How would you describe your role in this setting?',
      options: roleOptions
    }
  ];
};

/**
 * Builds a questionnaire that already meets the standard, without the AI.
 *
 * This is the path a student lands on when generation falls back (quota, network,
 * malformed JSON), so it has to produce a usable instrument rather than a
 * placeholder: real demographic items, one section per objective, five or more
 * single-idea Likert statements per section, and an explicit scale.
 */
const buildDeterministicQuestionnaire = ({ topic, chapter1Summary, scalePoints = 5 }) => {
  const objectives = Array.isArray(chapter1Summary?.objectives)
    ? chapter1Summary.objectives.map((item) => clip(item, 400)).filter(Boolean)
    : [];
  const researchQuestions = Array.isArray(chapter1Summary?.researchQuestions)
    ? chapter1Summary.researchQuestions.map((item) => clip(item, 400)).filter(Boolean)
    : [];
  const scope = clip(chapter1Summary?.scopeAndPopulation, 1000);
  const pillars = objectives.length ? objectives : researchQuestions;
  const options = scalePoints === 4 ? [...FOUR_POINT_OPTIONS] : [...LIKERT_OPTIONS];

  // Who the respondents are decides two demographic items, so it is read from
  // the scope rather than guessed.
  const demographics = standardDemographicItems(scope);

  const questions = demographics.map((item, index) => ({
    id: questionId('A', index),
    section: 'A',
    objectiveRef: 'demographics',
    researchQuestion: 'demographics',
    text: clip(item.text, 500),
    type: 'single_choice',
    options: item.options.slice(0, 8),
    required: true
  }));

  pillars.slice(0, 8).forEach((pillar, objectiveIndex) => {
    const section = SECTION_LETTERS[objectiveIndex + 1] || `S${objectiveIndex + 1}`;
    const construct = objectiveConstruct(pillar, scope);
    const statements = constructStatements(construct).slice(0, QUESTIONNAIRE_STANDARD.itemsPerSectionMax);
    const researchQuestion = researchQuestions[objectiveIndex] || '';

    statements.forEach((text, index) => {
      questions.push({
        id: questionId(section, index),
        section,
        objectiveRef: pillar,
        researchQuestion,
        text: clip(text, 500),
        type: 'likert',
        options: [...options],
        required: true
      });
    });
  });

  return {
    title: clip(`Questionnaire: ${topic}`, 200),
    description: clip(
      `This questionnaire supports a final year project on "${topic}". Section A collects demographic information. Each later section answers one research question, using a ${scalePoints}-point Likert scale.`,
      1000
    ),
    questions
  };
};

const chapterMentionsQuestionnaire = (content) => (
  /\b(questionnaires?|survey\s+instrument|likert)\b/i.test(stripMarkup(content))
);

const chapterDeclinesQuestionnaire = (content) => {
  const text = stripMarkup(content);
  return /QUESTIONNAIRE ITEMS\s+None\b/i.test(text)
    || /\b(?:do not|does not|will not|without)\s+(?:use |using )?(?:a |the )?questionnaire\b/i.test(text);
};

const formatQuestionnaireBlock = (questionnaire) => {
  const questions = questionnaire?.questions || [];
  const scale = detectScale(questions);
  const sectionCount = new Set(questions.map((question) => question.section)).size;
  const substantive = questions.filter((question) => question.section !== 'A' && question.objectiveRef !== 'demographics');

  // Chapter 3 has to state the instrument's number of sections, items per
  // section, and scale. Stating it here keeps the printed Chapter 3 consistent
  // with the questionnaire respondents actually receive.
  const structure = [
    `Structure: ${sectionCount} section${sectionCount === 1 ? '' : 's'} and ${questions.length} items in total.`,
    'Section A collects the demographic data of respondents.',
    substantive.length
      ? 'Each later section answers one research question, using statements the respondent rates on the scale below.'
      : '',
    scale
      ? `Each substantive item is rated on a ${scale.label} (${scale.options.join(', ')}), so the criterion mean is ${scale.criterionMean.toFixed(2)}.`
      : ''
  ].filter(Boolean).join(' ');

  const lines = [
    'Questionnaire',
    '',
    'The questions and response options for this study are listed below. Section A records who the respondent is. Each later section answers one research question.',
    '',
    structure,
    '',
    'QUESTIONNAIRE ITEMS'
  ];
  let section = '';
  let number = 0;
  questions.forEach((question) => {
    if (question.section !== section) {
      section = question.section;
      number = 0;
      const heading = question.section === 'A' || question.objectiveRef === 'demographics'
        ? 'Demographics'
        : (question.objectiveRef || `Section ${question.section}`);
      lines.push('', `Section ${question.section}: ${heading}`);
      if (question.section === 'A' || question.objectiveRef === 'demographics') {
        lines.push('Instruction: tick the option that applies to you.');
      } else {
        lines.push(`Instruction: rate each statement below on the ${scale?.label || 'Likert scale'}.`);
      }
    }
    number += 1;
    lines.push(`${number}. ${question.text}`);
    if (question.type === 'text' || !(question.options || []).length) {
      lines.push('Options: open');
    } else {
      lines.push(`Options: ${(question.options || []).join(' | ')}`);
    }
  });
  return lines.join('\n');
};

const escapeHtml = (value) => String(value || '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;');

const questionnaireBlockHtml = (block) => String(block || '')
  .split('\n')
  .map((line) => (line.trim() ? `<p>${escapeHtml(line)}</p>` : '<p></p>'))
  .join('');

const insertQuestionnaireBlock = (content, block) => {
  const text = String(content || '');
  if (/QUESTIONNAIRE ITEMS/i.test(stripMarkup(text))) return text;
  const html = /<\/p>|<br\s*\/?>/i.test(text);
  const piece = html ? questionnaireBlockHtml(block) : `\n\n${block}\n\n`;
  if (html) {
    const ref = text.search(/<p[^>]*>\s*references\b/i);
    if (ref === -1) return `${text}${piece}`;
    return `${text.slice(0, ref)}${piece}${text.slice(ref)}`;
  }
  const plain = text.match(/\n[ \t]*references\b/i);
  if (!plain) return `${text.trim()}\n\n${block}\n`;
  return `${text.slice(0, plain.index).trim()}\n\n${block}\n${text.slice(plain.index)}`;
};

const buildChapterQuestionnaireInsertion = (content, { topic = '', chapter1Summary, force = false } = {}) => {
  const existing = extractQuestionnaireFromChapter3(content, { topic });
  if (existing?.needed) {
    return { content, attached: false, reason: 'present', questionnaire: existing };
  }
  if (!force && (chapterDeclinesQuestionnaire(content) || !chapterMentionsQuestionnaire(content))) {
    return { content, attached: false, reason: 'not_required' };
  }
  if (!hasChapter1SummaryContent(chapter1Summary)) {
    return { content, attached: false, reason: 'no_objectives' };
  }
  const built = buildDeterministicQuestionnaire({ topic, chapter1Summary });
  const hasObjectiveSection = (built.questions || []).some((question) => question.section !== 'A');
  if (!hasObjectiveSection) {
    return { content, attached: false, reason: 'no_objectives' };
  }
  const next = insertQuestionnaireBlock(content, formatQuestionnaireBlock(built));
  return {
    content: next,
    attached: next !== content,
    reason: next !== content ? 'inserted' : 'present',
    questionnaire: extractQuestionnaireFromChapter3(next, { topic })
  };
};

const buildQuestionnairePrompt = ({ topic, department, domain, geoContext, chapter1Summary, scalePoints = 5 }) => {
  const geoBlock = formatGeoContextForPrompt(geoContext);
  const objectives = Array.isArray(chapter1Summary?.objectives) ? chapter1Summary.objectives : [];
  const researchQuestions = Array.isArray(chapter1Summary?.researchQuestions) ? chapter1Summary.researchQuestions : [];
  const scale = scalePoints === 4 ? FOUR_POINT_OPTIONS : LIKERT_OPTIONS;
  const criterion = scalePoints === 4 ? '2.50' : '3.00';

  return [
    'Generate a research questionnaire for a Nigerian university final year project.',
    'It must meet the departmental standard below, because Chapter 3 describes it and Chapter 4 answers every research question with its section means.',
    '',
    'Return JSON only with this exact shape:',
    '{',
    '  "title": "string",',
    '  "description": "string",',
    '  "questions": [',
    '    {',
    '      "id": "q_b_1",',
    '      "section": "B",',
    '      "objectiveRef": "<the exact objective this section serves>",',
    '      "researchQuestion": "<the exact research question this section answers>",',
    '      "text": "statement text",',
    '      "type": "single_choice|likert|text",',
    '      "options": ["..."],',
    '      "required": true',
    '    }',
    '  ]',
    '}',
    '',
    `Project topic: ${normalizeProjectTopic(topic, geoContext)}`,
    `Department: ${department}`,
    domain ? `Domain: ${domain}` : '',
    geoBlock ? `\n${geoBlock}` : '',
    '',
    'Chapter 1 anchor:',
    chapter1Summary?.problemSummary ? `Problem: ${chapter1Summary.problemSummary}` : '',
    chapter1Summary?.aim ? `Aim: ${chapter1Summary.aim}` : '',
    `Objectives:\n${objectives.map((item, index) => `${index + 1}. ${item}`).join('\n') || '(none)'}`,
    `Research questions:\n${researchQuestions.map((item, index) => `${index + 1}. ${item}`).join('\n') || '(none)'}`,
    chapter1Summary?.scopeAndPopulation
      ? `Scope and population: ${chapter1Summary.scopeAndPopulation}`
      : '',
    '',
    'Structure:',
    `- Section A holds ${QUESTIONNAIRE_STANDARD.demographicsMin} to ${QUESTIONNAIRE_STANDARD.demographicsMax} demographic items only, chosen to describe the population above (for example age group, gender, qualification, level of study or years of experience, role).`,
    '- Sections B, C, D... map one section to one Chapter 1 objective, in the same order. If there are no objectives, map one section to one research question.',
    `- Put ${QUESTIONNAIRE_STANDARD.itemsPerSectionMin} or more items in every objective section, and never more than ${QUESTIONNAIRE_STANDARD.itemsPerSectionMax}.`,
    `- The whole questionnaire must stay at or below ${QUESTIONNAIRE_STANDARD.totalMax} items.`,
    '- Set objectiveRef to the exact objective text for that section, and researchQuestion to the exact research question it answers. Use "demographics" for Section A.',
    '',
    'Item-writing rules (each violation makes the item unusable):',
    '- Write a short declarative statement the respondent can agree or disagree with. Never write a question under a likert item and never open an item with "To what extent do you agree that:".',
    '- Never restate an objective as an item. "To determine the availability of X" is an objective, not a statement; write "The availability of X is satisfactory" instead.',
    '- One idea per statement. Never join two variables with "and", because the respondent cannot say which part they answered.',
    '- No negation: avoid "not", "never", "no longer".',
    '- No leading or loaded wording, and no double negatives.',
    '- Use simple, familiar words and keep every statement under 25 words.',
    '- Response options must be exhaustive and mutually exclusive.',
    '',
    `Scale: use a ${scalePoints}-point Likert scale for all likert items, in this order: ${scale.join(', ')}. Use the same scale in every section; never mix anchors within a section. The criterion mean is ${criterion}.`,
    'Use single_choice only for demographics or clearly categorical facts. Use text at most once, for an optional comment.',
    'Keep every question inside the study area and scope above. Do not name a different state, city, or institution.',
    'Do not copy instruction labels into the title, description, or questions.'
  ].filter(Boolean).join('\n');
};

const generateObjectiveMappedQuestionnaire = async ({
  topic,
  department,
  domain = '',
  geoContext,
  chapter1Summary,
  scalePoints = 5
}) => {
  if (!hasChapter1SummaryContent(chapter1Summary)) {
    const error = new Error('Chapter 1 summary is required before generating a questionnaire');
    error.code = 'CHAPTER1_SUMMARY_REQUIRED';
    throw error;
  }

  try {
    const raw = await generateWithFallback(
      undefined,
      [{ role: 'user', content: buildQuestionnairePrompt({
        topic,
        department,
        domain,
        geoContext,
        chapter1Summary,
        scalePoints
      }) }],
      'SURVEY_GENERATION',
      { maxOutputTokens: 4000, temperature: 0.4, responseMimeType: 'application/json' }
    );
    const parsed = parseJsonObject(raw);
    // Normalise, then repair against the standard: the model is asked to follow
    // the rules, but a returned objective restated as an item, a three-item
    // section, or a missing objective mapping still has to be fixed here.
    const questions = enforceQuestionnaireStandard(
      normalizeQuestions(parsed.questions),
      { chapter1Summary, scalePoints }
    );
    if (questions.length < 6) {
      throw new Error('Questionnaire too short');
    }
    return {
      title: clip(parsed.title || `Questionnaire: ${topic}`, 200),
      description: clip(parsed.description || '', 1000),
      questions,
      source: 'ai'
    };
  } catch (error) {
    if (error?.code === 'CHAPTER1_SUMMARY_REQUIRED' || error?.name === 'AiQuotaError') throw error;
    console.error('Survey AI generation failed, using deterministic questionnaire:', error.message);
    return {
      ...buildDeterministicQuestionnaire({ topic, chapter1Summary, scalePoints }),
      source: 'fallback'
    };
  }
};

const answerValue = (answers, questionIdValue) => {
  if (!answers) return undefined;
  if (typeof answers.get === 'function') return answers.get(questionIdValue);
  return answers[questionIdValue];
};

/**
 * Makes a generated questionnaire conform to the standard before it is saved.
 *
 * The model is asked to follow the rules, but asking is not enough: it can still
 * return an objective pasted in as an item, a section of three statements, or a
 * section with no objective set. This repairs those cases instead of rejecting
 * the whole questionnaire, so a usable instrument always comes back.
 */
const enforceQuestionnaireStandard = (questions, { chapter1Summary = {}, scalePoints = 5 } = {}) => {
  const objectives = Array.isArray(chapter1Summary?.objectives) ? chapter1Summary.objectives.filter(Boolean) : [];
  const researchQuestions = Array.isArray(chapter1Summary?.researchQuestions) ? chapter1Summary.researchQuestions.filter(Boolean) : [];
  const scope = clip(chapter1Summary?.scopeAndPopulation, 1000);
  const options = scalePoints === 4 ? [...FOUR_POINT_OPTIONS] : [...LIKERT_OPTIONS];

  // 1. Drop items a respondent cannot answer, and unify the scale per section.
  const kept = (questions || []).filter((question) => itemIssues(question).fatal.length === 0);

  const sectionOrder = [];
  kept.forEach((question) => {
    if (!sectionOrder.includes(question.section)) sectionOrder.push(question.section);
  });

  // 2. Point every objective section at its objective and research question, in
  //    Chapter 1 order, when the model left them empty.
  const objectiveSections = sectionOrder.filter((section) => section !== 'A');
  const bySection = new Map();
  kept.forEach((question) => {
    if (!bySection.has(question.section)) bySection.set(question.section, []);
    bySection.get(question.section).push(question);
  });

  objectiveSections.forEach((section, index) => {
    const items = bySection.get(section) || [];
    if (!items.length) return;
    const objective = objectives[index] || researchQuestions[index] || '';
    const researchQuestion = researchQuestions[index] || '';
    items.forEach((item) => {
      if (!item.objectiveRef || item.objectiveRef === 'demographics') item.objectiveRef = objective;
      if (!item.researchQuestion || item.researchQuestion === 'demographics') item.researchQuestion = researchQuestion;
    });
  });

  // 3. Keep the best items per section, trim over-long sections, and top up a
  //    section that came back short so its mean is stable.
  sectionOrder.forEach((section) => {
    let items = bySection.get(section) || [];
    if (!items.length) return;

    if (section === 'A' && items.length > QUESTIONNAIRE_STANDARD.demographicsMax) {
      items = items.slice(0, QUESTIONNAIRE_STANDARD.demographicsMax);
    }

    // A demographic section with one or two items cannot describe the sample in
    // 4.2, so fill it from the standard block rather than shipping it thin.
    if (section === 'A' && items.length < QUESTIONNAIRE_STANDARD.demographicsMin) {
      const templates = standardDemographicItems(scope);
      let index = items.length;
      for (const template of templates) {
        if (items.length >= QUESTIONNAIRE_STANDARD.demographicsMin) break;
        if (items.some((item) => item.text.toLowerCase() === template.text.toLowerCase())) continue;
        items.push({
          id: questionId('A', index),
          section: 'A',
          objectiveRef: 'demographics',
          researchQuestion: 'demographics',
          text: clip(template.text, 500),
          type: 'single_choice',
          options: template.options.slice(0, 8),
          required: true
        });
        index += 1;
      }
    }

    if (section !== 'A' && items.length > QUESTIONNAIRE_STANDARD.itemsPerSectionMax) {
      // Drop warned items first (negated, too long, too short) before good ones.
      items = items
        .map((item, order) => ({ item, order, penalty: itemIssues(item).warning.length }))
        .sort((left, right) => left.penalty - right.penalty || left.order - right.order)
        .slice(0, QUESTIONNAIRE_STANDARD.itemsPerSectionMax)
        .map((entry) => entry.item);
    }

    if (section !== 'A' && items.length < QUESTIONNAIRE_STANDARD.itemsPerSectionMin) {
      const objective = items[0]?.objectiveRef || objectives[objectiveSections.indexOf(section)] || '';
      const generated = constructStatements(objectiveConstruct(objective, scope))
        .filter((text) => !items.some((item) => item.text.toLowerCase() === text.toLowerCase()));
      let index = items.length;
      while (items.length < QUESTIONNAIRE_STANDARD.itemsPerSectionMin && generated.length) {
        items.push({
          id: questionId(section, index),
          section,
          objectiveRef: objective,
          researchQuestion: items[0]?.researchQuestion || '',
          text: clip(generated.shift(), 500),
          type: 'likert',
          options: [...options],
          required: true
        });
        index += 1;
      }
    }

    // Every likert item in a section answers on the same scale.
    const sectionScale = detectScale(items) || { options };
    items.forEach((item) => {
      if (item.type === 'likert') item.options = [...sectionScale.options];
    });

    bySection.set(section, items);
  });

  // 4. Rebuild with Section A first, then the rest in their original order, and
  //    keep ids unique.
  const seen = new Set();
  const ordered = [];
  const finalOrder = sectionOrder.includes('A')
    ? ['A', ...sectionOrder.filter((section) => section !== 'A')]
    : sectionOrder;
  finalOrder.forEach((section) => {
    (bySection.get(section) || []).forEach((item, index) => {
      let id = item.id || questionId(section, index);
      if (seen.has(id)) id = `${questionId(section, index)}_${crypto.randomBytes(2).toString('hex')}`;
      seen.add(id);
      ordered.push({ ...item, id });
    });
  });

  return ordered.slice(0, QUESTIONNAIRE_STANDARD.totalMax);
};

const aggregateSurveyResults = (survey, responses) => {
  const list = Array.isArray(responses) ? responses : [];
  const totalResponses = list.length;
  const questions = Array.isArray(survey?.questions) ? survey.questions : [];

  const byQuestion = questions.map((question) => {
    const counts = {};
    let answered = 0;
    const textSamples = [];

    list.forEach((response) => {
      const value = answerValue(response.answers, question.id);
      if (value == null || value === '') return;
      answered += 1;
      if (question.type === 'text') {
        if (textSamples.length < 5) textSamples.push(clip(value, 180));
        return;
      }
      const key = String(value);
      counts[key] = (counts[key] || 0) + 1;
    });

    const options = question.type === 'text'
      ? []
      : (question.options?.length ? question.options : Object.keys(counts));

    const distribution = options.map((option) => {
      const count = counts[option] || 0;
      return {
        option,
        count,
        percent: answered ? Math.round((count / answered) * 1000) / 10 : 0
      };
    });

    Object.keys(counts).forEach((option) => {
      if (distribution.some((item) => item.option === option)) return;
      distribution.push({
        option,
        count: counts[option],
        percent: answered ? Math.round((counts[option] / answered) * 1000) / 10 : 0
      });
    });

    return {
      id: question.id,
      section: question.section,
      objectiveRef: question.objectiveRef,
      text: question.text,
      type: question.type,
      answered,
      distribution,
      textSamples
    };
  });

  const sectionMap = new Map();
  byQuestion.forEach((item) => {
    const key = item.section || 'A';
    if (!sectionMap.has(key)) {
      sectionMap.set(key, {
        section: key,
        objectiveRef: item.objectiveRef || '',
        questions: []
      });
    }
    const bucket = sectionMap.get(key);
    if (!bucket.objectiveRef && item.objectiveRef) bucket.objectiveRef = item.objectiveRef;
    bucket.questions.push(item);
  });

  return {
    totalResponses,
    sections: [...sectionMap.values()],
    questions: byQuestion
  };
};

/**
 * Likert weight for one option. The scale length is taken from the options that
 * actually exist, so a 4-point scale (no Neutral) is scored 1-4 and a 5-point
 * scale 1-5, which is what decides the criterion mean (2.50 or 3.00).
 */
const likertRank = (option) => {
  const text = String(option || '').trim();
  if (/^strongly\s+disagree$/i.test(text)) return 1;
  if (/^disagree$/i.test(text)) return 2;
  if (/^(?:neutral|undecided|neither|not\s+sure)$/i.test(text)) return 3;
  if (/^agree$/i.test(text)) return 4;
  if (/^strongly\s+agree$/i.test(text)) return 5;
  return 0;
};

/**
 * Exact mean and standard deviation for one Likert question, computed from the
 * real response counts. Doing this in code is what stops Chapter 4 from
 * reporting invented means or a mean that contradicts the percentages above it.
 */
const questionStatistics = (question) => {
  if (!question || question.type === 'text') return null;
  const distribution = Array.isArray(question.distribution) ? question.distribution : [];
  const options = distribution.map((item) => String(item.option || '').trim());
  if (!isLikertOptions(options)) return null;

  const ranked = distribution
    .map((item) => ({ count: Number(item.count) || 0, rank: likertRank(item.option) }))
    .filter((item) => item.rank > 0 && item.count > 0);
  if (!ranked.length) return null;

  // Re-map 1-5 ranks onto the scale that is actually present, so "Strongly
  // Disagree" is 1 whether the scale has four points or five.
  const hasNeutral = options.some((option) => /^(?:neutral|undecided|neither|not\s+sure)$/i.test(option));
  const scaleLength = hasNeutral ? 5 : 4;
  const weightOf = (rank) => {
    if (scaleLength === 5) return rank;
    if (rank <= 2) return rank;
    return rank - 1; // agree=3, strongly agree=4 on a four-point scale
  };

  const n = ranked.reduce((sum, item) => sum + item.count, 0);
  if (!n) return null;
  const mean = ranked.reduce((sum, item) => sum + weightOf(item.rank) * item.count, 0) / n;
  const variance = n > 1
    ? ranked.reduce((sum, item) => sum + item.count * ((weightOf(item.rank) - mean) ** 2), 0) / (n - 1)
    : 0;
  const criterion = (scaleLength + 1) / 2;

  return {
    n,
    scaleLength,
    criterion,
    mean: Math.round(mean * 100) / 100,
    sd: Math.round(Math.sqrt(variance) * 100) / 100,
    decision: mean >= criterion ? 'Agree' : 'Disagree'
  };
};

/** Per-section (i.e. per research question) grand mean over its Likert items. */
const sectionStatistics = (section) => {
  const stats = (section?.questions || [])
    .map((question) => questionStatistics(question))
    .filter(Boolean);
  if (!stats.length) return null;
  const mean = stats.reduce((sum, item) => sum + item.mean, 0) / stats.length;
  const sd = Math.sqrt(stats.reduce((sum, item) => sum + (item.sd ** 2), 0) / stats.length);
  const criterion = stats[0].criterion;
  return {
    items: stats.length,
    criterion,
    mean: Math.round(mean * 100) / 100,
    sd: Math.round(sd * 100) / 100,
    decision: mean >= criterion ? 'Agree' : 'Disagree'
  };
};

const formatSurveyResultsForPrompt = (results, { maxChars = 4500 } = {}) => {
  if (!results || !results.totalResponses) return '';
  const lines = [
    'Live questionnaire results (use these real aggregated figures in Chapter 4; do not invent different percentages, means, or standard deviations):',
    `Total responses: ${results.totalResponses}`,
    'The mean, standard deviation and decision below were computed from the real responses. Use them exactly; do not recalculate or round differently.'
  ];

  (results.sections || []).forEach((section) => {
    const summary = sectionStatistics(section);
    lines.push('', `Section ${section.section}${section.objectiveRef ? ` (${section.objectiveRef})` : ''}:`);
    if (summary) {
      lines.push(
        `Section mean ${summary.mean}, standard deviation ${summary.sd}, criterion mean ${summary.criterion.toFixed(2)} -> ${summary.decision}`
      );
    }
    (section.questions || []).forEach((question) => {
      if (question.type === 'text') {
        lines.push(`- ${question.text}: ${question.answered} open responses`);
        return;
      }
      const top = (question.distribution || [])
        .filter((item) => item.count > 0)
        .sort((left, right) => right.count - left.count)
        .slice(0, 4)
        .map((item) => `${item.option} ${item.count} (${item.percent}%)`)
        .join('; ');
      const stats = questionStatistics(question);
      const computed = stats
        ? ` [mean ${stats.mean.toFixed(2)}, SD ${stats.sd.toFixed(2)}, ${stats.decision}]`
        : '';
      lines.push(`- ${question.text}: n=${question.answered}${top ? `; ${top}` : ''}${computed}`);
    });
  });

  const block = String(lines.join('\n'));
  if (block.length <= maxChars) return block;
  // Cut on a line boundary so a truncated tail cannot leave half a data line
  // (and half a computed mean) behind.
  const cut = block.slice(0, maxChars);
  const lastBreak = cut.lastIndexOf('\n');
  return (lastBreak > maxChars * 0.6 ? cut.slice(0, lastBreak) : cut).trim();
};

const publicSurveyView = (survey) => ({
  slug: survey.slug,
  title: survey.title,
  description: survey.description,
  questions: (survey.questions || []).map((question) => ({
    id: question.id,
    section: question.section,
    text: question.text,
    type: question.type,
    options: question.options || [],
    required: question.required !== false
  }))
});

const buildPublicSurveyUrl = (slug) => {
  const base = String(process.env.CLIENT_URL || process.env.APP_URL || 'http://localhost:5173')
    .trim()
    .replace(/\/$/, '');
  return `${base}/s/${slug}`;
};

module.exports = {
  LIKERT_OPTIONS,
  FOUR_POINT_OPTIONS,
  QUESTIONNAIRE_STANDARD,
  detectScale,
  objectiveConstruct,
  constructStatements,
  itemIssues,
  enforceQuestionnaireStandard,
  buildQuestionnairePrompt,
  createSurveySlug,
  slugifySurveyName,
  generateObjectiveMappedQuestionnaire,
  buildDeterministicQuestionnaire,
  extractQuestionnaireFromChapter3,
  buildChapterQuestionnaireInsertion,
  normalizeQuestions,
  aggregateSurveyResults,
  questionStatistics,
  sectionStatistics,
  formatSurveyResultsForPrompt,
  publicSurveyView,
  buildPublicSurveyUrl
};
