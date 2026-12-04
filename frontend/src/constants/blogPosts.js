const a = (to, text) => ({ to, text });

const p = (...parts) => ({ type: 'p', parts });
const h2 = (text) => ({ type: 'h2', text });
const ul = (items) => ({ type: 'ul', items });
const pitch = (...parts) => ({ type: 'pitch', parts });

export const headingId = (text) =>
  text
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const wordsIn = (parts) =>
  parts
    .map((part) => (typeof part === 'string' ? part : part.text))
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

export const readingMinutes = (post) => {
  const words = post.blocks.reduce((count, block) => {
    if (block.parts) return count + wordsIn(block.parts);
    if (block.items) return count + block.items.reduce((total, item) => total + wordsIn(item), 0);
    if (block.text) return count + block.text.trim().split(/\s+/).filter(Boolean).length;
    return count;
  }, 0);
  return Math.max(5, Math.round(words / 200));
};

export const BLOG_POSTS = [
  {
    slug: 'final-year-project-topics',
    kicker: 'Final year project topics',
    title: 'Final year project topics: how to choose one you can finish',
    excerpt:
      'A final year project topic is a question you can answer with the time, access and tools you have. Here is how to pick one a supervisor can approve.',
    date: '2026-11-12',
    modified: '2026-12-03',
    description:
      'How to choose a final year project topic a Nigerian department will accept: scope, access, originality and a title you can defend.',
    keywords:
      'final year project topics, final year project topic, project topics for final year students, Nigerian final year project topics, undergraduate project topic',
    related: ['statement-of-the-problem', 'final-year-project-ideas', 'final-year-project-proposal', 'final-year-student-guide'],
    blocks: [
      p(
        'Students search for a final year project topic the way they search for a title. The title matters, but the topic underneath it matters more. A final year project topic is the problem you will actually study or build, narrow enough to finish in one session and clear enough that a supervisor can see the aim in one sentence. You can ',
        a('/final-year-project-topics', 'browse final year project topics'),
        ' by faculty and department, then narrow one until it fits your own access.',
      ),
      p(
        'A broad interest is not a topic yet. “Cybersecurity”, “inventory management” and “reading habits” are fields. A topic names the setting, the people or system, and the gap. “Design and implementation of a hostel allocation system for a university” is a topic. “A study of inventory control practices in selected pharmacies in Enugu” is a topic. Both can fail if you cannot reach the users, the records or the lab.',
      ),
      h2('What a department usually wants from a topic'),
      p(
        'Nigerian undergraduate projects are judged on whether the work is researchable, relevant to the department, and possible before the deadline. Originality at this level rarely means a theory nobody has heard of. It means a problem, a place, or a method that your own chapter can own.',
      ),
      ul([
        ['The problem is specific. A reader can tell what is wrong, missing or inefficient.'],
        ['The setting is named. A faculty, a firm, a school, a process or a system, not “Nigeria” as a whole.'],
        ['You can get the data or build the system. Access you do not have is not a topic.'],
        ['The aim can be checked later. Chapter 5 should be able to say whether you met it.'],
        ['The department recognises the method. A survey in a computing department, or a mobile app in a pure accounting department, needs a supervisor who will accept it.'],
      ]),
      h2('Narrow the interest before you write the title'),
      p(
        'Start with the course you were strongest in, or the problem you have watched for two years: result checking, clinic queues, unpaid invoices, a lab experiment that never had local data. Write the interest in five words. Then add who it affects and where. Then cut anything you cannot measure, interview or implement.',
      ),
      p(
        'A useful test is one sentence with one verb: this project will examine, design or explain one thing, for one group, in one place. If the sentence needs “and also”, the topic is still two projects. ',
        a('/blog/statement-of-the-problem', 'How to write a statement of the problem'),
        ' is where that sentence becomes an aim.',
      ),
      h2('Titles that sound finished and topics that are not'),
      p(
        'Long titles do not make a weak topic strong. “Design and implementation of an advanced AI-powered intelligent…” often hides a system the student has not scoped. Supervisors notice when the objectives cannot be tested later. ',
        a('/blog/final-year-project-chapter-4', 'How to write Chapter 4 of a final year project'),
        ' is where those objectives have to show up as tables or tests. Prefer a plain title that matches the aim. You can refine the wording after the proposal is approved. ',
        a('/blog/final-year-project-proposal', 'How to write a final year project proposal'),
        ' is where that wording gets tested.',
      ),
      h2('Compare three topics, then keep one'),
      p('Before the meeting, put three candidate topics in a table you can talk through. For each one, write:'),
      ul([
        ['The aim, in one sentence.'],
        ['The method: survey, case study, experiment, or design and implementation.'],
        ['Who or what you need access to, and whether you already have it.'],
        ['The risk: a topic that depends on a company that has not replied is a risk.'],
        ['Why it belongs in your department, not a neighbouring one.'],
      ]),
      p(
        'Drop the topic that needs permission you cannot get. Drop the one you cannot explain without reading a script. Keep the one you could start this week. That is the final year project topic worth taking to a supervisor. If you want a wider list of starting points by faculty, read ',
        a('/blog/final-year-project-ideas', 'final year project ideas for Nigerian students'),
        '.',
      ),
      pitch(
        'FinalYearNG is built for this decision. Tell it your university, faculty and department and it suggests final year project topics you can narrow, reject or keep. You stay the author: open an account, generate a shortlist, then draft the aim and objectives for the topic you can defend. ',
        a('/signup', 'Create a free account'),
        ' and start from your department, or see ',
        a('/how-it-works', 'how the workspace moves from a topic to an exported draft'),
        '.',
      ),
    ],
  },
  {
    slug: 'final-year-student-guide',
    kicker: 'Final year student',
    title: 'A final year student’s guide to the project year',
    excerpt:
      'The project year is a sequence of decisions, not one document written in March. Here is what a final year student should settle early.',
    date: '2026-11-18',
    modified: '2026-12-03',
    description:
      'A practical guide for every final year student: topic approval, supervisor meetings, chapter order, and how to keep the project moving.',
    keywords:
      'final year student, final year students, final year project guide, undergraduate final year, Nigerian final year student project',
    related: ['how-to-defend-your-final-year-project', 'final-year-project-topics', 'how-to-write-a-final-year-project', 'final-year-project-proposal'],
    blocks: [
      p(
        'A final year student is not only writing a report. You are choosing a problem, getting it approved, collecting evidence or building something, and then explaining it in the format your department marks. The students who finish calmly are rarely the ones who write fastest in the last month. They are the ones who made the early decisions while there was still time to change them.',
      ),
      p(
        'If you are a final year student searching for where to begin, begin with the constraint, not the prose. How many weeks are left before the proposal deadline? Will your supervisor read a full chapter or only an outline? Do you need respondents, a lab, or a system you can demo? Those answers decide which ',
        a('/blog/final-year-project-topics', 'final year project topic'),
        ' is realistic.',
      ),
      h2('What the year actually asks of you'),
      ul([
        ['A topic the department recognises, written as an aim you can check later.'],
        ['A supervisor’s approval, often through a short proposal rather than a finished chapter.'],
        ['A method you will really use: questionnaire, interviews, experiment, or design and implementation.'],
        ['Evidence that is yours: responses, readings, requirements, screenshots, test cases.'],
        ['A report in the five-chapter shape most Nigerian universities expect, plus the preliminary pages your handbook lists.'],
        [
          'A defence you can prepare for. The ',
          a('/blog/how-to-defend-your-final-year-project', 'how to defend your final year project'),
          ' covers the questions a panel usually asks.',
        ],
      ]),
      p(
        'None of that is optional because a draft looks complete. ',
        a('/academic-integrity', 'You remain the author'),
        '. A final year student who cannot explain a paragraph should not submit it.',
      ),
      h2('A timeline that still works if meetings slip'),
      p(
        'Put the department’s dates on a page first: proposal, seminar, first draft, final submission, defence. Then work backwards. Topic and proposal should be done before you draft Chapter 2. Literature and method should be stable before you collect data or build. Results come from that work, not from a template. The conclusion is last because it has to follow the findings.',
      ),
      p(
        'Leave a week you do not plan to write. Supervisor comments, a late questionnaire, a failed test, or a missing preliminary page will use it. A final year student who schedules every day as a writing day has no room for the feedback that actually changes the grade.',
      ),
      h2('What to take to the first meeting'),
      p('Do not arrive with “I don’t know what to do.” Arrive with two or three options and a preference. For the one you prefer, bring:'),
      ul([
        ['A working title and a one-sentence aim.'],
        ['Two or three objectives.'],
        ['The method you think fits, and why the alternative is worse.'],
        ['Where the data or the users will come from.'],
        ['One question you want the supervisor to decide, not ten.'],
      ]),
      p(
        'Write the answer down before you leave. The next meeting should start from that note, not from memory. If you need the shape of the document you will eventually submit, the ',
        a('/blog/how-to-write-a-final-year-project', 'how to write a final year project'),
        ' follows the order most departments mark.',
      ),
      h2('Where final year students lose weeks'),
      p(
        'The usual stalls are a topic that is still a field, a literature review that is a stack of summaries, a questionnaire written before the objectives, and a Chapter 4 that describes a system that was never tested. Each one is a decision that was postponed. Fix the decision, then write. Changing a topic in the last month is how a final year student ends up defending work they do not believe.',
      ),
      p(
        'Read the department handbook once, early. Preliminary pages, citation style, font and chapter titles differ. ',
        a('/universities', 'FinalYearNG lists Nigerian universities'),
        ' so your account can store faculty and department, but the handbook from your own department is still the rule for submission.',
      ),
      pitch(
        'FinalYearNG is the place to work between supervisor meetings. A final year student can ask for topic options, an outline, or a revision of one section, save the parts worth keeping, and export a DOCX or PDF when a draft is ready for review. It is free to use for now. ',
        a('/signup', 'Sign up'),
        ', then read ',
        a('/faq', 'the common questions'),
        ' if you want to know what the assistant will and will not do.',
      ),
    ],
  },
  {
    slug: 'how-to-write-a-final-year-project',
    kicker: 'Final year project',
    title: 'How to write a final year project from Chapter 1 to Chapter 5',
    excerpt:
      'How to write a final year project in the five-chapter order Nigerian departments mark, from the proposal and introduction through the literature review, methodology, results and conclusion.',
    date: '2026-11-24',
    modified: '2026-12-03',
    description:
      'How to write a final year project from Chapter 1 to Chapter 5: topic, proposal, literature review, methodology, results, conclusion, references and the mistakes that get a report sent back.',
    keywords:
      'how to write a final year project, final year project, final year project chapters, chapter 1 to chapter 5, how to write chapter 1, Nigerian university project',
    related: ['final-year-project-proposal', 'how-to-write-a-literature-review', 'final-year-project-methodology', 'final-year-project-chapter-4'],
    blocks: [
      p(
        'How to write a final year project is a sequence of decisions, then a report that shows those decisions in order. Nigerian universities usually expect five chapters. Chapter 1 says what you set out to do. Chapter 2 says what is already known. Chapter 3 says how you did the work. Chapter 4 says what you found or built. Chapter 5 says what that means. A final year project feels impossible when those jobs are mixed together: a conclusion written before the findings, a questionnaire printed before the objectives, or a literature review that never reaches the gap.',
      ),
      p(
        'This page is the full order. Each chapter below says what to put in it, what a supervisor usually sends back, and where to read the longer guide for that chapter. Use it as the plan even if you draft sentences out of order. Do not freeze Chapter 1 until the topic is approved, and do not write the conclusion before you have results.',
      ),
      p('The chapters, in the order a marker reads them:'),
      ul([
        [a('#chapter-1-say-what-the-project-is', 'How to write Chapter 1, the introduction')],
        [a('#chapter-2-review-what-is-known-then-name-the-gap', 'How to write the literature review')],
        [a('#chapter-3-describe-a-method-you-will-carry-out', 'How to write the methodology chapter')],
        [a('#chapter-4-show-the-work', 'How to write Chapter 4, results and discussion')],
        [a('#chapter-5-close-only-what-you-opened', 'How to write Chapter 5, the summary and conclusion')],
      ]),
      h2('What the department is actually marking'),
      p(
        'A final year project is one argument with evidence. The department is not marking how many pages you reached, or how many tools you named. It is marking whether a reader can move from the problem to the method to the findings without meeting a second project on the way. The handbook from your own department still decides the details: preliminary pages, citation style, font, chapter titles, and whether a computing project must include a user manual. Read that handbook once, early, and keep it next to the draft.',
      ),
      p(
        'Most faculties still want the same spine. An introduction that narrows. A review that ends in a gap. A method you can carry out before submission. Results that answer the objectives. A conclusion that does not invent a new claim. Around that spine sit the preliminary pages, the references, and an oral defence. The ',
        a('/blog/final-year-student-guide', 'final year student guide'),
        ' is the calendar around this writing. This page is the document itself.',
      ),
      p(
        'Two kinds of project use that spine differently, and both are common. A survey, case study, experiment or interview study collects evidence from people, records or a lab, then analyses it. A design-and-implementation project, usual in computer science and in parts of engineering, studies an existing process, builds something, and tests it against requirements. The chapter titles can look the same. The contents of Chapter 3 and Chapter 4 do not. Write the version your department supervises. A mobile app submitted to an accounting department, or a questionnaire submitted as the whole of a software project, comes back unless a supervisor has already agreed to that method.',
      ),
      h2('Choose a topic you can finish'),
      p(
        'Writing starts before Chapter 1. A final year project topic is a problem you can study or build with the time, access and tools you have. “Cybersecurity”, “inventory management” and “reading habits” are fields. A topic names the setting, the people or the system, and the gap. “Design and implementation of a hostel allocation system for one university” is a topic. “Inventory control practices in five pharmacies in one city” is a topic. Both fail if you cannot reach the users, the records or the lab.',
      ),
      p(
        'Put three candidates on a page before the first meeting. For each one, write the aim in a sentence, the method, the access you already have, and the reason it belongs in your department. Drop the one that needs a letter nobody has answered. Drop the one you cannot explain without reading a script. Keep the one you could start this week. The ',
        a('/blog/final-year-project-topics', 'guide to choosing a final year project topic'),
        ' goes through that comparison. If you still need starting points by faculty, the ',
        a('/blog/final-year-project-ideas', 'final year project ideas'),
        ' page is organised by computing, engineering, business, education and the sciences. Treat those as directions, then narrow them until the place and the people are real.',
      ),
      p(
        'A useful test is one sentence with one verb: this project will examine, design, compare or evaluate one thing, for one group, in one place. If the sentence needs “and also”, you still have two projects. Long titles do not repair that. Supervisors notice when the objectives cannot be tested later in Chapter 4. Prefer a plain title that matches the aim. You can adjust the wording after approval.',
      ),
      h2('Get the proposal approved before the chapters harden'),
      p(
        'The proposal is the short argument that the topic is worth doing and possible to finish. It is not a miniature copy of all five chapters. Most seminars want a working title, a background that narrows into the setting, a statement of the problem, one aim, a few objectives, the method, the scope, and who can use the result. Some departments add a brief literature note and a timeline. Follow the seminar template if one exists.',
      ),
      p(
        'Write the proposal after you have compared topics, not before. A polished proposal about a population you cannot reach will still be sent back. The usual reasons are a topic that is still a field, objectives that say “to know” or “to understand” with no evidence attached, a method that needs records you have not asked for, and a title copied from the internet with nothing different in your setting. When a comment says “narrow this”, cut the second city, the second population, or the feature you will not build. Send the revised aim on its own so the supervisor can see that you heard the comment. ',
        a('/blog/final-year-project-proposal', 'How to write a final year project proposal'),
        ' covers those sections and the reasons proposals return.',
      ),
      p(
        'Approval is permission to proceed. It is not a draft of the report. Keep the approved proposal in the same folder as your outlines. When a later chapter drifts, that document is what was agreed. A student who files the proposal and then writes a different project has a hard defence, because the panel will hold the report to the aim they already saw.',
      ),
      h2('Preliminary pages, written around the chapters'),
      p(
        'The preliminary pages come before Chapter 1 and they are part of what the department checks at submission. The usual set is the title page, declaration, certification, dedication, acknowledgement, abstract, table of contents, and the lists of tables and figures if you used them. Names, matriculation number, department and the month of submission have to match the faculty sample. A beautiful Chapter 4 does not excuse a title page from another school.',
      ),
      p(
        'Write the abstract last. It is one tight account of the finished project: the problem, the aim, the method, the main finding, and the conclusion, usually in a single paragraph of a few hundred words. It should not contain a recommendation that Chapter 4 never measured, and it should not read like a second introduction. If the abstract and Chapter 5 disagree, the abstract is the one to fix, because the abstract is a summary of the work you did.',
      ),
      p(
        'Build the table of contents from the headings you actually used, after the chapters have stopped moving. Update the list of tables when you add or renumber a result. Page numbers shift when you insert a preliminary page, so generate the contents from the file you will submit, not from an earlier export. Dedication and acknowledgement can be short. They are not the place to introduce the research problem.',
      ),
      h2('Chapter 1: say what the project is'),
      p(
        'Chapter 1 introduces the study so a reader can understand the problem, the aim and the boundary without reading the rest of the project. Departments usually expect a background of the study, a statement of the problem, an aim and objectives, research questions or hypotheses, the significance of the study, the scope, and a definition of terms. Some handbooks add a short organisation of the study that simply names what each later chapter will do. Write that paragraph after the other chapters exist, so it describes the report you submitted.',
      ),
      p(
        'Background should narrow. Start from the setting a reader needs, then come down to the place, process or group you will actually study. Three pages on the history of computers, or on education in Nigeria since independence, do not introduce a hostel allocation system or a reading-habit study in one school. Each paragraph should get closer to the problem. If a paragraph could sit in any project in the department, it is still too wide.',
      ),
      p(
        'The statement of the problem is the gap, not the solution. It has three moves: what should be happening, what is actually happening, and who bears the cost. “Students in the department wait three weeks for a result complaint to be resolved” is a problem. “This project will develop an app” is an aim that has arrived too early. Putting the solution inside the problem hides whether the problem was real. ',
        a('/blog/statement-of-the-problem', 'How to write a statement of the problem'),
        ', together with the aim, objectives and research questions, is the page to use before this chapter is shown to a supervisor.',
      ),
      p(
        'The aim restates the problem as the single thing the project will do. Use one verb that matches the method: to examine, to determine, to design and implement, or to evaluate. An aim with two unrelated verbs is often two projects. Specific objectives break that aim into three to five steps that Chapter 4 or Chapter 5 can answer one by one. Each objective should start with a verb you can evidence: identify, determine, examine, design, compare, evaluate. “To know” and “to understand” give the marker nothing to look for. Tasks such as “to review literature” and “to distribute questionnaires” belong in the method, not in the objectives.',
      ),
      p(
        'Research questions, where the department asks for them, should match the objectives in the same order and with the same variables. A question that adds a new variable adds a new study. Hypotheses, where a department wants them, are those questions in a testable form. Do not add a hypothesis you have no analysis for. Significance names who can use the result: a department, a firm, a school, teachers, or a later student. Scope says what you will not cover. That boundary is what makes the project finishable. Definition of terms gives the operational meaning of the words you will use, not a dictionary pasted in full.',
      ),
      p(
        'Before you leave Chapter 1, read the problem aloud and point at each objective with the evidence you will have: a table, a theme, a measurement, or a test case. If you cannot name the evidence, the objective is not ready. Chapter 5 will have to answer these objectives one by one. Changing them in Chapter 4 means the earlier chapters were about a different project.',
      ),
      h2('Chapter 2: review what is known, then name the gap'),
      p(
        'A literature review proves you know the conversation your project is joining. It is not a queue of article summaries, and it is not a stack of definitions copied from the first website that ranked for the term. Nigerian departments usually expect concepts, a theoretical framework, an empirical review, and a gap. Write it after the aim is stable. If the objectives change, the themes change with them.',
      ),
      p(
        'Start with three to five themes a reader needs before the aim makes sense. A hostel allocation project might need allocation rules, the cost of the manual process, and related systems in universities. A study of reading habits might need reading frequency, support at home, and practice in school. Each theme becomes a section. File each source under a theme. A paper that fits none of them is either a new theme or a paper you do not need. Search the university library, Google Scholar, and the reference lists of two recent projects in your department. Prefer journal articles, textbooks and official reports. Note the author, year, setting, method and one finding before you write a sentence of the chapter.',
      ),
      p(
        'The theoretical framework is a choice, not a decoration. Pick a theory that can explain the problem. Technology acceptance is a poor frame for a project that never asks whether anyone will adopt anything. Systems theory is a poor frame if you never say which part of the system you are studying. One paragraph should name the theory, the author associated with it, and the link to your objectives. If you cannot write that paragraph, you do not have a framework yet. A theory that appears in a heading and never again is one of the first things a supervisor marks.',
      ),
      p(
        'The empirical review groups previous studies by what was studied, where, with what method, and what was found. Compare findings. A chapter in which every paragraph starts with a new author, and never sets one result next to another, is a bibliography in prose. Then write the gap from those studies, not from a slogan. “Few studies have been done in Nigeria” is too wide, and it is often untrue. A usable gap names what the studies you reviewed did not cover: a department, a city, a process, a method, or a group you can actually reach. That gap has to be the same gap as the problem in Chapter 1. If they disagree, fix one of them before you continue.',
      ),
      p(
        'Cite only work you have opened. A reference you cannot summarise in your own words should not be in the chapter. ',
        a('/blog/how-to-write-a-literature-review', 'How to write a literature review'),
        ' walks through themes, the framework and the gap in more detail. When a section is stable, format the citations you supplied. ',
        a('/blog/apa-referencing-final-year-project', 'APA referencing for a final year project'),
        ' is the pattern most departments expect. Check the handbook, because a few faculties still want footnotes. Do not invent a source to fill a paragraph. A polished citation of a paper you never read is an integrity problem, not a formatting win.',
      ),
      h2('Chapter 3: describe a method you will carry out'),
      p(
        'Chapter 3 says how you will answer the aim. A good methodology is specific enough that another student in the department could follow the steps, and modest enough that you can finish them before submission. The chapter fails when it describes a survey you will not distribute, a statistic you cannot compute, or a system you will not build. Lock the method after the objectives. Each objective needs evidence. If an objective has no design, sample, instrument or test attached to it, change the objective or change the method.',
      ),
      p(
        'Name the research design in one paragraph and say why it fits. Survey, case study, experiment, correlational study, and design-and-implementation are the designs supervisors see most often. “Descriptive survey” is a design. “Qualitative and quantitative” is not a design until you say which questions are counted and which are interpreted. One design is enough for an undergraduate project. Say which obvious alternative you rejected, and why. A second design is usually a second project.',
      ),
      p(
        'A survey, education, management or social science project then has to include the area of the study, the population, the sample and sampling technique, the instrument, validity and reliability in the form the department asks for, and the method of data analysis. Name the school, faculty, city or firm. “Nigeria” is not an area of study for one undergraduate. Give the population a number if you can get one. Say how many people you will include and how they will be chosen. Convenience sampling is acceptable when you say why a random sample was impossible. Map every questionnaire or interview item to a research question, and do not let an item invent a new objective. If the department expects a supervisor to check the instrument, say so. Choose the analysis before you collect anything: frequencies, a comparison, themes, or a test you know how to compute. Do not name SPSS, a t-test, or regression if you will calculate a different figure by hand.',
      ),
      p(
        'A computing or engineering project still has a method. Describe the existing process, how you gathered requirements, the tools you will actually use, and how you will test that each objective was met. A use-case list, a data dictionary and a short test table do more work than a chapter of diagrams you will not follow. Include at least one test that should fail, such as a wrong password or an out-of-range measurement. The result you can show in the defence has to be made possible by this chapter. If you cannot reach the users you named, the topic is what should change, not the sample size typed into the chapter.',
      ),
      p(
        'Read ',
        a('/blog/final-year-project-methodology', 'how to write the methodology chapter'),
        ' before you freeze a design or print a questionnaire. Compare two workable options if you are unsure, then draft only the one your supervisor accepts. Chapter 4 can only present what this chapter promised.',
      ),
      h2('Chapter 4: show the work'),
      p(
        'Chapter 4 is the chapter a panel opens when they want to know whether you did the work. It presents results and discusses them. For a survey, that means the responses. For a system you built, it means the implementation and the tests. For a lab project, it means the measurements. A Chapter 4 written before the data or the system exists is a template, and supervisors can tell. Follow the method you already froze. If Chapter 3 promised percentages, show percentages. If it promised test cases, show test cases. Do not introduce a new analysis because a classmate used one.',
      ),
      p(
        'Give each objective or research question its own section, in the same order as Chapter 1. Start with who responded or what was tested, so the reader knows what the numbers refer to. Then the table or the figure. Then two or three sentences that say what it shows, without typing every cell out again. Number tables and figures and refer to them in the sentence before they appear. Use the same labels as the questionnaire or the requirements. Report the response rate. Fifty copies returned out of two hundred is a result, and it limits what you can claim. Put raw working in an appendix if the department wants it. The chapter keeps the summary.',
      ),
      p(
        'Presentation says what you found. Discussion says what it means next to Chapter 2. For each major result, say whether it agrees with a study you reviewed, disagrees, or cannot be compared because the setting is different. Name the author and year of work you read. A discussion that never mentions the literature is a results dump. A discussion that cites papers missing from Chapter 2 means the review was finished too early. Claim only what the data supports. “Most respondents agreed” can be true. “This proves the system will work in every Nigerian university” is not, if you surveyed one department.',
      ),
      p(
        'If you built a system, describe what was implemented against the requirements, then show that it works. Screenshots of a login page do not answer an objective about generating a report. For each objective, include the requirement, the screen or output, and a test: the input, the expected result, and the actual result. Include one case that should fail. Say what you did not build, so the scope in Chapter 1 still matches the demo. A template dashboard with no data from the organisation you named is visible in the defence.',
      ),
      p(
        'Check the sample size, the headings and the percentages before you call the chapter done. Figures that do not add up, a sample that changed between Chapter 3 and Chapter 4, and a recommendation the results never measured are the mistakes that make the oral defence harder. ',
        a('/blog/final-year-project-chapter-4', 'How to write Chapter 4 of a final year project'),
        ' separates the survey case from the system you built. When the findings are stable, Chapter 5 is a short chapter. It should not be the place you analyse the data for the first time.',
      ),
      h2('Chapter 5: close only what you opened'),
      p(
        'Chapter 5 summarises, concludes and recommends. It should be short when the earlier chapters were honest. The summary restates the problem, the method and the main findings. It is not a second copy of Chapter 1, and it should not introduce a result that Chapter 4 did not present. A reader who skipped to the end should still be able to see what you studied and what you found.',
      ),
      p(
        'The conclusion answers the aim. The cleanest way is one short conclusion for each objective, in the same order, saying what the evidence showed. If an objective was not met, say so. A conclusion that claims success the tables do not support is the paragraph a panel will read aloud. Do not add a new variable here. If the finding surprised you, the surprise belongs in the discussion in Chapter 4, and the conclusion only records what you now accept.',
      ),
      p(
        'Recommendations are actions that follow from the findings, aimed at a specific person or organisation: the department, the firm, the school, the developer who maintains the system. Each recommendation should point back to a result. A policy you did not measure is not a recommendation, it is a wish. Then state the contribution in a few sentences: what this project adds in this setting, at undergraduate scale. Close with suggestions for further study. Those are the questions you left out on purpose, which a later student could take up. They should sit outside your scope, not inside an objective you quietly dropped.',
      ),
      p(
        'Read Chapter 5 against Chapter 1 before you bind the report. The objectives in the introduction and the conclusions at the end should be the same list. If you changed an objective during the work, change it in both places, and check that Chapter 3 and Chapter 4 still match. A summary and conclusion that describes a different project from the proposal is how students lose marks they had already earned.',
      ),
      h2('References, formatting, and the order to write in'),
      p(
        'The reference list is every work you cited, and nothing you did not cite. Most Nigerian departments want APA: author and year in the text, and a reference list at the end rather than footnotes. Format entries from details you have, including the author, year, title and source. If a DOI, volume or publisher is missing, leave a note to yourself and look it up. Do not guess a page number. When you delete a paragraph, delete its citations from the list if they appear nowhere else. Read the list once against the handbook sample before submission.',
      ),
      p(
        'The order of the printed chapters is not the best order to draft them. A workable order is: topic, proposal, aim and objectives, literature notes, method, then the data collection or the build, then Chapter 4, then Chapter 5, then a revision of Chapter 1 so the background and scope match what you actually did, then the abstract, then the preliminary pages and the contents. Students who write Chapter 1 as finished prose in week one often spend week eight defending a problem they no longer have. Keep Chapter 1 in outline until the findings exist.',
      ),
      p(
        'Formatting is part of the submission, not a favour to the typist. Use the heading levels, line spacing, font and margin in the handbook. Number tables and figures consistently. Put questionnaire copies, interview guides, code listings or extra calculations in the appendix the department named. When a chapter reads as one document, export it and read the file, not the chat window. ',
        a('/features/export', 'DOCX and PDF export'),
        ' is for that handoff. Read the exported file against the handbook once more before you send it. Page numbers, a missing certification page, and a reference list in a different style from the in-text citations are ordinary reasons a project office turns a report back on submission day.',
      ),
      h2('A timeline that still works when meetings slip'),
      p(
        'Put the department’s dates on a page first: proposal, seminar, first draft, final submission, defence. Then work backwards. The topic and the proposal should be finished before you draft Chapter 2 in full. The literature and the method should be stable before you collect data or start building. Results come from that work. The conclusion is last because it has to follow the findings. The abstract is last of all.',
      ),
      p(
        'A rough shape for a session, which you should compress or stretch to the real calendar, looks like this. Weeks one and two: three topics, one preference, a meeting. Weeks three and four: the proposal and the objectives, revised once. The next few weeks: literature notes and the method, including the instrument or the requirements. The middle of the session: data collection or the build, while Chapter 2 is being corrected. Then Chapter 4 as soon as the evidence exists, then Chapter 5, then the revision of Chapter 1, the abstract and the preliminary pages. Leave a week you do not plan to write. Supervisor comments, a late questionnaire, a failed test, or a missing preliminary page will use it.',
      ),
      p(
        'Take something decidable to each meeting. The first meeting wants two or three topics and a preference. The next wants the aim, the objectives and the method. Later meetings want one chapter, or one comment from last time that you have already addressed. Write the answer down before you leave. The following meeting should start from that note. A final year student who schedules every day as a writing day has no room for the feedback that actually changes the grade.',
      ),
      h2('Mistakes that get the project sent back'),
      p(
        'The same faults appear in seminars across departments. They are decisions that were postponed, then written up as if they had been made.',
      ),
      ul([
        ['The topic is still a field. No place, no group, and no system a reader can picture.'],
        ['The problem states the solution. The app, the policy or the product appears before anyone has said what is wrong.'],
        ['The objectives cannot be observed, or they do not add up to the aim.'],
        ['Chapter 2 is a line of summaries, the theory is never used, or the gap introduces a new topic.'],
        ['Chapter 3 describes a method, a sample or a test the student will not carry out.'],
        ['Chapter 4 has tables that do not add up, screenshots with no test, or a discussion that never returns to the literature.'],
        ['Chapter 5 recommends a policy the results never measured, or concludes on an objective the introduction does not contain.'],
        ['Citations point to papers that were not opened, or the reference list does not match the citations in the text.'],
        ['The preliminary pages, the font or the chapter titles follow a sample from a different department.'],
      ]),
      p(
        'If a supervisor marks one of these, fix the decision first and then the paragraph. Adding adjectives to a wide topic, or adding pages to a thin review, does not answer the comment. Cut what you will not study. Align the objective, the method and the table. Then show the revised piece on its own, so the change is easy to see.',
      ),
      h2('From the report to the defence'),
      p(
        'The oral defence asks whether you understand the report with your name on it. Panels ask why you chose the topic, what the aim and the first objective each do, why you rejected the other method, how you chose the sample, which table answers which objective, and what you left for the next student. For a built system they ask you to show the feature that meets an objective, and a case that correctly fails. You cannot prepare those answers from a document you have not read since you exported it.',
      ),
      p(
        'Prepare a spoken answer of two or three sentences for each of those questions, from your own chapters. Know the page numbers of the objectives, the sample size and the main table. If you do not know a figure, say what you did instead of inventing one in the room. The ',
        a('/blog/how-to-defend-your-final-year-project', 'guide to defending a final year project'),
        ' lists the questions and how to handle the hour before. The defence is easier when the chapters agree. A problem, a method and a set of results that describe the same project give you something true to say.',
      ),
      p(
        'You remain the author of every sentence in the file you submit. An outline, a revised paragraph or a formatted reference can speed the work. A paragraph you cannot explain, a source you did not open, and a result you did not collect should not survive into that file. If your department restricts writing tools, follow that rule. The handbook and your supervisor still outrank a draft.',
      ),
      pitch(
        'You can draft this final year project in FinalYearNG one section at a time: an outline, a revision of the paragraph a supervisor marked, then a saved version you export and read. Start with the chapter you are stuck on, and delete any sentence you cannot defend. ',
        a('/signup', 'Create a free account'),
        ' and work from your approved topic, or read ',
        a('/academic-integrity', 'how to use the assistant and stay the author'),
        '.',
      ),
    ],
  },
  {
    slug: 'final-year-project-ideas',
    kicker: 'Final year project ideas',
    title: 'Final year project ideas Nigerian students can actually complete',
    excerpt:
      'Ideas only help if they fit your department and your access. These directions are starting points for a final year project, not titles to copy.',
    date: '2026-11-28',
    modified: '2026-12-03',
    description:
      'Final year project ideas for Nigerian students in computing, engineering, business, sciences, education and the social sciences.',
    keywords:
      'final year project ideas, final year project topics, computer science project topics, business administration project topics, education project topics, Nigerian students',
    related: ['final-year-project-methodology', 'final-year-project-topics', 'how-to-write-a-final-year-project', 'final-year-student-guide'],
    blocks: [
      p(
        'A list of final year project ideas is useful when it helps you see a problem you can reach. It is useless when you copy a title from another school and discover in Chapter 3 that you have no respondents, no lab and no system to build. Use the directions below to find a shape. Then narrow it the way the ',
        a('/blog/final-year-project-topics', 'how to choose a final year project topic'),
        ' describes, until the idea belongs to your department and your access.',
      ),
      h2('Computer science and information technology'),
      p(
        'Computing projects are often a design and implementation: attendance, results, hostel allocation, library circulation, clinic records, a departmental portal. The final year project still needs a real user, requirements you gathered, and tests that show the objectives were met. ',
        a('/blog/how-to-write-a-final-year-project', 'how to write a final year project'),
        ' still applies: the report fails when it describes features that were never built.',
      ),
      ul([
        ['A result or course-registration problem inside one department, with the registrar’s process described first.'],
        ['A library or hostel process you have used, rebuilt so the current delay is visible in the requirements.'],
        ['An attendance or clearance workflow, including one case that should be rejected.'],
        ['A small information system for a clinic, school office or cooperative you can actually visit.'],
      ]),
      h2('Engineering'),
      p(
        'Engineering ideas should carry a constraint: cost, material, safety, site or a measurement you can take. A solar dryer, a small water-treatment step, a traffic or power problem on a named site, a fabrication with test results. ',
        a('/blog/final-year-project-chapter-4', 'how to write Chapter 4 of a final year project'),
        ' is where that result has to be shown. The title’s ambition is not the defence.',
      ),
      h2('Business, accounting and management'),
      p(
        'Look at one decision a manager has to make: stockouts, customer retention, budgeting, staff lateness, mobile banking use among a group you can survey. “SMEs in Nigeria” is too wide. “Inventory control practices in five pharmacies in one city” can be finished. Tie every recommendation to a finding, and describe the evidence in ',
        a('/blog/final-year-project-methodology', 'how to write the methodology chapter'),
        '.',
      ),
      h2('Education and the social sciences'),
      p(
        'These final year project ideas live with people: reading habits in one school, teaching methods in one subject, parental involvement, social media use and study time, a community practice you can ask about ethically. Map every questionnaire item to a research question before you print copies. ',
        a('/blog/statement-of-the-problem', 'How to write a statement of the problem'),
        ' keeps the objectives and the respondents on the same question.',
      ),
      h2('Sciences'),
      p(
        'Pick a question the method can answer in the time you have. Water quality at named points, a microbiology question you can culture with the materials your lab has, a comparison you can measure twice. ',
        a('/blog/final-year-project-methodology', 'How to write the methodology chapter'),
        ' is where you record that procedure. The data still have to be yours.',
      ),
      h2('Turn an idea into a topic you can propose'),
      p(
        'Choose one direction. Name the place. Write the aim. List what you need that you do not have yet, and decide this week whether you can get it. If you cannot, pick the next idea. Three serious options are better than thirty titles. When one survives, write it up as a ',
        a('/blog/final-year-project-proposal', 'final year project proposal'),
        ', then follow ',
        a('/blog/how-to-write-a-final-year-project', 'how to write a final year project'),
        ' chapter by chapter.',
      ),
      pitch(
        'FinalYearNG can generate final year project ideas against your faculty and department, then help you turn the one you keep into objectives and a chapter outline. The point of the shortlist is the topic you can finish, not the longest list. ',
        a('/signup', 'Create an account'),
        ' and compare a few ideas in chat, or read ',
        a('/how-it-works', 'how a topic becomes a draft you can export'),
        '.',
      ),
    ],
  },
  {
    slug: 'final-year-project-proposal',
    kicker: 'Project proposal',
    title: 'How to write a final year project proposal that gets approved',
    excerpt:
      'The proposal is the short argument that your final year project topic is worth doing and possible to finish. This is what to put in it.',
    date: '2026-12-03',
    modified: '2026-12-03',
    description:
      'How to write a final year project proposal: title, problem, objectives, method and the reasons supervisors send topics back.',
    keywords:
      'final year project proposal, project proposal, final year project topic approval, undergraduate research proposal, final year project',
    related: ['statement-of-the-problem', 'final-year-project-topics', 'how-to-write-a-final-year-project', 'final-year-student-guide'],
    blocks: [
      p(
        'A final year project proposal is the document that asks for permission to spend the year on one topic. It is shorter than the project and more decisive. Supervisors use it to see whether the problem is real, whether the aim is single, and whether the method can be finished before submission. A polished proposal about a topic you cannot access will still be sent back.',
      ),
      p(
        'Write it after you have compared topics, not before. The ',
        a('/blog/final-year-project-topics', 'guide to choosing a final year project topic'),
        ' is the step that makes the proposal easier to defend in the seminar.',
      ),
      h2('What to include'),
      ul([
        ['Working title. Plain enough that the aim is visible. You can adjust the wording later.'],
        ['Background, in a few paragraphs that narrow into the setting. Do not review the entire field.'],
        ['Statement of the problem. What is wrong or missing, without pretending you have already solved it.'],
        [
          'Aim and objectives. One aim. Objectives a later chapter can confirm or fail to confirm. The ',
          a('/blog/statement-of-the-problem', 'statement of the problem'),
          ' is where those three stay tied together.',
        ],
        ['Research questions, if your department uses them. They should match the objectives, not add a new study.'],
        ['Method. Design, who or what you will study, and how you will analyse or test.'],
        ['Scope. What you will not cover. This is what makes the project finishable.'],
        ['Expected contribution. Who can use the result: a department, a firm, a school, a later student.'],
      ]),
      p(
        'Some departments also want a brief literature note and a timeline. Follow the seminar template if one exists. If it does not, the sections above are enough for a supervisor to say yes or no. When the proposal is approved, those same sections become the spine of the introduction in ',
        a('/blog/how-to-write-a-final-year-project', 'how to write a final year project'),
        '.',
      ),
      h2('Reasons a proposal is rejected'),
      ul([
        ['The topic is a field. “Impact of social media” with no group and no place.'],
        ['The objectives cannot be observed. Words like “to know” and “to understand” with no evidence attached.'],
        ['The method needs people, records or equipment you have not asked for.'],
        ['The project belongs in another department, and nobody has agreed to supervise that crossover.'],
        ['The work is a copy of a title from the internet, and the proposal cannot say what is different in your setting.'],
      ]),
      p(
        'If a comment says “narrow this”, do not add adjectives. Cut the second population, the second city, or the feature you will not build. Then send the revised aim only, so the supervisor can see that you heard the comment.',
      ),
      h2('After approval, start the project you proposed'),
      p(
        'Approval is not a draft of the report. It is permission to proceed. Move into the literature with the objectives in front of you, so Chapter 2 serves the gap you claimed. Lock the method with ',
        a('/blog/final-year-project-methodology', 'how to write the methodology chapter'),
        ' before you print a questionnaire or start coding. The full writing order is in ',
        a('/blog/how-to-write-a-final-year-project', 'how to write a final year project'),
        '.',
      ),
      p(
        'Keep the approved proposal in the same place as your outlines. When a later chapter drifts, the proposal is the document that reminds you what was agreed. A ',
        a('/blog/final-year-student-guide', 'final year student'),
        ' who treats the proposal as finished paperwork, and then writes a different project, has a hard defence.',
      ),
      pitch(
        'You can outline the proposal in FinalYearNG from the topic you have already chosen: problem, objectives, method and scope, one section at a time. Edit it into your own words before the seminar. ',
        a('/signup', 'Sign up to draft the proposal'),
        ', or look at ',
        a('/features/chapter-drafting', 'chapter drafting'),
        ' for what happens after the topic is approved. ',
        a('/academic-integrity', 'Academic integrity'),
        ' still applies to a two-page proposal: if you cannot explain a sentence, take it out.',
      ),
    ],
  },
  {
    slug: 'how-to-write-a-literature-review',
    kicker: 'Literature review',
    title: 'How to write a literature review for a final year project',
    excerpt:
      'A literature review shows what is already known and the gap your project answers. Here is a Chapter 2 structure Nigerian departments accept.',
    date: '2026-12-03',
    modified: '2026-12-03',
    description:
      'How to write a literature review for a final year project: themes, a theoretical framework, empirical studies and a research gap you can defend.',
    keywords:
      'how to write a literature review, literature review, chapter 2 literature review, theoretical framework, research gap, empirical review, final year project literature review',
    related: ['how-to-write-a-final-year-project', 'apa-referencing-final-year-project', 'statement-of-the-problem'],
    blocks: [
      p(
        'A literature review is the chapter that proves you know the conversation your final year project is joining. Nigerian departments usually place it in Chapter 2, after the introduction and before the method. Students lose weeks when they treat it as a queue of article summaries. A supervisor is looking for themes, a theory you will actually use, and a gap that matches the ',
        a('/blog/statement-of-the-problem', 'statement of the problem'),
        ' you already wrote.',
      ),
      p(
        'Write the review after the aim is stable. If the objectives change, the themes change with them. The full chapter order is in ',
        a('/blog/how-to-write-a-final-year-project', 'how to write a final year project'),
        '. This page is only Chapter 2.',
      ),
      h2('What a literature review has to do'),
      ul([
        ['Define the concepts in your topic the way researchers use them, not as a dictionary list.'],
        ['Choose one theoretical framework and say how it explains your problem.'],
        ['Group previous studies by theme: what was studied, where, with what method, and what was found.'],
        ['Name the gap those studies left, in the place or population your project can reach.'],
        ['Cite work you have opened. A reference you cannot summarise in your own words should not be in the chapter.'],
      ]),
      h2('Start with themes, not with the first PDF you downloaded'),
      p(
        'List three to five themes that a reader needs before they can understand your aim. A hostel allocation project might need allocation rules, the cost of manual processes, and related systems in universities. A study of reading habits might need reading frequency, home support, and school practice. Each theme becomes a section. Sources are filed under a theme. A paper that fits none of them is either a new theme or a paper you do not need.',
      ),
      p(
        'Search your university library, Google Scholar and the reference lists of two recent projects in your department. Prefer journal articles, textbooks and official reports over blog posts. Note the author, year, setting, method and one finding before you write a sentence. ',
        a('/blog/how-to-write-a-final-year-project', 'How to write a final year project'),
        ' is easier once those notes exist, because the review then has a place in the five chapters. The ',
        a('/features/literature-review', 'literature review planner'),
        ' can group the notes. It cannot read the papers for you.',
      ),
      h2('A theoretical framework is a choice'),
      p(
        'Pick a theory that can explain the problem, not the most famous name in the field. Technology acceptance is a poor frame for a project that never asks users whether they will adopt anything. Systems theory is a poor frame if you never say which part of the system you are studying. One paragraph should state the theory, the author associated with it, and the link to your objectives. If you cannot write that paragraph, you do not have a framework yet.',
      ),
      h2('Write the research gap from the studies'),
      p(
        'The gap is the last section, and it is the one the seminar will test. It should follow the empirical review. “Few studies have been done in Nigeria” is too wide, and it is often untrue. A usable gap names what the studies you reviewed did not cover: a department, a city, a process, a method, or a group you can actually reach. That gap should be the same gap as the problem in Chapter 1. If they disagree, fix one of them before you continue.',
      ),
      h2('What gets a literature review sent back'),
      ul([
        ['Every paragraph starts with a new author and never compares one finding with another.'],
        ['Definitions are copied from the first website that ranked for the term.'],
        ['The theory is named in the heading and never used again.'],
        ['Citations point to papers you have not read, or to sources the assistant invented.'],
        ['The gap introduces a new topic that your objectives do not mention.'],
      ]),
      p(
        'When a section is stable, format the citations you supplied. ',
        a('/blog/apa-referencing-final-year-project', 'APA referencing for a final year project'),
        ' is the pattern most departments expect. Check the handbook, because a few faculties still want footnotes.',
      ),
      pitch(
        'You can plan the literature review in FinalYearNG from the themes and the sources you already have: a section outline, a gap paragraph, then a draft you edit. Delete any citation you cannot explain. ',
        a('/signup', 'Create a free account'),
        ' and start from your objectives, or read ',
        a('/academic-integrity', 'what the workspace will not invent for you'),
        '.',
      ),
    ],
  },
  {
    slug: 'final-year-project-methodology',
    kicker: 'Research methodology',
    title: 'How to write the methodology chapter of a final year project',
    excerpt:
      'Chapter 3 should describe a method you will really carry out. This is how to choose a design, a sample and an analysis a supervisor can accept.',
    date: '2026-12-03',
    modified: '2026-12-03',
    description:
      'How to write Chapter 3 research methodology for a final year project: research design, population, sampling, questionnaire and data analysis.',
    keywords:
      'research methodology, chapter 3 methodology, research design, sampling technique, data collection, questionnaire, final year project methodology',
    related: ['statement-of-the-problem', 'final-year-project-chapter-4', 'how-to-write-a-final-year-project'],
    blocks: [
      p(
        'Research methodology is the chapter that says how you will answer the aim. In most Nigerian universities it is Chapter 3. A good methodology is specific enough that another student could repeat the steps, and modest enough that you can finish them before submission. The chapter fails when it describes a survey you will not distribute or a system you will not build.',
      ),
      p(
        'Lock the method after the objectives, not before. Each objective needs evidence. If an objective has no design, sample, instrument or test attached to it, either change the objective or change the method. The ',
        a('/blog/statement-of-the-problem', 'aim and objectives'),
        ' are the checklist for this chapter.',
      ),
      h2('Name the research design in one paragraph'),
      p(
        'Say what the design is and why it fits the aim. Survey, case study, experiment, correlational study, and design-and-implementation are the designs supervisors see most often. “Descriptive survey” is a design. “Qualitative and quantitative” is not, until you say which questions are counted and which are interpreted. One design is enough for an undergraduate project. A second design is a second project.',
      ),
      h2('What a survey or education project has to include'),
      ul([
        ['Research design, and the reason you rejected the obvious alternative.'],
        ['Area of the study. A school, a faculty, a city, or a firm, not the whole country.'],
        ['Population. Who could have been included, with a number if you can get one.'],
        ['Sample and sampling technique. How many, and how they were chosen. Convenience sampling is acceptable when you say why a random sample was impossible.'],
        ['Instrument. Questionnaire, interview guide, or observation schedule, and how each item maps to a research question.'],
        ['Validity and reliability, in the form your department asks for. A supervisor’s check is a common undergraduate version.'],
        ['Method of data analysis. Percentages, mean, themes, or a test you know how to compute. Do not name SPSS if you will calculate the figures by hand.'],
      ]),
      p(
        'Write the questionnaire from the research questions. One question in the instrument should not invent a new objective. If you cannot reach the population, the ',
        a('/blog/final-year-project-topics', 'final year project topic'),
        ' is the thing to change, not the sample size in the chapter.',
      ),
      h2('What a computing or engineering project has to include'),
      p(
        'Design-and-implementation projects still have a method. Describe the existing process, how you gathered requirements, the tools you will use, and how you will test that each objective was met. A use-case list, a data dictionary, and a short test table do more work than a chapter of component diagrams. ',
        a('/blog/final-year-project-ideas#computer-science-and-information-technology', 'Computer science final year project ideas'),
        ' and ',
        a('/blog/final-year-project-ideas#engineering', 'engineering final year project ideas'),
        ' are still marked on a result you can show, which this chapter has to make possible.',
      ),
      h2('Match the analysis to the data you will have'),
      p(
        'Choose the analysis before you collect anything. Frequencies answer “how many”. A comparison answers “which group differs”. Themes answer “what people said”. A test case answers “does this feature meet the requirement”. Chapter 4 can only present what this paragraph promised. If the analysis needs a statistic you have not been taught, pick a simpler one and say why it is enough for the objective.',
      ),
      p(
        a('/blog/how-to-write-a-final-year-project', 'How to write a final year project'),
        ' shows where this chapter sits beside the others. ',
        a('/features/methodology', 'Methodology guidance'),
        ' can compare two designs. Your supervisor decides which one stands. When the method is approved, the next writing job is ',
        a('/blog/final-year-project-chapter-4', 'how to write Chapter 4 of a final year project'),
        ', and it should use only the data this chapter described.',
      ),
      pitch(
        'You can draft the methodology in FinalYearNG from the aim you have already chosen: design, population, instrument and analysis, one section at a time. Keep the version your supervisor accepts, and do not describe a step you will skip. ',
        a('/signup', 'Sign up'),
        ' and compare two designs before the next meeting, or see ',
        a('/prompt-examples', 'prompts other students use for Chapter 3'),
        '.',
      ),
    ],
  },
  {
    slug: 'statement-of-the-problem',
    kicker: 'Problem statement',
    title: 'How to write a statement of the problem, aim and objectives',
    excerpt:
      'The statement of the problem is the gap your project will answer. The aim, objectives and research questions have to follow it.',
    date: '2026-12-03',
    modified: '2026-12-03',
    description:
      'How to write a statement of the problem for a final year project, plus an aim, specific objectives and research questions a supervisor can approve.',
    keywords:
      'statement of the problem, problem statement, research aim, research objectives, research questions, final year project chapter 1, specific objectives',
    related: ['final-year-project-proposal', 'final-year-project-topics', 'final-year-project-methodology'],
    blocks: [
      p(
        'The statement of the problem is the part of Chapter 1 that says what is wrong, missing or inefficient, and for whom. It is not the solution, and it is not a history of the field. Supervisors read it to see whether the rest of the project has a single job. If the problem is vague, the objectives multiply, and ',
        a('/blog/final-year-project-proposal', 'how to write a final year project proposal'),
        ' comes back with the topic.',
      ),
      p(
        'Write it after you have narrowed the topic and before you draft the literature review. A problem you cannot locate in a place, a process or a group of people is still a field. The ',
        a('/blog/final-year-project-topics', 'guide to choosing a final year project topic'),
        ' is the step that makes this page possible.',
      ),
      h2('A problem statement has three moves'),
      ul([
        ['The ideal or the expected state. What should be happening in this setting.'],
        ['The actual state. What you have observed, been told, or can point to in a record, a queue, a failure or a missing tool.'],
        ['The consequence. Who is affected, and why it is worth an undergraduate project rather than a complaint.'],
      ]),
      p(
        'Keep it to a few paragraphs. Name the setting. “Students in the department of computer science at a named university wait three weeks for result complaints to be resolved” is a problem. “Education in Nigeria is poor” is a slogan. Do not write “this project will develop an app” inside the problem. That sentence belongs in the aim, and only after the problem is clear. Putting the solution first hides whether the problem was real.',
      ),
      h2('One aim, then objectives that can be checked'),
      p(
        'The aim restates the problem as the single thing the project will do: to examine, to determine, to design and implement, or to evaluate. Use one verb that matches the method. “To examine the relationship” needs data that can show a relationship. “To design and implement” needs a system and a test. An aim with two verbs joined by “and” is often two projects.',
      ),
      p(
        'Specific objectives break the aim into steps Chapter 4 or Chapter 5 can answer one by one. Three to five is the usual range. Each objective should start with a verb you can evidence: identify, determine, examine, design, compare, evaluate. “To know” and “to understand” give the marker nothing to look for. If you remove an objective and the aim still stands, that objective was a task, not a part of the study. Tasks such as “to review literature” and “to distribute questionnaires” belong in the method, not in the objectives.',
      ),
      h2('Research questions must match the objectives'),
      p(
        'If your department asks for research questions, write one for each objective, in the same order, using the same variables. A question that adds a new variable adds a new study. Hypotheses, where a department wants them, are the same questions in a testable form. Do not add a hypothesis you have no analysis for. ',
        a('/blog/how-to-write-a-final-year-project#chapter-1-say-what-the-project-is', 'how to write Chapter 1 of a final year project'),
        ' is where these sections sit next to the background, significance and scope.',
      ),
      h2('A short test before you show a supervisor'),
      ul([
        ['Read the problem aloud. Can a classmate say what is wrong, and where?'],
        ['Cover the aim and read the objectives. Do they add up to the aim and nothing else?'],
        ['Point at each objective and name the evidence: a table, a theme, a test case, a measurement.'],
        ['Check the scope. Anything you will not study should be outside the objectives.'],
        ['Check the department. A computing aim that is only a survey, or an accounting aim that is only an app, needs a supervisor who has agreed to that method.'],
      ]),
      p(
        'When the four pieces agree, they can go into the proposal and later into the introduction unchanged. Changing the problem in Chapter 4 means the earlier chapters were about a different project. ',
        a('/blog/final-year-project-methodology', 'How to write the methodology chapter'),
        ' is the next place those objectives should appear.',
      ),
      pitch(
        'FinalYearNG can help you draft a problem statement, an aim and objectives from a topic you have already narrowed, then tighten them after a supervisor comment. You still have to recognise the problem as one you can study. ',
        a('/signup', 'Sign up to draft Chapter 1'),
        ', or see ',
        a('/features/chapter-drafting', 'how chapter drafting is meant to be edited'),
        '.',
      ),
    ],
  },
  {
    slug: 'final-year-project-chapter-4',
    kicker: 'Results and discussion',
    title: 'How to write Chapter 4 of a final year project',
    excerpt:
      'Chapter 4 is where the project becomes evidence. Present the results, then discuss them against the objectives and the literature.',
    date: '2026-12-03',
    modified: '2026-12-03',
    description:
      'How to write Chapter 4 of a final year project: data analysis, presentation of results, discussion of findings, and testing for a system you built.',
    keywords:
      'chapter 4 final year project, data analysis and presentation, presentation of results, discussion of findings, data analysis, final year project results',
    related: ['final-year-project-methodology', 'how-to-write-a-final-year-project', 'how-to-defend-your-final-year-project'],
    blocks: [
      p(
        'Chapter 4 is the chapter a panel opens when they want to know whether you did the work. It presents results and discusses them. For a survey, that means the responses. For a system you built, it means the implementation and the tests. For a lab project, it means the measurements. A Chapter 4 written before the data exists is a template, and supervisors can tell.',
      ),
      p(
        'Follow the method you already froze in ',
        a('/blog/final-year-project-methodology', 'how to write the methodology chapter'),
        '. If that chapter promised percentages, Chapter 4 shows percentages. If it promised test cases, Chapter 4 shows test cases. Do not introduce a new analysis because a classmate used one.',
      ),
      h2('Present results in the order of the objectives'),
      p(
        'Give each research question or objective its own section. Start with who responded or what was tested, so the reader knows what the numbers refer to. Then the table or the figure. Then two or three sentences that say what the table shows, without repeating every cell aloud. A table that is also typed out in full is why chapters become long without becoming clearer.',
      ),
      ul([
        ['Number tables and figures, and refer to them in the sentence before they appear.'],
        ['Use the same labels as the questionnaire or the requirements. Do not rename a variable in the discussion.'],
        ['Report the response rate. Fifty copies returned out of two hundred is a result, and it limits what you can claim.'],
        ['Put raw working in an appendix if the department wants it. The chapter keeps the summary.'],
      ]),
      h2('Discuss the findings against the literature'),
      p(
        'Presentation says what you found. Discussion says what it means next to Chapter 2. For each major result, say whether it agrees with a study you reviewed, disagrees, or cannot be compared because the setting is different. Quote the author and year of work you read. A discussion that never mentions the literature is a results dump. A discussion that cites papers missing from Chapter 2 means the review was finished too early.',
      ),
      p(
        'Claim only what the data supports. “Most respondents agreed” can be true. “This proves the system will work in every Nigerian university” is not, if you surveyed one department. The conclusion belongs in ',
        a('/blog/how-to-write-a-final-year-project#chapter-5-close-only-what-you-opened', 'how to write the summary and conclusion'),
        ', and it should not add a claim this chapter did not show.',
      ),
      h2('If you built a system'),
      p(
        'Describe what was implemented against the requirements, then show that it works. Screenshots of a login page do not answer an objective about generating a report. For each objective, include the requirement, the screen or output, and a test: the input, the expected result, and the actual result. Include one case that should fail, such as a wrong password or a duplicate registration. Say what you did not build, so the scope in Chapter 1 still matches the demo.',
      ),
      h2('Mistakes that make the defence harder'),
      ul([
        ['Tables copied from a spreadsheet that still have the wrong project’s headings.'],
        ['A discussion that recommends a policy the results never measured.'],
        ['Percentages that do not add up, or a sample size that changed between Chapter 3 and Chapter 4.'],
        ['Screenshots of a template dashboard with no data from the organisation you named.'],
        ['No link back to the objectives, so the reader cannot tell which result answers which question.'],
      ]),
      p(
        'When the findings are stable, the conclusion is a short chapter that answers each objective and stops. You will be asked about these tables in the ',
        a('/blog/how-to-defend-your-final-year-project', 'how to defend your final year project'),
        '. If you cannot explain a figure without reading it off the slide, take it out before you bind the report.',
      ),
      pitch(
        'You can draft the commentary around results you already have: paste a table or a list of test outcomes and ask for a discussion paragraph tied to one objective. Check every number against your own sheet before you keep the paragraph. ',
        a('/signup', 'Sign up'),
        ' and work one objective at a time, then ',
        a('/features/export', 'export the chapter'),
        ' when it is ready for your supervisor.',
      ),
    ],
  },
  {
    slug: 'apa-referencing-final-year-project',
    kicker: 'APA referencing',
    title: 'APA referencing for a final year project',
    excerpt:
      'Most Nigerian departments expect APA for in-text citations and the reference list. Cite what you read, and leave out any source you cannot open.',
    date: '2026-12-03',
    modified: '2026-12-03',
    description:
      'APA referencing for a final year project: in-text citations, reference list entries for journals and books, and how to handle a missing detail.',
    keywords:
      'APA referencing, APA citation, APA 7th edition, in-text citation, reference list, final year project references, bibliography',
    related: ['how-to-write-a-literature-review', 'how-to-write-a-final-year-project', 'final-year-student-guide'],
    blocks: [
      p(
        'APA referencing is the author–date system most Nigerian universities ask for in a final year project. A citation in the sentence points to a full entry in the reference list, and that entry points to something you read. The format matters because a marker checks it. The source matters more. A perfect reference to a paper you never opened is still a problem. ',
        a('/blog/how-to-defend-your-final-year-project', 'How to defend your final year project'),
        ' is where that problem shows up, when you are asked what the author found.',
      ),
      p(
        'Confirm the edition in your department handbook. APA 7th edition is the version students are usually told to use. A faculty sample overrules a general guide when they differ on small points such as spacing. ',
        a('/academic-integrity', 'You remain responsible'),
        ' for every name in the list.',
      ),
      h2('In-text citations'),
      p(
        'The first time you use an idea from a source, name the author and the year. A narrative citation reads: Okonkwo (2019) found that manual result checking delayed complaints. A parenthetical citation reads: Manual result checking delayed complaints (Okonkwo, 2019). Two authors are both named. Three or more become the first author followed by “et al.” Page numbers belong with a direct quotation, which you should use rarely. Paraphrase, and keep the citation.',
      ),
      ul([
        ['One author: (Adeyemi, 2021).'],
        ['Two authors: (Adeyemi & Bello, 2021).'],
        ['Three or more: (Adeyemi et al., 2021).'],
        ['A group author: (National Universities Commission, 2023).'],
        ['Two works in one parenthesis, in alphabetical order: (Adeyemi, 2021; Okonkwo, 2019).'],
      ]),
      p(
        'Do not cite a source you saw only inside another student’s project. Find the original, or cite the project you actually read and say so. “As cited in” is a last resort when the original is genuinely unavailable, and some supervisors reject it.',
      ),
      h2('The reference list'),
      p(
        'The reference list comes after Chapter 5 and before the appendices, unless the handbook says otherwise. Title it References. Every in-text citation appears once. Every entry is cited in the text. Order the list alphabetically by the first author’s surname. A journal article needs the author, year, article title, journal name, volume, issue if there is one, page range, and a DOI if one exists. A book needs the author, year, title, and publisher. A web page needs the author, date, title, site name, and URL, plus the date you retrieved it only when the content is likely to change.',
      ),
      p(
        'Missing details should stay missing. If you do not have the volume, do not invent one. If a website has no date, APA allows “n.d.”, and you should be ready to explain why that source was still worth using. ',
        a('/features/apa-referencing', 'APA formatting in the workspace'),
        ' can shape an entry from the details you paste. It should not fill gaps with guesses.',
      ),
      h2('Where referencing goes wrong in a project'),
      ul([
        ['The literature review cites twenty papers and the reference list has twelve of them.'],
        ['The same article appears as a journal in Chapter 2 and as a website in the list.'],
        ['Authors’ names are spelled differently in the text and the list.'],
        ['A quotation has no page, or a paraphrase is close enough that it is still the author’s sentences.'],
        ['The list was generated from titles you never downloaded.'],
      ]),
      p(
        'Build the list while you follow ',
        a('/blog/how-to-write-a-literature-review', 'how to write a literature review'),
        ', not the night before binding. When you delete a paragraph, delete its citations from the list if they appear nowhere else. Read the list once against the handbook sample before you ',
        a('/features/export', 'export the draft'),
        '.',
      ),
      pitch(
        'Paste an author, year, title and source into FinalYearNG and ask for the APA form, then check it against your department sample. Bring your own sources. ',
        a('/signup', 'Create an account'),
        ' if you want that check beside the chapter you are drafting. If a sentence has no source you can open, take the sentence out.',
      ),
    ],
  },
  {
    slug: 'how-to-defend-your-final-year-project',
    kicker: 'Project defence',
    title: 'How to defend your final year project',
    excerpt:
      'The defence is a conversation about work you did. Prepare the slides, the likely questions, and answers that come from your own chapters.',
    date: '2026-12-03',
    modified: '2026-12-03',
    description:
      'How to defend a final year project: oral defence questions, slides, and how to explain your problem, method, results and limitations.',
    keywords:
      'how to defend a final year project, final year project defence, final year project defense, oral defence, project defense questions, project viva',
    related: ['final-year-project-chapter-4', 'statement-of-the-problem', 'final-year-student-guide'],
    blocks: [
      p(
        'The final year project defence is a short oral exam. A panel has read, or will skim, your report, and they ask you to explain the problem, the method, the findings and the choices you made. Students who memorise a script struggle as soon as the first question leaves the script. Students who can walk from the aim to one table usually pass the conversation, even when the writing was ordinary.',
      ),
      p(
        'Start preparing when Chapter 4 is drafted, not the night before. You need the approved ',
        a('/blog/statement-of-the-problem', 'problem, aim and objectives'),
        ', the method you actually used, and the results you can point to. The ',
        a('/blog/final-year-student-guide', 'project-year guide'),
        ' is the timeline. This page is the room itself.',
      ),
      h2('What the panel is trying to find out'),
      ul([
        ['Did you choose the topic, or can you only read the title?'],
        ['Is the problem real in the place you named?'],
        ['Does the method match the objectives, and did you carry it out?'],
        ['Can you explain one result without looking at the page?'],
        ['Do you know the limit of what you can claim?'],
        ['Are the citations yours? Expect at least one question about a source in Chapter 2.'],
      ]),
      h2('Slides that follow the report'),
      p(
        'Ten to fifteen slides are enough for the time most departments allow. Use the report’s order: title, problem, aim and objectives, a glimpse of the gap, method, two or three results, conclusion, and one limitation. Put a table or a screenshot on the results slides, not a paragraph copied from Chapter 4. The slide is a prompt. You are the explanation. If a diagram is too small to read from a bench, it should not be on the slide.',
      ),
      p(
        'Know the page numbers of the objectives, the sample size, and the main table. Panels ask you to turn to them. A report you have not opened since you exported it is a difficult report to defend. Read the file you submitted, including the preliminary pages.',
      ),
      h2('Questions that come up often'),
      p(
        'Prepare a spoken answer, not an essay, for each of these. Two or three sentences is the right length. Then stop and let them ask the next one.',
      ),
      ul([
        ['Why this topic, and why this department?'],
        ['What is the difference between your aim and your first objective?'],
        ['Why this research design, and why not the alternative you rejected in Chapter 3?'],
        ['How did you choose the sample, and what would change if the response rate had been lower?'],
        ['Explain this table. Which objective does it answer?'],
        ['Which finding disagreed with the literature, and why might that be?'],
        ['What did you not study, and what should the next student do?'],
        ['For a built system: show the feature that meets objective two, and show a case that correctly fails.'],
      ]),
      p(
        'If you do not know, say what you did instead of inventing a statistic. “That test was outside the scope, so I reported frequencies against the objectives” is an acceptable answer. A number you created in the room is not. The same rule applies to citations. If you cannot remember a paper, say which theme it sat in and offer to check the reference list, rather than describing a finding you do not remember.',
      ),
      h2('The hour before'),
      p(
        'Reread the problem statement, the objectives and the discussion. Check that the slides use the same sample size as Chapter 3 and Chapter 4. Charge the laptop, and carry the report. Dress the way your department has already told the set to dress. In the room, answer the person who asked, then look back at the panel. When you are corrected on a real mistake, agree and say what you would change. Arguing about a typo costs more than the typo.',
      ),
      p(
        'The defence is easier when the chapters agree with each other. A problem, a method and a ',
        a('/blog/final-year-project-chapter-4', 'set of results'),
        ' that describe the same project give you something true to say. That is the whole preparation.',
      ),
      pitch(
        'You can rehearse in FinalYearNG by asking for likely defence questions from your own aim and objectives, then answering them in your own words before you check the suggestion. Keep the answers that match the report. ',
        a('/signup', 'Sign up'),
        ' and practise from the chapters you can already explain, or read ',
        a('/faq', 'what the assistant will not do for you'),
        '.',
      ),
    ],
  },
];

const pageSeo = (title, description, keywords, extra = {}) => ({
  title: `${title} | FinalYearNG`,
  description,
  keywords,
  index: true,
  ...extra,
});

export const BLOG_SEO = {
  '/blog': pageSeo(
    'Final year project guides',
    'Guides for final year students on project topics, literature reviews, research methodology, Chapter 4, APA referencing and the oral defence.',
    'final year project, literature review, research methodology, statement of the problem, chapter 4, APA referencing, final year project defence, FinalYearNG',
    { ogType: 'website' },
  ),
  ...Object.fromEntries(
    BLOG_POSTS.map((post) => [
      `/blog/${post.slug}`,
      pageSeo(post.title, post.description, post.keywords, {
        ogType: 'article',
        published: post.date,
        modified: post.modified,
      }),
    ]),
  ),
};

export const getBlogPost = (slug) => BLOG_POSTS.find((post) => post.slug === slug);
