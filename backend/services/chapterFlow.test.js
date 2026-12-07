const assert = require('assert');
const {
  resolveChapterIntent,
  selectChapter,
  continuationFor,
  savedChapterNumbers,
  extractChapterSummary,
  extractChapter1Summary,
  formatChapter1SummaryForPrompt,
  buildChapterUserPrompt,
  compactMessagesForModel,
  wordList,
  resolveEditChapter,
  excerptForEdit,
  applyChapterReplacements,
  parseRevisePayload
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
  '1.2 Statement of the Problem',
  'Students still struggle to locate current materials in the faculty library despite digitisation efforts.',
  '',
  '1.3 Aim and Objectives of the Study',
  'The aim of this study is to assess how undergraduates use the faculty library system.',
  'The specific objectives are:',
  '1. To examine student borrowing patterns.',
  '2. To determine barriers to digital catalogue use.',
  '3. To evaluate staff support for information literacy.',
  '',
  '1.4 Research Questions',
  '1. How do students borrow materials from the faculty library?',
  '2. What barriers limit digital catalogue use?',
  '3. How do students rate staff support for information literacy?',
  '',
  '1.5 Research Hypotheses',
  '1. There is a significant relationship between catalogue training and borrowing frequency.',
  '2. Perceived barriers are negatively related to digital catalogue use.',
  '',
  '1.7 Scope of the Study',
  'The study covers undergraduates in the Faculty of Communication and Information Sciences at the University of Ilorin during one academic session.',
  '',
  '1.9 Conclusion',
  paragraph('closing'),
  '',
  'References',
  'UNIQUE_REFERENCE_SENTENCE should never enter the model context.'
].join('\n');

const summary = extractChapterSummary(chapterOne);
const summaryWords = wordList(summary);
assert.ok(summaryWords.length >= 40 && summaryWords.length <= 150, `summary words ${summaryWords.length}`);
assert.ok(!summary.includes('UNIQUE_REFERENCE_SENTENCE'));

const chapter1Summary = extractChapter1Summary(chapterOne);
assert.match(chapter1Summary.problemSummary, /struggle to locate current materials/);
assert.match(chapter1Summary.aim, /assess how undergraduates use the faculty library system/i);
assert.strictEqual(chapter1Summary.objectives.length, 3);
assert.match(chapter1Summary.objectives[0], /borrowing patterns/i);
const longObjective = 'To examine student borrowing patterns across every faculty library desk during the full academic session, including weekend loans and the evening shift.';
const verbatim = extractChapter1Summary(`1.3 Aim and Objectives of the Study\nThe specific objectives are:\n1. ${longObjective}\n`);
assert.strictEqual(verbatim.objectives[0], longObjective);
assert.strictEqual(chapter1Summary.researchQuestions.length, 3);
assert.strictEqual(chapter1Summary.hypotheses.length, 2);
assert.match(chapter1Summary.scopeAndPopulation, /University of Ilorin/);
assert.ok(!formatChapter1SummaryForPrompt(chapter1Summary).includes('UNIQUE_REFERENCE_SENTENCE'));

const prompt = buildChapterUserPrompt({
  topic: 'Library system',
  department: 'Computer Science',
  domain: 'Information Systems',
  geoContext: {
    university: 'University of Ilorin',
    state: 'Kwara',
    hostCity: 'Ilorin',
    lgas: ['Ilorin West', 'Ilorin East', 'Ilorin South'],
    localInstitutions: ['University of Ilorin Teaching Hospital', 'Government High School Ilorin']
  },
  chapter1Summary,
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
assert.match(prompt, /Domain: Information Systems/);
assert.match(prompt, /Study area \(use only these places and institutions\)/);
assert.match(prompt, /University: University of Ilorin/);
assert.match(prompt, /Host city: Ilorin/);
assert.match(prompt, /LGAs \/ area councils: Ilorin West, Ilorin East, Ilorin South/);
assert.match(prompt, /selected study area/);
assert.match(prompt, /Never drift to unrelated states or institutions/);
assert.match(prompt, /Chapter 1 anchor/);
assert.match(prompt, /Problem summary:/);
assert.match(prompt, /Aim:/);
assert.match(prompt, /Objectives:/);
assert.match(prompt, /borrowing patterns/i);
assert.match(prompt, /Research questions:/);
assert.match(prompt, /Hypotheses:/);
assert.match(prompt, /Scope and population:/);
assert.match(prompt, /Summaries of completed chapters:/);
assert.match(prompt, /Instruction: Write only Chapter 2/);
assert.match(prompt, /Chapter 1 anchor/);
assert.match(prompt, /smallholder farmers/);
assert.match(prompt, /this chapter's References/);
assert.ok(!prompt.includes('UNIQUE_REFERENCE_SENTENCE'));
assert.ok(prompt.length < 4000);

const alignedPrompt = buildChapterUserPrompt({
  topic: 'Outpatient records at a Primary Health Centre',
  department: 'Dentistry',
  chapterNumber: 1,
  alignmentRule: 'Study setting rule: Follow only the study setting stated in the Project Topic.'
});
assert.match(alignedPrompt, /Study setting rule: Follow only the study setting/);
assert.match(alignedPrompt, /Instruction: Write only Chapter 1/);
assert.match(alignedPrompt, /do not invent unrelated Nigerian states or institutions/i);

const chapterThreePrompt = buildChapterUserPrompt({
  topic: 'Student health records in Ilorin',
  department: 'Nursing',
  domain: 'Public Health',
  geoContext: {
    university: 'University of Ilorin',
    state: 'Kwara',
    hostCity: 'Ilorin',
    lgas: ['Ilorin West'],
    localInstitutions: ['University of Ilorin Teaching Hospital']
  },
  chapter1Summary: {
    problemSummary: 'Student health records are fragmented across clinic units.',
    aim: 'The aim of this study is to examine student health record management.',
    objectives: ['To examine student health records.'],
    researchQuestions: ['How are student health records managed?'],
    hypotheses: [],
    scopeAndPopulation: 'Undergraduate students using the university clinic in Ilorin.'
  },
  chapterNumber: 3,
  chapters: [{
    chapterNumber: 1,
    objectives: 'To examine student health records.',
    researchQuestions: 'How are student health records managed?'
  }]
});
assert.match(chapterThreePrompt, /Instruction: Write only Chapter 3/);
assert.match(chapterThreePrompt, /QUESTIONNAIRE ITEMS/);
assert.match(chapterThreePrompt, /Options: First choice \| Second choice/);
assert.match(chapterThreePrompt, /Chapter 1 anchor/);
assert.match(chapterThreePrompt, /Student health records are fragmented/);
assert.match(chapterThreePrompt, /Study area \(use only these places and institutions\)/);
assert.match(chapterThreePrompt, /University of Ilorin Teaching Hospital/);

const chapterFourPrompt = buildChapterUserPrompt({
  topic: 'Student health records in Ilorin',
  department: 'Nursing',
  chapter1Summary: {
    aim: 'The aim of this study is to examine student health record management.',
    objectives: ['To examine student health records.']
  },
  surveyResultsSummary: 'Live questionnaire results\nTotal responses: 12\n- Records are accurate: Agree 8 (66.7%)',
  chapterNumber: 4,
  chapters: []
});
assert.match(chapterFourPrompt, /Instruction: Write only Chapter 4/);
assert.match(chapterFourPrompt, /Total responses: 12/);
assert.match(chapterFourPrompt, /report those real counts and percentages/);

const packed = compactMessagesForModel([
  { role: 'user', content: 'draft chapter 1 to 5' },
  { role: 'assistant', content: `${chapterOne}\n\nChapter 1 is ready. Reply or click 'Proceed with Chapter 2' to continue.` },
  { role: 'user', content: 'Proceed with Chapter 2' }
]);
assert.deepStrictEqual(packed, [{ role: 'user', content: 'Proceed with Chapter 2' }]);

assert.strictEqual(resolveEditChapter('tighten the empirical review in chapter 2'), 2);
assert.strictEqual(resolveEditChapter('fix chapter two'), 2);
assert.strictEqual(resolveEditChapter('rewrite the literature review'), 2);
assert.strictEqual(resolveEditChapter('update the methodology'), 3);
assert.strictEqual(resolveEditChapter('shorten the recommendations'), 5);
assert.strictEqual(resolveEditChapter('fix the sample size', 3), 3);
assert.strictEqual(resolveEditChapter('make this clearer', 0), null);
assert.strictEqual(resolveEditChapter('in chapter 4, discuss the findings and keep chapter 1'), 4);
assert.strictEqual(intent('write chapter 2').type, 'single');

const original = 'Students still struggle to locate current materials in the faculty library. Staff support remains uneven across departments.';
const edited = applyChapterReplacements(original, [
  {
    find: 'Students still struggle to locate current materials in the faculty library.',
    replace: 'Students still struggle to locate current materials in the faculty library catalogue.'
  }
]);
assert.strictEqual(edited.applied, 1);
assert.match(edited.content, /faculty library catalogue/);
assert.match(edited.content, /Staff support remains uneven across departments/);

const spaced = applyChapterReplacements(
  'Students still struggle to locate current materials in the faculty library.',
  [{
    find: 'Students  still struggle to locate current materials in the faculty library.',
    replace: 'Students struggle to locate current materials.'
  }]
);
assert.strictEqual(spaced.applied, 1);
assert.match(spaced.content, /Students struggle to locate current materials\./);

const missed = applyChapterReplacements(original, [
  { find: 'This sentence is not in the chapter at all.', replace: 'Replacement' }
]);
assert.strictEqual(missed.applied, 0);
assert.strictEqual(missed.content, original);
assert.strictEqual(missed.missed.length, 1);

const payload = parseRevisePayload('```json\n{"note":"Tightened the problem statement.","replacements":[{"find":"Students still struggle to locate current materials.","replace":"Students struggle to locate materials."}]}\n```');
assert.strictEqual(payload.note, 'Tightened the problem statement.');
assert.strictEqual(payload.replacements.length, 1);

const long = `${'word '.repeat(5000)}catalogue training matters here. ${'tail '.repeat(2000)}`;
const excerpt = excerptForEdit(long, 'rewrite the sentence about catalogue training', 800);
assert.strictEqual(excerpt.trimmed, true);
assert.match(excerpt.text, /catalogue training matters here/);

console.log('chapterFlow tests passed');
