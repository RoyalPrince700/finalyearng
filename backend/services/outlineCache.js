const OutlineCache = require('../models/OutlineCache');

const OUTLINE_TASK_TYPE = 'OUTLINE';

const ai = () => require('./aiService');

const normalizeCacheText = (value) => String(value || '')
  .toLowerCase()
  .normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/&/g, ' and ')
  .replace(/[^\w\s]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

const cacheFingerprints = (topic, department) => ({
  topicKey: normalizeCacheText(topic),
  departmentKey: normalizeCacheText(department)
});

const toOutlinePayload = (doc) => ({
  overview: String(doc?.overview || ''),
  chapters: (Array.isArray(doc?.chapters) ? doc.chapters : []).map((chapter) => ({
    chapterNumber: Number(chapter.chapterNumber),
    title: String(chapter.title || ''),
    summary: String(chapter.summary || '')
  }))
});

const withProjectStatuses = (payload, existingChapters = []) => {
  const prior = new Map(
    (existingChapters || []).map((chapter) => [Number(chapter.chapterNumber), chapter.status])
  );
  return {
    generatedAt: new Date(),
    overview: payload.overview,
    chapters: payload.chapters.map((chapter) => ({
      chapterNumber: chapter.chapterNumber,
      title: chapter.title,
      summary: chapter.summary,
      status: prior.get(Number(chapter.chapterNumber)) || 'not-started'
    }))
  };
};

const findCachedOutline = async (topic, department) => {
  const { topicKey, departmentKey } = cacheFingerprints(topic, department);
  if (!topicKey || !departmentKey) return null;
  return OutlineCache.findOne({ topicKey, departmentKey });
};

const recordCacheHit = async (doc) => {
  doc.hitCount = (Number(doc.hitCount) || 0) + 1;
  doc.lastHitAt = new Date();
  await doc.save();
  await ai().logAiRequest({
    provider_used: 'cache',
    input_tokens: 0,
    output_tokens: 0,
    cached_tokens: 0,
    status: 'success',
    taskType: OUTLINE_TASK_TYPE
  });
};

const upsertCachedOutline = async ({ topic, department, overview, chapters, source = 'unknown' }) => {
  const { topicKey, departmentKey } = cacheFingerprints(topic, department);
  if (!topicKey || !departmentKey) {
    throw new Error('Topic and department are required to cache an outline');
  }

  const normalizedChapters = (Array.isArray(chapters) ? chapters : [])
    .map((chapter) => ({
      chapterNumber: Number(chapter.chapterNumber),
      title: String(chapter.title || '').trim(),
      summary: String(chapter.summary || '').trim()
    }))
    .filter((chapter) => chapter.chapterNumber >= 1 && chapter.chapterNumber <= 5 && chapter.title && chapter.summary)
    .sort((left, right) => left.chapterNumber - right.chapterNumber);

  return OutlineCache.findOneAndUpdate(
    { topicKey, departmentKey },
    {
      $set: {
        topicOriginal: String(topic || '').trim(),
        departmentOriginal: String(department || '').trim(),
        overview: String(overview || '').trim(),
        chapters: normalizedChapters,
        source: ['gemini', 'deepseek'].includes(source) ? source : 'unknown'
      },
      $setOnInsert: {
        hitCount: 0
      }
    },
    { upsert: true, new: true }
  );
};

const buildOutlinePrompt = (topic, department) => `
You are FinalYearNG AI, helping a Nigerian university student plan their full final year project.

Given this project information:
- Topic: "${topic}"
- Department: "${department}"

Create a clear plan of how the project will go from Chapter 1 to Chapter 5.

Return STRICT JSON with this exact shape (no extra text):
{
  "overview": "High-level description of the full project.",
  "chapters": [
    {
      "chapterNumber": 1,
      "title": "Chapter 1: ...",
      "summary": "2-5 paragraphs describing what goes into this chapter."
    },
    {
      "chapterNumber": 2,
      "title": "Chapter 2: ...",
      "summary": "..."
    },
    {
      "chapterNumber": 3,
      "title": "Chapter 3: ...",
      "summary": "..."
    },
    {
      "chapterNumber": 4,
      "title": "Chapter 4: ...",
      "summary": "..."
    },
    {
      "chapterNumber": 5,
      "title": "Chapter 5: ...",
      "summary": "..."
    }
  ]
}
`;

const parseOutlineJson = (raw) => {
  const parsed = JSON.parse(raw);
  const chapters = Array.isArray(parsed?.chapters) ? parsed.chapters : [];
  return {
    overview: String(parsed?.overview || ''),
    chapters: chapters.map((chapter) => ({
      chapterNumber: Number(chapter.chapterNumber),
      title: String(chapter.title || ''),
      summary: String(chapter.summary || '')
    }))
  };
};

/**
 * Cache-first outline builder.
 * Cache hits: 0 AI tokens, 0 daily quota, AiRequestLog provider=cache.
 * Misses / forceRefresh: generateWithFallback(OUTLINE) with the 600-token cap (quota applies).
 */
const buildProjectOutline = async ({
  topic,
  department,
  forceRefresh = false,
  existingChapters = []
}) => {
  const topicText = String(topic || '').trim();
  const departmentText = String(department || '').trim();
  if (!topicText || !departmentText) {
    throw new Error('Topic and department are required to build an outline');
  }

  if (!forceRefresh) {
    const cached = await findCachedOutline(topicText, departmentText);
    if (cached && Array.isArray(cached.chapters) && cached.chapters.length) {
      await recordCacheHit(cached);
      return {
        outline: withProjectStatuses(toOutlinePayload(cached), existingChapters),
        cached: true,
        source: 'cache'
      };
    }
  }

  // Miss or forced regenerate: spends daily quota inside generateWithFallback.
  // OUTLINE task type is hard-capped at 600 tokens (not CHAPTER_GENERATION 3500).
  const raw = await ai().generateWithFallback(
    undefined,
    [{ role: 'user', content: buildOutlinePrompt(topicText, departmentText) }],
    OUTLINE_TASK_TYPE
  );

  let parsed;
  try {
    parsed = parseOutlineJson(raw);
  } catch (error) {
    const parseError = new Error('AI did not return valid outline JSON');
    parseError.cause = error;
    throw parseError;
  }

  await upsertCachedOutline({
    topic: topicText,
    department: departmentText,
    overview: parsed.overview,
    chapters: parsed.chapters,
    source: 'unknown'
  });

  return {
    outline: withProjectStatuses(parsed, existingChapters),
    cached: false,
    source: 'ai'
  };
};

const formatOutlineChatReply = (outline) => {
  const lines = [
    'Here is a Chapter 1 to Chapter 5 plan for your project.',
    ''
  ];
  if (outline?.overview) {
    lines.push(String(outline.overview).trim(), '');
  }
  for (const chapter of outline?.chapters || []) {
    lines.push(String(chapter.title || `Chapter ${chapter.chapterNumber}`).trim());
    if (chapter.summary) lines.push(String(chapter.summary).trim());
    lines.push('');
  }
  return lines.join('\n').trim();
};

module.exports = {
  OUTLINE_TASK_TYPE,
  normalizeCacheText,
  cacheFingerprints,
  findCachedOutline,
  upsertCachedOutline,
  buildProjectOutline,
  formatOutlineChatReply,
  withProjectStatuses,
  toOutlinePayload
};
