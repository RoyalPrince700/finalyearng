/** Every word starts with a capital letter (hyphenated parts too). */
export const titleCaseWords = (value) =>
  String(value || '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[A-Za-z0-9][A-Za-z0-9']*/g, (word) => word.charAt(0).toUpperCase() + word.slice(1));
