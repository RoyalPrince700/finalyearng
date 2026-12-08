/**
 * Checks the one-page-at-a-time preliminary flow without a database or an AI call.
 * Run: node scripts/checkPreliminaryPages.js
 */
const assert = require('assert');
const { runPreliminaryTurn } = require('../controllers/aiController');

const user = {
  name: 'john doe',
  university: 'University of Ilorin',
  faculty: 'Faculty of Science',
  department: 'Computer Science',
  supervisorName: 'Dr. A. B. Musa'
};

const makeProject = () => ({
  topic: 'Impact of social media on academic performance of secondary school students in Ilorin',
  department: 'Computer Science',
  chapters: [],
  preliminaryPages: [],
  preliminarySettings: {},
  chatHistory: [],
  save: async () => {}
});

(async () => {
  const project = makeProject();

  const first = await runPreliminaryTurn({
    project,
    intent: { mode: 'start' },
    lastUserMessage: { content: 'Generate preliminary pages' },
    user
  });

  assert.ok(first.data.response.startsWith('IMPACT OF SOCIAL MEDIA'), 'title page comes first');
  assert.strictEqual(first.data.preliminaryPage, 'title-page');
  assert.strictEqual(first.data.nextPreliminary, 'certification');
  assert.strictEqual(first.data.continuationLabel, 'Proceed to Certification');
  assert.ok(first.data.response.includes("click 'Proceed to Certification' to continue."));
  assert.strictEqual(project.preliminaryPages.length, 1);
  assert.strictEqual(project.chatHistory.length, 2);

  // A stale "Proceed to Title Page" uses the stored page instead of a new turn.
  const repeat = await runPreliminaryTurn({
    project,
    intent: { mode: 'proceed', page: 'title-page' },
    lastUserMessage: { content: 'Proceed to Title Page' },
    user
  });
  assert.strictEqual(repeat.data.alreadySaved, true);
  assert.strictEqual(repeat.data.preliminaryPage, 'title-page');

  const second = await runPreliminaryTurn({
    project,
    intent: { mode: 'proceed', page: 'certification' },
    lastUserMessage: { content: 'Proceed to Certification' },
    user
  });
  assert.ok(second.data.response.startsWith('CERTIFICATION'));
  assert.strictEqual(second.data.nextPreliminary, 'declaration');
  assert.strictEqual(second.data.preliminaryProgress.done, 2);

  const third = await runPreliminaryTurn({
    project,
    intent: { mode: 'page', page: 'declaration' },
    lastUserMessage: { content: 'Write the declaration' },
    user
  });
  assert.ok(third.data.response.startsWith('DECLARATION'));
  assert.strictEqual(third.data.nextPreliminary, 'dedication');

  const contents = await runPreliminaryTurn({
    project,
    intent: { mode: 'page', page: 'table-of-contents' },
    lastUserMessage: { content: 'Generate the table of contents' },
    user
  });
  assert.ok(contents.data.response.startsWith('TABLE OF CONTENTS'));
  assert.strictEqual(contents.data.preliminaryCompleted, false);

  const empty = await runPreliminaryTurn({
    project: { chatHistory: [] },
    intent: { mode: 'start' },
    lastUserMessage: { content: 'Generate preliminary pages' },
    user
  });
  assert.ok(/Add your project topic/.test(empty.data.response));

  // Restart clears the saved chain and begins again at the title page.
  const restart = await runPreliminaryTurn({
    project,
    intent: { mode: 'restart' },
    lastUserMessage: { content: 'restart preliminary pages' },
    user
  });
  assert.ok(restart.data.response.startsWith('IMPACT OF SOCIAL MEDIA'));
  assert.ok(/restarted from the title page/i.test(restart.data.response));
  assert.strictEqual(project.preliminaryPages.length, 1);
  assert.strictEqual(restart.data.preliminaryPage, 'title-page');
  assert.strictEqual(restart.data.nextPreliminary, 'certification');
  assert.strictEqual(restart.data.preliminaryProgress.done, 1);

  // A matriculation number typed in chat lands on the title page.
  const matric = await runPreliminaryTurn({
    project,
    intent: { mode: 'matric', value: 'CSC/2021/042' },
    lastUserMessage: { content: 'my matric number is CSC/2021/042' },
    user
  });
  assert.ok(matric.data.response.includes('CSC/2021/042'));
  assert.strictEqual(project.preliminarySettings.matricNumber, 'CSC/2021/042');

  console.log('preliminary turn checks passed');
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
