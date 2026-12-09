/**
 * One place for the saved-content section names and the minimum text lengths.
 *
 * The editor, the chat "Save" dialog, the backend validation, and the sync
 * service all enforce the same rules. Keeping them here stops the three copies
 * from drifting apart (a mismatch silently drops a short chapter).
 */

const PRELIMINARY_CATEGORY = 'Preliminary';
const REFERENCE_CATEGORY = 'Reference';

const CHAPTER_CATEGORIES = [1, 2, 3, 4, 5].map((number) => `Chapter ${number}`);

const SAVED_CATEGORIES = Object.freeze([
  PRELIMINARY_CATEGORY,
  ...CHAPTER_CATEGORIES,
  REFERENCE_CATEGORY
]);

// A chapter needs at least a short paragraph; a preliminary page needs a little less.
const MIN_CHAPTER_CHARS = 40;
const MIN_PAGE_CHARS = 20;

// Upper bounds mirror the API limits so nothing is rejected after a long upload.
const MAX_CHAPTER_CHARS = 80000;
const MAX_PAGE_CHARS = 20000;

/**
 * Categories that also exist on the Project document and therefore sync in
 * both directions. "Reference" is saved-only: the Project has no references
 * field, so it never travels back into the editor.
 */
const PROJECT_LINKED_CATEGORIES = Object.freeze([
  PRELIMINARY_CATEGORY,
  ...CHAPTER_CATEGORIES
]);

const isSavedCategory = (category) =>
  SAVED_CATEGORIES.includes(String(category || '').trim());

const isProjectLinkedCategory = (category) =>
  PROJECT_LINKED_CATEGORIES.includes(String(category || '').trim());

const categoryOrder = (category) => {
  const index = SAVED_CATEGORIES.indexOf(String(category || '').trim());
  return index === -1 ? SAVED_CATEGORIES.length : index;
};

const chapterCategory = (chapterNumber) => {
  const number = Number(chapterNumber);
  return Number.isInteger(number) && number >= 1 && number <= 5 ? `Chapter ${number}` : '';
};

const chapterNumberFromCategory = (category) => {
  const match = /^chapter\s*([1-5])$/i.exec(String(category || '').trim());
  return match ? Number(match[1]) : 0;
};

/**
 * Storage copy shared by the API checks. These are not upload limits: the
 * browser caps the uploaded file, and this cap is how much text one chapter or
 * page can hold once it is extracted and stored.
 */
const describeSize = (chars) => `${Number(chars || 0).toLocaleString('en-US')} characters`;

const chapterTooLongMessage = (chapterNumber, actual) =>
  `Chapter ${chapterNumber} holds ${describeSize(actual)} of text, but one chapter stores up to `
  + `${describeSize(MAX_CHAPTER_CHARS)}. Split it into two chapters, or upload the whole document with "Import full project".`;

const pageTooLongMessage = (label, actual) =>
  `${label} holds ${describeSize(actual)} of text, but one page stores up to `
  + `${describeSize(MAX_PAGE_CHARS)}. Trim it, then save again.`;

module.exports = {
  PRELIMINARY_CATEGORY,
  REFERENCE_CATEGORY,
  CHAPTER_CATEGORIES,
  SAVED_CATEGORIES,
  PROJECT_LINKED_CATEGORIES,
  MIN_CHAPTER_CHARS,
  MIN_PAGE_CHARS,
  MAX_CHAPTER_CHARS,
  MAX_PAGE_CHARS,
  describeSize,
  chapterTooLongMessage,
  pageTooLongMessage,
  isSavedCategory,
  isProjectLinkedCategory,
  categoryOrder,
  chapterCategory,
  chapterNumberFromCategory
};
