import mammoth from 'mammoth';
import { PRELIMINARY_PAGES } from './preliminaryPages';
import { normalizeChapterText } from './chapterFileText';
import { blocksFromHtml, cleanText, collapse } from './docxBlocks';
import { keepOnlyImageLabels, imagePlaceholder } from './docxImages';
import {
  MAX_CHAPTER_CHARS,
  MAX_PAGE_CHARS,
  MIN_CHAPTER_CHARS,
  MIN_PAGE_CHARS,
} from '../constants/savedContent';
import {
  assertUploadSize,
  formatChars,
} from '../constants/uploadLimits';

/**
 * Splitting a whole project document into the editor's components.
 *
 * A student can already upload one chapter at a time. This module supports the
 * other case: a single Word file containing the front matter, all chapters, and
 * the references. The file is read in the browser (mammoth), then cut at the
 * headings the document already has.
 *
 * The cut is deliberately conservative:
 *  - Word heading styles and fully bold paragraphs are trusted;
 *  - unstyled text is only a heading when it looks like one (ALL CAPS or an
 *    explicit "Chapter 2" / "2.0 Methodology" line that ends a paragraph);
 *  - table-of-contents lines (dotted leaders / trailing page numbers) never
 *    start a section, so a contents page cannot shred the document.
 *
 * Nothing is saved here. The caller shows the result for review, then sends the
 * mapped sections to the project import endpoint.
 */

const CHAPTER_META = [
  { number: 1, title: 'Introduction' },
  { number: 2, title: 'Literature Review' },
  { number: 3, title: 'Methodology' },
  { number: 4, title: 'Results and Analysis' },
  { number: 5, title: 'Conclusion and Recommendations' },
];

const CHAPTER_BY_NUMBER = CHAPTER_META.reduce((map, chapter) => {
  map[chapter.number] = chapter;
  return map;
}, {});

// "CHAPTER ONE", "CHAPTER 1", "CHAPTER IV" all name the same chapter.
const NUMBER_WORDS = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  i: 1,
  ii: 2,
  iii: 3,
  iv: 4,
  v: 5,
};

// The chapter titles Nigerian projects use most often. A heading that carries
// only the title ("METHODOLOGY") still maps to its chapter.
const CHAPTER_TITLE_TESTS = [
  { number: 1, test: /^(?:GENERAL\s+)?INTRODUCTION$|^BACKGROUND\s+OF\s+THE\s+STUDY$/ },
  { number: 2, test: /^LITERATURE\s+REVIEW$|^REVIEW\s+OF\s+(?:RELATED\s+)?LITERATURE$|^LITERATURE\s+REVIEW\s*:/ },
  { number: 3, test: /^(?:RESEARCH\s+)?METHODOLOGY$|^RESEARCH\s+METHODS?$/ },
  { number: 4, test: /^(?:RESULTS|FINDINGS)(?:\s+AND\s+DISCUSSION)?$|^DATA\s+(?:ANALYSIS|PRESENTATION|ANALYSIS\s+AND\s+PRESENTATION)$|^RESULTS\s+AND\s+DISCUSSION$/ },
  { number: 5, test: /^(?:SUMMARY|CONCLUSION|RECOMMENDATIONS?)(?:,\s*(?:SUMMARY|CONCLUSION|RECOMMENDATIONS?))*$|^CONCLUSION\s+AND\s+RECOMMENDATIONS$|^SUMMARY,\s*CONCLUSION\s+AND\s+RECOMMENDATIONS$/ },
];

const PRELIMINARY_TESTS = {
  'title-page': /^TITLE\s*PAGE$/,
  certification: /^CERTIFICATION\b/,
  declaration: /^DECLARATION\b/,
  dedication: /^DEDICATION\b/,
  acknowledgements: /^ACKNOWLEDG(?:E)?MENTS?\b/,
  abstract: /^ABSTRACT\b/,
  'table-of-contents': /^(?:TABLE\s+OF\s+CONTENTS|CONTENTS)$/,
  'list-of-tables': /^LIST\s+OF\s+TABLES\b/,
  'list-of-figures': /^LIST\s+OF\s+FIGURES\b/,
};

const REFERENCE_TEST = /^(?:REFERENCES?|BIBLIOGRAPHY|WORKS\s+CITED)\s*$/;

/* ------------------------------------------------------------------------- */
/* Small helpers                                                              */
/* ------------------------------------------------------------------------- */


const wordCountOf = (value) => String(value || '')
  .trim()
  .split(/\s+/)
  .filter(Boolean).length;

const isAllCaps = (value) => {
  const text = String(value || '');
  const letters = text.replace(/[^A-Za-z]/g, '');
  return letters.length > 2 && letters === letters.toUpperCase();
};

const endsLikeSentence = (value) => /[.!?]$/.test(String(value || '').trim());

const looksLikeTableOfContentsEntry = (value) => {
  const text = String(value || '').trim();
  if (!text) return false;
  // "CHAPTER ONE: INTRODUCTION .... 4" or "ABSTRACT … vi"
  if (/\.{3,}|\u2026/.test(text)) return true;
  // A title followed by a page number ("LIST OF TABLES       12").
  if (/[\s.\t-]\d{1,4}$/.test(text) && text.split(/\s+/).length > 2) return true;
  return false;
};

/* ------------------------------------------------------------------------- */
/* Heading detection                                                          */
/* ------------------------------------------------------------------------- */

const detectChapterNumber = (upper) => {
  const match = /^(?:CHAPTER|SECTION)\s+(?:NUMBER\s+)?(ONE|TWO|THREE|FOUR|FIVE|[1-5]|I{1,3}|IV|V)\b/.exec(upper);
  if (!match) return 0;
  const token = match[1].toLowerCase();
  return NUMBER_WORDS[token] || Number(token) || 0;
};

const detectChapterByNumberedHeading = (upper) => {
  // "1.0 INTRODUCTION", "2 LITERATURE REVIEW", "SECTION 3: METHODOLOGY"
  const match = /^(?:SECTION\s+)?([1-5])(?:\.0)?[.:)]?\s+(.+)$/.exec(upper);
  if (!match) return 0;
  const number = Number(match[1]);
  const rest = match[2].trim();
  if (CHAPTER_BY_NUMBER[number] && rest === CHAPTER_BY_NUMBER[number].title.toUpperCase()) return number;
  return CHAPTER_TITLE_TESTS.some((item) => item.number === number && item.test.test(rest)) ? number : 0;
};

const detectChapterByTitle = (upper) => {
  const match = CHAPTER_TITLE_TESTS.find((item) => item.test.test(upper));
  return match ? match.number : 0;
};

/**
 * Is this block a section start, and which component does it belong to?
 * Returns a target object, or null when the block is ordinary content.
 */
const detectHeadingTarget = (rawText, { styled = false } = {}) => {
  const text = collapse(rawText);
  if (!text) return null;
  if (looksLikeTableOfContentsEntry(text)) return null;

  const upper = text.toUpperCase();
  const words = text.split(/\s+/).length;
  const shortEnough = words <= 14;

  for (const page of PRELIMINARY_PAGES) {
    const test = PRELIMINARY_TESTS[page.key];
    if (!test || !test.test(upper)) continue;
    if (styled || isAllCaps(text) || words <= 6) {
      return { type: 'preliminary', key: page.key };
    }
    return null;
  }

  if (REFERENCE_TEST.test(upper) && (styled || isAllCaps(text) || words <= 3)) {
    return { type: 'reference' };
  }

  const explicit = detectChapterNumber(upper);
  if (explicit && (styled || isAllCaps(text) || shortEnough || words <= 7)) {
    return { type: 'chapter', number: explicit };
  }

  const numbered = detectChapterByNumberedHeading(upper);
  if (numbered && (styled || isAllCaps(text) || words <= 12)) {
    return { type: 'chapter', number: numbered };
  }

  // A bare title ("METHODOLOGY", "Abstract") only counts when the document
  // styles it as a heading, or writes it in capitals. Plain body sentences that
  // happen to contain a chapter title never start a section.
  if (styled || isAllCaps(text)) {
    const byTitle = detectChapterByTitle(upper);
    if (byTitle && words <= 10 && !endsLikeSentence(text)) {
      return { type: 'chapter', number: byTitle };
    }
  }

  return null;
};

/* ------------------------------------------------------------------------- */
/* Turning the file into blocks                                               */
/* ------------------------------------------------------------------------- */

// Shared with the single-chapter upload so both paths mark pictures the same way.

const blocksFromPlainText = (raw) => {
  const blocks = [];
  let paragraph = [];

  const flush = () => {
    const text = cleanText(paragraph.join('\n'));
    if (text) blocks.push({ text, level: 0, styled: false });
    paragraph = [];
  };

  String(raw || '').replace(/\r\n?/g, '\n').split('\n').forEach((line) => {
    const markdown = /^\s{0,3}(#{1,6})\s+(.*)$/.exec(line);
    if (markdown) {
      flush();
      const text = cleanText(markdown[2]);
      if (text) blocks.push({ text, level: markdown[1].length, styled: true });
      return;
    }

    if (!line.trim()) {
      flush();
      return;
    }

    // A picture exported into a .md/.txt as `![caption](path)` is still a
    // picture; keep the spot marked instead of printing the raw path.
    const markdownImage = /^\s*!\[(.*?)\]\([^)]*\)\s*$/.exec(line);
    if (markdownImage) {
      flush();
      blocks.push({
        text: imagePlaceholder(markdownImage[1]),
        level: 0,
        styled: false,
        isImageMarker: true,
      });
      return;
    }

    // A plain-text heading is worth cutting on its own; body lines are not.
    if (detectHeadingTarget(line, { styled: false })) {
      flush();
      blocks.push({ text: cleanText(line), level: 0, styled: false });
      return;
    }

    paragraph.push(line);
  });

  flush();
  return blocks;
};

/* ------------------------------------------------------------------------- */
/* Splitting                                                                  */
/* ------------------------------------------------------------------------- */

const sameTarget = (left, right) => {
  if (!left || !right) return false;
  if (left.type !== right.type) return false;
  if (left.type === 'chapter') return left.number === right.number;
  if (left.type === 'preliminary') return left.key === right.key;
  return true;
};

const targetKeyOf = (target) => {
  if (!target) return 'skip';
  if (target.type === 'chapter') return `chapter:${target.number}`;
  if (target.type === 'preliminary') return `preliminary:${target.key}`;
  if (target.type === 'reference') return 'reference';
  return 'skip';
};

const finalizeSection = (section, index) => {
  const content = normalizeChapterText(section.parts.join('\n\n'));
  return {
    id: `section-${index + 1}`,
    target: section.target,
    heading: section.heading,
    content,
    wordCount: wordCountOf(content),
    chars: content.length,
  };
};

/**
 * Cut a list of { text, level, styled } blocks into components.
 * Exported so the rule set can be exercised without a browser file picker.
 */
export const splitProjectBlocks = (blocks) => {
  const sections = [];
  let current = null;
  const list = blocks || [];

  list.forEach((block, index) => {
    const text = cleanText(block?.text);
    if (!text) return;

    let target = detectHeadingTarget(text, { styled: Boolean(block?.styled) });

    // A contents page lists chapter titles too, so a short line there is not a
    // section start. This must stay narrow: a real heading after the contents
    // page (usually a Word heading style, or a line without page numbers) still
    // opens its chapter. Getting this wrong swallows the whole document into
    // the table of contents.
    const inContents = current?.target?.type === 'preliminary'
      && current.target.key === 'table-of-contents';
    if (target && target.type === 'chapter' && inContents && !block?.styled) {
      const lastLine = current.parts[current.parts.length - 1] || '';
      const nextLine = cleanText(list[index + 1]?.text);
      const partOfContents = looksLikeTableOfContentsEntry(lastLine)
        || looksLikeTableOfContentsEntry(nextLine);
      if (partOfContents) target = null;
    }

    if (!target) {
      if (!current) {
        current = { target: { type: 'skip' }, heading: '', parts: [text] };
        sections.push(current);
      } else {
        current.parts.push(text);
      }
      return;
    }

    if (current && sameTarget(current.target, target)) {
      current.parts.push(text);
      return;
    }

    current = { target, heading: text, parts: [text] };
    sections.push(current);
  });

  return sections
    .map(finalizeSection)
    .filter((section) => section.content.length > 0);
};

/* ------------------------------------------------------------------------- */
/* File extraction                                                            */
/* ------------------------------------------------------------------------- */

const extensionOf = (file) => {
  const match = String(file?.name || '').toLowerCase().match(/\.([a-z0-9]+)$/);
  return match ? match[1] : '';
};

const readAsText = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read that file.'));
    reader.readAsText(file);
  });

const readAsArrayBuffer = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read that file.'));
    reader.readAsArrayBuffer(file);
  });

/**
 * Mammoth inlines every image as a base64 data URI by default, which turns a
 * 9 MB photo-heavy thesis into a ~12 MB string and ~95 MB of extra memory —
 * enough to crash a phone tab. We only ever read text and headings, so the
 * pixels are never encoded. Measured on a 9 MB document: 427 ms and +95 MB
 * with images, 70 ms and no growth without them.
 *
 * The picture is not lost silently: `keepOnlyImageLabels` leaves the image's
 * Word alt text in the HTML, and `blocksFromHtml` turns each one into a bold
 * "[Image not imported: ...]" line at that exact spot.
 */
const skipImages = keepOnlyImageLabels;

const collectFindings = (sections) => {
  const chapterNumbers = [];
  const pageKeys = [];
  let reference = false;

  sections.forEach((section) => {
    if (!section.content) return;
    if (section.target.type === 'chapter' && !chapterNumbers.includes(section.target.number)) {
      chapterNumbers.push(section.target.number);
    }
    if (section.target.type === 'preliminary' && !pageKeys.includes(section.target.key)) {
      pageKeys.push(section.target.key);
    }
    if (section.target.type === 'reference') reference = true;
  });

  const warnings = [];
  if (!chapterNumbers.length) {
    warnings.push('No chapter headings were found. Assign each section with the dropdowns, or upload the chapters one at a time.');
  } else {
    const missing = CHAPTER_META
      .map((chapter) => chapter.number)
      .filter((number) => !chapterNumbers.includes(number));
    if (missing.length) {
      warnings.push(`Chapter ${missing.join(', ')} ${missing.length === 1 ? 'was' : 'were'} not found in the document.`);
    }
  }

  const unassigned = sections.filter((section) => section.target.type === 'skip' && section.content);
  if (unassigned.length) {
    warnings.push('Some text did not match a chapter or preliminary page. Leave it as "Do not import" or assign it with the dropdowns.');
  }

  return {
    chapterNumbers: chapterNumbers.sort((left, right) => left - right),
    pageKeys,
    reference,
    warnings,
  };
};

/**
 * Read one .docx/.txt/.md file and return the detected components.
 * Throws with a student-readable message when the file cannot be used.
 */
export const splitProjectDocument = async (file) => {
  if (!file) throw new Error('Choose a Word document first.');

  // The file size is the only thing that bounds this upload. A 5 MB .docx of
  // text is far more than a thesis, so no separate text-size gate is needed.
  // Images are skipped, but they still count towards the file size, which is
  // why a photo-heavy document can hit the cap before its text comes close.
  assertUploadSize(file, { what: 'That document' });

  const ext = extensionOf(file);
  const type = String(file.type || '').toLowerCase();
  const isDocx = ext === 'docx'
    || type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  const isText = ext === 'txt' || ext === 'md' || type.startsWith('text/');

  if (ext === 'doc' || type === 'application/msword') {
    throw new Error('Old .doc Word files are not supported. Save the file as .docx and try again.');
  }

  let blocks = [];

  if (isDocx) {
    let result;
    try {
      const buffer = await readAsArrayBuffer(file);
      result = await mammoth.convertToHtml(
        { arrayBuffer: buffer },
        skipImages ? { convertImage: skipImages } : undefined
      );
    } catch (readError) {
      throw new Error('Could not read that Word document. Make sure it opens in Word, then try again.');
    }
    blocks = blocksFromHtml(result?.value || '');
  } else if (isText) {
    const raw = await readAsText(file);
    blocks = blocksFromPlainText(raw);
  } else {
    throw new Error('Upload a .docx, .txt, or .md file.');
  }

  const sections = splitProjectBlocks(blocks);
  if (!sections.length) {
    throw new Error('That document has no readable text. Try saving it as .docx and upload again.');
  }

  const findings = collectFindings(sections);
  return { sections, ...findings };
};

/* ------------------------------------------------------------------------- */
/* Targets for the review UI                                                  */
/* ------------------------------------------------------------------------- */

export const IMPORT_TARGET_OPTIONS = [
  { value: 'skip', label: 'Do not import' },
  ...CHAPTER_META.map((chapter) => ({
    value: `chapter:${chapter.number}`,
    label: `Chapter ${chapter.number}: ${chapter.title}`,
  })),
  ...PRELIMINARY_PAGES.map((page) => ({
    value: `preliminary:${page.key}`,
    label: page.label,
  })),
  { value: 'reference', label: 'References (Saved content)' },
];

export const targetToValue = (target) => {
  if (!target) return 'skip';
  if (target.type === 'chapter') return `chapter:${target.number}`;
  if (target.type === 'preliminary') return `preliminary:${target.key}`;
  if (target.type === 'reference') return 'reference';
  return 'skip';
};

export const valueToTarget = (value) => {
  const text = String(value || '');
  if (text.startsWith('chapter:')) {
    const number = Number(text.slice('chapter:'.length));
    return Number.isInteger(number) && number >= 1 && number <= 5
      ? { type: 'chapter', number }
      : { type: 'skip' };
  }
  if (text.startsWith('preliminary:')) {
    const key = text.slice('preliminary:'.length);
    return PRELIMINARY_PAGES.some((page) => page.key === key)
      ? { type: 'preliminary', key }
      : { type: 'skip' };
  }
  if (text === 'reference') return { type: 'reference' };
  return { type: 'skip' };
};

export const targetLabel = (target) => {
  if (!target || target.type === 'skip') return 'Not imported';
  if (target.type === 'chapter') {
    return `Chapter ${target.number}: ${CHAPTER_BY_NUMBER[target.number]?.title || ''}`.trim();
  }
  if (target.type === 'preliminary') {
    return PRELIMINARY_PAGES.find((page) => page.key === target.key)?.label || target.key;
  }
  return 'References';
};

/* ------------------------------------------------------------------------- */
/* Validation + payload                                                       */
/* ------------------------------------------------------------------------- */

export const buildImportPayload = (sections) => {
  const chapters = [];
  const preliminaryPages = [];
  const references = [];

  (sections || []).forEach((section) => {
    if (!section?.content) return;
    if (section.target.type === 'chapter') {
      chapters.push({ chapterNumber: section.target.number, content: section.content });
    } else if (section.target.type === 'preliminary') {
      preliminaryPages.push({ key: section.target.key, content: section.content });
    } else if (section.target.type === 'reference') {
      references.push(section.content);
    }
  });

  chapters.sort((left, right) => left.chapterNumber - right.chapterNumber);

  return {
    chapters,
    preliminaryPages,
    reference: references.join('\n\n').trim(),
  };
};

export const validateImportSections = (sections) => {
  const errors = [];
  const used = new Map();
  let selected = 0;

  (sections || []).forEach((section) => {
    const target = section?.target;
    if (!target || target.type === 'skip' || !section.content) return;
    selected += 1;

    const key = targetKeyOf(target);
    if (used.has(key)) {
      errors.push(`${targetLabel(target)} is assigned twice. Keep only one section for it.`);
    } else {
      used.set(key, section);
    }

    if (target.type === 'chapter') {
      if (section.content.length < MIN_CHAPTER_CHARS) {
        errors.push(`${targetLabel(target)} is too short to save. Assign a different section or set it to "Do not import".`);
      } else if (section.content.length > MAX_CHAPTER_CHARS) {
        // The file itself was small enough; this section just holds more text
        // than one chapter can store, so point at the storage cap, not the file.
        errors.push(
          `${targetLabel(target)} holds ${formatChars(section.content.length)} characters of text, `
          + `but one chapter stores up to ${formatChars(MAX_CHAPTER_CHARS)}. `
          + 'Split that chapter into two files and import each one.'
        );
      }
    } else if (target.type === 'preliminary') {
      if (section.content.length < MIN_PAGE_CHARS) {
        errors.push(`${targetLabel(target)} is too short to save. Assign a different section or set it to "Do not import".`);
      } else if (section.content.length > MAX_PAGE_CHARS) {
        errors.push(
          `${targetLabel(target)} holds ${formatChars(section.content.length)} characters of text, `
          + `but one page stores up to ${formatChars(MAX_PAGE_CHARS)}. Trim it, or split it into two pages.`
        );
      }
    }
  });

  if (!selected) {
    errors.push('Assign at least one section to a chapter or preliminary page.');
  }

  return { errors: Array.from(new Set(errors)), selected };
};
