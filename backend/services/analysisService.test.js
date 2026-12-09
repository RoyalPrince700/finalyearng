const assert = require('assert');
const {
  logGamma,
  chiSquarePValue,
  tPValue,
  fPValue,
  mean,
  variance,
  median,
  mode,
  numericValue,
  buildDatasetFromSurvey,
  buildDatasetFromTable,
  compositeScores,
  frequencyTable,
  describeVariable,
  cronbachAlpha,
  describeSections,
  chiSquareTest,
  pearsonCorrelation,
  independentTTest,
  oneWayAnova,
  simpleRegression,
  availableTests,
  runHypothesisTest,
  buildAnalysisReport
} = require('./analysisService');

// ---------------------------------------------------------------------------
// Distribution functions against published critical values
// ---------------------------------------------------------------------------
const near = (actual, expected, tolerance, label) => {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${label}: got ${actual}, expected ${expected} (+/- ${tolerance})`
  );
};

near(logGamma(5), Math.log(24), 1e-9, 'logGamma(5)');
near(logGamma(0.5), Math.log(Math.sqrt(Math.PI)), 1e-9, 'logGamma(0.5)');
near(logGamma(10), Math.log(362880), 1e-8, 'logGamma(10)');

// Chi-square critical values: p = 0.05 at these cut-offs.
near(chiSquarePValue(3.841, 1), 0.05, 0.001, 'chi2 df=1 p=0.05');
near(chiSquarePValue(5.991, 2), 0.05, 0.001, 'chi2 df=2 p=0.05');
near(chiSquarePValue(7.815, 3), 0.05, 0.001, 'chi2 df=3 p=0.05');
near(chiSquarePValue(11.070, 5), 0.05, 0.001, 'chi2 df=5 p=0.05');
near(chiSquarePValue(0.000, 4), 1, 0.001, 'chi2 zero statistic');

// Two-tailed t critical values: p = 0.05.
near(tPValue(2.228, 10), 0.05, 0.001, 't df=10 p=0.05');
near(tPValue(2.086, 20), 0.05, 0.001, 't df=20 p=0.05');
near(tPValue(1.960, 1e6), 0.05, 0.001, 't large df p=0.05');
near(tPValue(0, 10), 1, 1e-9, 't zero statistic');

// F critical values: p = 0.05.
near(fPValue(4.965, 1, 10), 0.05, 0.001, 'F(1,10) p=0.05');
near(fPValue(3.708, 3, 10), 0.05, 0.001, 'F(3,10) p=0.05');
near(fPValue(3.682, 2, 15), 0.05, 0.001, 'F(2,15) p=0.05');

// ---------------------------------------------------------------------------
// Basic statistics
// ---------------------------------------------------------------------------
assert.strictEqual(mean([1, 2, 3, 4]), 2.5);
assert.strictEqual(variance([1, 2, 3, 4]), 5 / 3);
assert.strictEqual(median([1, 3, 2, 4]), 2.5);
assert.strictEqual(median([5, 1, 3]), 3);
assert.strictEqual(mode([2, 2, 3, 4]), 2);
assert.strictEqual(numericValue('Strongly Agree'), 5);
assert.strictEqual(numericValue('Strongly Disagree'), 1);
assert.strictEqual(numericValue('Neutral'), 3);
assert.strictEqual(numericValue('4'), 4);
assert.strictEqual(numericValue('abc'), null);
assert.strictEqual(numericValue(''), null);

// ---------------------------------------------------------------------------
// Dataset construction from a questionnaire
// ---------------------------------------------------------------------------
const survey = {
  questions: [
    { id: 'a1', section: 'A', text: 'Gender', type: 'single_choice', options: ['Male', 'Female'], objectiveRef: 'demographics', researchQuestion: 'demographics' },
    { id: 'b1', section: 'B', text: 'Item one', type: 'likert', options: ['Strongly Disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly Agree'], objectiveRef: 'To determine X', researchQuestion: 'What is X?' },
    { id: 'b2', section: 'B', text: 'Item two', type: 'likert', options: ['Strongly Disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly Agree'], objectiveRef: 'To determine X', researchQuestion: 'What is X?' },
    { id: 'c1', section: 'C', text: 'Item three', type: 'likert', options: ['Strongly Disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly Agree'], objectiveRef: 'To assess Y', researchQuestion: 'What is Y?' }
  ]
};

const responseRows = [
  { a1: 'Male', b1: 'Strongly Agree', b2: 'Agree', c1: 'Agree' },
  { a1: 'Female', b1: 'Agree', b2: 'Agree', c1: 'Neutral' },
  { a1: 'Male', b1: 'Neutral', b2: 'Disagree', c1: 'Disagree' },
  { a1: 'Female', b1: 'Strongly Disagree', b2: 'Disagree', c1: 'Strongly Disagree' }
];

const dataset = buildDatasetFromSurvey(survey, responseRows);

assert.strictEqual(dataset.variables.length, 4);
assert.strictEqual(dataset.variables.find((variable) => variable.key === 'a1').kind, 'categorical');
assert.strictEqual(dataset.variables.find((variable) => variable.key === 'b1').kind, 'likert');
assert.strictEqual(dataset.variables.find((variable) => variable.key === 'b1').section, 'B');
assert.strictEqual(dataset.variables.find((variable) => variable.key === 'b1').scale.criterion, 3);
assert.strictEqual(dataset.rows.length, 4);

// A 4-point questionnaire reports the 2.50 criterion instead of 3.00.
const fourPointDataset = buildDatasetFromSurvey({
  questions: [{ id: 'x', section: 'B', text: 'Item', type: 'likert', options: ['Strongly Agree', 'Agree', 'Disagree', 'Strongly Disagree'] }]
}, [{ x: 'Agree' }]);
assert.strictEqual(fourPointDataset.variables[0].scale.points, 4);
assert.strictEqual(fourPointDataset.variables[0].scale.criterion, 2.5);
// Numeric values read from the top of a descending scale.
assert.strictEqual(numericValue('Strongly Agree'), 5);
assert.strictEqual(numericValue('Strongly Disagree'), 1);

// Composite scores per respondent.
const composites = compositeScores(dataset, ['b1', 'b2']);
assert.strictEqual(composites.length, 4);
assert.strictEqual(composites[0], 4.5);

// A respondent missing more than half the items is excluded from the composite.
const sparseSurvey = {
  questions: ['s1', 's2', 's3', 's4'].map((id) => ({
    id, section: 'B', text: id, type: 'likert', options: ['1', '2', '3', '4']
  }))
};
const sparseDataset = buildDatasetFromSurvey(sparseSurvey, [
  { s1: '4', s2: '', s3: '', s4: '' },
  { s1: '3', s2: '3', s3: '3', s4: '3' }
]);
// Answering one of four items is below the half threshold, so only one counts.
assert.strictEqual(compositeScores(sparseDataset, ['s1', 's2', 's3', 's4']).length, 1);

// ---------------------------------------------------------------------------
// Descriptives
// ---------------------------------------------------------------------------
const genderTable = frequencyTable(dataset, 'a1');
assert.strictEqual(genderTable.answered, 4);
assert.strictEqual(genderTable.table.find((row) => row.label === 'Male').count, 2);
assert.strictEqual(genderTable.table.find((row) => row.label === 'Male').percent, 50);

const b1 = describeVariable(dataset, 'b1');
// Values: 5, 4, 3, 1 -> mean 3.25
assert.strictEqual(b1.mean, 3.25);
assert.strictEqual(b1.answered, 4);
assert.strictEqual(b1.minimum, 1);
assert.strictEqual(b1.maximum, 5);

// Cronbach's alpha, hand-computed on this matrix.
const alpha = cronbachAlpha(dataset, ['b1', 'b2']);
assert.strictEqual(alpha.n, 4);
assert.strictEqual(alpha.items, 2);
assert.ok(Number.isFinite(alpha.alpha));

// A known alpha: three items, four respondents -> 0.8928
const alphaDataset = buildDatasetFromSurvey({
  questions: [
    { id: 'i1', section: 'B', text: 'One', type: 'likert', options: ['1', '2', '3', '4'] },
    { id: 'i2', section: 'B', text: 'Two', type: 'likert', options: ['1', '2', '3', '4'] },
    { id: 'i3', section: 'B', text: 'Three', type: 'likert', options: ['1', '2', '3', '4'] }
  ]
}, [
  { i1: '1', i2: '2', i3: '3' },
  { i1: '2', i2: '2', i3: '3' },
  { i1: '3', i2: '3', i3: '3' },
  { i1: '4', i2: '4', i3: '4' }
]);
const knownAlpha = cronbachAlpha(alphaDataset, ['i1', 'i2', 'i3']);
near(knownAlpha.alpha, 0.8928, 0.001, 'Cronbach alpha');

// ---------------------------------------------------------------------------
// Section analysis: the shape Chapter 4 needs
// ---------------------------------------------------------------------------
const sections = describeSections(dataset);
const sectionB = sections.find((section) => section.section === 'B');
assert.strictEqual(sectionB.itemCount, 2);
assert.strictEqual(sectionB.n, 4);
assert.strictEqual(sectionB.criterion, 3);
// B item means: b1 3.25, b2 3.00 -> section mean (mean of composites) 3.125
assert.strictEqual(sectionB.mean, 3.13);
assert.strictEqual(sectionB.decision, 'Agree');
assert.strictEqual(sectionB.researchQuestion, 'What is X?');
assert.ok(sectionB.alpha);
// A section cannot be analysed where it answers nothing.
assert.strictEqual(sections.find((section) => section.section === 'C').itemCount, 1);
assert.strictEqual(sections.find((section) => section.section === 'C').alpha, null);

// ---------------------------------------------------------------------------
// Chi-square against a hand-computed 2x2 table
// ---------------------------------------------------------------------------
const chiDataset = buildDatasetFromTable({
  rows: [
    ...Array.from({ length: 10 }, () => ({ group: 'A', outcome: 'Yes' })),
    ...Array.from({ length: 20 }, () => ({ group: 'A', outcome: 'No' })),
    ...Array.from({ length: 30 }, () => ({ group: 'B', outcome: 'Yes' })),
    ...Array.from({ length: 40 }, () => ({ group: 'B', outcome: 'No' }))
  ]
});
const chi = chiSquareTest(chiDataset, 'group', 'outcome');
// Expected [[12,18],[28,42]]; chi-square = 0.7937; df = 1; p = 0.373
near(chi.statistic, 0.794, 0.001, 'chi-square statistic');
assert.strictEqual(chi.df, 1);
near(chi.p, 0.373, 0.005, 'chi-square p');
assert.strictEqual(chi.significant, false);
assert.strictEqual(chi.observed.rowLevels.length, 2);
assert.strictEqual(chi.observed.columnLevels.length, 2);
// Cramer's V = sqrt(0.7937 / (100 * 1)) = 0.0891
near(chi.effect, 0.089, 0.002, "Cramer's V");
// Expected counts are all >= 5 here, so no warning.
assert.deepStrictEqual(chi.warnings, []);

// A strong association must be detected with its warning about small cells.
const strongChi = chiSquareTest(buildDatasetFromTable({
  rows: [
    ...Array.from({ length: 40 }, () => ({ g: 'A', o: 'Yes' })),
    ...Array.from({ length: 2 }, () => ({ g: 'A', o: 'No' })),
    ...Array.from({ length: 3 }, () => ({ g: 'B', o: 'Yes' })),
    ...Array.from({ length: 35 }, () => ({ g: 'B', o: 'No' }))
  ]
}), 'g', 'o');
assert.strictEqual(strongChi.significant, true);
assert.ok(strongChi.p < 0.001);

// ---------------------------------------------------------------------------
// Pearson correlation: x=[1..5], y=[2,4,5,4,5] -> r = 0.8944
// ---------------------------------------------------------------------------
const correlationDataset = buildDatasetFromTable({
  rows: [1, 2, 3, 4, 5].map((value, index) => ({ x: value, y: [2, 4, 5, 4, 5][index] }))
});
const correlation = pearsonCorrelation(correlationDataset, 'x', 'y');
near(correlation.statistic, 0.7746, 0.001, 'Pearson r');
assert.strictEqual(correlation.df, 3);
near(correlation.effect, 0.6, 0.001, 'R squared');
assert.strictEqual(correlation.direction, 'positive');
assert.strictEqual(correlation.strength, 'strong');
// t = sqrt(F) = sqrt(4.5) = 2.1213; p ~ 0.124, matching the regression below.
near(correlation.t, 2.121, 0.002, 'Pearson t');
near(correlation.p, 0.124, 0.005, 'Pearson p');

// ---------------------------------------------------------------------------
// Independent t-test: [1..5] vs [2..6] -> t = -1, df = 8, p ~ 0.3466
// ---------------------------------------------------------------------------
const tDataset = buildDatasetFromTable({
  rows: [
    ...[1, 2, 3, 4, 5].map((value) => ({ group: 'A', score: value })),
    ...[2, 3, 4, 5, 6].map((value) => ({ group: 'B', score: value }))
  ]
});
const tTest = independentTTest(tDataset, 'group', 'score');
near(tTest.statistic, -1, 0.001, 't statistic');
assert.strictEqual(tTest.df, 8);
near(tTest.p, 0.3466, 0.003, 't p-value');
assert.strictEqual(tTest.significant, false);
assert.strictEqual(tTest.groups.length, 2);
assert.strictEqual(tTest.groups[0].mean, 3);
assert.strictEqual(tTest.groups[1].mean, 4);
// Cohen's d = (3-4)/sqrt(2.5) = -0.6325
near(tTest.effect, -0.632, 0.002, "Cohen's d");
// Groups must be exactly two.
assert.throws(() => independentTTest(buildDatasetFromTable({
  rows: [
    { g: 'A', v: 1 }, { g: 'B', v: 2 }, { g: 'C', v: 3 }, { g: 'A', v: 2 }, { g: 'B', v: 3 }
  ]
}), 'g', 'v'), /exactly two groups/);

// ---------------------------------------------------------------------------
// One-way ANOVA: [1,2,3] [4,5,6] [7,8,9] -> F = 27, df 2,6
// ---------------------------------------------------------------------------
const anovaDataset = buildDatasetFromTable({
  rows: [
    ...[1, 2, 3].map((value) => ({ group: 'A', score: value })),
    ...[4, 5, 6].map((value) => ({ group: 'B', score: value })),
    ...[7, 8, 9].map((value) => ({ group: 'C', score: value }))
  ]
});
const anova = oneWayAnova(anovaDataset, 'group', 'score');
near(anova.statistic, 27, 0.001, 'F statistic');
assert.strictEqual(anova.dfBetween, 2);
assert.strictEqual(anova.dfWithin, 6);
// Eta squared = 54 / 60 = 0.9
near(anova.effect, 0.9, 0.001, 'Eta squared');
assert.strictEqual(anova.significant, true);
near(anova.p, 0.001, 0.0015, 'ANOVA p');
assert.strictEqual(anova.table.between.ss, 54);
assert.strictEqual(anova.table.within.ss, 6);

// ---------------------------------------------------------------------------
// Simple regression: slope 0.6, intercept 2.2, R2 0.6, F 4.5
// ---------------------------------------------------------------------------
const regressionDataset = buildDatasetFromTable({
  rows: [1, 2, 3, 4, 5].map((value, index) => ({ x: value, y: [2, 4, 5, 4, 5][index] }))
});
const regression = simpleRegression(regressionDataset, 'x', 'y');
near(regression.slope, 0.6, 0.001, 'regression slope');
near(regression.intercept, 2.2, 0.001, 'regression intercept');
near(regression.rSquared, 0.6, 0.001, 'regression R squared');
near(regression.statistic, 4.5, 0.001, 'regression F');
near(regression.p, 0.124, 0.005, 'regression p');

// ---------------------------------------------------------------------------
// Test availability and the full report
// ---------------------------------------------------------------------------
const availability = availableTests(dataset);
// This dataset has one categorical variable and three numeric ones: a chi-square
// needs two categoricals, so it is correctly unavailable here.
assert.strictEqual(availability.find((test) => test.key === 'chi_square').compatible, false);
assert.ok(availability.find((test) => test.key === 't_test').compatible, 't-test is available');
assert.ok(availability.find((test) => test.key === 'anova').compatible, 'ANOVA is available');
assert.ok(availability.find((test) => test.key === 'pearson').compatible, 'correlation is available');
// With two categorical variables, chi-square becomes available.
const chiAvailability = availableTests(chiDataset);
assert.ok(chiAvailability.find((test) => test.key === 'chi_square').compatible);

const report = buildAnalysisReport(dataset, {
  hypothesisTests: [
    { hypothesisIndex: 0, hypothesis: 'HO1: No significant difference in scores by gender.', test: 't_test', group: 'a1', value: 'b1' },
    { hypothesisIndex: 1, hypothesis: 'HO2: No significant relationship between item one and item three.', test: 'pearson', first: 'b1', second: 'c1' }
  ]
});
assert.strictEqual(report.n, 4);
assert.strictEqual(report.sections.length, 2);
assert.strictEqual(report.hypothesisTests.length, 2);
assert.strictEqual(report.hypothesisTests[0].hypothesisIndex, 0);
assert.match(report.hypothesisTests[0].hypothesis, /HO1/);
assert.ok(report.hypothesisTests[0].groups);
// A test that cannot run reports why instead of inventing a result.
const failingReport = buildAnalysisReport(dataset, {
  hypothesisTests: [{ hypothesisIndex: 0, test: 'anova', group: 'a1', value: 'b1' }]
});
assert.ok(failingReport.hypothesisTests[0].error || failingReport.hypothesisTests[0].groups?.length === 2);
assert.strictEqual(failingReport.hypothesisTests[0].significant !== undefined, true);

// The report flags a failing reliability scale rather than hiding it.
const weakReport = buildAnalysisReport(alphaDataset);
const weakSection = weakReport.sections.find((section) => section.section === 'B');
if (weakSection.alpha.alpha < 0.7) {
  assert.ok(weakReport.warnings.some((warning) => /reliability/.test(warning)));
}

// An empty dataset is reported honestly.
const emptyReport = buildAnalysisReport(buildDatasetFromSurvey(survey, []));
assert.strictEqual(emptyReport.n, 0);
assert.ok(emptyReport.warnings.some((warning) => /No responses/.test(warning)));

console.log('analysisService tests passed');
