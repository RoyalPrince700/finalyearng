const a = (to, text) => ({ to, text });

const p = (...parts) => ({ type: 'p', parts });
const h2 = (text) => ({ type: 'h2', text });
const ul = (items) => ({ type: 'ul', items });
const pitch = (...parts) => ({ type: 'pitch', parts });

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
    related: ['final-year-project-ideas', 'final-year-project-proposal', 'final-year-student-guide'],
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
        'A useful test is to complete this sentence without adding a second problem: “This final year project will ',
        a('/use-cases/chapter-1', 'show, build or explain'),
        ' one thing, for one group, in one place.” If the sentence needs “and also”, the topic is still two projects.',
      ),
      h2('Titles that sound finished and topics that are not'),
      p(
        'Long titles do not make a weak topic strong. “Design and implementation of an advanced AI-powered intelligent…” often hides a system the student has not scoped. Supervisors notice when the objectives cannot be tested in ',
        a('/use-cases/chapter-4', 'Chapter 4'),
        '. Prefer a plain title that matches the aim. You can refine the wording after the proposal is approved. The ',
        a('/blog/final-year-project-proposal', 'final year project proposal'),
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
    related: ['final-year-project-topics', 'how-to-write-a-final-year-project', 'final-year-project-proposal'],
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
        ['A defence in which you can explain every objective, citation and result.'],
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
        a('/blog/how-to-write-a-final-year-project', 'chapter-by-chapter writing guide'),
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
      'A final year project is easier to write when each chapter has a job. This is the five-chapter order Nigerian departments usually expect.',
    date: '2026-11-24',
    modified: '2026-12-03',
    description:
      'How to write a final year project in the five-chapter format: introduction, literature review, methodology, results and conclusion.',
    keywords:
      'final year project, how to write a final year project, final year project chapters, chapter 1 to chapter 5, Nigerian university project',
    related: ['final-year-student-guide', 'final-year-project-proposal', 'final-year-project-topics'],
    blocks: [
      p(
        'A final year project is a single argument told in chapters. Chapter 1 says what you set out to do. Chapter 2 says what is already known. Chapter 3 says how you did the work. Chapter 4 says what you found or built. Chapter 5 says what that means. When a final year project feels impossible, it is usually because those jobs have been mixed together.',
      ),
      p(
        'Write in that order for the plan, even if you draft sentences out of order. Do not write the conclusion before you have findings. Do not freeze Chapter 1 until the ',
        a('/blog/final-year-project-proposal', 'proposal'),
        ' has been accepted, because the aim may still change.',
      ),
      h2('Chapter 1: say what the project is'),
      p(
        'The introduction gives the background, the problem, the aim, the objectives, the research questions, the significance, the scope and the definition of terms. Background should narrow. The problem should be a problem, not a solution you have already chosen. Objectives should be specific enough that Chapter 5 can answer them one by one. The page on ',
        a('/use-cases/chapter-1', 'writing Chapter 1'),
        ' lists the sections departments usually expect.',
      ),
      h2('Chapter 2: review what is known, then name the gap'),
      p(
        'A literature review is not a line of article summaries. Group concepts, choose a theory you will actually use, and arrange previous studies by theme. End with the gap your final year project responds to. Cite only work you have opened. ',
        a('/use-cases/chapter-2', 'Chapter 2'),
        ' and the ',
        a('/features/literature-review', 'literature review planner'),
        ' are there to organise that structure. ',
        a('/features/apa-referencing', 'APA formatting'),
        ' can shape references you supply. It should not invent them.',
      ),
      h2('Chapter 3: describe a method you will carry out'),
      p(
        'Survey and education projects need a design, a population, a sample, an instrument and a method of analysis. Computing and many engineering projects need the existing system, the requirements and the tools you will use. Both versions of ',
        a('/use-cases/chapter-3', 'Chapter 3'),
        ' fail in the same way: they describe a method the student will not use. ',
        a('/features/methodology', 'Methodology guidance'),
        ' helps you compare options. Your supervisor decides which one stands.',
      ),
      h2('Chapter 4: show the work'),
      p(
        'Results, discussion, implementation and testing belong here, depending on the project. Present what happened, then say what it means next to the literature. For a built system, screenshots without test cases are not enough. For a survey, percentages without a link to the objectives are not enough. See ',
        a('/use-cases/chapter-4', 'how Chapter 4 is usually organised'),
        '.',
      ),
      h2('Chapter 5: close only what you opened'),
      p(
        'Summarise the problem, the method and the findings. Conclude against each objective. Recommend only what Chapter 4 supports, and say what a later student could study that you left out. ',
        a('/use-cases/chapter-5', 'Chapter 5'),
        ' is short when the earlier chapters were honest.',
      ),
      h2('After the chapters: format, references, export'),
      p(
        'Preliminary pages, headings and the reference list still have to match the handbook. When a chapter reads as one document, export it and read the file, not the chat. ',
        a('/features/export', 'DOCX and PDF export'),
        ' is for that handoff. ',
        a('/features/chapter-drafting', 'Chapter drafting'),
        ' can give you a structure to edit. The sentences you cannot explain should not survive into the file you send.',
      ),
      pitch(
        'You can draft this final year project in FinalYearNG one section at a time: outline, revise, save, then export. Start with the chapter you are stuck on. ',
        a('/signup', 'Sign up'),
        ' and use ',
        a('/prompt-examples', 'prompt examples'),
        ' if you want wording other students already use. The ',
        a('/blog/final-year-student-guide', 'final year student guide'),
        ' covers the timeline around the writing.',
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
    related: ['final-year-project-topics', 'how-to-write-a-final-year-project', 'final-year-student-guide'],
    blocks: [
      p(
        'A list of final year project ideas is useful when it helps you see a problem you can reach. It is useless when you copy a title from another school and discover in Chapter 3 that you have no respondents, no lab and no system to build. Use the directions below to find a shape. Then narrow it the way the ',
        a('/blog/final-year-project-topics', 'topic guide'),
        ' describes, until the idea belongs to your department and your access.',
      ),
      h2('Computer science and information technology'),
      p(
        'Computing projects are often a design and implementation: attendance, results, hostel allocation, library circulation, clinic records, a departmental portal. The final year project still needs a real user, requirements you gathered, and tests that show the objectives were met. ',
        a('/use-cases/computer-science', 'Computing projects'),
        ' fail when the report describes features that were never built.',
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
        a('/use-cases/engineering', 'Engineering projects'),
        ' are defended with the result, not with the ambition of the title.',
      ),
      h2('Business, accounting and management'),
      p(
        'Look at one decision a manager has to make: stockouts, customer retention, budgeting, staff lateness, mobile banking use among a group you can survey. “SMEs in Nigeria” is too wide. “Inventory control practices in five pharmacies in one city” can be finished. Tie every recommendation to a finding. The ',
        a('/use-cases/business', 'business project guide'),
        ' is organised around that link.',
      ),
      h2('Education and the social sciences'),
      p(
        'These final year project ideas live with people: reading habits in one school, teaching methods in one subject, parental involvement, social media use and study time, a community practice you can ask about ethically. Map every questionnaire item to a research question before you print copies. See ',
        a('/use-cases/education', 'education and social science projects'),
        ' for how objectives, respondents and findings stay connected.',
      ),
      h2('Sciences'),
      p(
        'Pick a question the method can answer in the time you have. Water quality at named points, a microbiology question you can culture with the materials your lab has, a comparison you can measure twice. ',
        a('/use-cases/sciences', 'Science projects'),
        ' are marked on the procedure and the data, which have to be yours.',
      ),
      h2('Turn an idea into a topic you can propose'),
      p(
        'Choose one direction. Name the place. Write the aim. List what you need that you do not have yet, and decide this week whether you can get it. If you cannot, pick the next idea. Three serious options are better than thirty titles. When one survives, write it up as a ',
        a('/blog/final-year-project-proposal', 'final year project proposal'),
        ' before you draft the full report.',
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
    related: ['final-year-project-topics', 'how-to-write-a-final-year-project', 'final-year-student-guide'],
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
        ['Aim and objectives. One aim. Objectives a later chapter can confirm or fail to confirm.'],
        ['Research questions, if your department uses them. They should match the objectives, not add a new study.'],
        ['Method. Design, who or what you will study, and how you will analyse or test.'],
        ['Scope. What you will not cover. This is what makes the project finishable.'],
        ['Expected contribution. Who can use the result: a department, a firm, a school, a later student.'],
      ]),
      p(
        'Some departments also want a brief literature note and a timeline. Follow the seminar template if one exists. If it does not, the sections above are enough for a supervisor to say yes or no. When the proposal is approved, those same sections become the spine of ',
        a('/use-cases/chapter-1', 'Chapter 1'),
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
        'Approval is not a draft of the report. It is permission to proceed. Move into the literature with the objectives in front of you, so Chapter 2 serves the gap you claimed. Lock the method in ',
        a('/use-cases/chapter-3', 'Chapter 3'),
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
    'Guides for final year students on project topics, project ideas, proposals and how to write a final year project.',
    'final year project, final year project topics, final year student, final year project ideas, final year project proposal, FinalYearNG',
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
