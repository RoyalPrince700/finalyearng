const assert = require('assert');
const {
  PRELIMINARY_PAGES,
  resolvePreliminaryIntent,
  resolvePageKey,
  firstUnsavedPage,
  nextPreliminaryFor,
  savedPreliminaryKeys,
  applyPreliminaryPageToProject,
  buildDeterministicPage,
  buildPreliminaryPrompt,
  preliminaryNote,
  preliminaryStatus,
  inferDegree,
  formatMonthYear,
  captionCount,
  pageSource
} = require('./preliminaryFlow');

const intent = (text) => resolvePreliminaryIntent(text);

const user = {
  name: 'john doe',
  university: 'University of Ilorin',
  faculty: 'Faculty of Science',
  department: 'Computer Science',
  supervisorName: 'Dr. A. B. Musa'
};

const baseProject = () => ({
  topic: 'Impact of social media on academic performance of secondary school students in Ilorin',
  department: 'Computer Science',
  chapters: [],
  preliminaryPages: [],
  preliminarySettings: { matricNumber: 'CSC/2020/001', degree: 'Bachelor of Science (B.Sc.)' }
});

const projectWithChapters = () => ({
  ...baseProject(),
  chapters: [
    {
      chapterNumber: 1,
      content: [
        'CHAPTER ONE: INTRODUCTION',
        '1.1 Background of the Study',
        'Social media use has grown among students. '.repeat(40),
        '1.2 Statement of the Problem',
        'The problem is stated here. '.repeat(40),
        '1.3 Aim and Objectives of the Study',
        'The aim is written here. '.repeat(30),
        'References',
        'Ayinde, O. E. (2018). Something useful. Journal, 18(1), 25-40.'
      ].join('\n')
    },
    {
      chapterNumber: 4,
      content: [
        'CHAPTER FOUR: RESULTS AND DISCUSSION',
        '4.1 Data Presentation',
        'Table 4.1: Distribution of respondents by gender and age',
        'Findings are written here. '.repeat(50),
        'Table 4.2: Mean scores of social media use',
        'More findings. '.repeat(40),
        'Figure 4.1: Bar chart of weekly hours online',
        'The chart shows the weekly hours. '.repeat(20)
      ].join('\n')
    }
  ]
});

// --- Intent detection -------------------------------------------------------

test('detects every preliminary-page intent', () => {
  assert.deepStrictEqual(intent('Generate preliminary pages'), { mode: 'start' });
  assert.deepStrictEqual(intent('draft the preliminary pages for my project'), { mode: 'start' });
  assert.deepStrictEqual(intent('write my front matter'), { mode: 'start' });
  assert.deepStrictEqual(intent('Proceed to Certification'), { mode: 'proceed', page: 'certification' });
  assert.deepStrictEqual(intent('proceed to the table of contents'), {
    mode: 'proceed',
    page: 'table-of-contents'
  });
  assert.deepStrictEqual(intent('next page'), { mode: 'next' });
  assert.deepStrictEqual(intent('write the abstract'), { mode: 'page', page: 'abstract' });
  assert.deepStrictEqual(intent('generate an acknowledgement page'), {
    mode: 'page',
    page: 'acknowledgements'
  });
  assert.deepStrictEqual(intent('regenerate the certification'), {
    mode: 'regenerate',
    page: 'certification'
  });
  assert.deepStrictEqual(intent('restart preliminary pages'), { mode: 'restart' });
  assert.deepStrictEqual(intent('my matric number is CSC/2020/001'), {
    mode: 'matric',
    value: 'CSC/2020/001'
  });
});

test('ignores chapter work, questions, and passing mentions', () => {
  assert.strictEqual(intent('write chapter 2'), null);
  assert.strictEqual(intent('generate the abstract for chapter 5'), null);
  assert.strictEqual(intent('how do I write an acknowledgement'), null);
  assert.strictEqual(intent('explain the difference between certification and declaration'), null);
  assert.strictEqual(intent('suggest project topics'), null);
  assert.strictEqual(intent('yes'), null);
  assert.strictEqual(intent('next chapter'), null);
  assert.strictEqual(intent('continue with chapter 2'), null);
  assert.strictEqual(intent('generate topics on matriculation platform for schools'), null);
});

test('resolves page aliases and spellings', () => {
  assert.strictEqual(resolvePageKey('LIST OF FIGURES'), 'list-of-figures');
  assert.strictEqual(resolvePageKey('acknowledgment'), 'acknowledgements');
  assert.strictEqual(resolvePageKey('cover page'), 'title-page');
  assert.strictEqual(resolvePageKey('TOC'), 'table-of-contents');
  assert.strictEqual(resolvePageKey('nothing relevant here'), '');
});

// --- Order and continuation -------------------------------------------------

test('runs the nine pages in the standard Nigerian order', () => {
  assert.strictEqual(PRELIMINARY_PAGES.length, 9);
  assert.deepStrictEqual(
    PRELIMINARY_PAGES.map((page) => page.key),
    [
      'title-page',
      'certification',
      'declaration',
      'dedication',
      'acknowledgements',
      'abstract',
      'table-of-contents',
      'list-of-tables',
      'list-of-figures'
    ]
  );
  assert.deepStrictEqual(
    PRELIMINARY_PAGES.map((page) => page.roman),
    ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix']
  );
  // Deterministic pages are never sent to the model.
  assert.strictEqual(pageSource('title-page'), 'built');
  assert.strictEqual(pageSource('abstract'), 'ai');
  assert.strictEqual(pageSource('list-of-tables'), 'built');
});

test('links each page to the next unsaved one', () => {
  const project = baseProject();
  assert.strictEqual(firstUnsavedPage(project), 'title-page');
  assert.deepStrictEqual(nextPreliminaryFor('title-page', project), {
    nextKey: 'certification',
    nextLabel: 'Certification'
  });
  assert.deepStrictEqual(nextPreliminaryFor('list-of-figures', project), {
    nextKey: '',
    nextLabel: ''
  });
  assert.deepStrictEqual(nextPreliminaryFor('not-a-page', project), {
    nextKey: '',
    nextLabel: ''
  });
});

test('saved pages move the chain forward and report progress', () => {
  const project = baseProject();
  applyPreliminaryPageToProject(project, 'title-page', 'TITLE PAGE\n\nSome content long enough to count.');

  assert.deepStrictEqual([...savedPreliminaryKeys(project)], ['title-page']);
  assert.strictEqual(firstUnsavedPage(project), 'certification');
  assert.deepStrictEqual(preliminaryStatus(project).slice(0, 2), [
    { key: 'title-page', label: 'Title Page', saved: true },
    { key: 'certification', label: 'Certification', saved: false }
  ]);
  assert.ok(
    preliminaryNote({
      key: 'title-page',
      nextLabel: 'Certification',
      status: preliminaryStatus(project)
    }).includes("click 'Proceed to Certification' to continue")
  );

  // Regenerating overwrites in place instead of duplicating the page.
  applyPreliminaryPageToProject(project, 'title-page', 'TITLE PAGE\n\nA regenerated version, still long.');
  assert.strictEqual(project.preliminaryPages.length, 1);
  assert.strictEqual(firstUnsavedPage(project), 'certification');

  // Stub content is not treated as a completed page.
  const stub = baseProject();
  applyPreliminaryPageToProject(stub, 'declaration', 'short');
  assert.strictEqual(firstUnsavedPage(stub), 'title-page');
});

// --- Deterministic pages ----------------------------------------------------

test('builds the title page from the student record only', () => {
  const titlePage = buildDeterministicPage({ key: 'title-page', project: baseProject(), user });

  assert.ok(titlePage.includes('IMPACT OF SOCIAL MEDIA'));
  assert.ok(titlePage.includes('BY'));
  assert.ok(titlePage.includes('JOHN DOE'));
  assert.ok(titlePage.includes('CSC/2020/001'));
  assert.ok(titlePage.includes('THE DEPARTMENT OF COMPUTER SCIENCE'));
  assert.ok(titlePage.includes('UNIVERSITY OF ILORIN'));
  assert.ok(/[A-Z]+, \d{4}$/.test(titlePage));
  // Nothing invented: no placeholder brackets and no double prefix.
  assert.ok(!titlePage.includes('['));
  assert.ok(!/FACULTY OF FACULTY/i.test(titlePage));
  assert.ok(!/DEPARTMENT OF DEPARTMENT/i.test(titlePage));
});

test('builds certification and declaration without duplicating prefixes', () => {
  const project = {
    ...baseProject(),
    department: 'Department of Computer Science'
  };
  const certification = buildDeterministicPage({ key: 'certification', project, user });

  assert.ok(certification.startsWith('CERTIFICATION'));
  assert.ok(certification.includes('Project Supervisor'));
  assert.ok(certification.includes('Head of Department'));
  assert.ok(certification.includes('External Examiner'));
  assert.ok(certification.includes('Name: Dr. A. B. Musa'));
  assert.ok(!/Faculty of Faculty/i.test(certification));
  assert.ok(!/Department of Department/i.test(certification));

  const declaration = buildDeterministicPage({ key: 'declaration', project, user });
  assert.ok(declaration.startsWith('DECLARATION'));
  assert.ok(declaration.includes('original work'));
  assert.ok(declaration.includes('CSC/2020/001'));
});

test('builds the table of contents from saved chapter headings', () => {
  const contents = buildDeterministicPage({
    key: 'table-of-contents',
    project: projectWithChapters(),
    user
  });

  assert.ok(contents.startsWith('TABLE OF CONTENTS'));
  assert.ok(contents.includes('CHAPTER ONE: INTRODUCTION'));
  assert.ok(contents.includes('1.1 Background of the Study'));
  assert.ok(contents.includes('CHAPTER FOUR: RESULTS AND ANALYSIS'));
  assert.ok(contents.includes('REFERENCES'));
  assert.ok(!contents.includes('CHAPTER TWO'), 'only saved chapters appear in the contents');
  // Preliminary pages keep their roman numerals in the contents.
  assert.ok(/\bTITLE PAGE\b.*\bi\b/.test(contents));
});

test('lists only the tables and figures that exist', () => {
  const project = projectWithChapters();
  const tables = buildDeterministicPage({ key: 'list-of-tables', project, user });
  assert.ok(tables.startsWith('LIST OF TABLES'));
  assert.ok(tables.includes('Table 4.1: Distribution of respondents by gender and age'));
  assert.ok(tables.includes('Table 4.2: Mean scores of social media use'));
  assert.ok(!tables.includes('Figure 4.1'));

  const figures = buildDeterministicPage({ key: 'list-of-figures', project, user });
  assert.ok(figures.startsWith('LIST OF FIGURES'));
  assert.ok(figures.includes('Figure 4.1: Bar chart of weekly hours online'));
  assert.ok(!figures.includes('Table 4.1'));

  assert.strictEqual(captionCount(project, 'Table'), 2);
  assert.strictEqual(captionCount(project, 'Figure'), 1);

  const emptyTables = buildDeterministicPage({
    key: 'list-of-tables',
    project: baseProject(),
    user
  });
  assert.ok(/None\./.test(emptyTables));
});

// --- AI-written pages -------------------------------------------------------

test('writes one-page prompts with the student details and guard rails', () => {
  const project = projectWithChapters();

  const abstractPrompt = buildPreliminaryPrompt({ key: 'abstract', project, user });
  assert.ok(abstractPrompt.includes('ABSTRACT'));
  assert.ok(abstractPrompt.includes('University of Ilorin'));
  assert.ok(abstractPrompt.includes('200 to 250 words'));
  assert.ok(abstractPrompt.includes('Do not invent'));
  assert.ok(abstractPrompt.includes('Report their findings faithfully'));

  const dedicationPrompt = buildPreliminaryPrompt({ key: 'dedication', project, user });
  assert.ok(dedicationPrompt.includes('Begin with the heading DEDICATION on its own line.'));
  assert.ok(dedicationPrompt.includes('John Doe'));
  assert.ok(dedicationPrompt.includes('25 to 60 words'));

  const acknowledgementsPrompt = buildPreliminaryPrompt({
    key: 'acknowledgements',
    project,
    user
  });
  assert.ok(acknowledgementsPrompt.includes('Project supervisor: Dr. A. B. Musa'));

  // With no saved chapters the abstract prompt must say so instead of guessing.
  const barePrompt = buildPreliminaryPrompt({ key: 'abstract', project: baseProject(), user });
  assert.ok(barePrompt.includes('The chapters are not saved yet'));
});

// --- Details ----------------------------------------------------------------

test('infers the degree from faculty and department', () => {
  assert.strictEqual(
    inferDegree('Faculty of Engineering', 'Mechanical Engineering'),
    'Bachelor of Engineering (B.Eng.)'
  );
  assert.strictEqual(inferDegree('Faculty of Law', 'Public Law'), 'Bachelor of Laws (LL.B.)');
  assert.strictEqual(inferDegree('Faculty of Science', 'Computer Science'), 'Bachelor of Science (B.Sc.)');
  assert.strictEqual(inferDegree('Faculty of Education', 'Curriculum Studies'), 'Bachelor of Education (B.Ed.)');
  assert.strictEqual(inferDegree('Faculty of Arts', 'English Language'), 'Bachelor of Arts (B.A.)');
  assert.strictEqual(inferDegree('', ''), 'Bachelor of Science (B.Sc.)');
  assert.strictEqual(formatMonthYear(new Date(2026, 11, 1)), 'DECEMBER, 2026');
});
