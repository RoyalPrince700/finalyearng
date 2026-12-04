const assert = require('assert');
const {
  resolveChapterIntent,
  selectChapter,
  continuationFor,
  savedChapterNumbers,
  extractChapterSummary,
  buildChapterUserPrompt,
  compactMessagesForModel,
  wordList
} = require('./chapterFlow');

const saved = (numbers) => ({
  chapters: numbers.map((chapterNumber) => ({
    chapterNumber,
    content: 'This saved chapter is long enough to count as progress for the next step.'
  }))
});

const intent = (text, messages) => resolveChapterIntent(text, messages);

assert.deepStrictEqual(intent('draft chapter 1 to 5'), { type: 'range', start: 1, end: 5 });
assert.deepStrictEqual(intent('chapters 1 to 3'), { type: 'range', start: 1, end: 3 });
assert.deepStrictEqual(intent('Write chapters 1–5'), { type: 'range', start: 1, end: 5 });
assert.deepStrictEqual(intent('chapter one through five'), { type: 'range', start: 1, end: 5 });
assert.deepStrictEqual(intent('write full project'), { type: 'range', start: 1, end: 5 });
assert.deepStrictEqual(intent('generate the entire project'), { type: 'range', start: 1, end: 5 });
assert.deepStrictEqual(intent('write all chapters'), { type: 'range', start: 1, end: 5 });
assert.deepStrictEqual(intent('draft chapters 1 to 10'), { type: 'range', start: 1, end: 5 });
assert.deepStrictEqual(intent('write chapters 6 to 9'), { type: 'unsupported' });
assert.deepStrictEqual(intent('chapter 1 and chapter 2'), { type: 'range', start: 1, end: 2 });
assert.deepStrictEqual(intent('chapters 1, 2 and 3'), { type: 'range', start: 1, end: 3 });
assert.deepStrictEqual(intent('write chapter 2'), { type: 'single', chapter: 2 });
assert.deepStrictEqual(intent('give me chapter 4'), { type: 'single', chapter: 4 });
assert.deepStrictEqual(intent('write chapter 1 with 5 references'), { type: 'single', chapter: 1 });
assert.strictEqual(intent('explain chapters 1 to 3'), null);
assert.strictEqual(intent('generate an outline for chapters 1 to 5'), null);
assert.strictEqual(intent('suggest project topics'), null);
assert.strictEqual(intent('yes'), null);
assert.deepStrictEqual(intent('Proceed with Chapter 2'), { type: 'continue', start: 1, end: 5 });
assert.deepStrictEqual(intent('continue'), { type: 'continue', start: 1, end: 5 });
assert.deepStrictEqual(intent('next chapter'), { type: 'continue', start: 1, end: 5 });
assert.deepStrictEqual(
  intent('yes', [{ role: 'assistant', content: "Chapter 1 is ready. Reply or click 'Proceed with Chapter 2' to continue." }]),
  { type: 'continue', start: 1, end: 5 }
);

assert.strictEqual(selectChapter(intent('draft chapter 1 to 5'), saved([])).chapterNumber, 1);
assert.strictEqual(selectChapter(intent('chapters 1 to 5'), saved([1])).chapterNumber, 2);
assert.strictEqual(selectChapter(intent('chapters 3 to 5'), saved([1, 2])).chapterNumber, 3);
assert.strictEqual(selectChapter(intent('continue'), saved([1, 2])).chapterNumber, 3);
assert.strictEqual(selectChapter(intent('Proceed with Chapter 2'), saved([1])).chapterNumber, 2);
assert.strictEqual(selectChapter(intent('write chapter 4'), saved([])).chapterNumber, 4);
assert.strictEqual(selectChapter(intent('chapters 1 to 5'), saved([1, 2, 3, 4, 5])).chapterNumber, null);

const afterOne = continuationFor(1, savedChapterNumbers(saved([1])));
assert.strictEqual(afterOne.nextChapter, 2);
assert.strictEqual(afterOne.continuationLabel, 'Proceed with Chapter 2');
assert.match(afterOne.note, /Chapter 1 is ready/);

const afterFive = continuationFor(5, savedChapterNumbers(saved([1, 2, 3, 4, 5])));
assert.strictEqual(afterFive.nextChapter, null);
assert.match(afterFive.note, /completes the five-chapter draft/);

const paragraph = (seed) => Array.from({ length: 40 }, (_, index) => `${seed}${index}`).join(' ');
const chapterOne = [
  'Chapter One',
  'Introduction',
  '',
  paragraph('background'),
  '',
  '1.3 Objectives of the Study',
  paragraph('objective'),
  '',
  '1.4 Research Questions',
  paragraph('question'),
  '',
  '1.9 Conclusion',
  paragraph('closing'),
  '',
  'References',
  'UNIQUE_REFERENCE_SENTENCE should never enter the model context.'
].join('\n');

const summary = extractChapterSummary(chapterOne);
const summaryWords = wordList(summary);
assert.ok(summaryWords.length >= 100 && summaryWords.length <= 150, `summary words ${summaryWords.length}`);
assert.ok(!summary.includes('UNIQUE_REFERENCE_SENTENCE'));

const prompt = buildChapterUserPrompt({
  topic: 'Library system',
  department: 'Computer Science',
  chapterNumber: 2,
  chapters: [{
    chapterNumber: 1,
    content: chapterOne,
    summary,
    objectives: 'To assess the library system.',
    researchQuestions: 'How do students use the library?'
  }]
});
assert.match(prompt, /Project topic: Library system/);
assert.match(prompt, /Department: Computer Science/);
assert.match(prompt, /Chapter 1 objectives:/);
assert.match(prompt, /To assess the library system/);
assert.match(prompt, /Chapter 1 research questions:/);
assert.match(prompt, /Summaries of completed chapters:/);
assert.match(prompt, /Instruction: Write only Chapter 2/);
assert.ok(!prompt.includes('UNIQUE_REFERENCE_SENTENCE'));
assert.ok(prompt.length < 2500);

const alignedPrompt = buildChapterUserPrompt({
  topic: 'Outpatient records at a Primary Health Centre',
  department: 'Dentistry',
  chapterNumber: 1,
  alignmentRule: 'Study setting rule: Follow only the study setting stated in the Project Topic.'
});
assert.match(alignedPrompt, /Study setting rule: Follow only the study setting/);
assert.match(alignedPrompt, /Instruction: Write only Chapter 1/);

const packed = compactMessagesForModel([
  { role: 'user', content: 'draft chapter 1 to 5' },
  { role: 'assistant', content: `${chapterOne}\n\nChapter 1 is ready. Reply or click 'Proceed with Chapter 2' to continue.` },
  { role: 'user', content: 'Proceed with Chapter 2' }
]);
assert.deepStrictEqual(packed, [{ role: 'user', content: 'Proceed with Chapter 2' }]);

console.log('chapterFlow tests passed');
