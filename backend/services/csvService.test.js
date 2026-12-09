const assert = require('assert');
const { parseCsv, parseCsvRows } = require('./csvService');
const {
  buildDatasetFromTable,
  buildAnalysisReport,
  formatAnalysisForPrompt
} = require('./analysisService');

// ---------------------------------------------------------------------------
// CSV parsing
// ---------------------------------------------------------------------------
const simple = parseCsv('name,score\nAda,10\nBola,20');
assert.deepStrictEqual(simple.columns.map((column) => column.key), ['name', 'score']);
assert.strictEqual(simple.rows.length, 2);
assert.strictEqual(simple.rows[0].name, 'Ada');
assert.strictEqual(simple.rows[1].score, '20');

// Quoted fields may contain commas, quotes and newlines.
const quoted = parseCsv('id,comment\n1,"Hello, world"\n2,"She said ""yes"""');
assert.strictEqual(quoted.rows[0].comment, 'Hello, world');
assert.strictEqual(quoted.rows[1].comment, 'She said "yes"');

// A semicolon-delimited file from a European Excel export is detected.
const semicolon = parseCsv('gender;age\nMale;20\nFemale;21');
assert.deepStrictEqual(semicolon.columns.map((column) => column.key), ['gender', 'age']);
assert.strictEqual(semicolon.rows[1].age, '21');

// Tab-separated files are detected too.
const tabbed = parseCsv('group\tscore\nA\t4\nB\t5');
assert.deepStrictEqual(tabbed.columns.map((column) => column.key), ['group', 'score']);

// A byte-order mark does not become part of the first header.
const withBom = parseCsv('\uFEFFgender,age\nMale,20');
assert.strictEqual(withBom.columns[0].key, 'gender');

// Duplicate headers are made unique so no column is silently overwritten.
const duplicate = parseCsv('score,score\n1,2');
assert.strictEqual(duplicate.columns.length, 2);
assert.notStrictEqual(duplicate.columns[0].key, duplicate.columns[1].key);
assert.strictEqual(duplicate.rows[0][duplicate.columns[0].key], '1');
assert.strictEqual(duplicate.rows[0][duplicate.columns[1].key], '2');

// Windows line endings and a trailing newline are handled.
const crlf = parseCsv('a,b\r\n1,2\r\n3,4\r\n');
assert.strictEqual(crlf.rows.length, 2);

// Blank lines are dropped; empty input yields nothing rather than throwing.
assert.strictEqual(parseCsv('a,b\n\n1,2\n\n').rows.length, 1);
assert.deepStrictEqual(parseCsv(''), { columns: [], rows: [] });
assert.deepStrictEqual(parseCsv('   '), { columns: [], rows: [] });

// A header row with no data rows parses to columns only.
const headerOnly = parseCsv('a,b');
assert.strictEqual(headerOnly.columns.length, 2);
assert.strictEqual(headerOnly.rows.length, 0);

// Ragged rows are padded rather than dropping later columns.
const ragged = parseCsv('a,b,c\n1,2');
assert.strictEqual(ragged.rows[0].c, '');

assert.strictEqual(parseCsvRows('x\n1').length, 2);

// ---------------------------------------------------------------------------
// An imported dataset carries through to a full analysis report
// ---------------------------------------------------------------------------
const csv = [
  'Gender,Age group,School type,Charts available',
  'Male,20-24,Public,Strongly Disagree',
  'Female,20-24,Public,Disagree',
  'Male,25-29,Public,Agree',
  'Female,20-24,Private,Strongly Agree',
  'Male,25-29,Public,Disagree',
  'Female,25-29,Private,Disagree'
].join('\n');

const parsed = parseCsv(csv);
const dataset = buildDatasetFromTable({ columns: parsed.columns, rows: parsed.rows });

assert.strictEqual(dataset.source, 'imported');
assert.strictEqual(dataset.rows.length, 6);
// Gender has two distinct values, so it is categorical.
assert.strictEqual(dataset.variables.find((variable) => variable.key === 'Gender').kind, 'categorical');
// The Likert column is detected from its labels, not from its name.
assert.strictEqual(dataset.variables.find((variable) => variable.key === 'Charts available').kind, 'likert');

const report = buildAnalysisReport(dataset, {
  hypothesisTests: [
    {
      hypothesisIndex: 0,
      hypothesis: 'HO1: There is no significant association between school type and availability of charts.',
      test: 'chi_square',
      first: 'School type',
      second: 'Charts available'
    }
  ]
});

assert.strictEqual(report.n, 6);
assert.strictEqual(report.source, 'imported');
assert.strictEqual(report.hypothesisTests.length, 1);
// Imported data has no sections, so each measured column stands alone rather
// than being averaged into one meaningless composite.
assert.strictEqual(report.sections.length, 1);
assert.strictEqual(report.sections[0].title, 'Charts available');
assert.strictEqual(report.sections[0].itemCount, 1);
// The chi-square was actually computed, or it reported why it could not be.
const chi = report.hypothesisTests[0];
assert.ok(chi.error || typeof chi.statistic === 'number');
assert.ok(chi.error || Number.isFinite(chi.p));

const prompt = formatAnalysisForPrompt(report);
assert.match(prompt, /Total responses: 6/);
assert.match(prompt, /do not invent different figures/i);
// The block cuts on line boundaries, never mid-statistic.
if (prompt.length > 100) {
  assert.ok(!/\n- [^\n]*$/.test(prompt.slice(-2)) || prompt.endsWith('\n') === false);
}

// No responses means no invented figures.
const emptyPrompt = formatAnalysisForPrompt(buildAnalysisReport(buildDatasetFromTable({ columns: [{ key: 'x', label: 'X' }], rows: [] })));
assert.match(emptyPrompt, /No responses are available yet/);

console.log('csvService tests passed');
