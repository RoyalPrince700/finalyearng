/**
 * The nine preliminary pages, in the order Nigerian departments expect them.
 * Keys match the backend (`services/preliminaryFlow.js`) so the editor, the
 * chat, and the download all speak about the same page.
 */
export const PRELIMINARY_PAGES = [
  { key: 'title-page', label: 'Title Page', short: 'Title', roman: 'i', built: true },
  { key: 'certification', label: 'Certification', short: 'Certif.', roman: 'ii', built: true },
  { key: 'declaration', label: 'Declaration', short: 'Declar.', roman: 'iii', built: true },
  { key: 'dedication', label: 'Dedication', short: 'Dedicat.', roman: 'iv', built: false },
  // Long labels are abbreviated so the page buttons never wrap in the panel.
  { key: 'acknowledgements', label: 'Acknowledgements', short: 'Ack.', roman: 'v', built: false },
  { key: 'abstract', label: 'Abstract', short: 'Abstract', roman: 'vi', built: false },
  { key: 'table-of-contents', label: 'Table of Contents', short: 'Contents', roman: 'vii', built: true },
  { key: 'list-of-tables', label: 'List of Tables', short: 'Tables', roman: 'viii', built: true },
  { key: 'list-of-figures', label: 'List of Figures', short: 'Figures', roman: 'ix', built: true },
];

export const PRELIMINARY_BY_KEY = PRELIMINARY_PAGES.reduce((map, page) => {
  map[page.key] = page;
  return map;
}, {});

export const PRELIMINARY_KEYS = PRELIMINARY_PAGES.map((page) => page.key);

const ALIASES = [
  { key: 'title-page', test: /title|cover/i },
  { key: 'certification', test: /certif/i },
  { key: 'declaration', test: /declar/i },
  { key: 'dedication', test: /dedicat/i },
  { key: 'acknowledgements', test: /acknowledg/i },
  { key: 'abstract', test: /abstract/i },
  { key: 'table-of-contents', test: /contents|^toc$/i },
  { key: 'list-of-tables', test: /tables?/i },
  { key: 'list-of-figures', test: /figures?/i },
];

export const isPreliminaryKey = (value) => Boolean(PRELIMINARY_BY_KEY[String(value || '').trim()]);

/** "list of figures", "figures", and "FIGURES" all resolve to the same page. */
export const resolvePreliminaryKey = (value) => {
  const text = String(value || '').trim();
  if (!text) return '';
  if (isPreliminaryKey(text)) return text;
  const match = ALIASES.find((alias) => alias.test.test(text));
  return match?.key || '';
};

export const preliminaryPageLabel = (key) => PRELIMINARY_BY_KEY[key]?.label || '';

export default PRELIMINARY_PAGES;
