export const CHAPTER_META = [
  { number: 1, title: 'Introduction' },
  { number: 2, title: 'Literature Review' },
  { number: 3, title: 'Methodology' },
  { number: 4, title: 'Results and Analysis' },
  { number: 5, title: 'Conclusion and Recommendations' },
];

export const EDIT_PROMPT_EXAMPLES = [
  'Tighten the opening paragraph of this chapter',
  'Add one more supporting paragraph',
  'Simplify the academic wording',
  'Fix the grammar without changing the meaning',
  'Make the recommendations more practical',
];

export const PRELIMINARY_PROMPT_EXAMPLES = [
  'Regenerate this page',
  'Rewrite it in a simpler tone',
  'Generate a fresh version of this page',
];

// Suggestions shown under the empty chat composer on this page. They describe
// only what this page can do: revise the chapter currently in the editor.
export const EDIT_HERO_CHIPS = [
  { label: 'Tighten opening paragraph', prompt: 'Tighten the opening paragraph of this chapter' },
  { label: 'Add a supporting paragraph', prompt: 'Add one more supporting paragraph' },
  { label: 'Simplify the wording', prompt: 'Simplify the academic wording' },
  { label: 'Fix grammar', prompt: 'Fix the grammar without changing the meaning' },
  { label: 'Sharpen recommendations', prompt: 'Make the recommendations more practical' },
];

// The preliminary editor can only rewrite the page in the URL.
export const PRELIMINARY_HERO_CHIPS = [
  { label: 'Regenerate this page', prompt: 'Regenerate this page' },
  { label: 'Write a fresh version', prompt: 'Generate a fresh version of this page' },
  { label: 'Rewrite it', prompt: 'Rewrite this page' },
];

// Wait a moment after the last keystroke before autosaving, so typing does not
// fire one request per character.
export const AUTOSAVE_DELAY = 1200;

// Stable identity so the chat does not reset on every render.
export const EMPTY_MESSAGES = [];
