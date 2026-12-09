import mammoth from 'mammoth';
import { MAX_CHAPTER_CHARS, MIN_CHAPTER_CHARS } from '../constants/savedContent';
import {
  assertUploadSize,
  formatChars,
  formatMb,
} from '../constants/uploadLimits';
import { blocksFromHtml } from './docxBlocks';
import { keepOnlyImageLabels } from './docxImages';

const stripNulls = (text) => String(text || '').replace(/\u0000/g, '');

const normalizeChapterText = (text) =>
  stripNulls(text)
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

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

const extensionOf = (file) => {
  const name = String(file?.name || '').toLowerCase();
  const match = name.match(/\.([a-z0-9]+)$/);
  return match ? match[1] : '';
};

/**
 * Pull plain text from a pasted chapter or an uploaded .txt / .docx file.
 */
export async function extractChapterText(file) {
  if (!file) {
    throw new Error('Choose a file first.');
  }

  // Check the file size before reading it: a huge .docx (usually large images)
  // fails here in a moment, with both sizes named, instead of after parsing.
  assertUploadSize(file);

  const ext = extensionOf(file);
  const type = String(file.type || '').toLowerCase();
  const isDocx =
    ext === 'docx' ||
    type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  const isText =
    ext === 'txt' ||
    ext === 'md' ||
    type.startsWith('text/') ||
    type === 'application/msword';

  if (ext === 'doc' || type === 'application/msword') {
    throw new Error('Old .doc Word files are not supported. Save as .docx or paste the text.');
  }

  let raw = '';
  if (isDocx) {
    const buffer = await readAsArrayBuffer(file);
    // Read headings as well as text, and mark pictures instead of encoding them,
    // so this path matches "Import full project".
    const result = await mammoth.convertToHtml(
      { arrayBuffer: buffer },
      keepOnlyImageLabels ? { convertImage: keepOnlyImageLabels } : undefined
    );
    raw = blocksFromHtml(result?.value || '')
      .map((block) => block.text)
      .filter(Boolean)
      .join('\n\n');
  } else if (isText || !ext) {
    raw = await readAsText(file);
  } else {
    throw new Error('Upload a .txt or .docx file, or paste the chapter text.');
  }

  const content = normalizeChapterText(raw);
  if (content.length < MIN_CHAPTER_CHARS) {
    throw new Error('That file does not have enough chapter text. Paste the chapter instead.');
  }
  if (content.length > MAX_CHAPTER_CHARS) {
    // Not a file-size problem: this is the storage cap a chapter has, so the
    // text cannot be kept as one chapter even though the file was small.
    throw new Error(
      `That file is ${formatMb(file.size)}, which is fine, but it extracts to `
      + `${formatChars(content.length)} characters of text and one chapter can only hold `
      + `${formatChars(MAX_CHAPTER_CHARS)}. Upload one chapter at a time, or use `
      + `"Import full project" to split the whole document.`
    );
  }
  return content;
}

export { MAX_CHAPTER_CHARS, normalizeChapterText };
