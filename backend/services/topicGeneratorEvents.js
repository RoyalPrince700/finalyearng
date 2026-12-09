const crypto = require('crypto');
const TopicGeneratorEvent = require('../models/TopicGeneratorEvent');

const MAX_TOPICS = 24;
const MAX_TOPIC_LENGTH = 220;

const cleanText = (value, max) => String(value ?? '')
  .replace(/\s+/g, ' ')
  .trim()
  .slice(0, max);

/** Trim, de-duplicate, and cap the titles stored for one generation. */
const cleanTopics = (topics) => {
  const seen = new Set();
  const cleaned = [];
  (Array.isArray(topics) ? topics : []).forEach((topic) => {
    const raw = typeof topic === 'string' ? topic : topic?.title;
    const title = cleanText(raw, MAX_TOPIC_LENGTH);
    if (title.length < 10) return;
    const key = title.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    if (cleaned.length < MAX_TOPICS) cleaned.push(title);
  });
  return cleaned;
};

/**
 * The topic chat can answer with prose around a JSON array of topics. Pull the
 * array out so the admin page can rank the actual titles; prose-only replies
 * contribute no titles but still count as an event.
 */
const topicsFromResponse = (text) => {
  const raw = String(text || '').trim();
  if (!raw) return [];
  const start = raw.indexOf('[');
  const end = raw.lastIndexOf(']');
  if (start === -1 || end <= start) return [];
  try {
    const parsed = JSON.parse(raw.slice(start, end + 1));
    return Array.isArray(parsed) ? cleanTopics(parsed) : [];
  } catch {
    return [];
  }
};

/** Stable anonymous identity for a browser session, without keeping the IP. */
const visitorHash = (req) => {
  if (!req) return '';
  const forwarded = typeof req.headers?.['x-forwarded-for'] === 'string'
    ? req.headers['x-forwarded-for'].split(',')[0].trim()
    : '';
  const ip = forwarded || req.ip || req.socket?.remoteAddress || '';
  if (!ip) return '';
  const agent = String(req.headers?.['user-agent'] || '').slice(0, 300);
  const salt = process.env.ANALYTICS_SALT || process.env.JWT_SECRET || 'finalyearng';
  return crypto.createHash('sha256').update(`${salt}|${ip}|${agent}`).digest('hex').slice(0, 32);
};

/**
 * Record one generator use. Telemetry must never fail the request, so every
 * error is logged and swallowed here.
 */
const recordTopicGeneratorEvent = async ({
  req,
  user,
  source,
  university,
  faculty,
  department,
  focus,
  topics = [],
  usedAiGap = false
} = {}) => {
  try {
    if (!source) return null;
    const titles = cleanTopics(topics);
    const userId = user?._id || user?.id || null;
    const visitor = visitorHash(req);
    return await TopicGeneratorEvent.create({
      ...(userId ? { user: userId } : {}),
      ...(visitor ? { visitor } : {}),
      source,
      university: cleanText(university, 180),
      faculty: cleanText(faculty, 160),
      department: cleanText(department, 140),
      focus: cleanText(focus, 240),
      topics: titles,
      topicCount: titles.length,
      usedAiGap: Boolean(usedAiGap)
    });
  } catch (error) {
    console.error('Topic generator event log failed:', error.message);
    return null;
  }
};

module.exports = {
  MAX_TOPICS,
  MAX_TOPIC_LENGTH,
  cleanText,
  cleanTopics,
  topicsFromResponse,
  visitorHash,
  recordTopicGeneratorEvent
};
