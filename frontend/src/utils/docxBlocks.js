import { attachImageMarkers } from './docxImages';

/**
 * Turning extracted HTML (or plain text) into blocks.
 *
 * A block is one unit of document flow: `{ text, level, styled }`, plus
 * `{ isImage: true, altText }` for a picture. Keeping blocks separate from the
 * splitting rules lets one shared reader feed both the whole-project importer
 * and the single-chapter upload, so an image is marked in both places.
 */

export const cleanText = (value) => String(value || '')
  .replace(/\u0000/g, '')
  .replace(/\u00a0/g, ' ')
  .replace(/\u200b/g, '')
  .replace(/\r\n?/g, '\n')
  .split('\n')
  .map((line) => line.replace(/[ \t]+$/g, ''))
  .join('\n')
  .replace(/\n{3,}/g, '\n\n')
  .trim();

export const collapse = (value) => String(value || '').replace(/\s+/g, ' ').trim();

const textOf = (element) => {
  if (!element) return '';
  const clone = element.cloneNode(true);
  clone.querySelectorAll('br').forEach((br) => br.replaceWith('\n'));
  return clone.textContent || '';
};

const isFullyBold = (element) => {
  const whole = cleanText(textOf(element));
  if (!whole) return false;
  const bold = Array.from(element.querySelectorAll('strong, b'))
    .map((node) => cleanText(textOf(node)))
    .join('')
    .trim();
  return bold.length > 0 && bold.length >= whole.length * 0.8;
};

const imageBlocksOf = (element) => Array.from(element.querySelectorAll('img')).map((img) => ({
  isImage: true,
  altText: collapse(img.getAttribute('alt') || ''),
  level: 0,
  styled: false,
  text: '',
}));

/**
 * Read mammoth's HTML into blocks, keeping headings and marking images.
 * Returns [] in an environment with no DOM (the browser always has one).
 */
export const blocksFromHtml = (html) => {
  if (typeof DOMParser === 'undefined') return [];
  const document = new DOMParser().parseFromString(String(html || ''), 'text/html');
  const blocks = [];

  Array.from(document.body.children).forEach((element) => {
    const tag = element.tagName.toLowerCase();
    const images = imageBlocksOf(element);
    const levelMatch = /^h([1-6])$/.exec(tag);

    if (levelMatch) {
      const text = cleanText(textOf(element));
      if (text) blocks.push({ text, level: Number(levelMatch[1]), styled: true });
      blocks.push(...images);
      return;
    }

    if (tag === 'ul' || tag === 'ol') {
      const text = cleanText(
        Array.from(element.querySelectorAll('li')).map((item) => textOf(item)).join('\n')
      );
      if (text) blocks.push({ text, level: 0, styled: false });
      blocks.push(...images);
      return;
    }

    if (tag === 'table') {
      const text = cleanText(
        Array.from(element.querySelectorAll('tr'))
          .map((row) => Array.from(row.children).map((cell) => collapse(textOf(cell))).join(' | '))
          .filter(Boolean)
          .join('\n')
      );
      if (text) blocks.push({ text, level: 0, styled: false });
      blocks.push(...images);
      return;
    }

    const text = cleanText(textOf(element));
    if (text) blocks.push({ text, level: 0, styled: tag === 'p' ? isFullyBold(element) : false });
    blocks.push(...images);
  });

  return attachImageMarkers(blocks);
};

export default blocksFromHtml;
