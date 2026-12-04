/**
 * Standalone study brief for one catalogue topic.
 * The wording uses that topic's title, summary, description and tasks,
 * so each URL is a page a student can open after pasting the title into search.
 */

const sentence = (value) => {
  const text = String(value || "")
    .trim()
    .replace(/\s+/g, " ");
  if (!text) return "";
  return /[.!?]$/.test(text) ? text : `${text}.`;
};

const firstSentence = (value) => {
  const text = sentence(value);
  return text.split(/(?<=[.!?])\s+/)[0] || text;
};

const article = (phrase) => (/^[aeiou]/i.test(String(phrase || "").trim()) ? "an" : "a");

const capitalArticle = (phrase) => {
  const word = article(phrase);
  return word.charAt(0).toUpperCase() + word.slice(1);
};

const lowerFirst = (value) => {
  const text = String(value || "").trim();
  if (!text) return text;
  return text.charAt(0).toLowerCase() + text.slice(1);
};

const researchQuestion = (objective) => {
  const action = lowerFirst(objective).replace(/[.]+$/, "");
  return `What will the study find when it sets out to ${action}?`;
};

const definedTerms = (keywords) =>
  String(keywords || "")
    .split(",")
    .map((term) => term.trim())
    .filter(
      (term) =>
        term && !/final\s*year\s*ng|final year project|nigerian university/i.test(term),
    );

export const STUDY_HEADINGS = {
  background: "Abstract and background",
  aim: "Aim and objectives",
  methodology: "Methodology",
  chapter: "Chapter 1 outline",
};

export const topicStudy = (topic) => {
  const objectives = topic.focus.map(sentence);
  const background = topic.description.map(sentence);
  const aim = `The aim of this ${topic.department} project is to carry out “${topic.title}” in one academic session. ${sentence(topic.summary)}`;
  const methodology = [
    background[1],
    "The practical work follows the objectives, in order. Name the town, campus, text or material before collecting anything.",
    `The result describes that one place. It is not a claim about every ${topic.department} department in Nigeria.`,
  ];
  const terms = definedTerms(topic.keywords);
  const chapterOne = [
    {
      heading: "1.1 Background of the study",
      paragraphs: [
        background[0],
        `Place this background in ${topic.faculty}, in ${topic.department}, and name the town the student can actually reach.`,
      ],
    },
    {
      heading: "1.2 Statement of the problem",
      paragraphs: [
        `The problem is the one in the title, “${topic.title}”. ${sentence(topic.summary)} ${firstSentence(background[0])}`,
        `Write it as a problem ${article(topic.department)} ${topic.department} supervisor already recognises, and as work the student can finish with the access they have this session.`,
      ],
    },
    {
      heading: "1.3 Aim and objectives of the study",
      paragraphs: [
        aim,
        "State the specific objectives in this order. Chapter 4 should be able to answer each one.",
      ],
      items: objectives,
    },
    {
      heading: "1.4 Research questions",
      paragraphs: [
        "Match one research question to each objective. Add hypotheses only if the department asks for them.",
      ],
      items: objectives.map(researchQuestion),
    },
    {
      heading: "1.5 Significance of the study",
      paragraphs: [
        `The study gives ${topic.department} a finished record of “${topic.title}”. ${sentence(topic.summary)} A supervisor can check the findings against the objectives, and a reader in ${topic.faculty} can see what was done in the chosen place.`,
      ],
    },
    {
      heading: "1.6 Scope of the study",
      paragraphs: [
        `The scope is one site, group, text or dataset, finished in one academic session. ${firstSentence(background[1])} Work outside that boundary stays outside the project.`,
      ],
    },
    {
      heading: "1.7 Definition of terms",
      paragraphs: [
        terms.length
          ? `Define only the words a reader outside ${topic.department} would not already know. In this topic those words include ${terms.join(", ")}.`
          : `Define only the words a reader outside ${topic.department} would not already know, and use each word the way the department uses it.`,
      ],
    },
  ];

  return { aim, background, objectives, methodology, chapterOne, terms, chapterIntro: `${capitalArticle(topic.department)} ${topic.department} project usually opens with these sections. The notes under each heading are the material this title already gives you.` };
};
