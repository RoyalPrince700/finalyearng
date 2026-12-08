/**
 * Tests for the saved-content sync service.
 *
 * The SavedContent model is replaced with an in-memory fake so the sync rules
 * can be tested without MongoDB:
 *  - empty chapters are filled from saved content,
 *  - a saved fragment never replaces a full chapter,
 *  - writing one preliminary page never drops another saved page,
 *  - backfill never shrinks a saved section,
 *  - duplicate documents are folded to the newest copy,
 *  - a duplicate-key race resolves to the existing document.
 */

const ID = () => `id-${(mockId += 1)}`;

let mockId = 0;
let mockDocs = [];

const makeDoc = ({ id = ID(), user = 'user1', category, project = null, content = '', pages = [], lastModified = new Date(), createdAt = new Date() }) => {
  const doc = {
    _id: id,
    user,
    category,
    project,
    content,
    pages,
    lastModified,
    createdAt,
    savedAt: lastModified,
    save: async function save() {
      this.lastModified = this.lastModified || new Date();
      return this;
    },
    deleteOne: async function deleteOne() {
      mockDocs = mockDocs.filter((entry) => entry !== doc);
      return doc;
    }
  };
  mockDocs.push(doc);
  return doc;
};

const matches = (doc, filter = {}) => Object.entries(filter).every(([key, expected]) => {
  if (expected && typeof expected === 'object' && !Array.isArray(expected) && '$in' in expected) {
    const value = doc[key] == null ? null : String(doc[key]);
    return expected.$in.some((item) => (item == null ? doc[key] == null : value === String(item)));
  }
  if (expected === null) return doc[key] == null;
  if (expected === undefined) return true;
  return String(doc[key]) === String(expected);
});

const newest = (docs) => docs.slice().sort((left, right) => (
  new Date(right.lastModified || 0).getTime() - new Date(left.lastModified || 0).getTime()
))[0];

const query = (value) => {
  const promise = Promise.resolve(value);
  promise.sort = () => query(value);
  promise.select = () => query(value);
  return promise;
};

jest.mock('../models/SavedContent', () => ({
  find: (filter = {}) => query(mockDocs.filter((doc) => matches(doc, filter))),
  findOne: (filter = {}) => query(newest(mockDocs.filter((doc) => matches(doc, filter))) || null),
  create: async (payload) => {
    const now = new Date();
    return makeDoc({
      user: payload.user,
      category: payload.category,
      project: payload.project ?? null,
      content: payload.content || '',
      pages: payload.pages || [],
      lastModified: now,
      createdAt: now
    });
  },
  bulkWrite: async (operations) => {
    operations.forEach((operation) => {
      const { filter, update = {}, upsert } = operation.updateOne || {};
      const target = mockDocs.find((doc) => matches(doc, filter));
      if (target) {
        Object.assign(target, update.$set || {});
        return;
      }
      if (!upsert) return;
      makeDoc({
        user: filter.user,
        category: filter.category,
        project: filter.project ?? null,
        content: update.$set?.content || '',
        pages: update.$set?.pages || [],
        lastModified: update.$set?.lastModified || new Date()
      });
    });
  },
  deleteMany: async (filter = {}) => {
    const before = mockDocs.length;
    mockDocs = mockDocs.filter((doc) => !matches(doc, filter));
    return { deletedCount: before - mockDocs.length };
  },
  createIndexes: async () => [],
  countDocuments: async () => mockDocs.length
}));

const SavedContent = require('../models/SavedContent');
const {
  pullSavedContentIntoProject,
  upsertSavedContent,
  upsertSavedContents,
  syncPreliminarySavedContent,
  removeSavedPreliminaryPage,
  canonicalSavedContents,
  canonicalSavedContentsForProject,
  dedupeSavedContents,
  changedChapters,
  renderPreliminaryDocument
} = require('./savedContentSync');

const longText = (label, repeat = 200) => `${label} ${'word '.repeat(repeat)}`;

const makeProject = (overrides = {}) => {
  const project = {
    _id: 'project1',
    user: 'user1',
    status: 'draft',
    chapters: [],
    preliminaryPages: [],
    saved: false,
    calculateTotalWordCount() {
      this.totalWordCount = (this.chapters || []).reduce(
        (total, chapter) => total + (chapter.wordCount || 0),
        0
      );
    },
    async save() {
      this.saved = true;
      return this;
    },
    ...overrides
  };
  return project;
};

const longPage = (label) => `${label} ${'detail '.repeat(10)}`;

beforeEach(() => {
  mockDocs = [];
  jest.restoreAllMocks();
});

describe('saved content → project', () => {
  test('fills an empty chapter and an empty preliminary page from saved content', async () => {
    makeDoc({
      category: 'Chapter 1',
      content: longText('chapter-one'),
      lastModified: new Date('2026-01-02T00:00:00Z')
    });
    makeDoc({
      category: 'Preliminary',
      content: 'ABSTRACT',
      pages: [{ key: 'abstract', content: longPage('summary') }],
      lastModified: new Date('2026-01-02T00:00:00Z')
    });

    const project = makeProject();
    const pulled = await pullSavedContentIntoProject(project);

    expect(pulled.chapters).toEqual([1]);
    expect(pulled.preliminaryPages).toEqual(['abstract']);
    expect(project.chapters).toHaveLength(1);
    expect(project.chapters[0].content).toContain('chapter-one');
    expect(project.preliminaryPages.map((page) => page.key)).toEqual(['abstract']);
    expect(project.saved).toBe(true);
  });

  test('does not replace a full chapter with a newer but much smaller saved fragment', async () => {
    const storedContent = longText('full-chapter', 300);
    makeDoc({
      category: 'Chapter 1',
      content: 'just the objectives',
      lastModified: new Date('2026-03-01T00:00:00Z')
    });

    const project = makeProject({
      chapters: [{
        chapterNumber: 1,
        title: 'Chapter 1: Introduction',
        content: storedContent,
        lastModified: new Date('2026-02-01T00:00:00Z')
      }]
    });

    const pulled = await pullSavedContentIntoProject(project);

    expect(pulled.chapters).toEqual([]);
    expect(project.chapters[0].content).toBe(storedContent);
  });

  test('replaces a chapter when the saved copy is newer and full length', async () => {
    makeDoc({
      category: 'Chapter 1',
      content: longText('revised-chapter', 300),
      lastModified: new Date('2026-03-01T00:00:00Z')
    });

    const project = makeProject({
      chapters: [{
        chapterNumber: 1,
        title: 'Chapter 1: Introduction',
        content: longText('old-chapter', 300),
        lastModified: new Date('2026-02-01T00:00:00Z')
      }]
    });

    await pullSavedContentIntoProject(project);

    expect(project.chapters[0].content).toContain('revised-chapter');
  });

  test('never overwrites an existing preliminary page from saved content', async () => {
    makeDoc({
      category: 'Preliminary',
      content: 'ABSTRACT',
      pages: [{ key: 'abstract', content: longPage('from-chat') }]
    });

    const project = makeProject({
      preliminaryPages: [{ key: 'abstract', label: 'Abstract', content: longPage('edited-in-editor'), order: 5 }]
    });

    await pullSavedContentIntoProject(project);

    expect(project.preliminaryPages[0].content).toContain('edited-in-editor');
  });
});

describe('project → saved content', () => {
  test('writing one preliminary page keeps a different page that only exists in saved content', async () => {
    // The abstract was saved from the chat and never reached the project.
    makeDoc({
      category: 'Preliminary',
      content: 'ABSTRACT',
      pages: [{ key: 'abstract', content: longPage('chat-abstract') }]
    });

    // The student now edits only the dedication in the editor.
    const project = makeProject({
      preliminaryPages: [{ key: 'dedication', label: 'Dedication', content: longPage('dedication') }]
    });

    await syncPreliminarySavedContent({
      userId: 'user1',
      projectId: 'project1',
      project
    });

    const saved = mockDocs.find(
      (doc) => doc.category === 'Preliminary' && String(doc.project) === 'project1'
    );
    const keys = saved.pages.map((page) => page.key);
    expect(keys).toContain('abstract');
    expect(keys).toContain('dedication');
    // The joined document keeps the canonical page order.
    expect(saved.content.indexOf('DEDICATION')).toBeLessThan(saved.content.indexOf('ABSTRACT'));
  });

  test('a project save creates its own copy instead of overwriting the global one', async () => {
    const globalDoc = makeDoc({
      category: 'Chapter 1',
      content: longText('shared-global')
    });

    await syncPreliminarySavedContent({
      userId: 'user1',
      projectId: 'project1',
      project: makeProject({
        preliminaryPages: [{ key: 'dedication', label: 'Dedication', content: longPage('dedication') }]
      })
    });
    await upsertSavedContents({
      userId: 'user1',
      projectId: 'project1',
      items: [{ category: 'Chapter 1', content: longText('project-one-only') }]
    });

    // The global chapter is untouched...
    expect(globalDoc.content).toContain('shared-global');
    // ...and the project got its own scoped copy.
    const scoped = mockDocs.find(
      (doc) => doc.category === 'Chapter 1' && String(doc.project) === 'project1'
    );
    expect(scoped).toBeTruthy();
    expect(scoped.content).toContain('project-one-only');
  });

  test('an explicit page delete removes only that page', async () => {
    makeDoc({
      category: 'Preliminary',
      content: 'x',
      pages: [
        { key: 'abstract', content: longPage('abstract') },
        { key: 'dedication', content: longPage('dedication') }
      ]
    });

    await removeSavedPreliminaryPage({ userId: 'user1', projectId: 'project1', key: 'abstract' });

    const saved = mockDocs.find((doc) => doc.category === 'Preliminary');
    expect(saved.pages.map((page) => page.key)).toEqual(['dedication']);
    expect(saved.content).not.toContain('ABSTRACT');
  });

  test('backfill copies project work into saved content', async () => {
    const project = makeProject({
      chapters: [{
        chapterNumber: 2,
        title: 'Chapter 2',
        content: longText('literature-review', 250),
        wordCount: 250
      }]
    });

    await pullSavedContentIntoProject(project);

    const saved = mockDocs.find((doc) => doc.category === 'Chapter 2');
    expect(saved).toBeTruthy();
    expect(saved.content).toContain('literature-review');
  });

  test('backfill never shrinks a longer saved section', async () => {
    const savedContent = longText('saved-full', 400);
    makeDoc({ category: 'Chapter 1', content: savedContent });

    const project = makeProject({
      chapters: [{
        chapterNumber: 1,
        title: 'Chapter 1',
        content: 'short editor note',
        lastModified: new Date('2026-05-01T00:00:00Z')
      }]
    });

    await pullSavedContentIntoProject(project);

    const saved = mockDocs.find((doc) => doc.category === 'Chapter 1');
    expect(saved.content).toBe(savedContent);
  });

  test('changedChapters only reports chapters whose text changed', () => {
    const previous = [
      { chapterNumber: 1, content: longText('one') },
      { chapterNumber: 2, content: longText('two') }
    ];
    const next = [
      { chapterNumber: 1, content: longText('one') },
      { chapterNumber: 2, content: longText('two-edited') },
      { chapterNumber: 3, content: longText('three') }
    ];

    const changed = changedChapters(next, previous).map((chapter) => chapter.chapterNumber);
    expect(changed).toEqual([2, 3]);
  });

  test('skips chapters below the minimum length instead of saving a fragment', async () => {
    await upsertSavedContent({
      userId: 'user1',
      category: 'Chapter 1',
      content: 'too short',
      projectId: 'project1'
    });

    expect(mockDocs).toHaveLength(0);
  });
});

describe('scoping and integrity', () => {
  test('a project-scoped document wins over the global fallback', async () => {
    makeDoc({ category: 'Chapter 1', content: longText('global'), lastModified: new Date('2026-01-01T00:00:00Z') });
    makeDoc({
      category: 'Chapter 1',
      project: 'project1',
      content: longText('project-one'),
      lastModified: new Date('2025-01-01T00:00:00Z')
    });

    const forProject = await canonicalSavedContentsForProject('user1', 'project1');
    expect(forProject[0].content).toContain('project-one');

    // The Saved Content screen shows the newest copy of each section.
    const all = await canonicalSavedContents('user1');
    expect(all[0].content).toContain('global');
  });

  test('dedupe keeps the newest copy of each section', async () => {
    const old = makeDoc({
      category: 'Chapter 1',
      content: 'old copy',
      lastModified: new Date('2026-01-01T00:00:00Z')
    });
    const fresh = makeDoc({
      category: 'Chapter 1',
      content: 'new copy',
      lastModified: new Date('2026-02-01T00:00:00Z')
    });
    makeDoc({ category: 'Chapter 2', content: longText('two') });

    const removed = await dedupeSavedContents();

    expect(removed).toBe(1);
    expect(mockDocs).toHaveLength(2);
    expect(mockDocs.find((doc) => doc._id === fresh._id)).toBeTruthy();
    expect(mockDocs.find((doc) => doc._id === old._id)).toBeFalsy();
  });

  test('a duplicate-key race resolves to the existing document', async () => {
    const originalCreate = SavedContent.create;
    SavedContent.create = jest.fn(async (payload) => {
      // Simulate the concurrent insert that won the race.
      makeDoc({
        category: payload.category,
        project: payload.project ?? null,
        content: longText('racing-writer')
      });
      const error = new Error('E11000 duplicate key');
      error.code = 11000;
      throw error;
    });

    const result = await upsertSavedContent({
      userId: 'user1',
      category: 'Chapter 4',
      content: longText('my-content'),
      projectId: 'project1'
    });

    SavedContent.create = originalCreate;

    expect(result).toBeTruthy();
    expect(result.content).toContain('my-content');
    expect(mockDocs.filter((doc) => doc.category === 'Chapter 4')).toHaveLength(1);
  });

  test('upsertSavedContents writes several sections in one pass', async () => {
    const results = await upsertSavedContents({
      userId: 'user1',
      projectId: 'project1',
      items: [
        { category: 'Chapter 1', content: longText('one') },
        { category: 'Chapter 2', content: longText('two') }
      ]
    });

    expect(results).toHaveLength(2);
    expect(mockDocs.map((doc) => doc.category).sort()).toEqual(['Chapter 1', 'Chapter 2']);
  });

  test('an unchanged section is not rewritten', async () => {
    // Seed the same text the service would store (already trimmed).
    const text = longText('methods').trim();
    const existing = makeDoc({
      category: 'Chapter 3',
      project: 'project1',
      content: text
    });
    const stamp = existing.lastModified;

    const result = await upsertSavedContent({
      userId: 'user1',
      category: 'Chapter 3',
      content: text,
      projectId: 'project1'
    });

    expect(result).toBe(existing);
    expect(existing.lastModified).toBe(stamp);
  });
});

describe('preliminary rendering', () => {
  test('renders pages in the canonical order', () => {
    const rendered = renderPreliminaryDocument([
      { key: 'abstract', content: 'A'.repeat(40) },
      { key: 'dedication', content: 'D'.repeat(40) }
    ]);
    const [first, second] = rendered.split('\n').filter((line) => line === 'DEDICATION' || line === 'ABSTRACT');
    expect(first).toBe('DEDICATION');
    expect(second).toBe('ABSTRACT');
  });
});
