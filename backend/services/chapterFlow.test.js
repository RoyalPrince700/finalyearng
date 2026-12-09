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
  chapterMentionIntent,
  buildEditContextBlock,
  buildAbstractEvidence,
  buildMethodologyBlueprint,
  buildResultsBlueprint,
  missingMethodologySections,
  missingResultsSections,
  cleanSummaryLine,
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
// Chapter 1 is supplied as the anchor above, so it is not summarised again.
assert.ok(!/Summaries of completed chapters:/.test(prompt), 'Chapter 1 must not be duplicated as a summary');
assert.match(prompt, /Instruction: Write only Chapter 2/);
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

/* ------------------------------------------------------------------------- */
/* Referencing another chapter must not be mistaken for editing it            */
/* ------------------------------------------------------------------------- */

// Chapter 1 is only evidence here: the edit belongs to the page's chapter.
const referenceIntents = [
  'Use the objectives in chapter 1 to sharpen the methodology section',
  'Align this chapter with the aim and objectives in Chapter 1',
  'Make this consistent with chapter one research questions',
  'Based on chapter 1, tighten 3.4',
  'Keep this chapter in line with chapter 1 hypotheses',
  'Use Chapter 1 as context but only rewrite this chapter'
];
for (const message of referenceIntents) {
  const result = chapterMentionIntent(message, 3);
  assert.strictEqual(result.target, 3, `should edit chapter 3: ${message}`);
  assert.deepStrictEqual(result.referenced, [1], `chapter 1 should be reference: ${message}`);
  assert.deepStrictEqual(result.ambiguous, [], `should not ask: ${message}`);
}

// A message that points at another chapter stays a target, and is refused by
// the strict guard on another page.
assert.strictEqual(chapterMentionIntent('rewrite chapter 2', 3).target, 2);
assert.strictEqual(chapterMentionIntent('in chapter 2, tighten the empirical review', 3).target, 2);
assert.strictEqual(chapterMentionIntent('change chapter 4 to include the table', 3).target, 4);
assert.strictEqual(chapterMentionIntent('edit Chapter Five', 3).target, 5);

// A bare mention with nothing to disambiguate it still asks.
assert.deepStrictEqual(chapterMentionIntent('chapter 2', 3).ambiguous, [2]);
assert.strictEqual(chapterMentionIntent('chapter 2', 3).target, null);

// No other chapter named: the page's own chapter is the target.
assert.strictEqual(chapterMentionIntent('tighten 3.4 validation', 3).target, 3);
assert.deepStrictEqual(chapterMentionIntent('tighten 3.4 validation', 3).referenced, []);

// The edit context carries the Chapter 1 anchor and clean summaries, and never
// the raw slice that used to cut objectives in half.
const editProject = {
  chapter1Summary,
  chapters: [
    { chapterNumber: 1, content: chapterOne, summary },
    { chapterNumber: 2, content: 'Chapter two content that is long enough to matter here.', summary: summary },
    { chapterNumber: 3, content: 'Chapter three content on methodology.', summary: 'Methodology summary.' },
    { chapterNumber: 4, content: 'Chapter four content on results.', summary: 'Results summary.' }
  ]
};
const editContext = buildEditContextBlock(editProject, 3);
assert.match(editContext, /Chapter 1 anchor/);
assert.match(editContext, /Aim:/);
assert.match(editContext, /Objectives:/);
assert.match(editContext, /Research questions:/);
assert.match(editContext, /Chapter 2: /);
assert.match(editContext, /Chapter 4: /);
assert.ok(!/Chapter 3: /.test(editContext), 'the chapter being edited is not repeated as context');
assert.ok(!/Chapter three content on methodology/.test(editContext), 'no raw text, only summaries');
assert.ok(editContext.length < 7001);

// Editing Chapter 1 does not repeat its own anchor; it still sees the others.
const firstChapterContext = buildEditContextBlock(editProject, 1);
assert.ok(!/Chapter 1 anchor/.test(firstChapterContext), 'no self-anchor when editing Chapter 1');
assert.match(firstChapterContext, /Chapter 2: /);

/* ------------------------------------------------------------------------- */
/* The abstract must reach every chapter it is required to report             */
/* ------------------------------------------------------------------------- */

const abstractProject = {
  chapters: [
    { chapterNumber: 1, content: chapterOne, summary },
    {
      chapterNumber: 3,
      content: [
        'CHAPTER THREE',
        'METHODOLOGY',
        '3.1 Research Design',
        'The study adopted a descriptive survey research design.',
        '3.2 Area of the Study',
        'The study was carried out in Enugu North Local Government Area of Enugu State.',
        '3.3 Population of the Study',
        'The population comprised two thousand students in ten public secondary schools.',
        '3.4 Sample and Sampling Technique',
        'A sample of two hundred students was selected using simple random sampling.',
        '3.5 Instrument for Data Collection',
        'The instrument was a structured questionnaire titled IMAPQ.',
        '3.6 Method of Data Analysis',
        'Mean and standard deviation were used to answer the research questions.'
      ].join('\n')
    },
    {
      chapterNumber: 4,
      content: [
        'CHAPTER FOUR',
        'RESULTS AND DISCUSSION',
        '4.1 Presentation of Results',
        'This chapter presents the results of the study in tables.',
        '4.2 Answer to Research Question One',
        'The analysis showed that sixty-eight per cent of the schools had no science charts.',
        '4.3 Discussion of Findings',
        'Schools with instructional materials recorded higher mean scores.'
      ].join('\n')
    },
    {
      chapterNumber: 5,
      content: [
        'CHAPTER FIVE',
        'CONCLUSION AND RECOMMENDATIONS',
        '5.1 Summary of Findings',
        'Instructional materials were largely unavailable in the schools studied.',
        '5.2 Conclusion',
        'Instructional materials have a strong positive effect on academic performance.',
        '5.3 Recommendations',
        'Government should provide instructional materials to all public secondary schools.'
      ].join('\n')
    }
  ]
};

const abstractEvidence = buildAbstractEvidence(abstractProject);
// Chapter 3: the sample size, instrument and analysis, which a flat summary drops.
assert.match(abstractEvidence, /Research design: The study adopted a descriptive survey/);
assert.match(abstractEvidence, /Population: .*two thousand/);
assert.match(abstractEvidence, /Sample: A sample of two hundred/);
assert.match(abstractEvidence, /Instrument: The instrument was a structured questionnaire/);
assert.match(abstractEvidence, /Data analysis: Mean and standard deviation/);
// Chapter 4: the finding itself, not just "this chapter presents the results".
assert.match(abstractEvidence, /sixty-eight per cent/);
assert.match(abstractEvidence, /higher mean scores/);
// Chapter 5.
assert.match(abstractEvidence, /Conclusion: .*strong positive effect/);
assert.match(abstractEvidence, /Recommendations: Government should provide/);
// Chapter 1 is the anchor's job, not repeated here.
assert.ok(!/Chapter 1/.test(abstractEvidence));

// Chapters are read in numeric order even when they were imported out of order.
const outOfOrder = buildAbstractEvidence({
  chapters: [abstractProject.chapters[3], abstractProject.chapters[0], abstractProject.chapters[2], abstractProject.chapters[1]]
});
assert.ok(
  outOfOrder.indexOf('Chapter 3 (') < outOfOrder.indexOf('Chapter 4 (')
  && outOfOrder.indexOf('Chapter 4 (') < outOfOrder.indexOf('Chapter 5 ('),
  'abstract evidence must follow chapter order'
);

// A methodology chapter with none of the expected headings still contributes.
const oddChapter = buildAbstractEvidence({
  chapters: [{
    chapterNumber: 3,
    content: 'CHAPTER THREE\nHow the Study Was Done\nA survey covered two thousand students in Enugu North using a questionnaire.'
  }]
});
assert.match(oddChapter, /Chapter 3 notes: .*two thousand/);

// A missing Chapter 4 or 5 contributes nothing rather than an empty heading.
const partial = buildAbstractEvidence({ chapters: [abstractProject.chapters[2]] });
assert.match(partial, /Chapter 4 \(/);
assert.ok(!/Chapter 5/.test(partial));

/* ------------------------------------------------------------------------- */
/* Chapter 3 must follow the methodology standard and stay tied to Chapter 1  */
/* ------------------------------------------------------------------------- */

const methodology = buildMethodologyBlueprint(chapter1Summary, [{
  chapterNumber: 1,
  content: chapterOne
}]);

// The sections a supervisor looks for, in order.
for (const heading of [
  '3.1 Research Design',
  '3.2 Area of the Study',
  '3.3 Population of the Study',
  '3.4 Sample and Sampling Technique',
  '3.5 Instrument for Data Collection',
  '3.6 Validation of the Instrument',
  '3.7 Reliability of the Instrument',
  '3.8 Method of Data Analysis',
  '3.9 Ethical Considerations'
]) {
  assert.ok(methodology.includes(heading), `methodology blueprint must require ${heading}`);
}
const positions = [
  '3.1 Research Design',
  '3.4 Sample and Sampling Technique',
  '3.8 Method of Data Analysis',
  '3.9 Ethical Considerations'
].map((heading) => methodology.indexOf(heading));
assert.deepStrictEqual([...positions].sort((a, b) => a - b), positions, 'sections must be in standard order');

// It carries the Chapter 1 inputs the chapter has to stay consistent with.
assert.match(methodology, /Faculty of Communication and Information Sciences/);
assert.match(methodology, /To examine student borrowing patterns/);
assert.match(methodology, /2\. To determine barriers to digital catalogue use/);
assert.match(methodology, /How do students borrow materials from the faculty library/);
assert.match(methodology, /catalogue training and borrowing frequency/);
assert.match(methodology, /0\.05/);
assert.match(methodology, /Do not invent a population, sample size, or study area/);

// A software or laboratory project keeps equivalent sections instead of a survey.
assert.match(methodology, /software build, a laboratory experiment, or a secondary-data study/);
assert.match(methodology, /If the study uses a questionnaire, give one section per objective/);

// An old project with no stored anchor still gets the standard and the
// requirements, extracted from Chapter 1's own text.
const legacy = buildMethodologyBlueprint(null, [{
  chapterNumber: 1,
  content: [
    'CHAPTER ONE',
    '1.2 Statement of the Problem',
    'The problem is the absence of instructional materials.',
    '1.3 Aim and Objectives of the Study',
    'The specific objectives are:',
    '1. To determine the availability of instructional materials in schools in Enugu North Local Government Area.',
    '1.4 Research Questions',
    '1. What instructional materials are available in schools in Enugu North Local Government Area?',
    '1.6 Scope and Population',
    'The population is two thousand students in ten public secondary schools in Enugu North Local Government Area.'
  ].join('\n')
}]);
assert.match(legacy, /3\.7 Reliability of the Instrument/);
assert.match(legacy, /two thousand students/);
assert.match(legacy, /To determine the availability of instructional materials/);
assert.match(legacy, /What instructional materials are available/);

// With no Chapter 1 at all the standard is still written; only the tied
// requirements and the Chapter 1 lists are dropped.
const bare = buildMethodologyBlueprint(null, []);
assert.match(bare, /3\.1 Research Design/);
assert.ok(!/taken from Chapter 1/.test(bare), 'nothing to tie when Chapter 1 is absent');
assert.match(bare, /Do not invent a population, sample size, or study area/);

// A saved Chapter 3 that is missing sections has those gaps named, so an edit
// can add them from an existing heading.
const thinChapterThree = [
  'CHAPTER THREE',
  'METHODOLOGY',
  '3.1 Research Design',
  'The study adopted a descriptive survey research design for the study.',
  '3.2 Area of the Study',
  'The study was carried out in Enugu North Local Government Area of Enugu State.',
  '3.3 Population of the Study',
  'The population of the study comprised two thousand students in ten schools.',
  '3.4 Sample and Sampling Technique',
  'A sample of two hundred students was selected using simple random sampling.',
  '3.5 Instrument for Data Collection',
  'The instrument used was a structured questionnaire.',
  '3.6 Method of Data Analysis',
  'Mean and standard deviation were used.'
].join('\n');
const methodologyCompliant = [
  'CHAPTER THREE',
  'METHODOLOGY',
  '3.1 Research Design',
  'The study adopted a descriptive survey research design, which suits the objectives.',
  '3.2 Area of the Study',
  'The study was carried out in Enugu North Local Government Area of Enugu State.',
  '3.3 Population of the Study',
  'The population of the study comprised two thousand students in ten schools.',
  '3.4 Sample and Sampling Technique',
  'A sample of two hundred students was selected using simple random sampling, a size justified with the Taro Yamane formula.',
  '3.5 Instrument for Data Collection',
  'The instrument used was a structured questionnaire.',
  '3.6 Validation of the Instrument',
  'The instrument was validated by three experts.',
  '3.7 Reliability of the Instrument',
  'A test-retest method gave a reliability coefficient of 0.82.',
  '3.8 Method of Data Analysis',
  'Mean and standard deviation answered the research questions, and chi-square tested the hypothesis.',
  '3.9 Ethical Considerations',
  'Participation was voluntary and responses were kept confidential.'
].join('\n');

const gaps = missingMethodologySections(thinChapterThree);
assert.deepStrictEqual(gaps, [
  '3.6 Validation of the Instrument',
  '3.7 Reliability of the Instrument',
  '3.9 Ethical Considerations'
]);
const gapContext = buildEditContextBlock({
  chapter1Summary,
  chapters: [{ chapterNumber: 3, content: thinChapterThree, summary: 'Methodology summary.' }]
}, 3);
assert.match(gapContext, /does not yet contain: 3\.6 Validation of the Instrument/);
assert.match(gapContext, /add those sections in order/);
// A complete chapter reports no gaps.
assert.deepStrictEqual(missingMethodologySections(methodologyCompliant), []);
// Too short to judge (a stub) is not treated as missing everything.
assert.deepStrictEqual(missingMethodologySections('Chapter three draft.'), []);

const long = `${'word '.repeat(5000)}catalogue training matters here. ${'tail '.repeat(2000)}`;
const excerpt = excerptForEdit(long, 'rewrite the sentence about catalogue training', 800);
assert.strictEqual(excerpt.trimmed, true);
assert.match(excerpt.text, /catalogue training matters here/);

// ---------------------------------------------------------------------------
// Chapter 4 (Results and Analysis) must follow the standard structure, and the
// edit context must carry the same structure plus the real figures.
// ---------------------------------------------------------------------------
const resultsProject = {
  chapter1Summary: {
    problem: 'Low science scores are linked to the absence of instructional materials.',
    aim: 'To examine the effect of instructional materials on academic performance.',
    objectives: [
      'To determine the availability of instructional materials in secondary schools.',
      'To assess the effect of instructional materials on academic performance.'
    ],
    researchQuestions: [
      'What instructional materials are available in secondary schools?',
      'What is the effect of instructional materials on academic performance?'
    ],
    hypotheses: ['HO1: There is no significant relationship between availability and academic performance.'],
    scopeAndPopulation: 'The study is limited to public secondary schools in Enugu North. The population is two thousand students.'
  },
  chapters: [
    { chapterNumber: 2, content: 'Literature review.', summary: 'Adeyemi (2018) found a link.' },
    { chapterNumber: 3, content: 'Methodology.', summary: 'A descriptive survey was adopted.' }
  ]
};

const resultsPrompt = buildChapterUserPrompt({
  topic: 'Instructional materials and academic performance',
  department: 'Education',
  chapter1Summary: resultsProject.chapter1Summary,
  chapters: resultsProject.chapters,
  chapterNumber: 4
});

['4.1 Introduction', '4.2 Presentation of Results', '4.3 Answer to Research Questions',
  '4.4 Test of Hypotheses', '4.5 Discussion of Findings'].forEach((heading) => {
  assert.ok(resultsPrompt.includes(heading), `Chapter 4 prompt must require ${heading}`);
});
assert.match(resultsPrompt, /frequency and percentage/);
assert.match(resultsPrompt, /mean, standard deviation and decision/);
assert.match(resultsPrompt, /degrees of freedom, the p-value, and the decision at 0\.05/);
assert.match(resultsPrompt, /criterion mean is 2\.50 for a four-point scale and 3\.00 for a five-point scale/);
assert.match(resultsPrompt, /agrees or disagrees with the literature reviewed in Chapter 2/);
// Each Chapter 1 research question and hypothesis gets its own subsection.
assert.match(resultsPrompt, /Chapter 1 research questions that 4\.3 must answer/);
assert.match(resultsPrompt, /Chapter 1 hypotheses that 4\.4 must test/);
assert.match(resultsPrompt, /HO1: There is no significant relationship/);

// Without responses the prompt must forbid invented data.
assert.match(resultsPrompt, /No questionnaire responses were collected/);
assert.match(resultsPrompt, /Do NOT invent respondents, frequencies, percentages, means/);
assert.doesNotMatch(resultsPrompt, /The real questionnaire figures supplied in this prompt/);

// With responses it must demand exact agreement with the real figures.
const liveResults = 'Live questionnaire results (use these real aggregated figures in Chapter 4):\nTotal responses: 200\n- Item: [mean 2.09, SD 1.01, Disagree]';
const resultsPromptLive = buildChapterUserPrompt({
  topic: 'Instructional materials and academic performance',
  department: 'Education',
  chapter1Summary: resultsProject.chapter1Summary,
  chapters: resultsProject.chapters,
  chapterNumber: 4,
  surveyResultsSummary: liveResults
});
assert.match(resultsPromptLive, /Total responses: 200/);
assert.match(resultsPromptLive, /the only results you may report/);
assert.doesNotMatch(resultsPromptLive, /No questionnaire responses were collected/);

// Chapter 4 is unaffected by the Chapter 3 blueprint and vice versa.
assert.doesNotMatch(resultsPrompt, /Chapter 3 standard/);
assert.doesNotMatch(resultsPrompt, /3\.8 Method of Data Analysis/);

const resultsBlueprint = buildResultsBlueprint({
  chapter1Summary: resultsProject.chapter1Summary,
  chapters: resultsProject.chapters,
  hasLiveResults: false
});
assert.match(resultsBlueprint, /^Chapter 4 standard/);
assert.doesNotMatch(resultsBlueprint, /Chapter 3 standard/);

// The edit context for Chapter 4 carries the figures and the structure.
const chapterFourBody = [
  '4.1 Introduction',
  'A total of two hundred questionnaires were distributed.',
  '4.2 Presentation of Results',
  'The demographic data are presented in Table 4.1.',
  '4.3 Answer to Research Questions',
  'Table 4.2 shows the mean and standard deviation for each item.',
  '4.4 Test of Hypotheses',
  'Chi-square was used to test the hypothesis at the 0.05 level.',
  '4.5 Discussion of Findings',
  'The finding agrees with Adeyemi (2018), reviewed in Chapter 2.'
].join('\n');

const fourContext = buildEditContextBlock({
  chapter1Summary: resultsProject.chapter1Summary,
  chapters: [
    { chapterNumber: 2, content: 'Literature review content that is saved.', summary: 'Adeyemi (2018) found a link.' },
    { chapterNumber: 3, content: 'Methodology content that is saved.', summary: 'A descriptive survey was adopted.' },
    { chapterNumber: 4, content: chapterFourBody, summary: 'Results are presented.' }
  ]
}, 4, { surveyResultsSummary: liveResults });
assert.match(fourContext, /Total responses: 200/);
assert.match(fourContext, /Chapter 4 standard/);
// A complete Chapter 4 reports no gaps.
assert.deepStrictEqual(missingResultsSections(chapterFourBody), []);

const thinChapterFour = [
  '4.1 Introduction',
  'A total of two hundred questionnaires were distributed to respondents in the selected schools and all were returned and found usable for the analysis presented in this chapter.',
  '4.2 Presentation of Results',
  'The demographic characteristics of the respondents are presented in Table 4.1, which shows the frequency and percentage of each group of respondents in the study area.',
  '4.3 Answer to Research Questions',
  'Table 4.2 shows the mean and standard deviation for every item under each research question, and each item is compared with the criterion mean before the decision is stated.'
].join('\n');
const resultsGaps = missingResultsSections(thinChapterFour);
assert.deepStrictEqual(resultsGaps, ['4.4 Test of Hypotheses', '4.5 Discussion of Findings']);
const fourGapContext = buildEditContextBlock({
  chapter1Summary: resultsProject.chapter1Summary,
  chapters: [{ chapterNumber: 4, content: thinChapterFour, summary: 'Results are presented.' }]
}, 4);
assert.match(fourGapContext, /does not yet contain: 4\.4 Test of Hypotheses; 4\.5 Discussion of Findings/);
assert.match(fourGapContext, /add those sections in order/);
// Editing Chapter 3 must not report Chapter 4 gaps.
assert.doesNotMatch(buildEditContextBlock({
  chapter1Summary: resultsProject.chapter1Summary,
  chapters: [{ chapterNumber: 4, content: thinChapterFour, summary: 'Results are presented.' }]
}, 3), /Test of Hypotheses/);

// A summary line must never end on a dangling clause.
const dangling = 'CHAPTER THREE METHODOLOGY 3.1 Research Design A descriptive survey research design was adopted. 3.4 Sample and Sampling Technique A sample of two hundred students was selected using simple random sampling. 3.5 Instrument for Data Collection A structured questionnaire titled';
assert.match(cleanSummaryLine(dangling), /simple random sampling\.$/);
assert.doesNotMatch(cleanSummaryLine(dangling), /titled$/);

console.log('chapterFlow tests passed');
