const CHAPTER_STEPS = {
  1: [
    'Analyzing project topic & scope',
    'Drafting Background of the Study',
    'Formulating Statement of the Problem & Objectives',
    'Structuring Research Questions & Hypotheses',
    'Compiling Chapter 1 references',
  ],
  2: [
    'Structuring Conceptual Framework',
    'Reviewing Theoretical Framework',
    'Synthesizing Empirical Studies',
    'Identifying Literature Gaps & formatting citations',
  ],
  3: [
    'Defining Research Design & Study Area',
    'Specifying Population, Sample & Sampling Technique',
    'Outlining Data Collection & Validation Instruments',
    'Detailing Method of Data Analysis',
  ],
  4: [
    'Organizing Data Presentation & Tables',
    'Analyzing Research Questions',
    'Testing Hypotheses',
    'Discussing Key Findings',
  ],
  5: [
    'Summarizing Key Findings',
    'Drawing Research Conclusions',
    'Formulating Practical Recommendations',
    'Listing Suggestions for Further Studies',
  ],
};

const DEFAULT_STEPS = [
  'Understanding your project context',
  'Structuring academic response',
  'Refining tone & formatting',
  'Finalizing output',
];

const STEP_INTERVAL_MS = 3500;

/**
 * Infer the generation task from the user's prompt / chapter context.
 * Frontend-only — does not call the API.
 */
const EDIT_STEPS = [
  'Reading the chapter you added',
  'Finding the part you named',
  'Editing only that part',
  'Saving the updated chapter',
];

export function resolveGenerationTask(prompt, chapterNumber = 0, taskMode = '') {
  const text = String(prompt || '').trim();
  const lowered = text.toLowerCase();
  const editing = taskMode === 'edit';

  const proceedMatch = lowered.match(/proceed with chapter\s*([1-5])\b/);
  const chapterMatch = lowered.match(/\bchapter\s*([1-5])\b/);
  const parsedChapter = Number(proceedMatch?.[1] || chapterMatch?.[1] || 0);
  const contextChapter = Number(chapterNumber) >= 1 && Number(chapterNumber) <= 5
    ? Number(chapterNumber)
    : 0;
  const chapter = parsedChapter || contextChapter;

  if (chapter >= 1 && chapter <= 5) {
    return {
      id: editing ? `edit-chapter-${chapter}` : `chapter-${chapter}`,
      title: editing ? `Editing Chapter ${chapter}` : `Generating Chapter ${chapter}`,
      shortLabel: editing ? `Editing Chapter ${chapter}` : `Chapter ${chapter}`,
      steps: editing ? EDIT_STEPS : CHAPTER_STEPS[chapter],
    };
  }

  if (editing) {
    return {
      id: 'edit',
      title: 'Editing your chapter',
      shortLabel: 'Editing',
      steps: EDIT_STEPS,
    };
  }

  if (/\breferences?\b/.test(lowered) || /\bbibliography\b/.test(lowered)) {
    return {
      id: 'references',
      title: 'Generating References',
      shortLabel: 'References',
      steps: DEFAULT_STEPS,
    };
  }

  return {
    id: 'default',
    title: 'Generating response',
    shortLabel: 'your request',
    steps: DEFAULT_STEPS,
  };
}

export { STEP_INTERVAL_MS };
