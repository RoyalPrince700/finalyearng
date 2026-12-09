import { CHAPTER_META } from '../constants/editProject';
import { MIN_PAGE_CHARS } from '../constants/savedContent';
import { PRELIMINARY_BY_KEY, PRELIMINARY_PAGES, resolvePreliminaryKey } from './preliminaryPages';
import { isPlaceholderProfileValue } from './profile';

/**
 * A short note naming what the sync endpoint pulled out of Saved content, so the
 * student can see why text appeared in the editor.
 */
export const pulledContentNote = (pulled) => {
  const chapters = Array.isArray(pulled?.chapters) ? pulled.chapters : [];
  const pages = Array.isArray(pulled?.preliminaryPages) ? pulled.preliminaryPages : [];
  if (!chapters.length && !pages.length) return '';
  const parts = [];
  if (chapters.length) parts.push(`Chapter ${chapters.join(', ')}`);
  if (pages.length) {
    parts.push(pages.map((key) => PRELIMINARY_BY_KEY[key]?.label || key).join(', '));
  }
  return `Pulled ${parts.join(' and ')} from your saved content.`;
};

/**
 * Every chapter has its own URL: /edit-project/chapter/1 … /chapter/5.
 * The URL is the source of truth so the editor, the chat, and downloads can
 * never fall back to a different chapter's content.
 */
export const chapterPath = (number) => `/edit-project/chapter/${number}`;

/**
 * Preliminary pages have their own URL too: /edit-project/preliminary/abstract.
 * The page key in the address bar is the source of truth for what gets saved.
 */
export const preliminaryPath = (key) => `/edit-project/preliminary/${key}`;

export const DEFAULT_PAGE_KEY = PRELIMINARY_PAGES[0].key;

// A page key in the URL is decoded defensively: a malformed "%" must not crash
// the editor, it just falls back to the default page.
export const parsePageParam = (value) => {
  let text = String(value || '');
  try {
    text = decodeURIComponent(text);
  } catch (decodeError) {
    // Keep the raw text; resolvePreliminaryKey will simply not match it.
  }
  return resolvePreliminaryKey(text);
};

export const parseChapterParam = (value) => {
  const number = Number(value);
  return Number.isInteger(number) && number >= 1 && number <= 5 ? number : null;
};

export const chapterNumberOf = (value) => parseChapterParam(value) || 1;

const CHAPTER_WORD_NUMBERS = { one: 1, two: 2, three: 3, four: 4, five: 5 };

// Chapters named in an edit request ("chapter 2", "ch one", "chapter 5"), in
// the order they appear, so a mismatch with the URL chapter can be caught
// before anything is edited.
export const mentionedChapterNumbers = (text) => {
  const found = [];
  const matches = String(text || '').matchAll(
    /\b(?:chapter|chap|ch)\.?\s+(?:number\s+)?([1-5]|one|two|three|four|five)\b/gi
  );
  for (const match of matches) {
    const token = match[1].toLowerCase();
    const number = CHAPTER_WORD_NUMBERS[token] || Number(token);
    if (number >= 1 && number <= 5 && !found.includes(number)) found.push(number);
  }
  return found;
};

/*
 * Naming another chapter is not the same as asking to change it:
 *   "rewrite chapter 1"                  -> Chapter 1 is the target
 *   "use my chapter 1 objectives to ..."  -> Chapter 1 is only evidence
 * Only the first should interrupt the student. This mirrors
 * backend/services/chapterFlow.chapterMentionIntent; keep the two in step.
 */
const thisChapterCue = /\b(?:this|the|current)\s+chapter\b|\bthis\s+section\b|\bhere\b|\bon\s+this\s+page\b/i;

const referenceCue = /\b(?:objectives?|aim|research\s+questions?|hypothes[ei]s|scope|significance|align|aligned|aligning|match|matching|consistent|consistency|context|based\s+on|according\s+to|refer(?:ring)?\s+to|reference|reflect|tailor(?:ed)?|consider|follow|guided\s+by|in\s+line\s+with|use|using|from)\b/i;

const writeVerbCue = /\b(?:rewrite|redraft|write|edit|change|update|revise|fix|correct|expand|shorten|tighten|trim|replace|remove|add|insert|improve|polish|restructure|reorgani[sz]e|delete)\b/i;

/** Is a write verb aimed straight at chapter N? ("rewrite chapter 2", "in chapter 2, tighten") */
const writeVerbAimedAt = (text, number) => {
  const raw = String(text || '');
  const word = Object.keys(CHAPTER_WORD_NUMBERS).find((token) => CHAPTER_WORD_NUMBERS[token] === number);
  const named = new RegExp(`\\b(?:chapter|chap|ch)\\.?\\s+(?:number\\s+)?(?:${number}|${word})\\b`, 'i');
  const match = named.exec(raw);
  if (!match) return false;

  const before = raw.slice(0, match.index).slice(-48);
  const after = raw.slice(match.index + match[0].length).slice(0, 18);

  // "Based on chapter 1, tighten 3.4": Chapter 1 is evidence, and the verb that
  // follows belongs to the chapter on screen.
  if (referenceCue.test(before)) return false;

  return writeVerbCue.test(before) || writeVerbCue.test(after);
};

/**
 * Classify the chapter numbers a message names.
 *   target     - what the student wants written (may be another chapter)
 *   referenced - chapters quoted only as evidence
 *   ambiguous  - mentions that could be either; ask before editing
 */
export const chapterMentionIntent = (text, currentChapter) => {
  const mentioned = mentionedChapterNumbers(text);
  const current = Number(currentChapter) || 0;
  const others = mentioned.filter((number) => number !== current);

  if (!others.length) return { target: current || null, referenced: [], ambiguous: [] };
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

// Answers to the "did you mean Chapter X?" question. The follow-up buttons use
// plain wording, and bare "yes"/"no" replies are understood too.
export const isAffirmative = (text) =>
  /^(?:y|ye|yes|yeah|yep|sure|ok|okay|switch|do it|correct|right|please do)\b/i.test(String(text || '').trim());
export const isNegative = (text) =>
  /^(?:n|no|nope|nah|keep|stay|cancel|don'?t|not now)\b/i.test(String(text || '').trim());

// Remembers the last chapter page so /edit-project reopens it instead of
// jumping to a different chapter.
const LAST_CHAPTER_KEY = 'finalyearng:edit-project:chapter';
const LAST_PAGE_KEY = 'finalyearng:edit-project:preliminary';

export const readLastChapter = () => {
  try {
    return parseChapterParam(window.sessionStorage.getItem(LAST_CHAPTER_KEY));
  } catch (storageError) {
    return null;
  }
};

export const rememberChapter = (number) => {
  try {
    window.sessionStorage.setItem(LAST_CHAPTER_KEY, String(number));
  } catch (storageError) {
    // Private mode or storage disabled — the URL still carries the chapter.
  }
};

export const readLastPage = () => {
  try {
    return resolvePreliminaryKey(window.sessionStorage.getItem(LAST_PAGE_KEY)) || null;
  } catch (storageError) {
    return null;
  }
};

export const rememberPage = (key) => {
  try {
    window.sessionStorage.setItem(LAST_PAGE_KEY, String(key));
  } catch (storageError) {
    // Private mode or storage disabled — the URL still carries the page.
  }
};

export const presentValue = (value) => {
  const text = String(value || '').trim();
  if (!text || isPlaceholderProfileValue(text)) return '';
  return text;
};

export const wordCountOf = (text) =>
  String(text || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

export const chapterFromProject = (project, number) =>
  (project?.chapters || []).find((item) => Number(item.chapterNumber) === number);

export const pageFromProject = (project, key) =>
  (project?.preliminaryPages || []).find((item) => String(item.key) === key);

export const storedPageContent = (project, key) =>
  String(pageFromProject(project, key)?.content || '').trim();

export const firstSavedPageKey = (project) =>
  PRELIMINARY_PAGES.find((page) => storedPageContent(project, page.key).length >= MIN_PAGE_CHARS)?.key || '';

export const buildSavedChapters = (project) => {
  const map = {};
  CHAPTER_META.forEach((meta) => {
    const chapter = chapterFromProject(project, meta.number);
    const content = String(chapter?.content || '').trim();
    map[meta.number] = {
      saved: content.length >= 40,
      wordCount: chapter?.wordCount || wordCountOf(content),
      title: chapter?.title || `Chapter ${meta.number}: ${meta.title}`,
      content,
    };
  });
  return map;
};

export const buildSavedPages = (project) => {
  const map = {};
  PRELIMINARY_PAGES.forEach((page) => {
    const content = storedPageContent(project, page.key);
    map[page.key] = {
      saved: content.length >= MIN_PAGE_CHARS,
      wordCount: wordCountOf(content),
      content,
    };
  });
  return map;
};

/**
 * Split persisted chat history into one thread per chapter and one thread per
 * preliminary page. Preliminary replies carry the page they belong to, so they
 * reopen on the right page instead of one shared thread.
 */
export const groupChatHistory = (history) => {
  const items = Array.isArray(history) ? history : [];

  const byChapter = {};
  items
    .filter((item) => item.kind === 'revision')
    .forEach((item) => {
      const key = chapterNumberOf(item.chapterNumber);
      if (!byChapter[key]) byChapter[key] = [];
      byChapter[key].push({
        role: item.role,
        content: item.content,
        timestamp: item.timestamp,
        chapterNumber: key,
      });
    });

  const byPage = {};
  let pendingUser = null;
  items.forEach((item) => {
    if (item.kind !== 'preliminary') {
      pendingUser = null;
      return;
    }
    if (item.role === 'user') {
      pendingUser = { role: 'user', content: item.content, timestamp: item.timestamp };
      return;
    }
    const key = resolvePreliminaryKey(item.preliminaryPage);
    if (!key) {
      pendingUser = null;
      return;
    }
    if (!byPage[key]) byPage[key] = [];
    if (pendingUser) byPage[key].push(pendingUser);
    byPage[key].push({
      role: 'assistant',
      content: item.content,
      timestamp: item.timestamp,
      preliminaryPage: key,
      nextPreliminary: item.nextPreliminary,
      continuationLabel: item.continuationLabel,
    });
    pendingUser = null;
  });

  return { byChapter, byPage };
};

// Chat in the preliminary editor only regenerates the page in the URL. The
// chip suggestions say "regenerate", "rewrite", "refresh", "rebuild", or
// "update", so those verbs all mean "write this page again".
export const wantsPageRegeneration = (message) =>
  /\b(?:regenerate|rewrite|redo|restart|fresh|new\s+version|generate\s+again|start\s+over|refresh|rebuild|update)\b/i.test(message);

export const pageNamedInMessage = (message) => {
  const lowered = String(message || '').toLowerCase();
  return PRELIMINARY_PAGES.find((page) => lowered.includes(page.label.toLowerCase()))?.key || '';
};

export const preliminaryOrderOf = (pageKey) => {
  const index = PRELIMINARY_PAGES.findIndex((item) => item.key === pageKey);
  return index < 0 ? PRELIMINARY_PAGES.length : index;
};
