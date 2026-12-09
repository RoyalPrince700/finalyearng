/**
 * Upload limits in one place.
 *
 * The gate is the uploaded FILE SIZE, because that is the only thing the
 * browser has to work with: the .docx is never sent or stored, it is read in
 * the tab, and mammoth has to unzip it in memory first. A file that is too big
 * to open has nothing to do with how much text it holds.
 *
 * The character caps in `./savedContent` are a different thing — they bound
 * what we store in MongoDB and send to the AI. They are not upload limits, so
 * the copy here never talks in words.
 */

/** Largest file a student may choose, for any upload. */
export const MAX_UPLOAD_MB = 5;
export const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;

export const formatMb = (bytes) => `${(Number(bytes || 0) / (1024 * 1024)).toFixed(1)} MB`;

export const formatChars = (chars) => Number(chars || 0).toLocaleString('en-US');

/**
 * Fail fast on a file that is too large to read, before FileReader and mammoth
 * spend time and memory on it. The message names both sizes and what to do.
 */
export const assertUploadSize = (file, { what = 'That file' } = {}) => {
  const size = Number(file?.size || 0);
  if (!size || size <= MAX_UPLOAD_BYTES) return;
  throw new Error(
    `${what} is ${formatMb(size)}, which is over the ${MAX_UPLOAD_MB} MB upload limit. `
    + 'Pictures are already skipped, but they still make the file itself large, so '
    + 'remove or compress the images in the document, save it again, and retry. '
    + 'If it is a .txt file, split it and upload the chapters separately.'
  );
};

/** Shown where a file is chosen, so the limit is known before the picker opens. */
export const UPLOAD_SIZE_HINT = `Maximum file size: ${MAX_UPLOAD_MB} MB.`;

export const FULL_PROJECT_HINT =
  `Maximum file size: ${MAX_UPLOAD_MB} MB. Pictures are skipped and left as a placeholder, so only the file size counts.`;

/** The server refuses a request body over 50 MB. */
export const PAYLOAD_TOO_LARGE_MESSAGE =
  'That upload was too large to send in one request. Split it into smaller files and import them one at a time.';
