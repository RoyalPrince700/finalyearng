import mammoth from 'mammoth';
import {
  IMAGE_MARKER_PREFIX,
  imagePlaceholder,
  isImageMarkerLine,
  looksLikeFigureCaption,
} from './imageMarkers';

/**
 * Images in an uploaded .docx.
 *
 * We never import image pixels: the editor stores text, and mammoth inlining
 * photos as base64 is what makes a phone tab run out of memory. But silently
 * dropping a figure would leave a student with a chapter that reads as if the
 * picture were never there, so every image becomes an explicit, one-line
 * placeholder they can see and replace.
 *
 * The label comes from the document itself, in this order:
 *  1. the image's alt text in Word (right-click → Edit Alt Text), which
 *     mammoth surfaces as the `alt` attribute;
 *  2. an adjacent caption paragraph ("Figure 1: Map of the study area");
 *  3. a plain statement that the image had no caption.
 */

export { IMAGE_MARKER_PREFIX, imagePlaceholder, isImageMarkerLine, looksLikeFigureCaption };

/**
 * The mammoth image converter. Returning only `{ src: '' }` and never calling
 * `element.readAsBase64String()` keeps the photo bytes out of memory; mammoth
 * still emits `<img alt="...">` so the label survives.
 *
 * Guarded so a build without the helper degrades to dropping images instead of
 * throwing.
 */
export const keepOnlyImageLabels = mammoth?.images?.imgElement
  ? mammoth.images.imgElement(() => ({ src: '' }))
  : undefined;

/**
 * A caption paragraph next to the picture, or '' when the block is not one.
 * Headings are left alone: a section title is not a figure label.
 */
const captionOf = (block) => {
  if (!block || block.isImage || block.level > 0) return '';
  return looksLikeFigureCaption(block.text) ? block.text : '';
};

/** "Figure 1: Map." and "figure 1 - map" are the same label. */
const sameCaption = (left, right) =>
  String(left || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
  === String(right || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/**
 * Turn `{ isImage: true, altText }` blocks into readable placeholder blocks and
 * fold an adjacent caption into the marker so the caption is not printed twice.
 */
export const attachImageMarkers = (blocks) => {
  const out = [];

  for (let index = 0; index < blocks.length; index += 1) {
    const block = blocks[index];
    if (!block.isImage) {
      out.push(block);
      continue;
    }

    const next = blocks[index + 1];
    const previous = out[out.length - 1];
    const nextCaption = captionOf(next);
    const previousCaption = captionOf(previous);

    let caption = String(block.altText || '').trim();
    let consumedNext = false;

    if (!caption) {
      if (nextCaption) {
        caption = nextCaption;
        consumedNext = true;
      } else if (previousCaption) {
        caption = previousCaption;
        out.pop();
      }
    } else if (nextCaption && sameCaption(caption, nextCaption)) {
      // Word often repeats the alt text as the caption paragraph beneath it.
      consumedNext = true;
    } else if (previousCaption && sameCaption(caption, previousCaption)) {
      out.pop();
    }

    out.push({
      text: imagePlaceholder(caption),
      level: 0,
      styled: false,
      isImageMarker: true,
    });

    if (consumedNext) index += 1;
  }

  return out;
};
