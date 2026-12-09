import { PRELIMINARY_BY_KEY, PRELIMINARY_PAGES } from '../utils/preliminaryPages';

export const CHAPTER_META = [
  { number: 1, title: 'Introduction' },
  { number: 2, title: 'Literature Review' },
  { number: 3, title: 'Methodology' },
  { number: 4, title: 'Results and Analysis' },
  { number: 5, title: 'Conclusion and Recommendations' },
];

/*
 * Suggestions under the empty composer belong to the document on screen.
 * Each chapter gets its own set, so Chapter 1 (background, problem statement,
 * objectives) never offers "sharpen the recommendations" — that belongs to
 * Chapter 5. The prompts are also the rotating placeholder in the composer.
 */
const CHAPTER_CHIP_SETS = {
  1: {
    example: 'sharpen the problem statement',
    chips: [
      { label: 'Sharpen problem statement', prompt: 'Sharpen the problem statement in this chapter' },
      { label: 'Align objectives', prompt: 'Make the objectives match the research questions in this chapter' },
      { label: 'Strengthen background', prompt: 'Strengthen the background that opens this chapter' },
      { label: 'Define key terms', prompt: 'Add clear definitions for the key terms used in this chapter' },
      { label: 'Fix grammar', prompt: 'Fix the grammar in this chapter without changing the meaning' },
    ],
  },
  2: {
    example: 'tighten the theoretical framework',
    chips: [
      { label: 'Tighten theoretical framework', prompt: 'Tighten the theoretical framework in this chapter' },
      { label: 'Add recent studies', prompt: 'Add recent studies that support this literature review' },
      { label: 'Highlight the gap', prompt: 'Make the research gap this chapter identifies clearer' },
      { label: 'Group studies by theme', prompt: 'Group the reviewed studies by theme' },
      { label: 'Fix grammar', prompt: 'Fix the grammar in this chapter without changing the meaning' },
    ],
  },
  3: {
    example: 'justify the sample size',
    chips: [
      { label: 'Explain research design', prompt: 'Explain the research design used in this chapter' },
      { label: 'Justify sample size', prompt: 'Justify the sample size and sampling technique' },
      { label: 'Describe the instrument', prompt: 'Describe how the research instrument collects the data' },
      { label: 'Add validity and reliability', prompt: 'Add the validity and reliability of the instrument' },
      { label: 'Fix grammar', prompt: 'Fix the grammar in this chapter without changing the meaning' },
    ],
  },
  4: {
    example: 'interpret the tables',
    chips: [
      { label: 'Present results clearly', prompt: 'Present the results clearly without changing the data' },
      { label: 'Interpret the tables', prompt: 'Interpret the tables and figures in this chapter' },
      { label: 'Tie findings to questions', prompt: 'Tie each finding back to the research questions' },
      { label: 'Add discussion', prompt: 'Add a discussion that explains what the findings mean' },
      { label: 'Fix grammar', prompt: 'Fix the grammar in this chapter without changing the meaning' },
    ],
  },
  5: {
    example: 'sharpen the recommendations',
    chips: [
      { label: 'Sharpen recommendations', prompt: 'Make the recommendations in this chapter more practical' },
      { label: 'Tighten conclusion', prompt: 'Tighten the conclusion in this chapter' },
      { label: 'Summarise findings', prompt: 'Summarise the findings before the conclusion' },
      { label: 'Suggest further study', prompt: 'Add suggestions for further study' },
      { label: 'Fix grammar', prompt: 'Fix the grammar in this chapter without changing the meaning' },
    ],
  },
};

const chapterSet = (number) => CHAPTER_CHIP_SETS[Number(number)] || CHAPTER_CHIP_SETS[1];

export const chapterChips = (number) => chapterSet(number).chips;

export const chapterPromptExamples = (number) =>
  chapterChips(number).map((chip) => chip.prompt);

/** One short example of what can be asked on this chapter, for the placeholder. */
export const chapterExample = (number) => chapterSet(number).example;

/*
 * The preliminary chat can only regenerate the page in the URL, so its chips
 * name that page and describe how it is rebuilt. The prompts deliberately keep
 * a regeneration verb ("regenerate", "rewrite", "refresh", "rebuild", "update")
 * so the chat understands them.
 */
const PRELIMINARY_CHIP_COPY = {
  'title-page': [
    { label: 'Update title from profile', prompt: 'Update the title page from my profile details' },
    { label: 'Rewrite title wording', prompt: 'Rewrite the title page' },
    { label: 'Fresh title page', prompt: 'Generate a fresh version of the title page' },
  ],
  certification: [
    { label: 'Refresh certification details', prompt: 'Refresh the certification page from my profile details' },
    { label: 'Regenerate certification', prompt: 'Regenerate the certification page' },
    { label: 'Fresh certification', prompt: 'Generate a fresh version of the certification page' },
  ],
  declaration: [
    { label: 'Regenerate declaration', prompt: 'Regenerate the declaration page' },
    { label: 'Rewrite declaration wording', prompt: 'Rewrite the declaration page' },
    { label: 'Fresh declaration', prompt: 'Generate a fresh version of the declaration page' },
  ],
  dedication: [
    { label: 'Regenerate dedication', prompt: 'Regenerate the dedication page' },
    { label: 'Rewrite dedication', prompt: 'Rewrite the dedication page' },
    { label: 'Fresh dedication', prompt: 'Generate a fresh version of the dedication page' },
  ],
  acknowledgements: [
    { label: 'Regenerate acknowledgements', prompt: 'Regenerate the acknowledgements page' },
    { label: 'Rewrite acknowledgements', prompt: 'Rewrite the acknowledgements page' },
    { label: 'Fresh acknowledgements', prompt: 'Generate a fresh version of the acknowledgements page' },
  ],
  abstract: [
    { label: 'Regenerate abstract', prompt: 'Regenerate the abstract' },
    { label: 'Rewrite abstract after results', prompt: 'Rewrite the abstract after my results' },
    { label: 'Fresh abstract', prompt: 'Generate a fresh version of the abstract' },
  ],
  'table-of-contents': [
    { label: 'Rebuild table of contents', prompt: 'Rebuild the table of contents from my saved chapters' },
    { label: 'Refresh after chapter edits', prompt: 'Refresh the table of contents after my chapter edits' },
    { label: 'Regenerate contents', prompt: 'Regenerate the table of contents' },
  ],
  'list-of-tables': [
    { label: 'Rebuild list of tables', prompt: 'Rebuild the list of tables from my chapters' },
    { label: 'Refresh after new tables', prompt: 'Refresh the list of tables after adding tables in Chapter 4' },
    { label: 'Regenerate list of tables', prompt: 'Regenerate the list of tables' },
  ],
  'list-of-figures': [
    { label: 'Rebuild list of figures', prompt: 'Rebuild the list of figures from my chapters' },
    { label: 'Refresh after new figures', prompt: 'Refresh the list of figures after adding figures in Chapter 4' },
    { label: 'Regenerate list of figures', prompt: 'Regenerate the list of figures' },
  ],
};

// Fallback for any page without hand-written chips, so new pages still get
// suggestions that name the page on screen.
const defaultPageChips = (page) => [
  { label: `Regenerate ${page.label}`, prompt: `Regenerate the ${page.label}` },
  { label: `Rewrite ${page.label}`, prompt: `Rewrite the ${page.label}` },
  { label: `Fresh ${page.label}`, prompt: `Generate a fresh version of the ${page.label}` },
];

export const preliminaryChips = (pageKey) => {
  const page = PRELIMINARY_BY_KEY[pageKey] || PRELIMINARY_PAGES[0];
  return PRELIMINARY_CHIP_COPY[page.key] || defaultPageChips(page);
};

export const preliminaryPromptExamples = (pageKey) =>
  preliminaryChips(pageKey).map((chip) => chip.prompt);

// Wait a moment after the last keystroke before autosaving, so typing does not
// fire one request per character.
export const AUTOSAVE_DELAY = 1200;

// Stable identity so the chat does not reset on every render.
export const EMPTY_MESSAGES = [];
