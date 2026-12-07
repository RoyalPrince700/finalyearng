import mammoth from 'mammoth';

const MAX_CHAPTER_CHARS = 80000;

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
    const result = await mammoth.extractRawText({ arrayBuffer: buffer });
    raw = result?.value || '';
  } else if (isText || !ext) {
    raw = await readAsText(file);
  } else {
    throw new Error('Upload a .txt or .docx file, or paste the chapter text.');
  }

  const content = normalizeChapterText(raw);
  if (content.length < 40) {
    throw new Error('That file does not have enough chapter text. Paste the chapter instead.');
  }
  if (content.length > MAX_CHAPTER_CHARS) {
    throw new Error('That chapter is too long. Remove extra pages, then try again.');
  }
  return content;
}

export { MAX_CHAPTER_CHARS, normalizeChapterText };
