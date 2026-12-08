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
    modified: '2026-12-08',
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
      h2('Where to find topics that are already close to approval'),
      p(
        'You do not have to invent a topic from nothing. The safest starting points are places where a problem has already been noticed by someone other than you.',
      ),
      ul([
        ['Your department’s project archive. Read the titles from the last three years, then change the setting, the population or the method. A different department, city or process can make an old problem new again.'],
        ['Your industrial attachment or workplace. A queue, a spreadsheet, a manual register or a complaint you watched is a problem with a real setting attached.'],
        ['Course assignments and laboratory work. A method you have already used is a method you can describe in Chapter 3 without guessing.'],
        ['Published reports and public data. National Bureau of Statistics releases, ministry reports, WHO and World Bank data can name a problem and give you a baseline.'],
        ['Everyday processes on campus. Registration, clearance, hostel allocation, result checking, library lending. You already know where the delay is.'],
      ]),
      p(
        'A topic drawn from your own experience is easier to defend, because you can describe the process without notes and you already know who to ask for access.',
      ),
      h2('How to tell a topic is too broad'),
      p(
        'Broad topics fail in a predictable way. The problem statement becomes a slogan, the objectives multiply, and Chapter 3 promises a sample nobody can reach. These are the warning signs:',
      ),
      ul([
        ['The aim needs the word “and” to hold two projects together.'],
        ['The population is a state, a country or “Nigerian students” rather than a named group in a named place.'],
        ['The setting is missing, so the reader cannot tell where the study happens.'],
        ['You need two designs, two instruments or two systems to answer the objectives.'],
        ['There are more than five specific objectives, or two objectives say almost the same thing.'],
        ['You cannot name a single person, office or record that would give you the first piece of data.'],
      ]),
      p(
        'Narrow with one cut at a time: a place, a population, a time period, a process or a single variable. Then write the cut into the scope, so the reader knows what you deliberately left out. ',
        a('/blog/statement-of-the-problem', 'How to write a statement of the problem'),
        ' is where that boundary becomes an argument.',
      ),
      h2('What to ask your department before you commit'),
      ul([
        ['Which research designs the department accepts for your programme, especially for design-and-implementation work.'],
        ['Whether a proposal template, page limit or seminar format exists, and where to get the current version.'],
        ['Whether you need an introductory letter or ethics approval before collecting data.'],
        ['How supervisors are allocated, and whether you may approach a lecturer directly.'],
        ['Whether a crossover topic with another department is allowed, and who must approve it.'],
        ['The dates for proposal submission, seminar, first draft and final binding.'],
      ]),
      p(
        'Ask the coordinator once, early, and write the answers down. Most of the confusion that delays a project is administrative information that was available before the first chapter was written.',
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
    modified: '2026-12-08',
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
      h2('Questions to settle in the first month'),
      ul([
        ['What is the final submission date, and what exactly has to be submitted on that date: bound copies, a PDF, a plagiarism check?'],
        ['Which chapter does the supervisor want to see first, and in what form?'],
        ['Does the department have a template for the proposal, preliminary pages and chapter headings?'],
        ['Do I need respondents, a laboratory, a firm’s permission or an introductory letter? How long does each take to arrange?'],
        ['Which research designs does this department accept for my programme?'],
        ['What did the previous set get sent back for? That list is a free list of mistakes to avoid.'],
      ]),
      p(
        'Write the answers on one page and keep it beside the timeline. Most of the panic in a project year comes from discovering an administrative requirement in the last month, not from the writing itself.',
      ),
      h2('How to work with a supervisor who is hard to reach'),
      p(
        'Supervisors are carrying teaching, marking and their own research. The students who get useful feedback are usually the ones who make feedback cheap to give. That means arriving with a decision to make, not a chapter to read.',
      ),
      ul([
        ['Send one page, not the whole chapter. A one-page aim, outline or problem statement gets a reply far more often than forty pages.'],
        ['State the decision you need in the first line. “Should I keep the survey design or switch to a case study?” is answerable. “Please review” is not.'],
        ['Number your questions, and keep them to three. A long list gets one answer, usually the easiest question.'],
        ['Bring the previous comments with the revision, so the supervisor can see what changed without rereading everything.'],
        ['Keep a dated log of every meeting and message. It protects you when instructions change.'],
        ['After a meeting, send a two-line summary of what was agreed. It takes a minute and prevents a term of confusion.'],
      ]),
      p(
        'Silence is not approval. If you have not heard back, send the single decision again with a deadline, and copy the coordinator only if the department’s process requires it. Waiting quietly is how weeks disappear.',
      ),
      h2('What to keep in one project folder'),
      ul([
        ['The approved proposal and any signed approval page.'],
        ['The department handbook and the current template.'],
        ['Every source you have opened, saved with the citation details, plus your notes on the finding you will use.'],
        ['Raw data: questionnaire sheets, the spreadsheet, lab readings, interview notes and test cases.'],
        ['Supervisor comments, with dates, in one document.'],
        ['Exported drafts, numbered, so you can return to the version your supervisor approved.'],
      ]),
      p(
        'Back the folder up in two places, and name files with a date and a version rather than “final” and “final2”. When the panel asks for the version that was submitted, you want to find it in seconds.',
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
    modified: '2026-12-08',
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
      h2('How to judge an idea in ten minutes'),
      p(
        'Most weak ideas fail for a reason you can find before you write a proposal. Score each candidate on five questions, and be honest about the ones you cannot answer yet.',
      ),
      ul([
        ['Can you name the people, records or site? “Students in Nigeria” is still a field. A department, a firm, a school or a clinic is a setting.'],
        ['Can you reach them before the deadline? A queue you can observe this week beats an organisation that has not replied to your letter.'],
        ['Does the method fit your department? A survey in a computing department, or a build in an accounting department, needs a supervisor who has agreed to that crossover.'],
        ['Can you show a result? A percentage, a theme, a measurement or a test case. If nothing can be shown, Chapter 4 has nothing to present.'],
        ['Is it one project? If the idea needs two populations, two designs or two systems, it is two projects. Split it or drop half.'],
      ]),
      p(
        'If an idea fails two of those questions, drop it now rather than in Chapter 3. Keeping a weak idea because the title sounds impressive is how students lose a semester.',
      ),
      h2('Sort ideas by the evidence you can collect'),
      p(
        'A better way to choose is to start from the evidence, not the title. The same field can become a survey, a build, an experiment or a document study, and the method decides how much of the year the project will take.',
      ),
      ul([
        ['Build and test. Attendance, results, booking, inventory, a departmental portal. Needs requirements you gathered, a build you can finish, and test cases that show each objective was met.'],
        ['Survey. Staff, students, customers or teachers in one named place. Needs a sample you can actually reach and a questionnaire mapped to the research questions.'],
        ['Experiment or laboratory work. Water, soil, food, materials or a comparison you can measure twice, using equipment your lab already has.'],
        ['Design and fabrication. A device with named constraints, calculations, and test results that show whether it worked.'],
        ['Document or case study. Policy, records or a firm’s process, where you have permission to read the documents and quote from them.'],
      ]),
      p(
        'If you have no lab access, an experimental title is a risk. If you cannot code, a design-and-implementation title is a risk. Choose the evidence first, then write the title around it. ',
        a('/blog/final-year-project-methodology', 'How to write the methodology chapter'),
        ' is where that choice becomes a procedure a supervisor can approve.',
      ),
      h2('Turn an idea into a working title'),
      p(
        'A title only has to show the setting, the problem and the action. You do not need a long title to look serious. These patterns cover most undergraduate projects:',
      ),
      ul([
        ['Design and implementation of [a system] for [a named setting].'],
        ['A study of [a practice or problem] in [a named place or organisation].'],
        ['Comparative analysis of [A] and [B] in [a defined sample].'],
        ['Effect of [one variable] on [one outcome] among [a named group] in [a place].'],
        ['Assessment of [a process or policy] in [a named institution].'],
      ]),
      p(
        'Then check the title against the aim. If the title promises two things, the aim will split. If the title names a place you cannot access, the title is wrong. Keep the wording plain until the proposal is approved, and see ',
        a('/blog/final-year-project-topics', 'how to choose a final year project topic'),
        ' for the narrowing step that happens before this.',
      ),
      h2('Red flags that sink an idea early'),
      ul([
        ['The title says “advanced”, “intelligent” or “AI-powered” but the objectives describe a simple record-keeping system.'],
        ['The population is “all students” or “Nigerian SMEs”, with no place and no sample.'],
        ['The data source is unnamed, or depends on a letter the organisation has not signed.'],
        ['The idea copies a title from the department archive without changing the setting, the population or the method.'],
        ['The project needs a skill you have not used and cannot learn before the data collection stage.'],
        ['The topic belongs to another department and no supervisor has agreed to it.'],
      ]),
      p(
        'None of these is fatal at the idea stage. Each one is a decision you can make this week, which is much cheaper than making it after the literature review.',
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
    modified: '2026-12-08',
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
      h2('How long a proposal should be'),
      p(
        'Your department sets the length. Most Nigerian undergraduate proposals run between three and eight pages, and a seminar template usually states the limit. Within that limit, the useful target is one page per major decision, not one page per heading.',
      ),
      ul([
        ['Title page and candidate details: one page, copied from the department template.'],
        ['Background and problem statement: one to two pages. Enough to show the setting and the gap, not a mini literature review.'],
        ['Aim, objectives and research questions: under one page. Short enough that a reader can compare them at a glance.'],
        ['Method: one to two pages. Design, population, sample, instrument or build, and analysis.'],
        ['Scope and expected contribution: half a page each. Scope is what you will not do, and it protects the timeline.'],
        ['Literature note, timeline and references: only where the template asks for them.'],
      ]),
      p(
        'If the template gives a different order, follow it. A proposal that ignores the department’s headings is read as careless before the argument is considered.',
      ),
      h2('A proposal outline you can adapt'),
      ul([
        ['Working title. Plain enough that the aim is visible in one reading.'],
        ['Background. Three paragraphs that narrow from the field to the setting, ending at the problem.'],
        ['Statement of the problem. The expected state, the actual state, and the consequence, with a named place.'],
        ['Aim, objectives and research questions. One aim, three to five objectives, questions in the same order.'],
        ['Method. Design, population, sample and sampling technique, instrument or system requirements, and analysis.'],
        ['Scope and limitation. What the project will not cover, and why that boundary is reasonable.'],
        ['Expected contribution. A named audience: a department, a firm, a school, a clinic or a later student.'],
        ['Timeline and references. Only the sources you have opened, formatted in the style your department requires.'],
      ]),
      p(
        'Each section is one argument, and each argument should still make sense to a supervisor reading only that section. That is why the objectives have to stand alone without the background, and why the method has to name a place rather than a country.',
      ),
      h2('Write the problem before you polish the title'),
      p(
        'Students often spend a week on the title and a paragraph on the problem, then wonder why the proposal lacks force. Reverse that. Write the problem in plain language with the place, the people and the process. When the problem is specific, the title almost writes itself and the objectives have something to bite into. ',
        a('/blog/statement-of-the-problem', 'How to write a statement of the problem'),
        ' sets out the three moves that make this section defensible.',
      ),
      h2('How to respond when a supervisor sends it back'),
      ul([
        ['Answer the comment, not the whole document. Send the revised aim and the one paragraph that changed.'],
        ['Do not “narrow” a topic by adding adjectives. Cut a population, a place, a feature or a research question.'],
        ['Ask one question per meeting. A list of ten questions gets one answer, and usually the easiest one.'],
        ['Keep a version log with dates. When a later comment contradicts an earlier one, the log is how you show what was agreed.'],
        ['Rewrite the objectives first, then the method. The other sections can wait until those two are stable.'],
      ]),
      p(
        'A rejected proposal is normal. A proposal that comes back three times with the same problem is a sign that the problem statement was never specific enough to narrow.',
      ),
      h2('Proposal, concept note and full project: what changes'),
      p(
        'A concept note is the short version, often one or two pages, used to get a supervisor’s interest. The proposal adds the method, the scope, the timeline and the references. The full project repeats the proposal’s sections inside Chapter 1, in more detail and with the work already done. That is why a proposal written in future tense should not be pasted into Chapter 3 as if the method has been carried out.',
      ),
      p(
        'The other difference is evidence. A proposal argues that the problem is worth studying. A project shows what you found when you studied it. Keep the approved proposal beside the chapters, and check the aim against it whenever a chapter starts to drift.',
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
    modified: '2026-12-08',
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
      h2('How many sources a literature review needs'),
      p(
        'There is no universal number, and a longer list is not automatically a better review. Undergraduate departments in Nigeria often expect somewhere between fifteen and thirty sources, and some handbooks state a minimum. Ask your supervisor or coordinator for the figure, then treat it as a floor rather than a target.',
      ),
      ul([
        ['Every source in the list should be one you opened, read and can summarise in a sentence.'],
        ['Mix recent work with the older studies that established the concepts and the theory. A review with only 2019–2025 papers can miss the origin of the idea.'],
        ['Prefer journals, textbooks, theses and official reports. A blog post is not a substitute for a study.'],
        ['Include local studies where they exist, because the gap is often about the Nigerian or departmental setting.'],
        ['Stop adding sources when a new paper repeats themes you already have. More of the same does not strengthen the review.'],
      ]),
      h2('How to read a paper for the review'),
      p(
        'Reading for a literature review is not the same as reading for a seminar. You are extracting a small number of facts that the chapter needs, in a form you can use later without reopening the paper.',
      ),
      ul([
        ['Read the abstract and conclusion first. If the paper is not relevant to a theme, stop there.'],
        ['Record the full citation immediately, in the style your department requires. Reconstructing a reference later is where invented details begin.'],
        ['Write the finding in one sentence, in your own words, before you look away from the page.'],
        ['Note the setting, the population, the sample and the method. Two studies can agree on a finding for very different reasons.'],
        ['Note the limitation the authors admit, because it is often the raw material for your gap.'],
        ['File the note under one theme. A paper that fits no theme is either a new theme or a paper you do not need.'],
      ]),
      p(
        'A source you cannot summarise in one sentence is not ready to cite. Either read it again or leave it out. That rule alone prevents most of the citation problems that surface in a defence.',
      ),
      h2('A Chapter 2 outline you can follow'),
      ul([
        ['Introduction. Say what the chapter covers and how the sections are ordered.'],
        ['Conceptual review. One subsection per theme, defining the concepts the way the studies use them.'],
        ['Theoretical framework. One theory, its author, its main claim, and how it applies to your objectives.'],
        ['Empirical review. Previous studies grouped by theme, with setting, method and finding, compared rather than listed.'],
        ['Research gap. What those studies did not cover, in the place, population or method your project can reach.'],
        ['Summary. Optional, and only where the handbook asks for it.'],
      ]),
      p(
        'Some departments merge the conceptual and empirical review, or place the theory before the concepts. Follow the handbook and your supervisor’s sample. The order can change; the job of each section cannot.',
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
    modified: '2026-12-08',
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
      h2('Sample size: how to justify the number'),
      p(
        'A number without a reason is the fastest way to lose marks in Chapter 3. State the population, then the rule you used to move from the population to the sample. If you cannot name the rule, the number is a guess and the marker will treat it as one.',
      ),
      ul([
        ['Census. For a small population, such as one department’s staff or one class, study everyone and say that you did. It is a defensible choice when the group is small enough.'],
        ['A published table. Krejcie and Morgan, or the Research Advisors table, gives a sample size for a known population. Cite the table and show the population figure you matched.'],
        ['A formula. Taro Yamane is common: n = N / (1 + N e²), where N is the population and e is the margin of error, usually 0.05. Write the substitution, not only the answer.'],
        ['Availability or convenience. When a random sample is impossible, say why, describe how respondents were reached, and report the response rate honestly.'],
        ['Qualitative saturation. For interviews, the justification is that new themes stopped appearing, not a formula. Say how many interviews that took.'],
      ]),
      p(
        'Whatever rule you use, keep the arithmetic consistent. A sample of 120 in Chapter 3 and 150 respondents in Chapter 4 is the kind of contradiction a panel notices immediately.',
      ),
      h2('Validity, reliability and ethics'),
      p(
        'Departments use different words for the same checks, so follow the handbook. In most undergraduate projects, three things have to be visible.',
      ),
      ul([
        ['Validity. Show that the instrument measures what the objectives describe. Face and content validity are usually established by giving the draft to your supervisor or two lecturers and recording their corrections.'],
        ['Reliability. A pilot test on a small group, a test–retest, or a Cronbach alpha figure where your department teaches it. If you did not run a test, say what you did instead rather than inventing a coefficient.'],
        ['Ethics. Consent, anonymity, the right to withdraw, and permission to collect data in the organisation. Where a department requires an introductory letter, say that it was obtained.'],
      ]),
      p(
        'Ethics is also a data rule. Do not describe interviews you did not conduct, observations you did not make, or a questionnaire return you did not receive. That is the same integrity question covered on the ',
        a('/academic-integrity', 'academic integrity page'),
        ', and it is decided in this chapter because this is where the method is promised.',
      ),
      h2('A Chapter 3 outline you can follow'),
      ul([
        ['Introduction. Restate the aim in two or three sentences and say what the chapter will cover.'],
        ['Research design. Name the design and give the reason it fits the aim.'],
        ['Area of study. The school, department, firm, market or site, with a short description.'],
        ['Population. Who could have been included, with a number where one exists.'],
        ['Sample and sampling technique. How many, how chosen, and why that rule.'],
        ['Instrument or requirements. Questionnaire sections, interview guide, observation schedule, or the system requirements for a build.'],
        ['Validity and reliability. What you did, who checked it, and what changed.'],
        ['Method of data collection. How the instrument was administered, and over what period.'],
        ['Method of data analysis. Percentages, mean, themes, or a named test, matched to each objective.'],
        ['Ethical considerations. Only where the department expects a separate section.'],
      ]),
      p(
        'The order is a guide. If your handbook puts the area of study before the design, follow the handbook. What matters is that every objective has a matching design, instrument and analysis somewhere in the chapter.',
      ),
      h2('Mistakes that make Chapter 3 unusable'),
      ul([
        ['A design that cannot answer the aim, such as a survey for an objective about testing a built system.'],
        ['A population of “all students” with a sample of one hundred and no explanation of how they were reached.'],
        ['Questionnaire items that do not map to any research question, or a research question with no item.'],
        ['Naming a statistical test you have not been taught and cannot interpret in Chapter 4.'],
        ['Writing the chapter in the future tense after the data has already been collected.'],
        ['Describing a system you will not build, or listing tools you will not use.'],
        ['No plan for a low response rate, so the sample size quietly changes later.'],
      ]),
      p(
        'Read the chapter against the objectives one last time before the meeting. If an objective has no evidence attached after this chapter, the problem is here, not in Chapter 4.',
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
    modified: '2026-12-08',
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
      h2('A paragraph-by-paragraph structure'),
      ul([
        ['Paragraph one: the setting and the expected state. What should be happening in this department, firm, school or clinic.'],
        ['Paragraph two: the actual state. What you observed, were told, or can point to in a record, a queue, a failure or a missing tool.'],
        ['Paragraph three: the consequence. Who is affected, how often, and why it matters enough to study.'],
        ['Paragraph four, optional: what previous attempts or systems did not solve, leading into the gap your project addresses.'],
      ]),
      p(
        'None of those paragraphs should announce the solution. “This project will develop an app” belongs in the aim. A reader who meets the solution before the problem cannot tell whether the problem was real.',
      ),
      h2('Weak problem statements and how to repair them'),
      ul([
        ['Weak: “Education in Nigeria is poor.” Repair: name the school, the class, the subject, the observed failure and the group it affects.'],
        ['Weak: “Many students struggle with result checking.” Repair: name the department, the process, the delay in days and who handles the complaints.'],
        ['Weak: a page of background with the problem in the last line. Repair: cut the history and put the gap in the second paragraph.'],
        ['Weak: three unrelated problems in one statement. Repair: keep the one your objectives can answer and move the rest to suggestions for further study.'],
        ['Weak: a claim with no evidence. Repair: point to the record, observation or interview that showed it.'],
      ]),
      p(
        'A useful test is whether a marker can underline the place where the problem happens and the people it affects. If those two things are missing, the statement is still a description of a field.',
      ),
      h2('How long should a statement of the problem be'),
      p(
        'Most undergraduate statements run two to four paragraphs, somewhere between half a page and one page. Some departments ask for a longer section with citations, and the handbook decides. Length is not the goal: a longer statement usually means the topic was too broad, not that the problem was deeper.',
      ),
      p(
        'The statement is also not the background. The background describes the field and narrows towards your setting. The problem statement names the gap at the end of that narrowing. When the two sections repeat each other, one of them can be cut.',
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
    modified: '2026-12-08',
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
      h2('Tables and figures that do the work'),
      p(
        'A table is not decoration. It should carry one message that the paragraph cannot carry as clearly. If you can replace a table with a sentence, replace it. If a sentence needs the table to be understood, the table is doing its job.',
      ),
      ul([
        ['One message per table. A table that answers three objectives usually answers none of them clearly.'],
        ['Number and title every table and figure, and refer to them by number in the text before they appear.'],
        ['Keep decimals and percentage totals consistent. If one table reports one decimal place, the next one should not report three.'],
        ['Label units, axes and categories. A chart without a labelled axis is a picture, not a result.'],
        ['Do not paste a screenshot of a spreadsheet grid. Rebuild the table with the report’s font and borders.'],
        ['Put long raw data in an appendix and keep the summary in the chapter.'],
      ]),
      h2('A discussion paragraph you can reuse'),
      p(
        'Discussions go wrong when they become a second results section. A useful discussion paragraph does four jobs in order, and each job is one or two sentences.',
      ),
      ul([
        ['State the finding in plain terms, tied to one objective. “Respondents in the department rated the manual process slow” is a finding.'],
        ['Compare it with a study from Chapter 2. Say whether the result agrees, disagrees, or cannot be compared because the setting or method differs.'],
        ['Explain the agreement or difference. A slower result in a larger department, a different sample, or a different instrument is an explanation; “it is what it is” is not.'],
        ['Say what it means for the aim. Do not add a recommendation here; recommendations belong in Chapter 5 unless your department asks otherwise.'],
      ]),
      p(
        'Write one paragraph per major finding, in the same order as the objectives. That structure makes the chapter easy to mark, and it gives you a route through the defence, because each paragraph already links a result to a question.',
      ),
      h2('Report statistics without overclaiming'),
      ul([
        ['Report the number of respondents and the percentage together, so a reader can see the base behind the figure.'],
        ['Use “significant” only when you ran a test and report its value. Otherwise write “higher”, “more” or “most”.'],
        ['Do not write “proves”. A single undergraduate sample supports a finding; it does not prove a general law.'],
        ['Check that percentages add to 100, or say why they do not, for example where respondents could choose more than one option.'],
        ['Report missing or invalid responses instead of silently adjusting the sample size.'],
        ['Round consistently and keep the same figures between the text, the table and the abstract.'],
      ]),
      h2('Limitations belong with the findings'),
      p(
        'A limitation is not an apology. It is the boundary of what your evidence can support. Name the sample and the setting, the reliance on self-reported answers, the time available, the access you did not get, and any instrument problem you noticed. Then say what a later student could do about it.',
      ),
      p(
        'Some departments put limitations in Chapter 5 as part of the summary. Follow the handbook. Wherever they sit, keep them consistent with the claims in the discussion. A chapter that claims a department-wide conclusion while admitting a sample of forty respondents is arguing against itself.',
      ),
      h2('A Chapter 4 checklist before submission'),
      ul([
        ['Every objective has a result, and every result points back to an objective.'],
        ['Every table and figure is numbered, titled and mentioned in the text.'],
        ['Every number matches your raw sheet, your appendix and Chapter 3’s sample size.'],
        ['Each major finding has a discussion paragraph that cites at least one Chapter 2 source.'],
        ['No recommendation appears before Chapter 5.'],
        ['The limitations match what you actually did.'],
      ]),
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
    modified: '2026-12-08',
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
      h2('Reference formats for the sources you will actually use'),
      p(
        'A reference list is not a single format applied to every item. The pattern changes with the source type. These are the forms most undergraduate projects need under APA 7th edition. Check your department sample for small variations before you finalise.',
      ),
      ul([
        ['Journal article: Author, A. A., & Author, B. B. (Year). Title of the article. Journal Name, volume(issue), page range. https://doi.org/xxxx'],
        ['Book: Author, A. A. (Year). Title of the work (edition). Publisher.'],
        ['Chapter in an edited book: Author, A. A. (Year). Title of the chapter. In E. Editor (Ed.), Title of the book (pp. xx–xx). Publisher.'],
        ['Final year project or thesis: Author, A. A. (Year). Title of the project [Unpublished bachelor’s project]. Name of University.'],
        ['Report: Organisation name. (Year). Title of the report (Report No. xx). URL'],
        ['Web page: Author, A. A. (Year, Month Day). Title of the page. Site Name. URL'],
        ['Newspaper article: Author, A. A. (Year, Month Day). Title of the article. Newspaper Name. URL'],
        ['AI tool, where your department allows it: Tool name. (Year). Response to the prompt “…” [Large language model]. URL'],
      ]),
      p(
        'If a source does not fit any pattern, choose the closest type and keep the same order of information: who wrote it, when, what it is called, where it lives, and how a reader can find it. Consistency matters more than guessing at a format nobody in your department uses.',
      ),
      h2('The formatting details markers check'),
      ul([
        ['Alphabetical order by the first author’s surname, then by year for the same author.'],
        ['A hanging indent of half an inch, so the first line starts at the margin and the rest is indented.'],
        ['Spacing and font that match the rest of the report, usually double spacing unless the handbook says otherwise.'],
        ['Journal titles and volume numbers in italics, with the article title in plain sentence case.'],
        ['An ampersand before the final author in the list, even where the in-text citation used “and”.'],
        ['A DOI written as a full URL starting with https://doi.org/, not as “doi:” followed by a number.'],
        ['No bullet points, no numbering, and no extra line between entries beyond the spacing the handbook asks for.'],
      ]),
      h2('Citing a source you did not read yourself'),
      p(
        'Secondary citation is when you quote or paraphrase an author whose work you know only through another author’s report. APA allows it, but sparingly. The in-text form names the original author and the source you read: (Okonkwo, 2019, as cited in Adeyemi, 2021). Only Adeyemi appears in the reference list, because Adeyemi is the document you opened.',
      ),
      p(
        'The honest alternative is to find the original. Search the title, the author and the year, or ask your library for the article. A project that leans on secondary citations is easy to challenge in a defence, because you cannot say what the original study actually measured.',
      ),
      h2('A final check before you submit'),
      ul([
        ['Every in-text citation has one entry in the list, and every entry is cited at least once.'],
        ['The spelling of each author’s name and the year match between text and list.'],
        ['Every direct quotation has quotation marks and a page number.'],
        ['Every DOI or URL opens, and points to the item you described.'],
        ['No entry was generated from a title you never downloaded or a paper you only saw cited elsewhere.'],
        ['Any use of an AI tool is described in the way your department requires.'],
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
    modified: '2026-12-08',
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
      h2('A practice routine for the last two weeks'),
      ul([
        ['Answer five questions aloud from your aim and objectives, and record yourself. Listen for the places where you read rather than explain.'],
        ['Practise walking from each objective to the table or test that answers it, without narration. The movement is what the panel is checking.'],
        ['Time a ten-minute presentation three times. Most overruns come from reading slides, not from too much content.'],
        ['Ask a classmate to interrupt with an unexpected question. Recovering in practice is easier than recovering in the room.'],
        ['Practise opening the report to the objectives, the sample size and the main table by page number.'],
        ['Rehearse saying “I do not know, but this is what I did” without apologising for ten seconds.'],
      ]),
      p(
        'Two weeks of short rehearsals is more useful than one long memorisation session. The panel is testing whether you can think about your own work, not whether you can recite it.',
      ),
      h2('How to answer a question you cannot answer'),
      p(
        'Say what you did, not what you wish you had done. “That test was outside the scope, so I reported frequencies against the objectives” is a complete answer. “I think it was significant” is not, unless you ran the test and can point to it.',
      ),
      p(
        'If the question is about a source, name the theme it sat in and offer to check the reference list. If the question is about a number, say where the number came from and what it covers. If the question challenges your method, agree with the limitation and say what a later student could do. None of that requires inventing anything.',
      ),
      h2('What a strong answer sounds like'),
      ul([
        ['The first sentence answers the question directly, before any background.'],
        ['One piece of evidence follows: a finding, a table, a page, a requirement or a test case.'],
        ['One limitation is named where it applies, without turning the answer into an apology.'],
        ['Then stop. A short answer leaves room for the next question, and the panel controls the time.'],
      ]),
      p(
        'A strong defence is not a performance of certainty. It is a demonstration that you know what you did, what it shows, and what it does not show.',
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
