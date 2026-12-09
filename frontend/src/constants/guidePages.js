const seo = (title, description, keywords) => ({
  title: `${title} | FinalYearNG`,
  description,
  keywords,
  index: true,
});

export const FEATURE_PAGES = {
  'chapter-drafting': {
    path: '/features/chapter-drafting',
    seo: seo(
      'Chapter drafting',
      'Draft Chapter 1 to Chapter 5 in the five-chapter format used across Nigerian universities, then refine the writing in your own voice.',
      'chapter drafting, final year project chapters, Nigerian five chapter format, FinalYearNG',
    ),
    eyebrow: 'Product',
    title: 'Draft every chapter with the structure supervisors expect.',
    description:
      'FinalYearNG follows the five-chapter undergraduate format: introduction, literature review, methodology, results and discussion, then summary and conclusion.',
    secondary: { label: 'How to write a final year project', to: '/blog/how-to-write-a-final-year-project' },
    paragraphs: [
      'A blank document is a poor place to start a final year project. Chapter drafting gives you a working structure first: the sections your department usually asks for, written as a draft you can edit, shorten, or reject.',
      'The draft is a starting point. Your supervisor, your department’s guidelines, and the sources you actually read remain the authority. Use the workspace to iterate, not to submit untouched text.',
    ],
    pointsTitle: 'What a draft can cover',
    points: [
      { title: 'Chapter 1', copy: 'Background, problem statement, aim, objectives, research questions, significance, scope and definition of terms.' },
      { title: 'Chapter 2', copy: 'Conceptual review, theoretical framework, empirical review and a clear statement of the gap.' },
      { title: 'Chapter 3', copy: 'Research design, population, sampling, instruments and analysis. Software projects can also cover requirements and system design.' },
      { title: 'Chapter 4', copy: 'Results, discussion, implementation notes and testing, depending on whether the project is a survey or a built system.' },
      { title: 'Chapter 5', copy: 'Summary of findings, conclusion, recommendations, contribution to knowledge and suggestions for further study.' },
    ],
    stepsTitle: 'From a topic sentence to a chapter you can defend.',
    steps: [
      { title: 'Name the chapter and the topic', copy: 'Tell FinalYearNG the chapter number, your project title and any supervisor comments you already have.' },
      { title: 'Ask for structure before prose', copy: 'Request an outline first. Confirm the headings match your department, then ask for a draft of one section at a time.' },
      { title: 'Rewrite in your own words', copy: 'Edit the draft, add your sources, and save the version you want to keep before you export.' },
    ],
    promptsTitle: 'Chapter prompts',
    prompts: [
      'Write Chapter 1 introduction for online library management',
      'Outline Chapter 2 literature review for my project',
      'Draft Chapter 3 methodology for biometric attendance system',
      'Help me present and discuss results for Chapter 4',
      'Structure Chapter 5 summary and recommendations',
    ],
    related: [
      { label: 'How to write a final year project', to: '/blog/how-to-write-a-final-year-project' },
      { label: 'Literature review planning', to: '/features/literature-review' },
      { label: 'DOCX and PDF export', to: '/features/export' },
    ],
  },
  'literature-review': {
    path: '/features/literature-review',
    seo: seo(
      'Literature review planning',
      'Plan a Chapter 2 literature review with themes, a theoretical frame, empirical studies and a research gap before you write the full chapter.',
      'literature review, chapter 2, research gap, theoretical framework, FinalYearNG',
    ),
    eyebrow: 'Product',
    title: 'Plan the literature review before you write it.',
    description:
      'Chapter 2 is easier when the themes, theories and gap are visible first. FinalYearNG helps you organise that plan, then draft from it.',
    secondary: { label: 'How to write a literature review', to: '/blog/how-to-write-a-literature-review' },
    paragraphs: [
      'A literature review is not a stack of article summaries. Nigerian undergraduate projects usually expect a conceptual review, a theoretical framework, an empirical review and a gap that justifies the study.',
      'Use the planner to group sources by theme, name the theory you will lean on, and write the gap in one paragraph. Then draft. You still need to read the papers you cite.',
    ],
    pointsTitle: 'Pieces of a usable review',
    points: [
      { title: 'Concepts', copy: 'Define the main ideas in your topic and show how authors use them, instead of listing definitions with no connection.' },
      { title: 'Theory', copy: 'Choose a framework that can explain your problem, and say how it applies to your study.' },
      { title: 'Empirical studies', copy: 'Group previous findings by theme: what was studied, where, with what method, and what was found.' },
      { title: 'The gap', copy: 'State what those studies did not cover, and why your project is a reasonable response to that gap.' },
    ],
    stepsTitle: 'Build the review in layers.',
    steps: [
      { title: 'List the themes', copy: 'Ask for three to five themes that a Chapter 2 on your topic should cover.' },
      { title: 'Place your sources', copy: 'Paste titles or notes and ask which theme each source belongs to. Remove anything you have not read.' },
      { title: 'Write the gap last', copy: 'Once the themes are stable, ask for a gap paragraph you can edit against your actual reading.' },
    ],
    prompts: [
      'Outline Chapter 2 literature review for my project',
      'Suggest themes for a literature review on electronic voting in universities',
      'Help me state the research gap for a student result processing system',
      'Summarize journal sources for my literature review',
    ],
    related: [
      { label: 'How to write a literature review', to: '/blog/how-to-write-a-literature-review' },
      { label: 'APA referencing help', to: '/features/apa-referencing' },
      { label: 'Chapter drafting', to: '/features/chapter-drafting' },
    ],
  },
  methodology: {
    path: '/features/methodology',
    seo: seo(
      'Methodology guidance',
      'Get guidance on research design, population, sampling, instruments and analysis for Chapter 3 of a Nigerian final year project.',
      'research methodology, chapter 3, sampling, research design, final year project, FinalYearNG',
    ),
    eyebrow: 'Product',
    title: 'Choose a method you can actually carry out.',
    description:
      'Chapter 3 should describe a study you can complete with the time, access and tools you have. FinalYearNG helps you make that choice explicit.',
    secondary: { label: 'How to write the methodology chapter', to: '/blog/final-year-project-methodology' },
    paragraphs: [
      'Social science, education and management projects usually need a research design, population, sample, instrument and method of analysis. Computing and engineering projects often add requirements, system design and testing.',
      'Ask for options, then pick the one your supervisor will accept. Do not describe a method you will not use.',
    ],
    pointsTitle: 'Decisions Chapter 3 has to make',
    points: [
      { title: 'Design', copy: 'Survey, case study, experiment, design-and-implementation, or a mix. Name it and justify it in one paragraph.' },
      { title: 'People or system', copy: 'State who or what you are studying: students in a department, a business process, or a system you will build.' },
      { title: 'Sample', copy: 'Say how participants or records are chosen. If the project is a build, describe the requirements you gathered instead.' },
      { title: 'Analysis', copy: 'Percentages, thematic analysis, comparison with objectives, or test cases. Match the analysis to the data you will really have.' },
    ],
    stepsTitle: 'Lock the method before the questionnaire.',
    steps: [
      { title: 'State the aim', copy: 'Give FinalYearNG your project aim and department so the suggested design fits the faculty.' },
      { title: 'Compare two options', copy: 'Ask for two workable designs and the reason a supervisor might prefer one.' },
      { title: 'Draft only the chosen design', copy: 'Write population, sampling, instrument and analysis for the option you and your supervisor agree on.' },
    ],
    prompts: [
      'Draft Chapter 3 methodology for biometric attendance system',
      'Suggest a research design for a study of mobile banking adoption among students',
      'What sampling technique fits a survey of 200 undergraduates?',
      'Outline system analysis and design for a hostel allocation system',
    ],
    related: [
      { label: 'How to write the methodology chapter', to: '/blog/final-year-project-methodology' },
      { label: 'Chapter drafting', to: '/features/chapter-drafting' },
      { label: 'Science final year project ideas', to: '/blog/final-year-project-ideas#sciences' },
    ],
  },
  'apa-referencing': {
    path: '/features/apa-referencing',
    seo: seo(
      'APA referencing help',
      'Format in-text citations and reference lists in APA style while you draft your final year project.',
      'APA referencing, reference list, in-text citation, final year project, FinalYearNG',
    ),
    eyebrow: 'Product',
    title: 'Keep citations in APA while you draft.',
    description:
      'Most Nigerian departments expect APA for in-text citations and the reference list. FinalYearNG can format entries you supply. It cannot invent sources.',
    secondary: { label: 'Academic integrity', to: '/academic-integrity' },
    paragraphs: [
      'A reference is only useful if it points to something you read. Paste the author, year, title and source, then ask for the APA form. Check the result against your department’s sample, because editions and small rules differ.',
      'If a citation has no real source behind it, delete it. A polished reference list of papers you never opened is an integrity problem, not a formatting win.',
    ],
    pointsTitle: 'What to ask for',
    points: [
      { title: 'In-text citations', copy: 'Narrative and parenthetical citations from the author and year you provide.' },
      { title: 'Reference list entries', copy: 'Journal articles, books, web pages and reports arranged with hanging-indent style you can paste into your draft.' },
      { title: 'Missing details', copy: 'A list of what is still missing, such as a DOI, volume or publisher, instead of a guessed field.' },
      { title: 'Consistency', copy: 'The same author-date pattern through Chapter 2 and the reference list at the end of the project.' },
    ],
    prompts: [
      'Help with references in APA for my final year report',
      'Format this journal article in APA. Do not add details I did not give you',
      'Turn these author-year notes into in-text citations',
      'Check this reference list for inconsistent APA entries',
    ],
    related: [
      { label: 'APA referencing for a final year project', to: '/blog/apa-referencing-final-year-project' },
      { label: 'How to write a literature review', to: '/blog/how-to-write-a-literature-review' },
      { label: 'Academic integrity', to: '/academic-integrity' },
    ],
  },
  export: {
    path: '/features/export',
    seo: seo(
      'DOCX and PDF export',
      'Export final year project drafts and saved content as DOCX or PDF for supervisor review or departmental submission.',
      'DOCX export, PDF export, final year project download, FinalYearNG',
    ),
    eyebrow: 'Product',
    title: 'Export a draft your supervisor can open.',
    description:
      'When a chapter or a saved note is ready for review, download it as DOCX or PDF from your workspace.',
    secondary: { label: 'Project editor', to: '/edit-project' },
    paragraphs: [
      'Export is the last step, not the first. Save the outlines, paragraphs and references you want to keep, continue editing in the project workspace, then download a file you can send or print.',
      'The file is your draft. Read it once more against your department’s format: preliminary pages, chapter numbering, and reference style are still yours to confirm.',
    ],
    pointsTitle: 'What you can take with you',
    points: [
      { title: 'DOCX', copy: 'A Word file you can keep editing for headings, tables and the preliminary pages your department requires.' },
      { title: 'PDF', copy: 'A fixed copy for sharing when you do not want the layout to shift.' },
      { title: 'Saved pieces', copy: 'Outlines and notes you save are copied into the editor, so they are reused in the fuller draft you export.' },
    ],
    stepsTitle: 'Save first, then download.',
    steps: [
      { title: 'Keep the parts you like', copy: 'Save outlines, paragraphs and references so they are not trapped in a single chat.' },
      { title: 'Assemble the draft', copy: 'Continue in the project editor until the chapter reads as one document.' },
      { title: 'Export and review', copy: 'Download DOCX or PDF and check it against your supervisor’s comments before you call it final.' },
    ],
    related: [
      { label: 'Project editor', to: '/edit-project' },
      { label: 'Dashboard', to: '/dashboard' },
      { label: 'Chapter drafting', to: '/features/chapter-drafting' },
    ],
  },
};

export const USE_CASE_PAGES = {
  'chapter-1': {
    path: '/use-cases/chapter-1',
    seo: seo(
      'Chapter 1: Introduction',
      'Write the introduction of a Nigerian final year project: background, problem statement, objectives, significance and scope.',
      'chapter 1 introduction, background of study, problem statement, final year project, FinalYearNG',
    ),
    eyebrow: 'Chapter 1',
    title: 'Introduction: say what the project is and why it exists.',
    description:
      'Chapter 1 introduces the study. It should let a reader understand the problem, the aim, and the boundary of the work without reading the rest of the project.',
    secondary: { label: 'How to write a final year project', to: '/blog/how-to-write-a-final-year-project' },
    pointsTitle: 'Sections departments usually expect',
    points: [
      { title: 'Background of the study', copy: 'The wider context, narrowed until the reader can see the specific problem you are taking up.' },
      { title: 'Statement of the problem', copy: 'What is wrong, missing, or inefficient, stated as a problem rather than as a solution you already prefer.' },
      { title: 'Aim and objectives', copy: 'One aim, then objectives that are specific enough to be checked in Chapter 5.' },
      { title: 'Research questions', copy: 'Questions that match the objectives. Use hypotheses only if your department asks for them.' },
      { title: 'Significance and scope', copy: 'Who benefits, and what the study will not cover. Scope prevents a project that cannot be finished.' },
      { title: 'Definition of terms', copy: 'Operational meanings of the words you will use, not a dictionary pasted in full.' },
    ],
    prompts: [
      'Write Chapter 1 introduction for online library management',
      'Draft a problem statement for a student attendance system',
      'Suggest research objectives for student result processing system',
      'Rewrite this background so it narrows into the problem',
    ],
    related: [
      { label: 'How to write a statement of the problem', to: '/blog/statement-of-the-problem' },
      { label: 'How to write a final year project', to: '/blog/how-to-write-a-final-year-project' },
      { label: 'How to write a literature review', to: '/blog/how-to-write-a-literature-review' },
    ],
  },
  'chapter-2': {
    path: '/use-cases/chapter-2',
    seo: seo(
      'Chapter 2: Literature review',
      'Structure a final year literature review with concepts, theory, empirical studies and a research gap.',
      'chapter 2 literature review, theoretical framework, empirical review, FinalYearNG',
    ),
    eyebrow: 'Chapter 2',
    title: 'Literature review: show what is already known, then the gap.',
    description:
      'Chapter 2 reviews concepts, theory and previous studies. The point is the gap your project responds to, not a list of unrelated summaries.',
    secondary: { label: 'How to write a literature review', to: '/blog/how-to-write-a-literature-review' },
    pointsTitle: 'A review with a direction',
    points: [
      { title: 'Conceptual review', copy: 'The ideas your topic depends on, compared across authors rather than defined once and abandoned.' },
      { title: 'Theoretical framework', copy: 'The theory that will guide how you explain the problem and discuss findings later.' },
      { title: 'Empirical review', copy: 'Previous studies grouped by theme, with method and finding, not copied abstracts.' },
      { title: 'Summary of the gap', copy: 'What remains unanswered in your setting, and how your aim responds to it.' },
    ],
    prompts: [
      'Outline Chapter 2 literature review for my project',
      'Suggest a theoretical framework for a study of queue management in banks',
      'Group these papers into themes for my empirical review',
      'Write a research gap paragraph from this outline',
    ],
    related: [
      { label: 'How to write a literature review', to: '/blog/how-to-write-a-literature-review' },
      { label: 'How to write a final year project', to: '/blog/how-to-write-a-final-year-project' },
      { label: 'APA referencing for a final year project', to: '/blog/apa-referencing-final-year-project' },
    ],
  },
  'chapter-3': {
    path: '/use-cases/chapter-3',
    seo: seo(
      'Chapter 3: Methodology',
      'Describe research design, population, sampling, instruments and analysis for Chapter 3 of a final year project.',
      'chapter 3 methodology, research design, sampling technique, final year project, FinalYearNG',
    ),
    eyebrow: 'Chapter 3',
    title: 'Methodology: describe a study you can finish.',
    description:
      'Chapter 3 explains how the work will be done. Survey projects and system projects do not use the same headings, and FinalYearNG can follow either pattern.',
    secondary: { label: 'How to write the methodology chapter', to: '/blog/final-year-project-methodology' },
    pointsTitle: 'Two common shapes',
    points: [
      { title: 'Survey and field studies', copy: 'Research design, population, sample size, sampling technique, instrument, validity, reliability and method of data analysis.' },
      { title: 'Design and implementation', copy: 'Analysis of the existing system, requirements, proposed system, and the tools you will use to build it.' },
      { title: 'Justification', copy: 'Why this design fits the aim. A method copied from another project is obvious in a defence.' },
      { title: 'Limits', copy: 'Constraints of time, access or data, stated honestly so Chapter 4 does not promise results you cannot produce.' },
    ],
    prompts: [
      'Draft Chapter 3 methodology for biometric attendance system',
      'Write population and sampling for a survey of undergraduate library users',
      'Outline analysis of the existing system and the proposed system',
      'Suggest a method of data analysis for questionnaire responses',
    ],
    related: [
      { label: 'How to write the methodology chapter', to: '/blog/final-year-project-methodology' },
      { label: 'How to write a final year project', to: '/blog/how-to-write-a-final-year-project' },
      { label: 'How to write Chapter 4 of a final year project', to: '/blog/final-year-project-chapter-4' },
    ],
  },
  'chapter-4': {
    path: '/use-cases/chapter-4',
    seo: seo(
      'Chapter 4: Results and discussion',
      'Present and discuss final year project results, system implementation and testing in Chapter 4.',
      'chapter 4 results, data analysis, system implementation, discussion of findings, FinalYearNG',
    ),
    eyebrow: 'Chapter 4',
    title: 'Results and discussion: show what the work produced.',
    description:
      'Chapter 4 presents findings and explains them. For a built system, that usually means implementation and testing. For a survey, it means the data and what it says about your objectives.',
    secondary: { label: 'How to write a final year project', to: '/blog/how-to-write-a-final-year-project' },
    pointsTitle: 'Keep results and opinion apart',
    points: [
      { title: 'Presentation', copy: 'Tables, charts or screens that show the data or the system. Label them and refer to them in the text.' },
      { title: 'Analysis', copy: 'What the numbers or test results show, objective by objective, without jumping to advice yet.' },
      { title: 'Implementation and testing', copy: 'For software projects: what was built, how it was tested, and what the tests showed.' },
      { title: 'Discussion', copy: 'How the findings sit next to the literature in Chapter 2. Agreement and disagreement both belong here.' },
    ],
    prompts: [
      'Help me present and discuss results for Chapter 4',
      'Turn these questionnaire percentages into a Chapter 4 narrative',
      'Describe implementation and testing for a hostel allocation system',
      'Discuss this finding against the studies in my literature review',
    ],
    related: [
      { label: 'How to write Chapter 4 of a final year project', to: '/blog/final-year-project-chapter-4' },
      { label: 'How to write a final year project', to: '/blog/how-to-write-a-final-year-project' },
      { label: 'How to defend your final year project', to: '/blog/how-to-defend-your-final-year-project' },
    ],
  },
  'chapter-5': {
    path: '/use-cases/chapter-5',
    seo: seo(
      'Chapter 5: Summary and conclusion',
      'Write the summary, conclusion, recommendations and suggestions for further study in Chapter 5.',
      'chapter 5 conclusion, summary of findings, recommendations, final year project, FinalYearNG',
    ),
    eyebrow: 'Chapter 5',
    title: 'Summary and conclusion: close the project you actually did.',
    description:
      'Chapter 5 should follow from your objectives and your findings. Recommendations that were not supported in Chapter 4 are easy for a supervisor to challenge.',
    secondary: { label: 'Export', to: '/features/export' },
    pointsTitle: 'Close each thread you opened',
    points: [
      { title: 'Summary', copy: 'A short restatement of the problem, the method and the findings. Not a second copy of Chapter 1.' },
      { title: 'Conclusion', copy: 'What the findings mean for the aim. One conclusion per objective keeps the defence simple.' },
      { title: 'Recommendations', copy: 'Actions that follow from the findings, aimed at a specific person or organisation.' },
      { title: 'Further study', copy: 'What you left out on purpose, and what another student could take up next.' },
    ],
    prompts: [
      'Structure Chapter 5 summary and recommendations',
      'Write conclusions that match these three objectives',
      'Suggest recommendations based on these Chapter 4 findings',
      'Draft suggestions for further study without repeating my scope',
    ],
    related: [
      { label: 'How to write a final year project', to: '/blog/how-to-write-a-final-year-project' },
      { label: 'How to write Chapter 4 of a final year project', to: '/blog/final-year-project-chapter-4' },
      { label: 'How to defend your final year project', to: '/blog/how-to-defend-your-final-year-project' },
    ],
  },
  'computer-science': {
    path: '/use-cases/computer-science',
    seo: seo(
      'Computer Science and IT projects',
      'Plan computing and information technology final year projects: design and implementation, requirements, testing and the five-chapter write-up.',
      'computer science final year project, IT project topics, design and implementation, FinalYearNG',
    ),
    eyebrow: 'Computer Science and IT',
    title: 'Projects that design, build and document a system.',
    description:
      'Computing projects are often titled as a design and implementation. The write-up still has to explain the problem, the literature, the method, what you built, and what you concluded.',
    secondary: { label: 'Chat', to: '/chat' },
    pointsTitle: 'What usually belongs in the report',
    points: [
      { title: 'A real problem', copy: 'Attendance, results, hostel allocation, library circulation, clinic records. The system should answer a problem you can describe.' },
      { title: 'Requirements', copy: 'What users need to do, written clearly enough that Chapter 4 can show those features working.' },
      { title: 'Design and tools', copy: 'Architecture, database, and the languages or frameworks you will actually use.' },
      { title: 'Testing', copy: 'Cases that show the system meets the objectives, including at least one case that should fail safely.' },
    ],
    prompts: [
      'Suggest final year project topics in computer science for a university library',
      'Outline Chapter 3 for a design and implementation of an online voting system',
      'Write functional requirements for a student result processing system',
      'Help me document testing for a biometric attendance system',
    ],
    related: [
      { label: 'Computer science final year project ideas', to: '/blog/final-year-project-ideas#computer-science-and-information-technology' },
      { label: 'How to write a final year project', to: '/blog/how-to-write-a-final-year-project' },
      { label: 'How to write Chapter 4 of a final year project', to: '/blog/final-year-project-chapter-4' },
    ],
  },
  engineering: {
    path: '/use-cases/engineering',
    seo: seo(
      'Engineering final year projects',
      'Plan engineering final year projects with a design problem, method, results and a report a supervisor can follow.',
      'engineering final year project, design project, FinalYearNG',
    ),
    eyebrow: 'Engineering',
    title: 'A design problem, a method, and results you can show.',
    description:
      'Engineering projects may be a design, a fabrication, a simulation or a field study. The report still needs a problem, a method and a result that matches the aim.',
    pointsTitle: 'Keep the report tied to the design',
    points: [
      { title: 'Problem and constraints', copy: 'What must the design achieve, and what limits cost, materials, safety or the site impose?' },
      { title: 'Method', copy: 'Calculations, standards, experiments or simulations you will use, named specifically.' },
      { title: 'Results', copy: 'Measurements, drawings or test outcomes presented so a reader can see whether the aim was met.' },
      { title: 'Recommendation', copy: 'What should change in the design, and what a later student should measure that you could not.' },
    ],
    prompts: [
      'Suggest engineering project topics on small-scale water treatment',
      'Outline Chapter 3 methodology for a solar dryer design project',
      'Help me present test results in Chapter 4',
      'Draft recommendations from these design constraints',
    ],
    related: [
      { label: 'Engineering final year project ideas', to: '/blog/final-year-project-ideas#engineering' },
      { label: 'How to write a final year project', to: '/blog/how-to-write-a-final-year-project' },
      { label: 'How to write the methodology chapter', to: '/blog/final-year-project-methodology' },
    ],
  },
  business: {
    path: '/use-cases/business',
    seo: seo(
      'Business and management projects',
      'Plan business, accounting and management final year projects with a clear problem, survey or case method, and recommendations.',
      'business administration project, management final year project, accounting project, FinalYearNG',
    ),
    eyebrow: 'Business and Management',
    title: 'A management problem with evidence and a recommendation.',
    description:
      'Business projects often study a firm, a market or a practice: customer retention, inventory, budgeting, staff performance. The value is the link from evidence to recommendation.',
    pointsTitle: 'What makes the project defensible',
    points: [
      { title: 'A bounded organisation or market', copy: 'Name the setting. “SMEs in Nigeria” is too wide for one undergraduate study unless the scope cuts it down.' },
      { title: 'Questions a manager could answer', copy: 'Objectives about a decision, a practice or a relationship, not a topic label alone.' },
      { title: 'Evidence', copy: 'Questionnaire, interview or records, with a sample you can actually reach.' },
      { title: 'Recommendations', copy: 'Actions for a named audience, each one tied to a finding in Chapter 4.' },
    ],
    prompts: [
      'Suggest business administration project topics on inventory control',
      'Draft research questions for a study of employee motivation in a bank',
      'Outline a questionnaire aligned to these objectives',
      'Write recommendations for management from these findings',
    ],
    related: [
      { label: 'Business administration project ideas', to: '/blog/final-year-project-ideas#business-accounting-and-management' },
      { label: 'How to write a final year project', to: '/blog/how-to-write-a-final-year-project' },
      { label: 'How to write the methodology chapter', to: '/blog/final-year-project-methodology' },
    ],
  },
  sciences: {
    path: '/use-cases/sciences',
    seo: seo(
      'Science final year projects',
      'Plan science final year projects with a testable question, a method, results and a discussion tied to previous studies.',
      'science final year project, laboratory project, research methodology, FinalYearNG',
    ),
    eyebrow: 'Sciences',
    title: 'A question you can test, and results you can explain.',
    description:
      'Science projects need a question that the method can answer. FinalYearNG can help you structure the report. The measurements, specimens and lab notes still have to be yours.',
    pointsTitle: 'Report the study you ran',
    points: [
      { title: 'Question', copy: 'One question or hypothesis that Chapter 4 can accept or fail to support.' },
      { title: 'Materials and method', copy: 'What you used and the procedure, written so another student could follow the steps you actually took.' },
      { title: 'Results', copy: 'Observations and figures first. Interpretation comes after, and it has to match the data.' },
      { title: 'Discussion', copy: 'How the result sits with earlier studies, including results that did not match your expectation.' },
    ],
    prompts: [
      'Help me narrow a microbiology project topic I can finish in one semester',
      'Outline materials and method for a water quality study',
      'Structure Chapter 4 results and discussion for an experiment',
      'State a hypothesis that matches this aim',
    ],
    related: [
      { label: 'Science final year project ideas', to: '/blog/final-year-project-ideas#sciences' },
      { label: 'How to write a final year project', to: '/blog/how-to-write-a-final-year-project' },
      { label: 'How to write the methodology chapter', to: '/blog/final-year-project-methodology' },
    ],
  },
  education: {
    path: '/use-cases/education',
    seo: seo(
      'Education and social science projects',
      'Plan education and social science final year projects with objectives, a survey or interview design, and findings you can discuss.',
      'education project topics, social science final year project, questionnaire, FinalYearNG',
    ),
    eyebrow: 'Education and Social Sciences',
    title: 'Objectives, respondents, and findings that answer them.',
    description:
      'Education and social science projects usually depend on people: students, teachers, parents or a community. The report has to show who you asked, what you asked, and what their answers mean.',
    pointsTitle: 'Stay close to the respondents',
    points: [
      { title: 'Objectives and questions', copy: 'Each research question should be answerable by the instrument you will use.' },
      { title: 'Population and access', copy: 'The school, department or community, and how you will reach them ethically.' },
      { title: 'Instrument', copy: 'Questionnaire or interview items mapped to objectives, in language your respondents understand.' },
      { title: 'Discussion', copy: 'Findings read against Chapter 2, including results that complicate the theory you chose.' },
    ],
    prompts: [
      'Suggest education project topics on reading habits of secondary school students',
      'Draft questionnaire items for these three research questions',
      'Write a significance of the study for parents, teachers and the school',
      'Discuss these survey findings against my literature review',
    ],
    related: [
      { label: 'Education final year project ideas', to: '/blog/final-year-project-ideas#education-and-the-social-sciences' },
      { label: 'How to write a literature review', to: '/blog/how-to-write-a-literature-review' },
      { label: 'How to write a final year project', to: '/blog/how-to-write-a-final-year-project' },
    ],
  },
};

export const SIMPLE_GUIDES = {
  'how-it-works': {
    path: '/how-it-works',
    seo: seo(
      'How it works',
      'See how FinalYearNG takes a project idea through drafting, revision, saving and DOCX or PDF export in three steps.',
      'how FinalYearNG works, final year project assistant, export project, FinalYearNG',
    ),
    eyebrow: 'Resources',
    title: 'From a blank page to an exported project in three steps.',
    description:
      'Tell FinalYearNG about the project, shape the draft in conversation, then save and export the parts you want to keep.',
    secondary: { label: 'Prompt examples', to: '/prompt-examples' },
    stepsEyebrow: 'How it works',
    stepsTitle: 'Three steps. You stay the author.',
    stepsDescription: 'The assistant speeds up structure and revision. Your department’s format and your supervisor’s comments still decide what is finished.',
    steps: [
      { title: 'Tell FinalYearNG about your project', copy: 'Share your department, interest area, supervisor feedback or an existing topic. The more context, the better the output.' },
      { title: 'Generate, refine and iterate', copy: 'Ask for topics, outlines or full chapter drafts. Push back, request changes and shape the writing in your own voice.' },
      { title: 'Save and export your work', copy: 'Keep the pieces you like, continue the conversation anytime and export clean DOCX or PDF files when you are ready.' },
    ],
    related: [
      { label: 'How to write a final year project', to: '/blog/how-to-write-a-final-year-project' },
      { label: 'Final year project topics', to: '/blog/final-year-project-topics' },
      { label: 'FAQ', to: '/faq' },
    ],
  },
  'academic-integrity': {
    path: '/academic-integrity',
    seo: seo(
      'Academic integrity and AI use',
      'How to use an AI writing assistant without breaking academic integrity: authorship, plagiarism, citations, data, AI policies and the defence test.',
      'academic integrity, academic integrity in final year project, AI writing assistant, AI and plagiarism, university AI policy, final year project ethics, citation integrity, FinalYearNG',
    ),
    eyebrow: 'Trust',
    title: 'Academic integrity: use the assistant to think, then submit work you can defend.',
    description:
      'FinalYearNG is an assistant for structure, drafting and revision. It is not a substitute for reading, fieldwork, or your own judgement. Here is how to keep the work yours.',
    secondary: { label: 'Privacy policy', to: '/privacy-policy' },
    paragraphs: [
      'Academic integrity means the work you submit is the work you can account for. Your name goes on the cover, so the problem, the method, the sources and the results have to be things you chose and can explain. A clean paragraph you cannot defend is not a shortcut. In a viva it is a liability, because the panel will ask what you meant by it and which study supports it.',
      'Plagiarism is the most familiar failure: another person’s words or ideas presented as yours. AI tools add a second, less settled failure. Many departments now treat generated text that a student cannot explain as a form of misrepresentation, even when no single sentence was copied from a named source. The rule is not “did a machine touch this page”. The rule is whether the thinking, the reading and the evidence behind the page are yours.',
      'This page sets out the standard FinalYearNG is built around. It does not replace your department’s handbook, your supervisor’s instructions or your university’s misconduct regulations. Where those documents differ from this page, follow them. If your faculty bans AI tools for project writing, do not use the assistant for the project until you have written permission.',
      'The useful distinction is between assistance and substitution. Asking for an outline, a counter-argument, a simpler explanation of a method or a first draft you rewrite is assistance. Submitting an untouched chapter, citing papers you never opened, or inventing questionnaire results is substitution. The first speeds up work you were already doing. The second replaces the work.',
      'Integrity also covers the quieter parts of the project: the reference list, the sample size, the table that appears in Chapter 4, and the screenshots in a design-and-implementation report. A single fabricated figure can undo an otherwise honest project. The same is true of a reference that does not exist, which is why every citation you keep has to be traceable to a document you have actually opened.',
      'Before you submit any section, run the defence test. Cover the page and say aloud what the section argues, which sources support it, and how it connects to your aim. If you can only read the words back, the section is not ready. Rewrite it until the sentence is yours, or remove it and write the section from your notes.',
    ],
    pointsEyebrow: 'Practice',
    pointsTitle: 'What academic integrity asks of you',
    points: [
      {
        title: 'You remain the author',
        copy: 'Edit drafts into your own words and your own argument. Do not submit generated text you have not read carefully. A useful standard is that you should be able to explain every paragraph in a meeting without opening the file.',
      },
      {
        title: 'Sources must be real',
        copy: 'Only cite works you have opened. Ask for APA formatting of details you provide, never for a reference list from memory. Delete any source the assistant guessed, and check that each in-text citation appears in the reference list and nowhere else.',
      },
      {
        title: 'Data must be yours',
        copy: 'Questionnaire results, lab readings, test cases and interview notes come from your own work. Do not ask the tool to invent findings, fill a table, or estimate a sample you did not collect. A fabricated result is misconduct even when the prose around it is honest.',
      },
      {
        title: 'Supervisors set the rules',
        copy: 'If your department restricts AI tools, follow that rule. Departmental format and supervisor feedback override a draft. When you are unsure, ask before you use the tool rather than explaining afterwards.',
      },
      {
        title: 'AI use should be disclosed where required',
        copy: 'Some departments now ask for a short statement describing how AI tools were used. Keep a simple record of the prompts and the drafts that came from them, so you can answer honestly if the question is asked.',
      },
      {
        title: 'Quotation and paraphrase stay distinct',
        copy: 'A direct quotation keeps the author’s exact words, quotation marks and a page number. A paraphrase keeps the idea in your sentence and still carries a citation. Neither becomes yours just because the wording changed.',
      },
      {
        title: 'The reference list is part of the argument',
        copy: 'Every entry should point to something you read for this project. Group sources by theme in Chapter 2, then rebuild the list from those notes. A long list you cannot summarise is not evidence of reading.',
      },
      {
        title: 'Your account holds your drafts',
        copy: 'Conversations and saved content belong to your account. Read the privacy policy for how that data is handled, and export the versions you intend to keep so your own record does not depend on the workspace.',
      },
    ],
    stepsEyebrow: 'Workflow',
    stepsTitle: 'A workflow that keeps the work yours.',
    stepsDescription:
      'Use the assistant at the points where structure is the hard part, then do the thinking and the verification yourself.',
    steps: [
      {
        title: 'Collect your own material first',
        copy: 'Read the papers, gather the requirements, run the tests or organise the notes before you open a chat. The assistant is most useful when it has your evidence to work with, not when it is asked to supply the evidence.',
      },
      {
        title: 'Ask for structure, not a finished chapter',
        copy: 'Request an outline, a list of themes, or the questions a section has to answer. Check that outline against your department’s format and your supervisor’s comments before you ask for prose.',
      },
      {
        title: 'Draft one section at a time',
        copy: 'Work in short sections tied to a single objective. Short drafts are easier to verify, and they keep you from accepting a whole chapter you have not read. Paste your own notes and data into the conversation so the draft stays anchored to real material.',
      },
      {
        title: 'Rewrite in your own voice, then check the sources',
        copy: 'Rewrite sentences until you would say them aloud. For every citation the draft suggests, open the source, confirm the claim, and add the details yourself. Remove anything you cannot verify, including an example that sounds plausible but did not happen.',
      },
      {
        title: 'Test the section against your data and your defence',
        copy: 'Compare every number, table and quotation with your own records. Then explain the section aloud without reading it. If you cannot, rewrite it. Keep the version you can defend and export that one for your supervisor.',
      },
    ],
    promptsEyebrow: 'Prompts',
    promptsTitle: 'Prompts that keep the sources and the data yours',
    prompts: [
      'Outline Chapter 2 themes for this topic, using these five papers I have read',
      'Turn my supervisor’s comment into three questions I should answer in Chapter 3',
      'Rewrite this paragraph in my own words without adding any new claims',
      'Check whether this paragraph matches the aim and objectives I have provided',
      'Explain this statistical test simply so I can describe it in my own method section',
      'List the sections my department expects in a proposal, then I will fill each one',
    ],
    related: [
      { label: 'How to write a final year project', to: '/blog/how-to-write-a-final-year-project' },
      { label: 'APA referencing guide', to: '/blog/apa-referencing-final-year-project' },
      { label: 'How to defend your project', to: '/blog/how-to-defend-your-final-year-project' },
      { label: 'About', to: '/about' },
      { label: 'Privacy policy', to: '/privacy-policy' },
    ],
    ctaTitle: 'Draft with the standard in view.',
    ctaCopy: 'Start from your topic and your sources. Keep the sentences you can explain.',
  },
};

export const MARKETING_SEO = Object.fromEntries(
  [
    ...Object.values(FEATURE_PAGES),
    ...Object.values(USE_CASE_PAGES),
    ...Object.values(SIMPLE_GUIDES),
    {
      path: '/about',
      seo: seo(
        'About',
        'FinalYearNG is an AI workspace for Nigerian undergraduates to plan topics, draft chapters and export final year projects they can defend.',
        'about FinalYearNG, Nigerian students, final year project assistant',
      ),
    },
    {
      path: '/universities',
      seo: seo(
        'Universities',
        'FinalYearNG includes faculties and departments from Nigerian universities so topics and drafts can match your academic context.',
        'Nigerian universities, faculties, departments, FinalYearNG',
      ),
    },
    {
      path: '/faq',
      seo: seo(
        'FAQ',
        'Answers to common questions about FinalYearNG, including pricing, sign-in, export, and how the assistant relates to your supervisor.',
        'FinalYearNG FAQ, final year project assistant, AI supervisor',
      ),
    },
    {
      path: '/prompt-examples',
      seo: seo(
        'Prompt examples',
        'Example prompts Nigerian students use with FinalYearNG for topics, chapters, literature reviews, methodology and APA references.',
        'final year project prompts, AI prompts for project writing, FinalYearNG',
      ),
    },
    {
      path: '/features',
      seo: seo(
        'Features',
        'Chapter drafting, literature review planning, methodology guidance, APA help, and DOCX or PDF export for final year projects.',
        'FinalYearNG features, chapter generator, project export',
      ),
    },
  ].map((page) => [page.path, page.seo]),
);
