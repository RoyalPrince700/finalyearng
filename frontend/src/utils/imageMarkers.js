/**
 * The plain-text marker left where a .docx picture used to be.
 *
 * Kept in a dependency-free module because the Word/PDF exporters need it too,
 * and pulling mammoth into a page that only downloads a document would be a
 * waste of bytes.
 */

/** Markers always start this way, so exports can bold them. */
export const IMAGE_MARKER_PREFIX = '[Image not imported';

/** "Figure 1:", "Plate 2.", "Fig 3 -" — a caption, not an ordinary sentence. */
const CAPTION_PATTERN = /^(?:figure|fig\.?|plate|chart|diagram|map|screenshot|photograph|photo|picture)\s*[\dIVX]+/i;

export const looksLikeFigureCaption = (text) => CAPTION_PATTERN.test(String(text || '').trim());

export const imagePlaceholder = (caption) => {
  const text = String(caption || '').replace(/\s+/g, ' ').trim();
  return text
    ? `${IMAGE_MARKER_PREFIX}: ${text}]`
    : `${IMAGE_MARKER_PREFIX}: no caption in the document]`;
};

export const isImageMarkerLine = (line) =>
  String(line || '').trim().startsWith(IMAGE_MARKER_PREFIX);
