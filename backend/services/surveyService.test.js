const assert = require('assert');
const {
  buildDeterministicQuestionnaire,
  aggregateSurveyResults,
  formatSurveyResultsForPrompt,
  normalizeQuestions,
  extractQuestionnaireFromChapter3,
  buildChapterQuestionnaireInsertion,
  detectScale,
  objectiveConstruct,
  constructStatements,
  itemIssues,
  enforceQuestionnaireStandard,
  buildQuestionnairePrompt,
  QUESTIONNAIRE_STANDARD,
  FOUR_POINT_OPTIONS
} = require('./surveyService');

const chapter1Summary = {
  problemSummary: 'Records are fragmented.',
  aim: 'The aim of this study is to examine student health records.',
  objectives: [
    'To examine student health records.',
    'To determine barriers to accurate filing.'
  ],
  researchQuestions: [
    'How are student health records managed?'
  ],
  hypotheses: [],
  scopeAndPopulation: 'Undergraduate students using the university clinic in Ilorin.'
};

const generated = buildDeterministicQuestionnaire({
  topic: 'Student health records in Ilorin',
  chapter1Summary
});

assert.ok(generated.title.includes('Student health records'));
assert.ok(generated.questions.some((question) => question.section === 'A'));
assert.ok(generated.questions.some((question) => question.section === 'B'));
assert.ok(generated.questions.some((question) => question.objectiveRef === chapter1Summary.objectives[0]));
assert.ok(generated.questions.filter((question) => question.section === 'B').length >= 3);

const normalized = normalizeQuestions([
  {
    id: 'q1',
    section: 'b',
    objectiveRef: chapter1Summary.objectives[0],
    text: 'How often are records updated?',
    type: 'likert',
    options: [],
    required: true
  }
]);
assert.strictEqual(normalized[0].section, 'B');
assert.strictEqual(normalized[0].type, 'likert');
assert.ok(normalized[0].options.length >= 5);

const survey = {
  questions: [
    {
      id: 'q_a_1',
      section: 'A',
      objectiveRef: 'demographics',
      text: 'What is your gender?',
      type: 'single_choice',
      options: ['Male', 'Female']
    },
    {
      id: 'q_b_1',
      section: 'B',
      objectiveRef: chapter1Summary.objectives[0],
      text: 'Records are accurate.',
      type: 'likert',
      options: ['Disagree', 'Neutral', 'Agree']
    }
  ]
};

const responses = [
  { answers: { q_a_1: 'Female', q_b_1: 'Agree' } },
  { answers: new Map([['q_a_1', 'Male'], ['q_b_1', 'Agree']]) },
  { answers: { q_a_1: 'Female', q_b_1: 'Neutral' } }
];

const results = aggregateSurveyResults(survey, responses);
assert.strictEqual(results.totalResponses, 3);
assert.strictEqual(results.sections.length, 2);
const gender = results.questions.find((item) => item.id === 'q_a_1');
assert.strictEqual(gender.distribution.find((item) => item.option === 'Female').count, 2);
assert.strictEqual(gender.distribution.find((item) => item.option === 'Female').percent, 66.7);

const promptBlock = formatSurveyResultsForPrompt(results);
assert.match(promptBlock, /Total responses: 3/);
assert.match(promptBlock, /Live questionnaire results/);
assert.ok(promptBlock.includes('\n'));

const chapterThree = `
3.4 Research Instrument
A structured questionnaire was used.

QUESTIONNAIRE ITEMS
Section A: Demographics
1. What is your age group?
Options: Under 18 | 18-24 | 25-34 | 35 and above
2. What is your gender?
Options: Male | Female | Prefer not to say
Section B: To examine student health records
1. Student health records are updated the same day a visit ends.
Options: Strongly Disagree | Disagree | Neutral | Agree | Strongly Agree
2. How often are paper folders retrieved on the first request?
a) Always
b) Sometimes
c) Rarely

3.5 Validity of the Instrument
The instrument was reviewed by the supervisor.

REFERENCES
Ayinde, O. E. (2018). Example. Agrosearch, 18(1), 25-40.
`;

const copied = extractQuestionnaireFromChapter3(chapterThree, {
  topic: 'Student health records in Ilorin'
});
assert.strictEqual(copied.needed, true);
assert.strictEqual(copied.questions.length, 4);
assert.strictEqual(copied.questions[0].section, 'A');
assert.strictEqual(copied.questions[0].objectiveRef, 'demographics');
assert.ok(copied.questions[0].options.includes('18-24'));
assert.strictEqual(copied.questions[2].type, 'likert');
assert.strictEqual(copied.questions[2].section, 'B');
assert.deepStrictEqual(copied.questions[3].options, ['Always', 'Sometimes', 'Rarely']);
assert.ok(!copied.questions.some((question) => /Ayinde/.test(question.text)));

const htmlChapter = '<p>QUESTIONNAIRE ITEMS</p><p>Section A: Demographics</p><p>1. What is your role in the clinic?</p><p>Options: Student, Nurse, Record officer</p><p>2. Which shift do you work?</p><p>Options: Morning | Afternoon | Night</p><p>3. How many years have you worked here?</p><p>Options: Under 1 | 1-3 | 4 and above</p>';
const fromHtml = extractQuestionnaireFromChapter3(htmlChapter, { topic: 'Clinic roles' });
assert.strictEqual(fromHtml.questions.length, 3);
assert.ok(fromHtml.questions[0].options.includes('Nurse'));

const noSurvey = extractQuestionnaireFromChapter3(`
Chapter Three
QUESTIONNAIRE ITEMS
None

REFERENCES
World Bank. (2023). Agriculture and food.
`, { topic: 'A built system' });
assert.strictEqual(noSurvey.needed, false);

const missing = extractQuestionnaireFromChapter3('Chapter Three discusses the sample only. '.repeat(5), {
  topic: 'No instrument list'
});
assert.strictEqual(missing, null);

const proseChapter = `
3.4 Instrument for Data Collection
A structured questionnaire was used to collect data from respondents in the clinic.

3.5 Validity
The supervisor checked the instrument.

References
Ayinde, O. E. (2018). Example. Agrosearch, 18(1), 25-40.
`;
const inserted = buildChapterQuestionnaireInsertion(proseChapter, {
  topic: 'Student health records in Ilorin',
  chapter1Summary,
  force: false
});
assert.strictEqual(inserted.attached, true);
assert.match(inserted.content, /QUESTIONNAIRE ITEMS/);
assert.match(inserted.content, /Section B: To examine student health records/);
assert.ok(inserted.content.indexOf('QUESTIONNAIRE ITEMS') < inserted.content.search(/References/));
const fromInserted = extractQuestionnaireFromChapter3(inserted.content, {
  topic: 'Student health records in Ilorin'
});
assert.ok(fromInserted.questions.length >= 6);
assert.ok(fromInserted.questions.some((question) => question.objectiveRef === chapter1Summary.objectives[0]));

const softwareChapter = 'The developed system was tested with unit tests. No field respondents were involved.\n\nReferences\nWorld Bank. (2023). Agriculture and food.';
const skipped = buildChapterQuestionnaireInsertion(softwareChapter, {
  topic: 'A clinic system',
  chapter1Summary,
  force: false
});
assert.strictEqual(skipped.attached, false);

const forced = buildChapterQuestionnaireInsertion(softwareChapter, {
  topic: 'A clinic system',
  chapter1Summary,
  force: true
});
assert.strictEqual(forced.attached, true);
assert.match(forced.content, /1\. What is your age group\?/);

// ---------------------------------------------------------------------------
// Questionnaire generation must meet the departmental standard, because Chapter
// 3 describes the instrument and Chapter 4 answers each research question with
// its section means.
// ---------------------------------------------------------------------------
const standardSummary = {
  problemSummary: 'Low scores in science are linked to the absence of instructional materials.',
  aim: 'To examine the effect of instructional materials on academic performance.',
  objectives: [
    'To determine the availability of instructional materials in secondary schools in Enugu North Local Government Area.',
    'To examine the extent to which instructional materials are used by science teachers in Enugu North Local Government Area.',
    'To assess the effect of instructional materials on students academic performance in Enugu North Local Government Area.'
  ],
  researchQuestions: [
    'What instructional materials are available in secondary schools in Enugu North Local Government Area?',
    'To what extent are instructional materials used by science teachers in Enugu North Local Government Area?',
    'What is the effect of instructional materials on students academic performance in Enugu North Local Government Area?'
  ],
  hypotheses: ['HO1: There is no significant relationship between availability of instructional materials and academic performance.'],
  scopeAndPopulation: 'The study is limited to public secondary schools in Enugu North Local Government Area. The population is two thousand students.'
};

// The measurement target is read out of the objective, not pasted with it.
assert.strictEqual(
  objectiveConstruct(standardSummary.objectives[0], standardSummary.scopeAndPopulation),
  'availability of instructional materials'
);
assert.strictEqual(
  objectiveConstruct(standardSummary.objectives[2], standardSummary.scopeAndPopulation),
  'effect of instructional materials on students academic performance'
);
assert.match(constructStatements('availability of instructional materials')[0], /^The availability of instructional materials is /);
assert.match(constructStatements('effect of X on Y')[0], /^There is a noticeable effect of X on Y/);

const standardSurvey = buildDeterministicQuestionnaire({
  topic: 'Instructional materials and academic performance',
  chapter1Summary: standardSummary
});
const standardSections = {};
standardSurvey.questions.forEach((item) => {
  (standardSections[item.section] = standardSections[item.section] || []).push(item);
});

// Section A: 4-6 demographic items, Section A only.
assert.ok(standardSections.A.length >= QUESTIONNAIRE_STANDARD.demographicsMin);
assert.ok(standardSections.A.length <= QUESTIONNAIRE_STANDARD.demographicsMax);
assert.ok(standardSections.A.every((item) => item.objectiveRef === 'demographics'));
// One section per objective, each with enough statements to carry a mean.
const objectiveSections = Object.keys(standardSections).filter((section) => section !== 'A');
assert.strictEqual(objectiveSections.length, standardSummary.objectives.length);
objectiveSections.forEach((section) => {
  assert.ok(
    standardSections[section].length >= QUESTIONNAIRE_STANDARD.itemsPerSectionMin,
    `section ${section} needs at least five items`
  );
  assert.ok(standardSections[section].length <= QUESTIONNAIRE_STANDARD.itemsPerSectionMax);
});
assert.ok(standardSurvey.questions.length <= QUESTIONNAIRE_STANDARD.totalMax);

// Every item is answerable: no restated objectives, no questions under a Likert
// scale, no double-barrelled statements.
standardSurvey.questions.forEach((item) => {
  assert.deepStrictEqual(itemIssues(item).fatal, [], `unusable item: ${item.text}`);
});
assert.ok(!standardSurvey.questions.some((item) => /^To what extent do you agree that:/i.test(item.text)));
assert.ok(!standardSurvey.questions.some((item) => /^to\s+(determine|examine|assess)\b/i.test(item.text)));

// Each objective section links to the Chapter 1 objective and research question.
assert.strictEqual(standardSections.B[0].objectiveRef, standardSummary.objectives[0]);
assert.strictEqual(standardSections.B[0].researchQuestion, standardSummary.researchQuestions[0]);
assert.strictEqual(standardSections.C[0].researchQuestion, standardSummary.researchQuestions[1]);

// The scale is read from the options, so the right criterion mean is reported.
const fivePoint = detectScale(standardSurvey.questions);
assert.strictEqual(fivePoint.points, 5);
assert.strictEqual(fivePoint.criterionMean, 3);
const fourPointSurvey = buildDeterministicQuestionnaire({
  topic: 'Instructional materials and academic performance',
  chapter1Summary: standardSummary,
  scalePoints: 4
});
const fourPoint = detectScale(fourPointSurvey.questions);
assert.strictEqual(fourPoint.points, 4);
assert.strictEqual(fourPoint.criterionMean, 2.5);
assert.deepStrictEqual(fourPoint.options, [...FOUR_POINT_OPTIONS]);

// A questionnaire with no Likert items reports no scale rather than guessing.
assert.strictEqual(detectScale([{ type: 'single_choice', options: ['Yes', 'No'] }]), null);

// AI output is repaired: an objective pasted in as an item is dropped, a short
// section is topped up, and a missing objective mapping is filled in.
const rawAiQuestions = normalizeQuestions([
  { id: 'a1', section: 'A', text: 'What is your age group?', type: 'single_choice', options: ['15-19', '20-24'] },
  { id: 'a2', section: 'A', text: 'What is your gender?', type: 'single_choice', options: ['Male', 'Female'] },
  { id: 'b1', section: 'B', text: 'To determine the availability of instructional materials.', type: 'likert' },
  { id: 'b2', section: 'B', text: 'Instructional materials are adequate in my school.', type: 'likert' }
]);
const repaired = enforceQuestionnaireStandard(rawAiQuestions, {
  chapter1Summary: standardSummary,
  scalePoints: 5
});
assert.ok(!repaired.some((item) => /^to determine/i.test(item.text)));
const repairedB = repaired.filter((item) => item.section === 'B');
assert.ok(repairedB.length >= QUESTIONNAIRE_STANDARD.itemsPerSectionMin);
assert.strictEqual(repairedB[0].objectiveRef, standardSummary.objectives[0]);
assert.strictEqual(repairedB[0].researchQuestion, standardSummary.researchQuestions[0]);
// One scale per section, never mixed anchors.
assert.strictEqual(new Set(repairedB.filter((item) => item.type === 'likert').map((item) => item.options.join('|'))).size, 1);
repaired.forEach((item) => assert.deepStrictEqual(itemIssues(item).fatal, []));

// A thin Section A is topped up, without duplicating an item it already has.
const thinDemographics = enforceQuestionnaireStandard(normalizeQuestions([
  { id: 'a1', section: 'A', text: 'What is your gender?', type: 'single_choice', options: ['Male', 'Female'] },
  { id: 'b1', section: 'B', text: 'Instructional materials are adequate in my school.', type: 'likert' }
]), { chapter1Summary: standardSummary, scalePoints: 5 });
const toppedDemographics = thinDemographics.filter((item) => item.section === 'A');
assert.ok(toppedDemographics.length >= QUESTIONNAIRE_STANDARD.demographicsMin);
assert.strictEqual(new Set(toppedDemographics.map((item) => item.text)).size, toppedDemographics.length);
assert.ok(toppedDemographics.some((item) => /gender/i.test(item.text)));
// Section A always comes first, even when the model returned it later.
assert.strictEqual(thinDemographics[0].section, 'A');

// The generation prompt carries every rule the standard requires.
const questionnairePrompt = buildQuestionnairePrompt({
  topic: 'Instructional materials and academic performance',
  department: 'Education',
  geoContext: null,
  chapter1Summary: standardSummary,
  scalePoints: 5
});
assert.match(questionnairePrompt, /4 to 6 demographic items/);
assert.match(questionnairePrompt, /5 or more items in every objective section/);
assert.match(questionnairePrompt, /Never restate an objective as an item/);
assert.match(questionnairePrompt, /One idea per statement/);
assert.match(questionnairePrompt, /No negation/);
assert.match(questionnairePrompt, /criterion mean is 3\.00/);
assert.match(questionnairePrompt, /"researchQuestion"/);
// A four-point request asks for the four-point scale and its criterion mean.
const fourPointPrompt = buildQuestionnairePrompt({
  topic: 'Instructional materials and academic performance',
  department: 'Education',
  geoContext: null,
  chapter1Summary: standardSummary,
  scalePoints: 4
});
assert.match(fourPointPrompt, /4-point Likert scale/);
assert.match(fourPointPrompt, /criterion mean is 2\.50/);

// Chapter 3 must state the instrument's sections, items and scale.
const statedBlock = buildChapterQuestionnaireInsertion(
  'CHAPTER THREE\n3.5 Instrument for Data Collection\nA structured questionnaire was used.\nREFERENCES\nAdeyemi (2018).',
  { topic: 'Instructional materials', chapter1Summary: standardSummary, force: true }
);
assert.strictEqual(statedBlock.attached, true);
assert.match(statedBlock.content, /Structure: \d+ sections and \d+ items in total/);
assert.match(statedBlock.content, /5-point Likert scale/);
assert.match(statedBlock.content, /criterion mean is 3\.00/);
assert.match(statedBlock.content, /Instruction: tick the option that applies to you\./);
// The block still round-trips back into questions, and instructions do not leak.
const restated = extractQuestionnaireFromChapter3(statedBlock.content, { topic: 'x' });
assert.ok(restated.questions.length >= 10);
assert.ok(!restated.questions.some((item) => /^Instruction:/i.test(item.text)));
assert.strictEqual(detectScale(restated.questions).points, 5);
assert.match(statedBlock.content, /The availability of instructional materials is satisfactory\./);

console.log('surveyService tests passed');
