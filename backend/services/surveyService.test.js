const assert = require('assert');
const {
  buildDeterministicQuestionnaire,
  aggregateSurveyResults,
  formatSurveyResultsForPrompt,
  normalizeQuestions,
  extractQuestionnaireFromChapter3,
  buildChapterQuestionnaireInsertion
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

console.log('surveyService tests passed');
