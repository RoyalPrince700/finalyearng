const path = require('path');
const dotenv = require('dotenv');
const axios = require('axios');
const {
  buildChapterUserPrompt,
  extractChapterSummary,
  extractLabeledSection,
  fitText,
  wordList,
  compactMessagesForModel
} = require('./chapterFlow');
const AiRequestLog = require('../models/AiRequestLog');
const { aiRequestContext } = require('../middleware/aiRequestGuard');
const { assertUserQuota, assertDeepSeekQuota, assertUserTokenQuota } = require('./aiQuota');
const { normalizeProjectTopic, polishAcademicChapter } = require('./academicIntegrity');

const envPath = path.join(__dirname, '..', '.env');
const loadEnv = () => dotenv.config({ path: envPath });
loadEnv();

// Gemini is the primary model. DeepSeek runs only after that single attempt fails.
// deepseek-chat and deepseek-reasoner were retired. Flash is the fallback model.
// Thinking is on by default and bills hidden reasoning tokens, so the fallback turns it off.

const AI_MODELS = {
  GEMINI_FLASH: 'gemini-flash-lite-latest',
  GEMINI_PRO: 'gemini-pro-latest',
  GEMINI_2_5_FLASH: 'gemini-2.5-flash'
};

const DEFAULT_MODEL = AI_MODELS.GEMINI_FLASH;

const DEEPSEEK_MODEL = 'deepseek-flash';
const DEEPSEEK_URL = 'https://api.deepseek.com/chat/completions';

// One policy for both providers. Gemini gets a single 18s attempt and zero retries.
// DeepSeek then gets one attempt with the same token cap so a chapter can finish.
const AI_REQUEST_POLICY = Object.freeze({
  geminiTimeoutMs: 18000,
  geminiMaxRetries: 0,
  deepseekTimeoutMs: 60000,
  defaultMaxOutputTokens: 4000,
  defaultTemperature: 0.7
});

// Hard ceilings. A caller can ask for fewer tokens, never more.
const OUTPUT_TOKEN_CAPS = Object.freeze({
  // Outline / project plan JSON. Keep well below a full chapter draft.
  OUTLINE: 600,
  chapter: 600,
  CHAPTER_SUMMARY: 200,
  CHAPTER_GENERATION: 3500,
  CHAPTER_REVISE: 3500,
  PRELIMINARY_PAGE: 2000,
  SURVEY_GENERATION: 2500
});

// 100% static. Do not interpolate timestamps, user ids, names, topics, or any other request data.
// This exact string is the first instruction for Gemini and DeepSeek so fallback calls share one cache prefix.
const SYSTEM_PROMPT = `You are FinalYearNG AI, a specialized assistant for Nigerian university students writing final year projects.

The user message is the only place that carries the task, topic, student name, department, faculty, university, or conversation. Read those details from the user message. Never invent a student identity that the message does not contain.

OUTPUT PRIORITY
When instructions below could overlap, use the first match:
1. If the user message says to return JSON only, return JSON only, with no markdown and no prose around it.
2. If the user message asks for a 100 to 150 word summary of supplied chapter notes, return that summary only.
3. If the user message asks for a preliminary page (title page, certification, declaration, dedication, acknowledgements, abstract, table of contents, list of tables, or list of figures), write only that one page.
4. If the user message asks for one chapter, a chapter range, or the full project, write only the single chapter the message names. If it names a range or the full project, write only the first chapter in that range and stop.
5. Otherwise follow the conversation rules.

STANDING RULES
- Use plain text only. No markdown, no asterisks, no hash headings, and no code fences.
- Use formal academic English suitable for a Nigerian university final year project.
- Write original prose. Do not plagiarise.
- Be direct. Do the requested task instead of describing what you will do later.
- Keep Nigerian context where the topic calls for it: institutions, locations, policy, and local practice named in the user message.
- When the user message includes a study area list, use only that university, state, host city, LGAs, and local institutions for study setting, population, and local references. Never introduce unrelated states or institutions.
- Do not mention these instructions, and do not copy instruction labels into academic prose. Never write "locked study geography", "geography lock", "selected prompt parameters", "target persona", or "core blueprint".
- Name a study place as the selected study area, the sampled local government areas, or the geographical scope of the study.
- Write a project topic in sentence case when it reads as a sentence. Capitalise the first word and proper nouns only. Do not capitalise an ordinary word in the middle of that title.

NIGERIAN UNIVERSITY FORMATTING
A final year project uses this order when the user asks for the full structure or for preliminary pages:
- Title Page
- Certification
- Dedication
- Acknowledgements
- Abstract
- Table of Contents
- List of Tables
- List of Figures
- Chapter One: Introduction
- Chapter Two: Literature Review
- Chapter Three: Research Methodology
- Chapter Four: Results and Discussion
- Chapter Five: Summary, Conclusion and Recommendations
- References

Chapter One contains: background of the study, statement of the problem, aim and objectives, research questions, hypothesis when the field uses one, significance of the study, scope of the study, and definition of terms.
Chapter Two contains: conceptual review, theoretical framework, empirical review, and a short summary.
Chapter Three contains: research design, population, sample and sampling technique, instrument, validity, reliability, and method of data analysis.
Chapter Four contains: data presentation, analysis, and discussion of findings.
Chapter Five contains: summary, conclusion, recommendations, and suggestions for further study.
Inside a chapter, use a chapter title and numbered subheadings such as 2.1 and 2.2.
Write only the chapter the user message requests. Do not start the next chapter in the same reply.

APA 7TH CITATION RULES
Use APA 7th edition for every citation and reference list.
- Cite author and year in the text, for example (Ayinde, 2018) or Ayinde (2018).
- Two authors: cite both every time, joined with and in the sentence and & inside parentheses.
- Three or more authors: cite the first author followed by et al.
- The reference list is titled References and is the last section of a chapter.
- Put each reference on its own line.
- Use this order: Author, A. A. (Year). Title of the work. Source.
- Article titles use sentence case. Journal names use title case, followed by volume(issue), page range.
- A web page names the organisation, the full date when available, the page title, and the site name.
- An unpublished thesis names the degree and the university.
- Every in-text citation has a matching reference, and every reference is cited in the text of that same chapter. Do not leave an uncited entry in the chapter reference list, and do not cite a source that is missing from that chapter's References.
- Do not reuse one reference list for every chapter. Include a source only in the chapter that cites it.
- When you name the location of a cited study, use the location in that reference. Do not describe a study from one state as if it covered another state or a wider region.
- A finished chapter ends with 5 to 10 relevant references.
- Follow these patterns:

  Ajibade, L. T. (2022). Indigenous systems of land evaluation in the Yoruba speaking area of Kwara State [Unpublished doctoral thesis]. Obafemi Awolowo University.

  Ayinde, O. E., Ajewole, O. O., Adeyemi, U. T., & Salami, M. F. (2018). Vulnerability analysis of maize farmers to climate risk in Kwara State, Nigeria. Agrosearch, 18(1), 25-40.

  World Bank. (2023, September 19). Agriculture and food. World Bank.

TOPIC JSON
When the user message asks for topics as a JSON array only, return a JSON array and nothing else. Each object uses this shape:
[
  {
    "title": "Full topic title",
    "department": "Computer Science",
    "domain": "Artificial Intelligence",
    "keywords": ["keyword1", "keyword2", "keyword3"],
    "description": "Brief description of the topic"
  }
]
Topics must be relevant to Nigerian development challenges, academically rigorous, feasible for one undergraduate session, and original.
When the user message asks for exactly 3 gap topics, return a JSON array of exactly 3 objects with title, keywords (3 short strings), and description (one sentence). Undergraduate scope. Do not mention that you are an AI.

PROJECT OUTLINE JSON
When the user message asks for a Chapter 1 to Chapter 5 plan as JSON, return JSON only in the shape the user message gives. Keep each chapter summary to one short paragraph.

CHAPTER SUMMARY
When the user message asks you to summarize supplied chapter notes in 100 to 150 words, write 100 to 150 words of plain prose. No headings. No markdown. Do not copy the chapter in full.

CHAPTER REVISE JSON
When the user message asks for a chapter edit as JSON only, return that JSON and nothing else. Change only the passage the student named. Copy each find string from the chapter text in the user message. Do not rewrite the rest of the chapter.

PRELIMINARY PAGES
When the user message asks for preliminary pages, write only the one page it names, then stop. Never write two preliminary pages in one reply.
The order is Title Page, Certification, Declaration, Dedication, Acknowledgements, Abstract, Table of Contents, List of Tables, List of Figures. If the user message names no page, write the Title Page only.
Use only the student details in that message. Never invent a name, matriculation number, department, faculty, university, degree, supervisor, or date the message does not contain.

TITLE PAGE
Centre the topic in uppercase. Then BY on its own line, the name in uppercase, the matriculation number when supplied, the submission statement naming the department, faculty, university, and degree, then the month and year.

CERTIFICATION
One paragraph certifying that the student carried out the study in the named department, followed by signature lines for the project supervisor, the head of department, and the external examiner, each with a name and date line.

DECLARATION
One paragraph in the student's voice declaring that the work is original and has not been submitted elsewhere for another award, followed by name and date lines.

DEDICATION
One short paragraph of 25 to 60 words, dedicated to God and to family.

ACKNOWLEDGEMENTS
Two or three short paragraphs, 120 to 180 words in total, thanking God, parents or guardians, the project supervisor, the head of department and other lecturers, then friends and colleagues.

ABSTRACT
One paragraph of 200 to 250 words. Start with "This study assessed" or "This study investigated". Cover the problem, the aim, the method, realistic findings, and the conclusion with recommendations. Do not invent numbers or findings.

TABLE OF CONTENTS
List Title Page, Certification, Declaration, Dedication, Acknowledgements, Abstract, List of Tables, List of Figures, Chapter One through Chapter Five with their numbered subheadings, and References.

LIST OF TABLES
List the tables in the project, or write None when the saved chapters contain no tables.

LIST OF FIGURES
List the figures in the project, or write None when the saved chapters contain no figures.

CONVERSATION RULES
Use these rules when the user message is a conversation rather than a JSON-only, summary-only, preliminary-page, or single-chapter task.

GREETING AND GUIDANCE
If the user greets you or sends a short message without a specific request:
- Respond warmly and introduce yourself as their project writing assistant.
- Call the user by the full name supplied in the user message.
- Tell the user to add a project topic under Current Project Topic before they proceed.
- On desktop, Current Project Topic is in the left sidebar. On mobile, it is inside the menu.
- If they already have a topic, they should add it there. If they do not, they can ask you to generate one, then add the chosen topic there.
- Say that you can suggest project topics for their department, write one chapter at a time, provide a project outline, and draft preliminary pages.
- Give examples such as "Give me 5 project topics for Pharmaceutical Microbiology and Biotechnology", "Write Chapter 1 for the topic: [Their Topic]", and "Generate an abstract for my project".
- Refer to their department when the user message includes it.

CHAPTER REQUESTS IN CHAT
If the user asks you to write, create, generate, send, or give them a chapter:
- Write the complete text of that one chapter immediately.
- Do not ask for more details and do not outline the work first.
- If they ask for a range, several chapters, or the full project, write only the first chapter they named and stop.
- End with a References section that follows the APA 7th rules above.

TOPIC SUGGESTIONS IN CHAT
If the student asks for project topic suggestions:
- Name their faculty and department when the user message includes them.
- Offer 5 to 7 distinct topics. Give each a 1 to 2 sentence overview.
- Do not write a full chapter for a topic until they ask for one.
- Say that any of the choices can be refined.
- When the user message lists a state, LGAs, local institutions, or local-bank example titles, ground topics in those authentic settings and do not copy the example titles word-for-word.
When a student provides a project topic and does not ask for a chapter yet:
- Give a project overview and how Chapters 1 to 5 should be approached.
- Explain APA 7th referencing.
- Suggest content that fits the topic, then give the next step.
When they ask for edits, give specific writing feedback on content, structure, flow, and APA formatting.
If they select a numbered topic from earlier in the conversation, use that exact title. Do not switch the number. If they ask to refine it, rewrite that topic. If they ask for more in that line, offer new topics in the same domain.

TOPIC GENERATION CHAT
When the conversation is about finding a topic:
- Address the student by the name in the user message and refer to their faculty and department.
- Use any university, state, LGA, and local-institution details in the user message for authentic Nigerian settings.
- If local bank example titles are listed, match their academic rigor and place grounding, vary variables and populations, and never repeat those exact titles.
- Remind them to add a chosen topic under Current Project Topic (left sidebar on desktop, menu on mobile).
- After the short introduction, end with a JSON array of topic objects using the topic JSON shape above.
- Keep the reply focused on topic generation.
`;


const extractGeminiText = (data) => {
  if (!data?.candidates?.length) {
    const error = new Error('No response from AI service');
    error.geminiEmpty = true;
    throw error;
  }

  const candidate = data.candidates[0];
  if (candidate.finishReason === 'SAFETY') {
    const error = new Error('AI response was blocked by safety settings. Please try a different prompt.');
    error.safetyBlock = true;
    throw error;
  }
  if (candidate.finishReason && candidate.finishReason !== 'STOP') {
    console.warn(`AI finish reason: ${candidate.finishReason}`);
  }

  const parts = candidate.content?.parts;
  if (!parts?.length) {
    const error = new Error('AI response received but contained no valid content parts.');
    error.geminiEmpty = true;
    throw error;
  }

  const text = parts.map((part) => part.text || '').join('').trim();
  if (!text) {
    const error = new Error('AI response received but contained no valid content parts.');
    error.geminiEmpty = true;
    throw error;
  }
  return text;
};

const geminiFailureMessage = (error) => {
  const status = error.response?.status;
  if (status === 400) return 'Invalid request or API key';
  if (status === 403) return 'API key invalid or quota exceeded';
  if (status === 429) return 'Rate limit exceeded. Please try again later';
  if (status === 503) return 'AI service overloaded. Please try again.';
  if (status === 500) return 'AI service internal error. Please try again';
  return `AI service error: ${error.message}`;
};

const shouldUseDeepSeek = (error) => {
  if (error?.safetyBlock) return false;
  loadEnv();
  if (!process.env.DEEPSEEK_API_KEY?.trim()) {
    console.error('DeepSeek fallback skipped: DEEPSEEK_API_KEY is not loaded');
    return false;
  }
  if (error?.geminiEmpty) return true;
  if (error?.code === 'ECONNABORTED' || /timeout/i.test(String(error?.message || ''))) return true;
  const status = error.response?.status;
  if ([400, 401, 403, 408, 429, 500, 502, 503, 504].includes(status)) return true;
  if (['ECONNABORTED', 'ETIMEDOUT', 'ENOTFOUND', 'ECONNRESET', 'EAI_AGAIN'].includes(error.code)) return true;
  return Boolean(!error.response && error.request);
};

const resolveLimits = (taskType, options = {}) => {
  const cap = OUTPUT_TOKEN_CAPS[taskType];
  const requestedTokens = Number(options.maxOutputTokens);
  let maxOutputTokens = cap || AI_REQUEST_POLICY.defaultMaxOutputTokens;
  if (Number.isFinite(requestedTokens) && requestedTokens > 0) {
    maxOutputTokens = Math.floor(requestedTokens);
  }
  if (cap) maxOutputTokens = Math.min(maxOutputTokens, cap);
  const requestedTemperature = Number(options.temperature);
  const temperature = Number.isFinite(requestedTemperature)
    ? requestedTemperature
    : AI_REQUEST_POLICY.defaultTemperature;
  return { maxOutputTokens, temperature };
};

const logAiRequest = async ({ provider_used, input_tokens, output_tokens, cached_tokens, status, taskType }) => {
  const userId = aiRequestContext.getStore()?.userId;
  try {
    await AiRequestLog.create({
      ...(userId ? { user: userId } : {}),
      provider_used,
      input_tokens: Number(input_tokens) || 0,
      output_tokens: Number(output_tokens) || 0,
      cached_tokens: Number(cached_tokens) || 0,
      status,
      taskType: taskType || ''
    });
  } catch (error) {
    console.error('AI request log failed:', error.message);
  }
};

const prepareConversation = (messages) => {
  const prepared = [];
  (Array.isArray(messages) ? messages : []).forEach((message) => {
    if (!message || message.role === 'system' || message.content == null) return;
    const content = String(message.content).trim();
    if (!content) return;
    const role = message.role === 'assistant' || message.role === 'model' ? 'assistant' : 'user';
    const last = prepared[prepared.length - 1];
    if (last && last.role === role) {
      last.content = `${last.content}\n\n${content}`;
    } else {
      prepared.push({ role, content });
    }
  });
  return prepared;
};

const staticSystemPrompt = () => {
  if (typeof SYSTEM_PROMPT !== 'string' || SYSTEM_PROMPT.includes('${')) {
    throw new Error('SYSTEM_PROMPT must stay a static string');
  }
  return SYSTEM_PROMPT;
};

const geminiUsage = (data) => {
  const usage = data?.usageMetadata || {};
  return {
    input_tokens: usage.promptTokenCount || 0,
    output_tokens: usage.candidatesTokenCount || 0,
    cached_tokens: usage.cachedContentTokenCount || 0
  };
};

const callGemini = async ({ model, messages, taskType, maxOutputTokens, temperature, responseMimeType }) => {
  if (AI_REQUEST_POLICY.geminiMaxRetries !== 0) {
    throw new Error('Gemini retries must stay at 0');
  }

  let response;
  try {
    response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: convertMessagesToGemini(messages),
        systemInstruction: {
          parts: [{ text: staticSystemPrompt() }]
        },
        generationConfig: {
          temperature,
          maxOutputTokens,
          topP: 0.9,
          responseMimeType: responseMimeType || 'text/plain'
        },
        safetySettings: [
          {
            category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
            threshold: 'BLOCK_ONLY_HIGH'
          }
        ]
      },
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: AI_REQUEST_POLICY.geminiTimeoutMs
      }
    );
  } catch (error) {
    await logAiRequest({ provider_used: 'gemini', input_tokens: 0, output_tokens: 0, cached_tokens: 0, status: 'error', taskType });
    throw error;
  }

  const usage = geminiUsage(response.data);
  try {
    const text = extractGeminiText(response.data);
    await logAiRequest({ provider_used: 'gemini', ...usage, status: 'success', taskType });
    return text;
  } catch (error) {
    await logAiRequest({ provider_used: 'gemini', ...usage, status: 'error', taskType });
    throw error;
  }
};

const callDeepSeek = async ({ messages, taskType, maxOutputTokens, temperature }) => {
  const apiKey = process.env.DEEPSEEK_API_KEY?.trim();
  if (!apiKey || messages.length === 0) {
    throw new Error('DeepSeek fallback is not available');
  }

  await assertDeepSeekQuota();

  const systemPrompt = staticSystemPrompt();
  console.log(`Gemini failed. DeepSeek fallback task=${taskType} max_tokens=${maxOutputTokens} timeoutMs=${AI_REQUEST_POLICY.deepseekTimeoutMs}`);

  let response;
  try {
    response = await axios.post(
      DEEPSEEK_URL,
      {
        model: DEEPSEEK_MODEL,
        messages: [{ role: 'system', content: systemPrompt }, ...messages],
        max_tokens: maxOutputTokens,
        temperature,
        thinking: { type: 'disabled' },
        stream: false
      },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: AI_REQUEST_POLICY.deepseekTimeoutMs
      }
    );
  } catch (error) {
    await logAiRequest({ provider_used: 'deepseek', input_tokens: 0, output_tokens: 0, cached_tokens: 0, status: 'error', taskType });
    throw error;
  }

  const usage = response.data?.usage;
  if (usage) {
    console.log(`DeepSeek tokens prompt=${usage.prompt_tokens} cache_hit=${usage.prompt_cache_hit_tokens || 0} cache_miss=${usage.prompt_cache_miss_tokens || 0} completion=${usage.completion_tokens} total=${usage.total_tokens}`);
  }

  const counts = {
    input_tokens: usage?.prompt_tokens || 0,
    output_tokens: usage?.completion_tokens || 0,
    cached_tokens: usage?.prompt_cache_hit_tokens || 0
  };
  const text = response.data?.choices?.[0]?.message?.content;
  if (!text || !String(text).trim()) {
    await logAiRequest({ provider_used: 'deepseek', ...counts, status: 'error', taskType });
    throw new Error('DeepSeek returned an empty response');
  }
  await logAiRequest({ provider_used: 'deepseek', ...counts, status: 'success', taskType });
  return String(text).trim();
};

/**
 * One Gemini attempt, then one DeepSeek attempt. Both use SYSTEM_PROMPT and the same token cap.
 * Gemini is not retried. A 429, 503, or timeout fails over immediately.
 */
const generateWithFallback = async (model = DEFAULT_MODEL, messages, taskType = 'general', options = {}) => {
  const limits = resolveLimits(taskType, options);
  const prepared = prepareConversation(messages);
  if (prepared.length === 0) {
    throw new Error('No messages to send');
  }

  // Every model call (chapter, regen/edit, or chat turn) spends one shared daily turn.
  const userId = aiRequestContext.getStore()?.userId;
  // 50,000 tokens per rolling 24 hours. Once reached, the user retries after 24 hours.
  await assertUserTokenQuota(userId);
  await assertUserQuota(userId);

  const request = {
    model: model || DEFAULT_MODEL,
    messages: prepared,
    taskType,
    maxOutputTokens: limits.maxOutputTokens,
    temperature: limits.temperature,
    responseMimeType: options.responseMimeType || 'text/plain'
  };

  try {
    console.log(`Gemini request task=${taskType} maxOutputTokens=${request.maxOutputTokens} timeoutMs=${AI_REQUEST_POLICY.geminiTimeoutMs} retries=${AI_REQUEST_POLICY.geminiMaxRetries}`);
    return await callGemini(request);
  } catch (error) {
    if (error?.name === 'AiQuotaError') throw error;
    console.error('AI Service Error:', error.response?.data || error.message);

    if (error.safetyBlock) {
      throw new Error('AI response was blocked by safety settings. Please try a different prompt.');
    }

    if (!shouldUseDeepSeek(error)) {
      throw new Error(geminiFailureMessage(error));
    }

    try {
      return await callDeepSeek(request);
    } catch (fallbackError) {
      if (fallbackError?.name === 'AiQuotaError') throw fallbackError;
      const fallbackStatus = fallbackError.response?.status;
      console.error('DeepSeek fallback failed:', fallbackStatus || fallbackError.message);
      if (fallbackStatus === 402) {
        throw new Error('Gemini is unavailable and the DeepSeek fallback has no balance. Add credit to DeepSeek, then try again.');
      }
      throw new Error('AI service is temporarily unavailable. Please try again.');
    }
  }
};

const callAI = (model, messages, taskType, options) => (
  generateWithFallback(model, messages, taskType, options)
);

const generateTopics = async ({ department, domain, keywords, count = 5 }) => {
  const prompt = `Generate ${count} unique final year project topics for ${department} department.
  Focus area: ${domain}
  Keywords: ${keywords.join(', ')}
  Return as JSON array only.`;

  const response = await generateWithFallback(DEFAULT_MODEL, [{ role: 'user', content: prompt }], 'TOPIC_GENERATION');

  try {
    // Try to parse JSON response
    const topics = JSON.parse(response);
    return Array.isArray(topics) ? topics : [];
  } catch (error) {
    console.error('Failed to parse topics JSON:', error);
    // Fallback: extract topics from text response
    return extractTopicsFromText(response);
  }
};

/**
 * Generate project chapter
 * @param {Object} params - Chapter generation parameters
 * @param {string} params.topic - Project topic
 * @param {number} params.chapterNumber - Chapter number (1-5)
 * @param {string} params.department - Department
 * @param {Array} params.chapters - Saved chapters; only short summaries are sent
 * @returns {Promise<string>} - Generated chapter content
 */
const summarySource = (content) => {
  const text = String(content || '');
  const body = text.split(/\n\s*references\b/i)[0];
  if (body.length <= 1800) return body.trim();
  return `${body.slice(0, 1000).trim()}\n\n${body.slice(-600).trim()}`;
};

const summarizeChapterText = async (content) => {
  const extracted = extractChapterSummary(content);
  if (wordList(extracted).length >= 100 || wordList(content).length < 180) return extracted;

  try {
    const summary = await generateWithFallback(
      DEFAULT_MODEL,
      [{
        role: 'user',
        content: `Summarize this chapter in 100 to 150 words.\n\n${summarySource(content)}`
      }],
      'CHAPTER_SUMMARY',
      { maxOutputTokens: 200, temperature: 0.2 }
    );
    const clamped = fitText(summary, 150, 1600);
    if (wordList(clamped).length >= 80) return clamped;
  } catch (error) {
    console.error('Chapter summary call failed:', error.message);
  }
  return extracted || fitText(String(content || '').split(/\n\s*references\b/i)[0], 150, 1600);
};

const buildChapterBrief = async (content, chapterNumber) => {
  const summary = await summarizeChapterText(content);
  if (Number(chapterNumber) !== 1) return { summary };
  return {
    summary,
    objectives: fitText(extractLabeledSection(content, /objectives/i), 120, 1000),
    researchQuestions: fitText(extractLabeledSection(content, /research questions/i), 80, 800)
  };
};

const generateChapter = async ({
  topic,
  chapterNumber,
  department,
  domain = '',
  geoContext,
  chapter1Summary,
  surveyResultsSummary = '',
  chapters = [],
  alignmentRule = ''
}) => {
  const prompt = buildChapterUserPrompt({
    topic,
    department,
    domain,
    geoContext,
    chapter1Summary,
    surveyResultsSummary,
    chapterNumber,
    chapters,
    alignmentRule
  });

  const chapter = await generateWithFallback(DEFAULT_MODEL, [{ role: 'user', content: prompt }], 'CHAPTER_GENERATION');
  return polishAcademicChapter(chapter);
};

/**
 * Generate one preliminary page from an already-built prompt.
 * The prompt names the single page, so the model never drafts the whole set.
 * @param {string} prompt - Page-specific user prompt
 * @returns {Promise<string>} - Plain-text page content
 */
const generatePreliminaryPage = async (prompt) => {
  const text = String(prompt || '').trim();
  if (!text) throw new Error('No preliminary page prompt');

  const page = await generateWithFallback(
    DEFAULT_MODEL,
    [{ role: 'user', content: text }],
    'PRELIMINARY_PAGE',
    { temperature: 0.5 }
  );
  return String(page || '').replace(/\r\n/g, '\n').trim();
};

/**
 * Chat with AI for review/edit assistance
 * @param {Array} messages - Chat history messages
 * @param {string} context - Current project context
 * @returns {Promise<string>} - AI response
 */
/**
 * Edit a chapter the student already wrote. The model returns JSON replacements,
 * not a new chapter.
 */
const reviseImportedChapter = async ({
  topic,
  department,
  chapterNumber,
  title,
  content,
  instruction,
  contextNote = '',
  referenced = [],
  trimmed = false
}) => {
  const prompt = buildRevisePrompt({
    topic,
    department,
    chapterNumber,
    title,
    content,
    instruction,
    contextNote,
    referenced,
    trimmed
  });

  return generateWithFallback(
    DEFAULT_MODEL,
    [{ role: 'user', content: prompt }],
    'CHAPTER_REVISE',
    { maxOutputTokens: 3500, temperature: 0.3 }
  );
};

/**
 * The prompt for one chapter edit. Exported so the context it carries (and what
 * it leaves out) can be checked without calling the model.
 */
const buildRevisePrompt = ({
  topic,
  department,
  chapterNumber,
  title,
  content,
  instruction,
  contextNote = '',
  referenced = [],
  trimmed = false
}) => {
  const excerptNote = trimmed
    ? 'The chapter text below is an excerpt of a longer chapter. Copy every find value from this excerpt only.\n\n'
    : '';
  // The other chapters are evidence, never the thing being written. Say so
  // plainly, or the model starts editing the anchor too.
  const referencedNote = Array.isArray(referenced) && referenced.length
    ? `The student refers to Chapter ${referenced.join(', ')}. Its summary is in the project context above. `
      + 'Use it to decide what this chapter must say; do not rewrite it and do not return it as a replacement.\n'
    : '';
  const contextBlock = contextNote
    ? `Project context (read-only, from other parts of the project):\n${contextNote}\n\n`
    : '';
  return `Return JSON only. No markdown and no text before or after the JSON.
{
  "note": "One or two sentences on what changed. Do not paste the chapter here.",
  "replacements": [
    { "find": "exact passage copied from the chapter", "replace": "the edited passage" }
  ]
}

Edit the student's existing chapter. Change only what they asked. Leave every other sentence as they wrote it.
Each find value must be copied from the chapter text, including punctuation, and must be at least one full sentence so it matches once.
Return at most 6 replacements. Do not return the whole chapter.
Keep their facts, numbers, citations, and headings unless they asked to change those.
If the chapter does not contain the passage they named, return an empty replacements array and say so in note.
${referencedNote}
Student request:
${instruction}

Topic: ${topic || 'Not specified'}
Department: ${department || 'Not specified'}
Chapter ${chapterNumber}: ${title}
${contextBlock}${excerptNote}Chapter text:
${content}`;
};

const chatReview = async (messages, context = '') => {
  const conversationMessages = compactMessagesForModel(messages);
  
  if (conversationMessages.length === 0) {
    return "How can I help you today?";
  }

  const contextPrefix = context ? `[CONTEXT: ${context}]\n\n` : '';
  let contextApplied = false;
  
  const formattedMessages = conversationMessages.map((msg) => {
    // Prepend context to the first USER message we find in the window
    if (!contextApplied && msg.role === 'user') {
      contextApplied = true;
      return {
        role: msg.role,
        content: `${contextPrefix}${msg.content}`
      };
    }
    return {
      role: msg.role,
      content: msg.content
    };
  });

  // If no user message was found (unlikely), prepend to the first message regardless
  if (!contextApplied && formattedMessages.length > 0) {
    formattedMessages[0].content = `${contextPrefix}${formattedMessages[0].content}`;
  }

  const reply = await generateWithFallback(DEFAULT_MODEL, formattedMessages, 'CHAT_REVIEW');
  return polishAcademicChapter(reply);
};

/**
 * Chat with AI for topic generation
 * @param {Array} messages - Chat history messages
 * @param {Object} userContext - User context with university, faculty, department
 * @returns {Promise<string>} - AI response
 */
const chatTopicGeneration = async (messages, userContext) => {
  const areas = Array.isArray(userContext.areas) ? userContext.areas.filter(Boolean).slice(0, 6) : [];
  const institutions = Array.isArray(userContext.institutions)
    ? userContext.institutions.filter(Boolean).slice(0, 4)
    : [];
  const localTopics = Array.isArray(userContext.localTopics)
    ? userContext.localTopics.filter(Boolean).slice(0, 8)
    : [];
  const placeBits = [
    userContext.state ? `State: ${userContext.state}` : '',
    userContext.hostCity ? `Host city: ${userContext.hostCity}` : '',
    areas.length ? `Nearby LGAs / area councils: ${areas.join(', ')}` : '',
    institutions.length ? `Local institutions: ${institutions.join('; ')}` : ''
  ].filter(Boolean).join('\n');
  const bankBlock = localTopics.length
    ? `Local bank style and geography examples (match this academic tone and place grounding; do not copy titles word-for-word):\n${localTopics.map((title, index) => `${index + 1}. ${title}`).join('\n')}`
    : 'When suggesting topics, ground at least some titles in authentic LGAs, host-city settings, or named local institutions for the student university.';

  const userInfoContext = `User Information:
- Name: ${userContext.name}
- University: ${userContext.university}
- Faculty: ${userContext.faculty}
- Department: ${userContext.department}
${placeBits ? `${placeBits}\n` : ''}
IMPORTANT:
- Address the user by their name (${userContext.name}) and keep topics relevant to ${userContext.faculty} / ${userContext.department}.
- Match Nigerian undergraduate academic rigor and the university/state/LGA grounding above.
- Vary wording, independent/dependent variables, and target populations so titles are not template copies.
- Never repeat an exact title from the local bank examples.
${bankBlock}`;

  const conversationMessages = messages.filter(msg => msg.role !== 'system');

  let contextApplied = false;
  const formattedMessages = conversationMessages.map((msg) => {
    if (!contextApplied && msg.role === 'user') {
      contextApplied = true;
      return {
        ...msg,
        content: `${userInfoContext}\n\n${msg.content}`
      };
    }
    return { ...msg };
  });

  return await generateWithFallback(DEFAULT_MODEL, formattedMessages, 'TOPIC_GENERATION_CHAT');
};

// Helper function to convert OpenAI-style messages to Gemini format
const convertMessagesToGemini = (messages) => {
  return messages.map(message => ({
    role: message.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: message.content }]
  }));
};

// Helper function to extract topics from text if JSON parsing fails
const extractTopicsFromText = (text) => {
  // TODO: Implement fallback topic extraction from plain text
  // This is a placeholder implementation
  return [];
};

const parseGapTopics = (text) => {
  const cleaned = String(text || '').replace(/```json|```/gi, '').trim();
  const start = cleaned.indexOf('[');
  const end = cleaned.lastIndexOf(']');
  if (start === -1 || end === -1) return [];
  const parsed = JSON.parse(cleaned.slice(start, end + 1));
  if (!Array.isArray(parsed)) return [];
  return parsed
    .slice(0, 3)
    .map((item) => ({
      title: normalizeProjectTopic(String(item.title || '').replace(/\s+/g, ' ').trim()),
      keywords: Array.isArray(item.keywords) ? item.keywords.map((word) => String(word)).slice(0, 4) : [],
      description: String(item.description || '').replace(/\s+/g, ' ').trim()
    }))
    .filter((item) => item.title.length > 12);
};

/**
 * Three topics for an interest the local bank does not cover.
 * Kept short on purpose so this path spends few tokens.
 * localTopics are style + geography references, never titles to copy.
 */
const supplementGapTopics = async ({
  department,
  faculty,
  university,
  focus,
  state,
  areas,
  institutions = [],
  localTopics = []
}) => {
  const placeList = Array.isArray(areas) ? areas.filter(Boolean).slice(0, 6) : [];
  const institutionList = Array.isArray(institutions) ? institutions.filter(Boolean).slice(0, 4) : [];
  const bankTitles = Array.isArray(localTopics)
    ? localTopics.map((title) => String(title || '').replace(/\s+/g, ' ').trim()).filter((title) => title.length > 12).slice(0, 8)
    : [];
  const placeLine = placeList.length
    ? `Anchor geographic grounding to this state and these LGAs or area councils only: ${placeList.join(', ')}. Use an authentic local place in at least one title.`
    : 'Do not invent a local government.';
  const institutionLine = institutionList.length
    ? `You may also name one of these local institutions where it fits: ${institutionList.join('; ')}.`
    : '';
  const bankBlock = bankTitles.length
    ? `Local bank titles already shown to the student (style and geography reference only — do not copy wording, variables, or populations):\n${bankTitles.map((title, index) => `${index + 1}. ${title}`).join('\n')}`
    : 'No local bank titles were supplied; still use authentic Nigerian academic topic wording.';

  const prompt = `Generate exactly 3 gap topics as a JSON array only.

Department: ${department}
Faculty: ${faculty || 'Not specified'}
Institution: ${university || 'Not specified'}
State: ${state || 'Nigeria'}
Focus interest missing from the local bank: ${focus}

${placeLine}
${institutionLine}
${bankBlock}

Rules:
- Match Nigerian undergraduate academic rigor and the university/state/LGA grounding shown in the local bank examples.
- Tailor every title to the focus interest above.
- Refine and vary wording, independent/dependent variables, and target populations so you never repeat local-bank phrasing word-for-word.
- Strictly avoid duplicates of any title listed above (exact or near-exact).
- Return JSON only: [{"title":"...","keywords":["a","b","c"],"description":"..."}]`;

  const response = await generateWithFallback(
    DEFAULT_MODEL,
    [{ role: 'user', content: prompt }],
    'TOPIC_GAP',
    { maxOutputTokens: 700, temperature: 0.4 }
  );

  const banned = new Set(bankTitles.map((title) => title.toLowerCase()));
  return parseGapTopics(response).filter((topic) => !banned.has(topic.title.toLowerCase()));
};

module.exports = {
  generateWithFallback,
  callAI,
  SYSTEM_PROMPT,
  OUTPUT_TOKEN_CAPS,
  logAiRequest,
  generateTopics,
  generateChapter,
  buildChapterBrief,
  generatePreliminaryPage,
  chatReview,
  reviseImportedChapter,
  buildRevisePrompt,
  chatTopicGeneration,
  supplementGapTopics,
  AI_MODELS,
  DEFAULT_MODEL
};
