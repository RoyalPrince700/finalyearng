/**
 * Saved-content section names and length limits for the frontend.
 *
 * Mirrors `backend/constants/savedContent.js`. Keep the two in step: the
 * backend rejects text shorter than these limits, so a drift would look like a
 * silent failed save.
 */

export const PRELIMINARY_CATEGORY = 'Preliminary';
export const REFERENCE_CATEGORY = 'Reference';

export const CHAPTER_CATEGORIES = [1, 2, 3, 4, 5].map((number) => `Chapter ${number}`);

export const SAVED_CATEGORIES = [
  PRELIMINARY_CATEGORY,
  ...CHAPTER_CATEGORIES,
  REFERENCE_CATEGORY
];

export const MIN_CHAPTER_CHARS = 40;
export const MIN_PAGE_CHARS = 20;

// A chapter and a page each have a storage cap the backend also enforces.
// 80,000 characters is roughly 13,000 words, well above a normal chapter.
export const MAX_CHAPTER_CHARS = 80000;
export const MAX_PAGE_CHARS = 20000;

export const categoryOrder = (category) => {
  const index = SAVED_CATEGORIES.indexOf(String(category || '').trim());
  return index === -1 ? SAVED_CATEGORIES.length : index;
};

export const chapterNumberFromCategory = (category) => {
  const match = /^chapter\s*([1-5])$/i.exec(String(category || '').trim());
  return match ? Number(match[1]) : 0;
};

/** Reference is saved-only, so it has no editor page to link to. */
export const isProjectLinkedCategory = (category) =>
  String(category || '').trim() !== REFERENCE_CATEGORY
  && SAVED_CATEGORIES.includes(String(category || '').trim());

/** Section name → the editor URL that opens it (empty when there is none). */
export const editorPathForCategory = (category) => {
  const value = String(category || '').trim();
  if (value === PRELIMINARY_CATEGORY) return '/edit-project/preliminary';
  const chapterNumber = chapterNumberFromCategory(value);
  return chapterNumber ? `/edit-project/chapter/${chapterNumber}` : '';
};
