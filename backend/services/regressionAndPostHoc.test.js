const assert = require('assert');
const {
  tukeyPValue,
  studentizedRangeCritical,
  normalCdf,
  normalInv,
  multipleRegression,
  oneWayAnova,
  simpleRegression,
  buildDatasetFromTable,
  buildAnalysisReport,
  formatAnalysisForPrompt
} = require('./analysisService');

const near = (actual, expected, tolerance, label) => {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${label}: got ${actual}, expected ${expected} (+/- ${tolerance})`
  );
};

// ---------------------------------------------------------------------------
// Normal distribution helpers
// ---------------------------------------------------------------------------
near(normalCdf(0), 0.5, 1e-9, 'normalCdf(0)');
near(normalCdf(1.96), 0.975, 1e-5, 'normalCdf(1.96)');
near(normalCdf(-1.96), 0.025, 1e-5, 'normalCdf(-1.96)');
near(normalCdf(2.5758), 0.995, 1e-5, 'normalCdf(2.5758)');
near(normalInv(0.975), 1.959964, 1e-5, 'normalInv(0.975)');
near(normalInv(0.5), 0, 1e-9, 'normalInv(0.5)');
near(normalInv(0.01), -2.326348, 1e-5, 'normalInv(0.01)');
// The inverse and the CDF must undo each other.
[0.01, 0.1, 0.5, 0.9, 0.999].forEach((p) => {
  near(normalCdf(normalInv(p)), p, 1e-7, `round-trip ${p}`);
});

// ---------------------------------------------------------------------------
// Studentized range against the published Tukey tables
// Every q below is the tabulated 5% critical value for that k and df, so the
// p-value must come back as 0.05.
// ---------------------------------------------------------------------------
const tukeyTable = [
  [2.772, 2, 1000, 'k=2 df=large'],
  [3.314, 3, 1000, 'k=3 df=large'],
  [3.633, 4, 1000, 'k=4 df=large'],
  [3.858, 5, 1000, 'k=5 df=large'],
  [3.877, 3, 10, 'k=3 df=10'],
  [4.327, 4, 10, 'k=4 df=10'],
  [3.578, 3, 20, 'k=3 df=20'],
  [4.232, 5, 20, 'k=5 df=20'],
  [4.34, 3, 6, 'k=3 df=6'],
  [5.30, 5, 6, 'k=5 df=6']
];
tukeyTable.forEach(([q, k, df, label]) => {
  near(tukeyPValue(q, k, df), 0.05, 0.002, `Tukey table ${label}`);
});

// The critical value must invert the p-value.
[
  [3, 6, 4.34],
  [3, 10, 3.877],
  [4, 20, 3.958],
  [5, 20, 4.232]
].forEach(([k, df, expected]) => {
  const computed = studentizedRangeCritical(0.05, k, df);
  near(computed, expected, 0.02, `q critical k=${k} df=${df}`);
  near(tukeyPValue(computed, k, df), 0.05, 0.002, `q critical round-trip k=${k} df=${df}`);
});

// A larger statistic is always more significant, and q = 0 is p = 1.
assert.ok(tukeyPValue(6, 3, 20) < tukeyPValue(4, 3, 20));
assert.strictEqual(tukeyPValue(0, 3, 20), 1);
assert.strictEqual(tukeyPValue(-1, 3, 20), 1);
// Two groups: Q = √2·|t|, so the k=2 case must equal the two-sided t p-value.
const { tPValue } = require('./analysisService');
[1.5, 2.228, 3.151, 4.5].forEach((q) => {
  near(tukeyPValue(q, 2, 10), tPValue(q / Math.SQRT2, 10), 1e-4, `k=2 equals t at q=${q}`);
});
near(tukeyPValue(3.151, 2, 10), 0.05, 0.002, 'k=2 critical value gives 0.05');

// ---------------------------------------------------------------------------
// Tukey post-hoc attached to ANOVA
// ---------------------------------------------------------------------------
const anovaDataset = buildDatasetFromTable({
  rows: [
    ...[1, 2, 3].map((value) => ({ group: 'A', score: value })),
    ...[4, 5, 6].map((value) => ({ group: 'B', score: value })),
    ...[7, 8, 9].map((value) => ({ group: 'C', score: value }))
  ]
});
const anova = oneWayAnova(anovaDataset, 'group', 'score');
assert.ok(anova.postHoc, 'ANOVA reports a post-hoc block');
assert.strictEqual(anova.postHoc.method, 'Tukey HSD');
assert.strictEqual(anova.postHoc.comparisons.length, 3, 'three groups give three pairs');

// MSwithin = 1, n = 3, so SE = sqrt(1/3) = 0.5774.
// Means are 2, 5 and 8, so A-B and B-C differ by 3 and A-C by 6.
const pairOf = (first, second) => anova.postHoc.comparisons
  .find((item) => item.first === first && item.second === second);

[[3, pairOf('A', 'B')], [3, pairOf('B', 'C')], [6, pairOf('A', 'C')]].forEach(([expected, comparison]) => {
  near(Math.abs(comparison.difference), expected, 1e-6, `difference ${comparison.first}-${comparison.second}`);
  near(comparison.standardError, 0.5774, 0.001, 'pairwise standard error');
  near(comparison.q, expected / 0.5774, 0.01, 'pairwise q');
  assert.strictEqual(comparison.significant, true);
  assert.ok(comparison.p < 0.05);
});
near(anova.postHoc.criticalValue, 4.34, 0.02, 'Tukey critical value');
assert.match(anova.postHoc.summary, /differs from/);

// When the groups are nearly identical, nothing is significant.
const flatDataset = buildDatasetFromTable({
  rows: [
    ...[5, 5, 6].map((value) => ({ group: 'A', score: value })),
    ...[5, 6, 6].map((value) => ({ group: 'B', score: value })),
    ...[5, 5, 6].map((value) => ({ group: 'C', score: value }))
  ]
});
const flat = oneWayAnova(flatDataset, 'group', 'score');
assert.strictEqual(flat.significant, false);
flat.postHoc.comparisons.forEach((comparison) => {
  assert.strictEqual(comparison.significant, false);
});
assert.match(flat.postHoc.summary, /No pair of groups differs/);

// Unequal group sizes switch to Tukey-Kramer.
const unequalDataset = buildDatasetFromTable({
  rows: [
    ...[1, 2, 3].map((value) => ({ group: 'A', score: value })),
    ...[4, 5, 6, 7].map((value) => ({ group: 'B', score: value })),
    ...[8, 9].map((value) => ({ group: 'C', score: value }))
  ]
});
const unequal = oneWayAnova(unequalDataset, 'group', 'score');
assert.strictEqual(unequal.postHoc.method, 'Tukey-Kramer');
assert.strictEqual(unequal.postHoc.comparisons.length, 3);

// ---------------------------------------------------------------------------
// Multiple regression: exact fit recovers the generating coefficients
// ---------------------------------------------------------------------------
const exactRows = [
  { x1: 1, x2: 2, y: 4 + (2 * 1) - (1 * 2) },
  { x1: 2, x2: 1, y: 4 + (2 * 2) - (1 * 1) },
  { x1: 3, x2: 4, y: 4 + (2 * 3) - (1 * 4) },
  { x1: 4, x2: 2, y: 4 + (2 * 4) - (1 * 2) },
  { x1: 5, x2: 5, y: 4 + (2 * 5) - (1 * 5) },
  { x1: 6, x2: 3, y: 4 + (2 * 6) - (1 * 3) },
  { x1: 7, x2: 6, y: 4 + (2 * 7) - (1 * 6) }
];
const exactDataset = buildDatasetFromTable({ rows: exactRows });
const exact = multipleRegression(exactDataset, 'y', ['x1', 'x2']);

near(exact.intercept, 4, 1e-6, 'exact intercept');
near(exact.coefficients.find((item) => item.key === 'x1').coefficient, 2, 1e-6, 'exact x1 slope');
near(exact.coefficients.find((item) => item.key === 'x2').coefficient, -1, 1e-6, 'exact x2 slope');
near(exact.rSquared, 1, 1e-9, 'exact R squared');
near(exact.adjustedRSquared, 1, 1e-9, 'exact adjusted R squared');
assert.strictEqual(exact.predictorCount, 2);
assert.strictEqual(exact.df, `2, ${exactRows.length - 3}`);
assert.strictEqual(exact.n, exactRows.length);

// ---------------------------------------------------------------------------
// One predictor must reproduce the simple regression exactly
// ---------------------------------------------------------------------------
const singleRows = [1, 2, 3, 4, 5].map((value, index) => ({
  x: value,
  y: [2, 4, 5, 4, 5][index]
}));
const singleDataset = buildDatasetFromTable({ rows: singleRows });
const simple = simpleRegression(singleDataset, 'x', 'y');
const multiple = multipleRegression(singleDataset, 'y', ['x']);
near(multiple.coefficients[0].coefficient, simple.slope, 1e-6, 'single predictor slope matches');
near(multiple.intercept, simple.intercept, 1e-6, 'single predictor intercept matches');
near(multiple.rSquared, simple.rSquared, 1e-9, 'single predictor R squared matches');
near(multiple.statistic, simple.statistic, 1e-4, 'single predictor F matches');
near(multiple.p, simple.p, 1e-3, 'single predictor p matches');
near(multiple.coefficients[0].t, Math.sign(multiple.coefficients[0].coefficient) * Math.sqrt(simple.statistic), 1e-3, 'single predictor t equals sqrt(F)');

// ---------------------------------------------------------------------------
// Multiple regression with real noise: consistency and diagnostics
// ---------------------------------------------------------------------------
const noisyRows = [];
for (let index = 0; index < 40; index += 1) {
  const x1 = (index % 7) + 1;
  const x2 = ((index * 3) % 5) + 1;
  const x3 = ((index * 5) % 4) + 1;
  // A deterministic pseudo-noise term keeps the test reproducible.
  const noise = ((index * 37) % 11 - 5) / 10;
  noisyRows.push({ x1, x2, x3, y: (1.5 * x1) + (2 * x2) - (0.5 * x3) + noise });
}
const noisyDataset = buildDatasetFromTable({ rows: noisyRows });
const model = multipleRegression(noisyDataset, 'y', ['x1', 'x2', 'x3']);

assert.strictEqual(model.coefficients.length, 3);
assert.strictEqual(model.vif.length, 3);
// Each predictor is reported with its own inference.
model.coefficients.forEach((coefficient) => {
  assert.ok(Number.isFinite(coefficient.coefficient), 'coefficient is a number');
  assert.ok(coefficient.standardError != null && coefficient.standardError >= 0, 'standard error present');
  assert.ok(coefficient.t != null, 't present');
  assert.ok(coefficient.p != null && coefficient.p >= 0 && coefficient.p <= 1, 'p in range');
  assert.ok(coefficient.standardized != null, 'standardised beta present');
});
// VIF is at least 1 by definition.
model.vif.forEach((item) => {
  assert.ok(item.vif == null || item.vif >= 1, 'VIF is at least 1');
});
// Adjusted R squared never exceeds R squared.
assert.ok(model.adjustedRSquared <= model.rSquared + 1e-9);
// The recovered coefficients should be close to the generating values.
near(model.coefficients.find((item) => item.key === 'x1').coefficient, 1.5, 0.3, 'recovered x1');
near(model.coefficients.find((item) => item.key === 'x2').coefficient, 2, 0.3, 'recovered x2');
assert.match(model.equation, /^y = /);

// ---------------------------------------------------------------------------
// Failure modes are reported, not guessed
// ---------------------------------------------------------------------------
// Perfect collinearity: x2 is exactly 2*x1.
const collinearDataset = buildDatasetFromTable({
  rows: [1, 2, 3, 4, 5, 6].map((value) => ({ x1: value, x2: value * 2, y: value * 3 }))
});
assert.throws(
  () => multipleRegression(collinearDataset, 'y', ['x1', 'x2']),
  /collinear/
);

// Too few rows for the number of predictors.
assert.throws(
  () => multipleRegression(buildDatasetFromTable({
    rows: [{ x1: 1, x2: 1, y: 1 }, { x1: 2, x2: 2, y: 2 }]
  }), 'y', ['x1', 'x2']),
  /at least/
);

// The outcome cannot be a predictor of itself.
assert.throws(() => multipleRegression(noisyDataset, 'y', ['y', 'x1']), /outcome/);

// No predictors at all.
assert.throws(() => multipleRegression(noisyDataset, 'y', []), /at least one predictor/);

// A constant outcome cannot be modelled.
assert.throws(
  () => multipleRegression(buildDatasetFromTable({
    rows: [1, 2, 3, 4, 5, 6].map((value) => ({ x: value, y: 7 }))
  }), 'y', ['x']),
  /does not vary/
);

// ---------------------------------------------------------------------------
// The report and the Chapter 4 prompt carry the new detail
// ---------------------------------------------------------------------------
const report = buildAnalysisReport(noisyDataset, {
  hypothesisTests: [
    {
      hypothesisIndex: 0,
      hypothesis: 'HO1: The predictors jointly have no effect on the outcome.',
      test: 'multiple_regression',
      value: 'y',
      predictors: ['x1', 'x2', 'x3']
    },
    {
      hypothesisIndex: 1,
      hypothesis: 'HO2: There is no significant difference between the groups.',
      test: 'anova',
      group: 'x1',
      value: 'y'
    }
  ]
});

const regressionResult = report.hypothesisTests[0];
assert.strictEqual(regressionResult.test, 'multiple_regression');
assert.ok(regressionResult.coefficients);
assert.ok(regressionResult.coefficients.length === 3);

const prompt = formatAnalysisForPrompt(report);
assert.match(prompt, /adjusted R squared/);
assert.match(prompt, /beta =/);
assert.match(prompt, /post-hoc/i);
assert.match(prompt, /significant|not significant/);

// An imported dataset with no sections still analyses.
assert.strictEqual(report.source, 'imported');

console.log('regressionAndPostHoc tests passed');
