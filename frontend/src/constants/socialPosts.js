import { SITE_URL } from './site.js';

/**
 * Copy bank for the admin Social tab.
 *
 * One campaign = one thing to announce. Every campaign carries a ready-to-paste
 * version per platform, because the same paragraph does not work as a tweet, a
 * WhatsApp broadcast and an Instagram caption. The launch campaign comes first
 * on purpose: it is the one that has to go out before anything else.
 *
 * Rules the copy follows (keep them when editing):
 * - Never promise "plagiarism-free", "undetectable" or a grade. That phrasing
 *   gets posts removed from school groups and scares lecturers.
 * - The link goes early enough that it survives a "see more" cut.
 * - WhatsApp uses *asterisks* for bold because that is what the app renders.
 */

export const SOCIAL_PLATFORMS = [
  {
    id: 'twitter',
    label: 'X (Twitter)',
    short: 'X',
    limit: 280,
    hint: 'Post on its own, or use it as the first tweet of a short thread. Attach the 4:5 launch visual.',
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    short: 'WhatsApp',
    limit: 900,
    hint: 'Forward to department, class and project groups. *Asterisks* render as bold.',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    short: 'Facebook',
    limit: 5000,
    hint: 'Faculty and university groups. Most readers stop after two lines, so the link sits near the top.',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    short: 'Instagram',
    limit: 2200,
    hint: 'Caption for the 4:5 launch post. Line one is the hook; hashtags go at the very bottom.',
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    short: 'TikTok',
    limit: 2200,
    hint: 'Caption plus the on-screen beats for a 20–30s screen recording of the editor.',
  },
];

export const PLATFORM_BY_ID = SOCIAL_PLATFORMS.reduce((map, platform) => {
  map[platform.id] = platform;
  return map;
}, {});

export const SOCIAL_CAMPAIGNS = [
  {
    id: 'launch',
    title: 'Launch post',
    badge: 'Start here',
    summary: 'The first post. Say what FinalYearNG is, who it is for, and that it is free right now.',
    goal: 'Get sign-ups from final year students in your own university first.',
    variants: {
      twitter: {
        text: `Final year project, one workspace.

FinalYearNG gives you:
— topics matched to your department
— Chapters 1–5 in the structure supervisors expect
— a questionnaire you can publish
— analysis for Chapter 4

Free for now: ${SITE_URL}`,
        media: 'Attach the 4:5 launch visual or a 20s screen recording of the editor.',
      },
      whatsapp: {
        text: `*FINAL YEAR STUDENTS* 🎓

I built *FinalYearNG* — an AI assistant for Nigerian final year projects.

✅ Project topics for your department
✅ Chapters 1–5 in the structure supervisors expect
✅ A questionnaire you can publish and share
✅ Analysis for Chapter 4 (mean, SD and hypothesis tests)
✅ Download your draft as DOCX

It's *free for now*.

👉 ${SITE_URL}

Share with anyone writing a project this session 🙏`,
        media: 'Paste the link as the last line so the preview card does not push it out of view.',
      },
      facebook: {
        text: `Final year project, one workspace.

Most students lose weeks before they write anything: finding a topic that fits the department, working out what Chapter 1 is supposed to contain, then building a questionnaire nobody fills in.

FinalYearNG keeps that in one place:

• Topics matched to your department, faculty and level
• Drafts for Chapters 1–5 in the format supervisors expect
• Nine preliminary pages, from title page to list of figures
• A questionnaire generated from your Chapter 1 objectives, with a public link you can share
• Analysis for Chapter 4 — descriptives, Cronbach's alpha, hypothesis tests, regression
• DOCX download when a draft is ready for your supervisor

It is free to use for now.

Start here: ${SITE_URL}

If you are writing a project this session, this saves you the part that is not writing.`,
        media: 'Attach the launch visual and put the link in the first comment as a backup.',
      },
      instagram: {
        text: `Your final year project, finished on schedule. 🎓

Topics matched to your department. Chapters 1–5 written in the structure your supervisor expects. A questionnaire you can publish. Analysis for Chapter 4 without touching SPSS.

Built for Nigerian universities. Free for now.

Link in bio → finalyearng.com

#FinalYearProject #NigerianStudents #ProjectWriting #FinalYearNG #UniversityNigeria #StudentLife #AIForStudents #ResearchProject`,
        media: 'Use the 4:5 LaunchPost composition. Keep the caption link in the bio, not the caption.',
      },
      tiktok: {
        text: `POV: your final year project is not going to write itself 🎓

Screen recording beats:
1. Type your department into the chat
2. Five topics come back
3. Open Chapter 1 and generate it
4. Publish the questionnaire and copy the link
5. Run the analysis for Chapter 4

Free for now → finalyearng.com

#finalyearproject #nigerianstudents #unilag #studentsoftiktok #studytok #projectwriting`,
        media: 'Record the editor, not slides. Vertical, 20–30s, no voiceover needed — the captions carry it.',
      },
    },
  },
  {
    id: 'topics',
    title: 'Topic generator',
    badge: 'Week 1',
    summary: 'For students still stuck at "what will I even do?". Leads with the topic, not the AI.',
    goal: 'Bring in students who have not started yet — the largest group each session.',
    variants: {
      twitter: {
        text: `"What topic will I even do?"

Type your department, get five final year project topics that fit it — with a summary of what each one involves.

Free: ${SITE_URL}/final-year-project-topics`,
        media: 'Screenshot the topic cards, not the chat.',
      },
      whatsapp: {
        text: `If you have not picked a project topic yet 👇

FinalYearNG suggests topics for *your* department, with a short note on what each one involves.

You can also browse topics by university and department before you commit.

👉 ${SITE_URL}/final-year-project-topics

Free for now.`,
        media: 'Works well in 200 and 300 level groups too — people plan early.',
      },
      facebook: {
        text: `Choosing a final year project topic is the first place students lose time.

FinalYearNG suggests topics for your department and tells you what each one involves, so you are not picking from a list of titles with no idea what the work looks like.

You can browse by university, faculty and department first, then generate your own if nothing fits.

${SITE_URL}/final-year-project-topics

Free to use for now.`,
        media: 'Attach a screenshot of the topic catalogue search.',
      },
      instagram: {
        text: `Stuck at "what topic will I even do?" 🤔

Type your department. Get five topics that fit it, with a note on what each involves.

Browse by university and department: finalyearng.com

#FinalYearProject #ProjectTopics #NigerianStudents #FinalYearNG #ResearchTopics`,
        media: 'Carousel: topic card, then the department picker, then the editor.',
      },
      tiktok: {
        text: `Stuck on your project topic? Do this instead of asking in the group chat 💀

1. Type your department
2. Get five topics back
3. Read what each one involves
4. Pick one your supervisor will actually approve

finalyearng.com

#finalyearproject #nigerianstudents #studytok #schooltips`,
        media: 'Keep it under 25s. End on the topic list, not the login screen.',
      },
    },
  },
  {
    id: 'chapters',
    title: 'Chapters 1–5',
    badge: 'Week 2',
    summary: 'For the student who has a topic and a blank page. Shows the structure, not "AI writes it".',
    goal: 'Convert browsers who already have a topic into accounts.',
    variants: {
      twitter: {
        text: `Chapter 1 does not start with "Introduction".

It starts with a background that narrows to one problem, then objectives you can actually answer.

FinalYearNG drafts each chapter to that structure, then lets you edit it line by line.

${SITE_URL}`,
        media: 'Show a before/after of a Chapter 1 outline.',
      },
      whatsapp: {
        text: `Your supervisor keeps sending "*restructure this*" 🔁

Each chapter in FinalYearNG is drafted to the structure they expect:

Ch 1 — background → problem → objectives → scope
Ch 2 — conceptual, theoretical, empirical, then the gap
Ch 3 — design, population, sample, instrument, analysis
Ch 4 — results, then discussion
Ch 5 — summary, conclusion, recommendations

You edit it, run quick fixes like *justify sample size* or *fix grammar*, and download it as DOCX.

👉 ${SITE_URL}`,
        media: 'Set expectations: they still have to read and defend it.',
      },
      facebook: {
        text: `A draft that follows the five-chapter structure saves weeks of supervisor back-and-forth.

FinalYearNG drafts each chapter to that structure:

Chapter 1 — background of study, statement of the problem, objectives, research questions, significance, scope
Chapter 2 — conceptual review, theoretical framework, empirical review, research gap
Chapter 3 — research design, population, sampling, instrument, validity, method of analysis
Chapter 4 — data presentation, results, discussion of findings
Chapter 5 — summary, conclusion, recommendations, further study

Each chapter has its own editor and its own chat, so an edit in Chapter 3 never silently rewrites Chapter 1. The preliminary pages — title page, certification, declaration, dedication, acknowledgements, abstract, table of contents, list of tables, list of figures — sit alongside the chapters.

Export the chapter you are discussing to DOCX and send it to your supervisor.

${SITE_URL}`,
        media: 'Screenshot the chapter tabs so the five-chapter claim is visible.',
      },
      instagram: {
        text: `Five chapters. One structure. No more "restructure this". 📄

Ch 1 Introduction
Ch 2 Literature review
Ch 3 Methodology
Ch 4 Results and analysis
Ch 5 Conclusion and recommendations

Each chapter has its own editor and chat, so fixing Chapter 3 never rewrites Chapter 1.

finalyearng.com

#FinalYearProject #ChapterOne #ResearchWriting #NigerianStudents #FinalYearNG`,
        media: 'Carousel with one slide per chapter — that format gets saved.',
      },
      tiktok: {
        text: `Your supervisor's "restructure this" message has a cause 💀

FinalYearNG drafts every chapter to the five-chapter format, then you edit it and download as DOCX.

1. Chapter 1 background → objectives
2. Chapter 2 themes → research gap
3. Chapter 3 design → instrument
4. Chapter 4 results → discussion
5. Chapter 5 conclusion → recommendations

finalyearng.com

#finalyearproject #nigerianstudents #studytok #thesis`,
        media: 'Scroll the chapter tabs on screen so viewers see all five exist.',
      },
    },
  },
  {
    id: 'questionnaire',
    title: 'Questionnaire and analysis',
    badge: 'Chapter 3–4',
    summary: 'The hardest part for most students: collecting data, then making sense of it.',
    goal: 'Reach students who are already at Chapter 4 and are stuck on SPSS.',
    variants: {
      twitter: {
        text: `Most final year projects stall at Chapter 4, not Chapter 1.

FinalYearNG builds the questionnaire from your objectives, publishes it as a link you can share, then runs the analysis — descriptives, alpha, chi-square, t-test, ANOVA, regression.

${SITE_URL}`,
        media: 'Screenshot the analysis summary, not the chart alone.',
      },
      whatsapp: {
        text: `Still looking for people to fill your questionnaire? 📋

FinalYearNG generates one from your Chapter 1 objectives, gives you a *public link* anyone can open without an account, and counts the responses.

When the data is in, it runs:
• mean and SD per item
• Cronbach's alpha for reliability
• chi-square, t-test, ANOVA, regression

Then copies the write-up into Chapter 4.

If you already collected data in Excel or SPSS, import it as CSV instead.

👉 ${SITE_URL}`,
        media: 'Send the public link, not the dashboard link, to respondents.',
      },
      facebook: {
        text: `The part of the project nobody warns you about: what to do after the data comes in.

FinalYearNG generates a questionnaire from your Chapter 1 objectives, publishes it as a public link that respondents can open without an account, and shows you the response count as it climbs.

When you are ready to analyse:
• Mean and standard deviation per item, against the criterion mean
• Cronbach's alpha, so you know the items measure one construct
• Chi-square, Pearson, t-test, ANOVA with Tukey, simple and multiple regression
• A summary you can copy straight into Chapter 4

Already have data in Excel or SPSS? Import it as CSV and run the same analysis.

${SITE_URL}`,
        media: 'Attach a screenshot of the results table plus the chart.',
      },
      instagram: {
        text: `Chapter 4 is where projects stall. 📊

Generate the questionnaire from your objectives, share the public link, then run the analysis — mean, SD, Cronbach's alpha, chi-square, t-test, ANOVA, regression.

Copy the summary straight into Chapter 4.

finalyearng.com

#FinalYearProject #DataAnalysis #SPSS #ChapterFour #NigerianStudents #FinalYearNG`,
        media: 'Show the chart with the criterion line; it reads well as a still.',
      },
      tiktok: {
        text: `Chapter 4 does not need SPSS 💀

1. Generate the questionnaire from your objectives
2. Publish it and copy the public link
3. Share it in your groups
4. Run the analysis when responses come in
5. Copy the summary into Chapter 4

finalyearng.com

#finalyearproject #nigerianstudents #spss #studytok #dataanalysis`,
        media: 'Speed up the publish step — that is the moment people react to.',
      },
    },
  },
  {
    id: 'free',
    title: 'Free for now',
    badge: 'Evergreen',
    summary: 'The honest pricing answer. Use it when someone asks "how much?" or assumes it is a scam.',
    goal: 'Remove the price objection and the "what is the catch" suspicion.',
    variants: {
      twitter: {
        text: `"How much?"

Nothing, for now. FinalYearNG is free while we finish the paid plans — no card, no trial timer, no locked chapter behind a paywall.

Create an account and use it: ${SITE_URL}`,
        media: null,
      },
      whatsapp: {
        text: `People keep asking what the catch is 👀

There isn't one right now. *FinalYearNG is free* while pricing is being decided.

No card. No trial countdown. No chapter locked behind a paywall.

Sign up with Google or email: ${SITE_URL}

Pricing will be announced later — anyone who joins now keeps their drafts either way.`,
        media: 'Answer this in the group where someone asked, not as a broadcast.',
      },
      facebook: {
        text: `The question we get most: how much?

FinalYearNG is free to use for now. There is no card required and no countdown on a trial. Create an account with Google or email and you can generate topics, draft chapters, publish a questionnaire and run the analysis.

Pricing will be introduced later, and it will be announced before anything changes. Your drafts stay yours: they are saved to your account and downloadable as DOCX regardless.

${SITE_URL}`,
        media: null,
      },
      instagram: {
        text: `The most common question: how much? 💸

Free for now. No card, no trial timer, no locked chapter.

Create an account and start: finalyearng.com

#FinalYearProject #NigerianStudents #FreeTools #FinalYearNG #StudentBudget`,
        media: 'Plain type on the brand background. No screenshots needed.',
      },
      tiktok: {
        text: `"How much?" — nothing, for now 😅

Free while pricing is being decided. No card. No trial countdown.

finalyearng.com

#finalyearproject #nigerianstudents #studytok #freetools`,
        media: 'Good as a reply video to a comment asking about price.',
      },
    },
  },
];

export const CAMPAIGN_BY_ID = SOCIAL_CAMPAIGNS.reduce((map, campaign) => {
  map[campaign.id] = campaign;
  return map;
}, {});

/** Every platform that has copy for this campaign, in display order. */
export const campaignPlatforms = (campaign) =>
  SOCIAL_PLATFORMS.filter((platform) => Boolean(campaign?.variants?.[platform.id]?.text));

/** Plain text for one platform: body first, then the media note. */
export const formatVariant = (campaign, platformId, { withMedia = false } = {}) => {
  const variant = campaign?.variants?.[platformId];
  if (!variant) return '';
  if (!withMedia || !variant.media) return variant.text;
  return `${variant.text}\n\n— Media: ${variant.media}`;
};

/** All versions of one campaign, separated so it can be pasted into a doc. */
export const formatCampaign = (campaign) =>
  campaignPlatforms(campaign)
    .map((platform) => `${platform.label}\n\n${formatVariant(campaign, platform.id, { withMedia: true })}`)
    .join('\n\n————————————\n\n');
