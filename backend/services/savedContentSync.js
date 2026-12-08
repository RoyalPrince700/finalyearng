/**
 * Saved-content ↔ project sync.
 *
 * "Saved content" and the project editor are two views of the same work:
 *  - Content saved from the chat (DOCX / Save buttons) lives in SavedContent.
 *  - Chapter and preliminary edits live on the Project document.
 *
 * Rules this module enforces:
 *  1. One document per user + section + project (a unique index backs this).
 *  2. Write-through never shrinks what the student has. Merely editing one
 *     preliminary page must not delete another page that only exists in Saved
 *     content; only an explicit page delete removes a saved page.
 *  3. Pulling into the editor never overwrites richer editor work with an older
 *     or smaller saved copy.
 */

const SavedContent = require('../models/SavedContent');
const { applyChapterToProject } = require('./chapterFlow');
const {
  PRELIMINARY_CATEGORY,
  REFERENCE_CATEGORY,
  CHAPTER_CATEGORIES,
  SAVED_CATEGORIES,
  MIN_CHAPTER_CHARS,
  MIN_PAGE_CHARS,
  isSavedCategory,
  isProjectLinkedCategory,
  categoryOrder,
  chapterCategory,
  chapterNumberFromCategory
} = require('../constants/savedContent');
const {
  PRELIMINARY_PAGES,
  pageHeading,
  pageIndex,
  isPreliminaryKey,
  storedPreliminaryContent,
  applyPreliminaryPageToProject
} = require('./preliminaryFlow');

// A saved chapter may replace one already in the editor only when it is at
// least this share of the stored length, so a saved fragment (e.g. just the
// objectives) can never replace a full chapter.
const CHAPTER_REPLACE_RATIO = 0.8;

const cleanContent = (value) => String(value ?? '').replace(/\u0000/g, '').trim();

const isDuplicateKeyError = (error) => Number(error?.code) === 11000;

/** A document saved with no project is global and shared by every project. */
const scopeOf = (projectId) => (projectId ? String(projectId) : null);

const timestampOf = (value) => {
  const time = new Date(value || 0).getTime();
  return Number.isFinite(time) ? time : 0;
};

const newestFirst = (left, right) =>
  timestampOf(right?.lastModified || right?.savedAt || right?.createdAt)
  - timestampOf(left?.lastModified || left?.savedAt || left?.createdAt);

/* ------------------------------------------------------------------ *
 * Integrity: dedupe old rows, then let the unique index take over.
 * ------------------------------------------------------------------ */

/**
 * Remove duplicate documents left by earlier versions that allowed more than
 * one copy per section, keeping the newest copy.
 */
const dedupeSavedContents = async () => {
  const documents = await SavedContent.find({}).sort({ createdAt: 1 }).select(
    'user category project lastModified savedAt createdAt'
  );
  const newestByScope = new Map();
  documents.forEach((document) => {
    const key = [
      String(document.user || ''),
      String(document.category || ''),
      document.project ? String(document.project) : ''
    ].join('|');
    const current = newestByScope.get(key);
    if (!current || timestampOf(document.lastModified) >= timestampOf(current.lastModified)) {
      newestByScope.set(key, document);
    }
  });

  const keep = new Set([...newestByScope.values()].map((document) => String(document._id)));
  const remove = documents
    .filter((document) => !keep.has(String(document._id)))
    .map((document) => document._id);
  if (!remove.length) return 0;

  await SavedContent.deleteMany({ _id: { $in: remove } });
  return remove.length;
};

let integrityPromise = null;

/**
 * Run once per process before the first write: dedupe, then build the unique
 * index. Memoized so concurrent requests share one run.
 */
const ensureSavedContentIntegrity = () => {
  if (!integrityPromise) {
    integrityPromise = (async () => {
      let removed = 0;
      try {
        removed = await dedupeSavedContents();
        if (removed) console.log(`[saved-content] Removed ${removed} duplicate document(s)`);
      } catch (error) {
        console.error('[saved-content] Dedupe failed:', error.message);
      }
      try {
        await SavedContent.createIndexes();
      } catch (error) {
        // A duplicate that slipped through keeps the index unbuilt; the atomic
        // upserts below still avoid creating more copies.
        console.error('[saved-content] Could not build the unique index:', error.message);
      }
      return removed;
    })().catch((error) => {
      integrityPromise = null;
      throw error;
    });
  }
  return integrityPromise;
};

/* ------------------------------------------------------------------ *
 * Reads
 * ------------------------------------------------------------------ */

/** The document for one exact scope: this project, else the global one. */
const findSavedDocument = async (userId, category, projectId = null) => {
  const scope = scopeOf(projectId);
  if (scope) {
    const scoped = await SavedContent.findOne({
      user: userId,
      category,
      project: scope
    }).sort({ lastModified: -1, createdAt: -1 });
    if (scoped) return scoped;
  }
  return SavedContent.findOne({ user: userId, category, project: null })
    .sort({ lastModified: -1, createdAt: -1 });
};

/**
 * One document per section for this project: a project-scoped copy wins over
 * the global fallback, and the newest copy wins within a scope.
 */
const canonicalSavedContentsForProject = async (userId, projectId) => {
  const documents = await SavedContent.find({ user: userId });
  const scope = scopeOf(projectId);
  const byCategory = new Map();

  documents.forEach((document) => {
    const isScoped = Boolean(scope) && String(document.project || '') === scope;
    const isGlobal = !document.project;
    if (!isScoped && !isGlobal) return;

    const current = byCategory.get(document.category);
    if (!current) {
      byCategory.set(document.category, document);
      return;
    }
    const currentScoped = Boolean(scope) && String(current.project || '') === scope;
    if (isScoped && !currentScoped) {
      byCategory.set(document.category, document);
      return;
    }
    if (isScoped === currentScoped && newestFirst(current, document) > 0) {
      byCategory.set(document.category, document);
    }
  });

  return [...byCategory.values()].sort(
    (left, right) => categoryOrder(left.category) - categoryOrder(right.category)
  );
};

/** Newest copy of each section across every project (the Saved Content screen). */
const canonicalSavedContents = async (userId) => {
  const documents = await SavedContent.find({ user: userId });
  const byCategory = new Map();
  documents.forEach((document) => {
    const current = byCategory.get(document.category);
    if (!current || newestFirst(current, document) > 0) {
      byCategory.set(document.category, document);
    }
  });
  return [...byCategory.values()].sort(
    (left, right) => categoryOrder(left.category) - categoryOrder(right.category)
  );
};

/* ------------------------------------------------------------------ *
 * Preliminary pages
 * ------------------------------------------------------------------ */

const renderPreliminaryDocument = (pages = []) =>
  [...pages]
    .filter((page) => isPreliminaryKey(page?.key) && cleanContent(page?.content).length >= MIN_PAGE_CHARS)
    .sort((left, right) => pageIndex(left.key) - pageIndex(right.key))
    .map((page) => {
      const heading = pageHeading(page.key) || String(page.label || page.key).toUpperCase();
      return `${heading}\n\n${cleanContent(page.content)}`;
    })
    .join('\n\n');

/**
 * Merge saved preliminary pages by key.
 *
 * `replace` is only used after an explicit page delete; ordinary writes merge,
 * so saving one page never drops a different page that lives only in Saved
 * content.
 */
const mergePreliminaryPages = ({ existing = [], incoming = [], replace = false }) => {
  const map = new Map();
  const remember = (page) => {
    const key = String(page?.key || '').trim();
    const content = cleanContent(page?.content);
    if (!isPreliminaryKey(key) || content.length < MIN_PAGE_CHARS) return;
    map.set(key, {
      key,
      label: String(page?.label || map.get(key)?.label || '').trim(),
      content
    });
  };

  if (!replace) (Array.isArray(existing) ? existing : []).forEach(remember);
  (Array.isArray(incoming) ? incoming : []).forEach(remember);

  return PRELIMINARY_PAGES
    .filter((page) => map.has(page.key))
    .map((page) => ({ ...map.get(page.key), label: map.get(page.key).label || page.label }));
};

/** Best-effort page key for older saved preliminary text (e.g. "ABSTRACT ..."). */
const detectPreliminaryKey = (content) => {
  const lines = String(content || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 3);
  for (const line of lines) {
    const normalized = line.toUpperCase().replace(/[^A-Z ]/g, ' ').replace(/\s+/g, ' ').trim();
    const match = PRELIMINARY_PAGES.find(
      (page) => normalized === page.heading || normalized.startsWith(`${page.heading} `)
    );
    if (match) return match.key;
  }
  return '';
};

const samePages = (left = [], right = []) => {
  const toMap = (pages) => new Map(
    (Array.isArray(pages) ? pages : []).map((page) => [String(page?.key || ''), cleanContent(page?.content)])
  );
  const leftMap = toMap(left);
  const rightMap = toMap(right);
  if (leftMap.size !== rightMap.size) return false;
  for (const [key, content] of rightMap) {
    if (leftMap.get(key) !== content) return false;
  }
  return true;
};

/* ------------------------------------------------------------------ *
 * Writes
 * ------------------------------------------------------------------ */

/**
 * Minimum text a section must hold to be worth storing. A chapter fragment that
 * is shorter than this could never be pulled back into the editor, so it would
 * become a dead section that silently shadows a real chapter.
 */
const minimumLengthFor = (category) => {
  if (chapterNumberFromCategory(category)) return MIN_CHAPTER_CHARS;
  if (category === PRELIMINARY_CATEGORY) return MIN_PAGE_CHARS;
  return 1; // Note / Reference: any non-empty text is fine.
};

/**
 * Build the fields an upsert needs, or null when nothing changed.
 * `existing` may be undefined/global; callers decide the scope.
 */
const buildSavedFields = ({ category, content, pages = [], replacePreliminaryPages = false, existing }) => {
  let nextContent = cleanContent(content);
  let nextPages = [];

  if (category === PRELIMINARY_CATEGORY) {
    const incomingPages = (Array.isArray(pages) ? pages : []).filter(
      (page) => isPreliminaryKey(page?.key) && cleanContent(page?.content).length >= MIN_PAGE_CHARS
    );

    if (incomingPages.length || replacePreliminaryPages) {
      nextPages = mergePreliminaryPages({
        existing: existing?.pages,
        incoming: incomingPages,
        replace: replacePreliminaryPages
      });
      const rendered = renderPreliminaryDocument(nextPages);
      if (rendered) nextContent = rendered;
    } else if (existing?.pages?.length) {
      nextPages = mergePreliminaryPages({ existing: existing.pages });
    }
  }

  if (!nextContent) return null;
  if (nextContent.length < minimumLengthFor(category)) return null;

  const pagesChanged = nextPages.length > 0 && !samePages(existing?.pages || [], nextPages);
  const unchanged = Boolean(existing)
    && existing.content === nextContent
    && !pagesChanged
    && !replacePreliminaryPages;
  if (unchanged) return { unchanged: true, content: nextContent, pages: nextPages };

  return {
    unchanged: false,
    content: nextContent,
    pages: pagesChanged || replacePreliminaryPages
      ? nextPages
      : (existing?.pages || [])
  };
};

/**
 * Create or refresh the saved-content document for one section.
 * Skips the write when nothing changed, so autosave does not stamp new dates.
 */
const upsertSavedContent = async ({
  userId,
  category,
  content = '',
  projectId = null,
  pages = [],
  replacePreliminaryPages = false
} = {}) => {
  const safeCategory = String(category || '').trim();
  if (!userId || !isSavedCategory(safeCategory)) return null;

  await ensureSavedContentIntegrity();

  const scope = scopeOf(projectId);

  // Only the document for the exact scope is updated. A global document is used
  // as the merge base (so pages saved from the chat are carried over) but is
  // never overwritten on a project's behalf, or one project's work would leak
  // into every project that falls back to it.
  const scoped = scope
    ? await SavedContent.findOne({ user: userId, category: safeCategory, project: scope })
      .sort({ lastModified: -1, createdAt: -1 })
    : null;
  const global = await SavedContent.findOne({ user: userId, category: safeCategory, project: null })
    .sort({ lastModified: -1, createdAt: -1 });
  const target = scoped || (scope ? null : global);
  const existing = scoped || global;

  const fields = buildSavedFields({
    category: safeCategory,
    content,
    pages,
    replacePreliminaryPages,
    existing
  });
  if (!fields) return null;
  if (fields.unchanged) return existing;

  const now = new Date();

  if (target) {
    target.content = fields.content;
    target.pages = fields.pages;
    target.lastModified = now;
    target.savedAt = now;
    await target.save();
    return target;
  }

  try {
    return await SavedContent.create({
      user: userId,
      category: safeCategory,
      project: scope,
      content: fields.content,
      pages: fields.pages
    });
  } catch (error) {
    if (!isDuplicateKeyError(error)) throw error;
    // Another request inserted the same section first; update theirs instead.
    const winner = await findSavedDocument(userId, safeCategory, projectId);
    if (!winner) throw error;
    winner.content = fields.content;
    winner.pages = fields.pages;
    winner.lastModified = now;
    winner.savedAt = now;
    await winner.save();
    return winner;
  }
};

/**
 * Upsert several sections with one read and one bulk write.
 * Used by project-wide saves so an autosave does not cost two queries per
 * chapter.
 */
const upsertSavedContents = async ({ userId, projectId = null, items = [] } = {}) => {
  if (!userId || !items.length) return [];
  await ensureSavedContentIntegrity();

  const scope = scopeOf(projectId);
  const categories = [...new Set(items.map((item) => String(item?.category || '').trim()))]
    .filter((category) => isSavedCategory(category));
  if (!categories.length) return [];

  // One read for every scope that could be the fallback for these sections.
  const targets = await SavedContent.find({
    user: userId,
    category: { $in: categories },
    ...(scope ? { project: { $in: [scope, null] } } : { project: null })
  });

  const scopedByCategory = new Map();
  const globalByCategory = new Map();
  targets.forEach((document) => {
    const isScoped = Boolean(scope) && String(document.project || '') === scope;
    const bucket = isScoped ? scopedByCategory : globalByCategory;
    if (!bucket.has(document.category)) bucket.set(document.category, document);
  });

  const now = new Date();
  const operations = [];
  const results = [];

  for (const item of items) {
    const category = String(item?.category || '').trim();
    if (!isSavedCategory(category)) continue;

    const target = scopedByCategory.get(category);
    // A global document is a merge base only; it is never overwritten on behalf
    // of one project.
    const existing = target || globalByCategory.get(category);
    const fields = buildSavedFields({
      category,
      content: item?.content,
      pages: item?.pages || [],
      replacePreliminaryPages: Boolean(item?.replacePreliminaryPages),
      existing
    });
    if (!fields) continue;
    if (fields.unchanged) {
      if (target) results.push(target);
      continue;
    }

    if (target) {
      operations.push({
        updateOne: {
          filter: { _id: target._id },
          update: { $set: { content: fields.content, pages: fields.pages, lastModified: now, savedAt: now } }
        }
      });
      results.push({ ...target, content: fields.content, pages: fields.pages, lastModified: now });
      continue;
    }

    operations.push({
      updateOne: {
        filter: { user: userId, category, project: scope },
        update: {
          $set: { content: fields.content, pages: fields.pages, lastModified: now, savedAt: now },
          $setOnInsert: { user: userId, category, project: scope, createdAt: now }
        },
        upsert: true
      }
    });
    results.push({ user: userId, category, project: scope, content: fields.content, pages: fields.pages });
  }

  if (operations.length) {
    try {
      await SavedContent.bulkWrite(operations, { ordered: false });
    } catch (error) {
      // A concurrent insert can win a race on the unique index; the section is
      // still stored, just by the other request.
      if (!isDuplicateKeyError(error) && !(error?.writeErrors || []).every(
        (writeError) => isDuplicateKeyError(writeError?.err)
      )) {
        throw error;
      }
      console.error('[saved-content] Bulk upsert skipped a duplicate:', error.message);
    }
  }

  return results;
};

/** Mirror one chapter (generated, uploaded or replaced) into Saved content. */
const syncChapterSavedContent = async ({ userId, projectId, chapterNumber, content }) => {
  const category = chapterCategory(chapterNumber);
  const cleaned = cleanContent(content);
  if (!category || cleaned.length < MIN_CHAPTER_CHARS) return null;
  return upsertSavedContent({ userId, category, content: cleaned, projectId });
};

/** Chapters whose text actually changed, so autosave does not re-sync all five. */
const changedChapters = (chapters, previous) => {
  const previousMap = new Map(
    (previous || []).map((chapter) => [Number(chapter?.chapterNumber), cleanContent(chapter?.content)])
  );
  return (chapters || []).filter((chapter) => {
    const number = Number(chapter?.chapterNumber);
    if (!chapterCategory(number)) return false;
    if (cleanContent(chapter?.content).length < MIN_CHAPTER_CHARS) return false;
    return previousMap.get(number) !== cleanContent(chapter?.content);
  });
};

/** Mirror only the chapters that changed between two versions of the project. */
const syncChangedChaptersSavedContent = async ({ userId, projectId, chapters, previous }) => {
  const changed = changedChapters(chapters, previous);
  if (!changed.length) return [];
  return upsertSavedContents({
    userId,
    projectId,
    items: changed.map((chapter) => ({
      category: chapterCategory(chapter?.chapterNumber),
      content: chapter?.content
    }))
  });
};

/** Mirror several chapters at once, regardless of what changed. */
const syncChaptersSavedContent = async ({ userId, projectId, chapters }) => {
  const items = (chapters || [])
    .map((chapter) => ({
      category: chapterCategory(chapter?.chapterNumber),
      content: chapter?.content
    }))
    .filter((item) => item.category);
  if (!items.length) return [];
  return upsertSavedContents({ userId, projectId, items });
};

/**
 * Mirror the project's saved pages into the "Preliminary" document.
 * This always merges: it never removes a page that only exists in Saved
 * content. Use `removeSavedPreliminaryPage` for an explicit delete.
 */
const syncPreliminarySavedContent = async ({ userId, projectId, project }) => {
  const pages = (project?.preliminaryPages || []).map((page) => ({
    key: page?.key,
    label: page?.label,
    content: page?.content
  }));
  const hasSavedPage = pages.some(
    (page) => isPreliminaryKey(page.key) && cleanContent(page.content).length >= MIN_PAGE_CHARS
  );
  if (!hasSavedPage) return null;
  return upsertSavedContent({
    userId,
    category: PRELIMINARY_CATEGORY,
    pages,
    projectId
  });
};

/**
 * Drop one preliminary page from Saved content after the student deleted it
 * from the project. Other saved pages are untouched.
 */
const removeSavedPreliminaryPage = async ({ userId, projectId, key }) => {
  if (!userId || !isPreliminaryKey(key)) return null;
  await ensureSavedContentIntegrity();

  const existing = await findSavedDocument(userId, PRELIMINARY_CATEGORY, projectId);
  if (!existing) return null;

  const remaining = (existing.pages || []).filter((page) => String(page?.key) !== String(key));
  if (remaining.length === (existing.pages || []).length) return existing;

  if (!remaining.length) {
    await existing.deleteOne();
    return null;
  }

  const now = new Date();
  existing.pages = remaining;
  existing.content = renderPreliminaryDocument(remaining) || existing.content;
  existing.lastModified = now;
  existing.savedAt = now;
  await existing.save();
  return existing;
};

/* ------------------------------------------------------------------ *
 * Pull: Saved content → project
 * ------------------------------------------------------------------ */

/**
 * Pull everything the student saved into the project document.
 *
 * Chapters: a saved chapter fills an empty chapter, or replaces a stored
 * chapter when the saved copy is newer *and* not a fragment of it.
 *
 * Preliminary pages: only empty pages are filled, so work in the editor is
 * never overwritten.
 *
 * Afterwards the project is authoritative, so sections that only exist in the
 * project (or that are richer there) are backfilled into Saved content.
 */
const pullSavedContentIntoProject = async (project) => {
  const pulled = { chapters: [], preliminaryPages: [] };
  if (!project?._id || !project?.user) return pulled;

  await ensureSavedContentIntegrity();

  const saved = await canonicalSavedContentsForProject(project.user, project._id);

  let changed = false;

  for (const document of saved) {
    const chapterNumber = chapterNumberFromCategory(document.category);
    if (!chapterNumber) continue;

    const content = cleanContent(document.content);
    if (content.length < MIN_CHAPTER_CHARS) continue;

    const stored = (project.chapters || []).find(
      (chapter) => Number(chapter.chapterNumber) === chapterNumber
    );
    const storedContent = cleanContent(stored?.content);
    if (storedContent === content) continue;

    if (storedContent) {
      // Never let an older copy win, and never let a saved fragment replace a
      // full chapter. An empty chapter is always filled.
      const savedIsNewer = timestampOf(document.lastModified) > timestampOf(stored.lastModified);
      const looksLikeFullChapter = content.length >= storedContent.length * CHAPTER_REPLACE_RATIO;
      if (!savedIsNewer || !looksLikeFullChapter) continue;
    }

    applyChapterToProject(project, chapterNumber, content, {});
    pulled.chapters.push(chapterNumber);
    changed = true;
  }

  const preliminary = saved.find((document) => document.category === PRELIMINARY_CATEGORY);
  if (preliminary) {
    let pages = Array.isArray(preliminary.pages)
      ? preliminary.pages.filter((page) => isPreliminaryKey(page?.key))
      : [];
    if (!pages.length) {
      const key = detectPreliminaryKey(preliminary.content);
      if (key) pages = [{ key, content: preliminary.content }];
    }

    pages.sort((left, right) => pageIndex(left.key) - pageIndex(right.key));
    for (const page of pages) {
      const content = cleanContent(page.content);
      if (content.length < MIN_PAGE_CHARS) continue;
      // Never overwrite a page the student already has in the editor.
      if (storedPreliminaryContent(project, page.key)) continue;
      applyPreliminaryPageToProject(project, page.key, content);
      pulled.preliminaryPages.push(page.key);
      changed = true;
    }
  }

  if (changed) {
    if (typeof project.calculateTotalWordCount === 'function') {
      project.calculateTotalWordCount();
    }
    await project.save();
  }

  await backfillSavedContent(project, saved);

  return pulled;
};

/**
 * Copy project-side work into Saved content when it is missing there or when
 * the project copy is richer. Never shrinks an existing saved section, so a
 * long chapter saved in chat cannot be replaced by a shorter editor copy.
 */
const backfillSavedContent = async (project, savedDocuments) => {
  const savedByCategory = new Map(
    (savedDocuments || []).map((document) => [document.category, document])
  );
  const items = [];

  for (const chapter of project.chapters || []) {
    const category = chapterCategory(chapter.chapterNumber);
    if (!isProjectLinkedCategory(category)) continue;
    const content = cleanContent(chapter.content);
    if (content.length < MIN_CHAPTER_CHARS) continue;
    const savedContent = cleanContent(savedByCategory.get(category)?.content);
    if (savedContent.length > content.length) continue;
    if (savedContent === content) continue;
    items.push({ category, content });
  }

  const savedPreliminary = cleanContent(savedByCategory.get(PRELIMINARY_CATEGORY)?.content);
  const projectPages = (project.preliminaryPages || []).filter(
    (page) => isPreliminaryKey(page?.key) && cleanContent(page?.content).length >= MIN_PAGE_CHARS
  );
  if (projectPages.length) {
    const projectText = renderPreliminaryDocument(projectPages);
    if (projectText.length > savedPreliminary.length) {
      items.push({
        category: PRELIMINARY_CATEGORY,
        pages: projectPages.map((page) => ({
          key: page.key,
          label: page.label,
          content: page.content
        }))
      });
    }
  }

  if (!items.length) return [];

  try {
    return await upsertSavedContents({ userId: project.user, projectId: project._id, items });
  } catch (error) {
    // Backfill is best effort; the editor response must not fail because of it.
    console.error('Saved-content backfill failed:', error.message);
    return [];
  }
};

module.exports = {
  PRELIMINARY_CATEGORY,
  REFERENCE_CATEGORY,
  CHAPTER_CATEGORIES,
  SAVED_CATEGORIES,
  MIN_CHAPTER_CHARS,
  MIN_PAGE_CHARS,
  chapterCategory,
  chapterNumberFromCategory,
  isSavedCategory,
  isProjectLinkedCategory,
  categoryOrder,
  ensureSavedContentIntegrity,
  dedupeSavedContents,
  canonicalSavedContents,
  canonicalSavedContentsForProject,
  findSavedDocument,
  renderPreliminaryDocument,
  mergePreliminaryPages,
  detectPreliminaryKey,
  upsertSavedContent,
  upsertSavedContents,
  syncChapterSavedContent,
  syncChaptersSavedContent,
  syncChangedChaptersSavedContent,
  changedChapters,
  syncPreliminarySavedContent,
  removeSavedPreliminaryPage,
  pullSavedContentIntoProject
};
