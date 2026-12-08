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

const buildDeterministicQuestionnaire = ({ topic, chapter1Summary }) => {
  const objectives = Array.isArray(chapter1Summary?.objectives)
    ? chapter1Summary.objectives.map((item) => clip(item, 400)).filter(Boolean)
    : [];
  const researchQuestions = Array.isArray(chapter1Summary?.researchQuestions)
    ? chapter1Summary.researchQuestions.map((item) => clip(item, 400)).filter(Boolean)
    : [];
  const scope = clip(chapter1Summary?.scopeAndPopulation, 1000);
  const pillars = objectives.length ? objectives : researchQuestions;

  const questions = [
    {
      id: questionId('A', 0),
      section: 'A',
      objectiveRef: 'demographics',
      text: 'What is your age group?',
      type: 'single_choice',
      options: ['Under 18', '18–24', '25–34', '35–44', '45 and above'],
      required: true
    },
    {
      id: questionId('A', 1),
      section: 'A',
      objectiveRef: 'demographics',
      text: 'What is your gender?',
      type: 'single_choice',
      options: ['Male', 'Female', 'Prefer not to say'],
      required: true
    },
    {
      id: questionId('A', 2),
      section: 'A',
      objectiveRef: 'demographics',
      text: scope
        ? `Which group best describes your role in this study setting (${scope})?`
        : 'Which group best describes your role in this study setting?',
      type: 'single_choice',
      options: ['Student', 'Staff', 'Community member', 'Other'],
      required: true
    }
  ];

  pillars.slice(0, 8).forEach((objective, objectiveIndex) => {
    const section = SECTION_LETTERS[objectiveIndex + 1] || `S${objectiveIndex + 1}`;
    const stems = [
      `To what extent do you agree that: ${objective}`,
      `How often does this apply in your setting: ${objective}`,
      `How satisfied are you with current practice related to: ${objective}`,
      `How important is improvement in this area: ${objective}`
    ].slice(0, 4);

    stems.forEach((text, index) => {
      questions.push({
        id: questionId(section, index),
        section,
        objectiveRef: objective,
        text: clip(text, 500),
        type: 'likert',
        options: [...LIKERT_OPTIONS],
        required: true
      });
    });
  });

  return {
    title: clip(`Questionnaire: ${topic}`, 200),
    description: clip(
      `This questionnaire supports a final year project on "${topic}". Section A collects demographics. Later sections map to the study objectives.`,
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
  const lines = [
    'Questionnaire',
    '',
    'The questions and response options for this study are listed below. Section A records who the respondent is. Each later section uses one specific objective from Chapter 1, in the same wording.',
    '',
    'QUESTIONNAIRE ITEMS'
  ];
  let section = '';
  let number = 0;
  (questionnaire?.questions || []).forEach((question) => {
    if (question.section !== section) {
      section = question.section;
      number = 0;
      const heading = question.section === 'A' || question.objectiveRef === 'demographics'
        ? 'Demographics'
        : (question.objectiveRef || `Section ${question.section}`);
      lines.push('', `Section ${question.section}: ${heading}`);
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

const buildQuestionnairePrompt = ({ topic, department, domain, geoContext, chapter1Summary }) => {
  const geoBlock = formatGeoContextForPrompt(geoContext);
  const objectives = Array.isArray(chapter1Summary?.objectives) ? chapter1Summary.objectives : [];
  const researchQuestions = Array.isArray(chapter1Summary?.researchQuestions) ? chapter1Summary.researchQuestions : [];

  return [
    'Generate an objective-mapped research questionnaire for a Nigerian university final year project.',
    'Return JSON only with this exact shape:',
    '{',
    '  "title": "string",',
    '  "description": "string",',
    '  "questions": [',
    '    {',
    '      "id": "q_a_1",',
    '      "section": "A",',
    '      "objectiveRef": "demographics",',
    '      "text": "question text",',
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
    'Rules:',
    '- Section A captures respondent demographics tied to scopeAndPopulation (3–5 items).',
    '- Create Sections B, C, D... that map 1-to-1 to each objective (prefer objectives; if none, use research questions).',
    '- Put 3–4 clear items in each objective section.',
    '- Set objectiveRef to the exact objective/research-question text for objective sections, and "demographics" for Section A.',
    '- Prefer likert or single_choice for measurable items. Use text sparingly.',
    '- For likert use: Strongly Disagree, Disagree, Neutral, Agree, Strongly Agree.',
    '- Keep wording plain, ethical, and suitable for mobile respondents.',
    '- Keep every question inside the study area and the scope above. Do not name a different state, city, or institution.',
    '- Do not copy instruction labels into the title, description, or questions.'
  ].filter(Boolean).join('\n');
};

const generateObjectiveMappedQuestionnaire = async ({
  topic,
  department,
  domain = '',
  geoContext,
  chapter1Summary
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
        chapter1Summary
      }) }],
      'SURVEY_GENERATION',
      { maxOutputTokens: 2500, temperature: 0.4, responseMimeType: 'application/json' }
    );
    const parsed = parseJsonObject(raw);
    const questions = normalizeQuestions(parsed.questions);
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
      ...buildDeterministicQuestionnaire({ topic, chapter1Summary }),
      source: 'fallback'
    };
  }
};

const answerValue = (answers, questionIdValue) => {
  if (!answers) return undefined;
  if (typeof answers.get === 'function') return answers.get(questionIdValue);
  return answers[questionIdValue];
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

const formatSurveyResultsForPrompt = (results, { maxChars = 3500 } = {}) => {
  if (!results || !results.totalResponses) return '';
  const lines = [
    'Live questionnaire results (use these real aggregated figures in Chapter 4; do not invent different percentages):',
    `Total responses: ${results.totalResponses}`
  ];

  (results.sections || []).forEach((section) => {
    lines.push('', `Section ${section.section}${section.objectiveRef ? ` (${section.objectiveRef})` : ''}:`);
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
      lines.push(`- ${question.text}: n=${question.answered}${top ? `; ${top}` : ''}`);
    });
  });

  return String(lines.join('\n')).slice(0, maxChars);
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
  createSurveySlug,
  slugifySurveyName,
  generateObjectiveMappedQuestionnaire,
  buildDeterministicQuestionnaire,
  extractQuestionnaireFromChapter3,
  buildChapterQuestionnaireInsertion,
  normalizeQuestions,
  aggregateSurveyResults,
  formatSurveyResultsForPrompt,
  publicSurveyView,
  buildPublicSurveyUrl
};
