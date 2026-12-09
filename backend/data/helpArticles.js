/**
 * FYN knowledge base — the platform usage database.
 *
 * This file is the source of truth that is seeded into MongoDB (HelpArticle).
 * FYN retrieves answers from the database, so editing a guide here (and
 * re-running `npm run help:seed`) updates what the helper tells students.
 *
 * Content rules:
 * - One article per user goal, written the way students speak.
 * - `questions` lists real phrasings so matching works even with typos.
 * - `links.path` must be a real client route in frontend/src/App.jsx.
 */

const HELP_ARTICLES = [
  {
    slug: 'getting-started',
    title: 'Getting started on FinalYearNG',
    category: 'Start here',
    summary:
      'Create an account, confirm your email, add your school details, and you are ready to generate topics and write chapters with AI.',
    keywords: ['start', 'begin', 'new', 'first', 'setup', 'onboarding', 'account', 'workspace', 'dashboard'],
    questions: [
      'What do I do first?',
      'How do I start using FinalYearNG?',
      'How do I set up my account?',
      'Where do I begin?'
    ],
    suggested: true,
    order: 1,
    steps: [
      {
        title: 'Create your account',
        body:
          'Open the sign-up page and register with your email, or continue with Google. Use an email address you can open right away because the confirmation link is sent there.'
      },
      {
        title: 'Confirm your email',
        body:
          'Open the confirmation email and click the link. If the email is missing, check spam or use the resend option in the confirmation banner.'
      },
      {
        title: 'Add your school details',
        body:
          'Open Project info from the sidebar and add your name, university, faculty and department. These details tell the AI which field your project belongs to.'
      },
      {
        title: 'Start in the workspace',
        body:
          'The workspace at Chat is your AI assistant. Ask it to generate topics, draft a chapter, or review what you have written.'
      }
    ],
    tips: [
      'You can browse the public topic library before you even create a project.',
      'Your department and faculty are used in almost every AI request, so keep them accurate.'
    ],
    links: [
      { label: 'Create an account', path: '/signup' },
      { label: 'Open the workspace', path: '/chat' },
      { label: 'Browse project topics', path: '/final-year-project-topics' }
    ],
    relatedSlugs: ['create-account', 'complete-profile', 'generate-project-topics']
  },
  {
    slug: 'create-account',
    title: 'Create an account or sign in',
    category: 'Account',
    summary:
      'Register with email or Google, then sign in with the same method. Your projects, chats and topics are tied to that account.',
    keywords: ['account', 'signup', 'sign up', 'register', 'login', 'sign in', 'google', 'password', 'forgot'],
    questions: [
      'How do I create an account?',
      'How do I sign up?',
      'How do I log in?',
      'I forgot my password',
      'Can I use Google to sign in?'
    ],
    order: 2,
    steps: [
      {
        title: 'Sign up',
        body:
          'On the sign-up page, enter your name, email and password, or choose Continue with Google. If you use Google, you skip email confirmation.'
      },
      {
        title: 'Sign in',
        body:
          'Use the sign-in page with the same email and password, or the Google button. If you are already signed in, the app opens your workspace instead.'
      },
      {
        title: 'Forgot your password?',
        body:
          'Choose Forgot password on the sign-in page, enter your email, and follow the reset link sent to your inbox.'
      }
    ],
    tips: [
      'Password sign-ups must confirm their email before AI features unlock.',
      'Google accounts are already verified, so no confirmation email is needed.'
    ],
    links: [
      { label: 'Create an account', path: '/signup' },
      { label: 'Sign in', path: '/signin' }
    ],
    relatedSlugs: ['email-verification', 'account-settings']
  },
  {
    slug: 'complete-profile',
    title: 'Add your school details with Project info',
    category: 'Account',
    summary:
      'Project info stores your project topic, name, supervisor, university, faculty and department. FYN and the AI use it to personalise every answer.',
    keywords: ['profile', 'project info', 'university', 'faculty', 'department', 'supervisor', 'school', 'details', 'topic'],
    questions: [
      'How do I add my university?',
      'Where do I change my department?',
      'How do I set my project topic?',
      'How do I add my supervisor name?',
      'Project info is asking for details'
    ],
    order: 3,
    steps: [
      {
        title: 'Open Project info',
        body:
          'In the sidebar, click Project info. The same form opens automatically the first time your university or department is missing.'
      },
      {
        title: 'Fill the form',
        body:
          'Add your project topic, student name, supervisor name, university, faculty and department. The lists are searchable — if your school is missing, type the name and choose Add.'
      },
      {
        title: 'Save',
        body:
          'Click Save. The project topic is created or updated for your account immediately, and the AI and topic generator start using it.'
      }
    ],
    tips: [
      'Faculties and departments depend on the university, so pick the university first.',
      'You can edit these details later in Settings, or by reopening Project info.'
    ],
    links: [
      { label: 'Open project info', path: '/chat' },
      { label: 'Open settings', path: '/settings' }
    ],
    relatedSlugs: ['getting-started', 'account-settings', 'generate-project-topics']
  },
  {
    slug: 'generate-project-topics',
    title: 'Generate final year project topics',
    category: 'Topics',
    summary:
      'Browse ready-made topics for your department, or chat with the AI topic generator to create new ideas from your interests and location.',
    keywords: ['topics', 'project topic', 'generate topic', 'ideas', 'suggest topic', 'title', 'research topic', 'topic generator', 'browse topics'],
    questions: [
      'How do I generate project topics?',
      'How do I get a project topic?',
      'How do I generate topics for my department?',
      'Where can I find final year project topics?',
      'How do I use the topic generator?'
    ],
    suggested: true,
    order: 10,
    steps: [
      {
        title: 'Option 1 — Browse the topic library',
        body:
          'Open Browse project topics. Choose your field, or go through Project topics by institution and pick your university, faculty and department. The page lists topics already written for that department.'
      },
      {
        title: 'Option 2 — Generate with AI',
        body:
          'Open the AI topic generator. The assistant greets you with questions about references, focus areas and keywords. Reply with your interests and it returns fresh topics for your department.'
      },
      {
        title: 'Narrow the results',
        body:
          'Use the filter bar to change university, faculty, department, or focus keywords. You can also request another batch if the first list does not fit your idea.'
      }
    ],
    tips: [
      'Mention a problem you have seen around you (on campus, in your town, at work) — local problems make stronger topics.',
      'Read a topic page before committing: it explains the scope and shows related topics.'
    ],
    links: [
      { label: 'Browse project topics', path: '/final-year-project-topics' },
      { label: 'Project topics by institution', path: '/project-topics' },
      { label: 'AI topic generator', path: '/topics' }
    ],
    relatedSlugs: ['use-a-topic', 'generate-topics-with-ai', 'universities']
  },
  {
    slug: 'generate-topics-with-ai',
    title: 'Chat with the AI topic generator',
    category: 'Topics',
    summary:
      'The Topics page is a chat that builds topics around your references, interests, department and campus location.',
    keywords: ['ai topics', 'topic chat', 'generate ideas', 'topics page', 'keywords', 'focus area'],
    questions: [
      'How does the AI topic generator work?',
      'How do I chat to generate topics?',
      'How do I get more topic ideas?',
      'What should I type in the topic generator?'
    ],
    order: 11,
    steps: [
      {
        title: 'Open Topics',
        body:
          'Go to Topics in the sidebar. The AI greets you and asks about reference materials, focus areas and keywords for your department.'
      },
      {
        title: 'Describe what you want',
        body:
          'Say something like: “I am interested in using machine learning to detect fake news in Nigeria, using a web app.” The more context you give, the better the topics.'
      },
      {
        title: 'Pick a generated topic',
        body:
          'When the AI returns topics, they appear in a list at the bottom of the page. Click Create Project on the one you want to turn it into your project.'
      }
    ],
    tips: [
      'You can paste sample topics or a supervisor brief into the chat.',
      'If a topic is close but not perfect, ask the AI to adjust it instead of starting over.'
    ],
    links: [{ label: 'Open the AI topic generator', path: '/topics' }],
    relatedSlugs: ['generate-project-topics', 'use-a-topic']
  },
  {
    slug: 'use-a-topic',
    title: 'Turn a topic into your project',
    category: 'Topics',
    summary:
      'Use “Use this topic” on a topic page, or “Create Project” on a generated topic, and your project is created with that title.',
    keywords: ['use topic', 'select topic', 'create project', 'start project', 'chosen topic', 'project title'],
    questions: [
      'How do I use a topic I found?',
      'How do I create a project from a topic?',
      'How do I start my project after choosing a topic?',
      'Where do I click to begin writing?'
    ],
    suggested: true,
    order: 12,
    steps: [
      {
        title: 'From a topic page',
        body:
          'On a generated topic list, click Use this topic. You are taken to the workspace with the Project info form open and the topic already filled in.'
      },
      {
        title: 'Confirm your details',
        body:
          'Check the topic, name, university, faculty and department, then click Save. This creates the project on your account.'
      },
      {
        title: 'From the AI topic generator',
        body:
          'Topics created in the Topics chat show a Create Project button. Clicking it creates the project immediately and opens it in the editor.'
      }
    ],
    tips: [
      'You only need one project at a time for most students — the newest project is used by the workspace and questionnaire pages.',
      'You can change the project topic later in Project info.'
    ],
    links: [
      { label: 'Browse project topics', path: '/final-year-project-topics' },
      { label: 'Open the workspace', path: '/chat' }
    ],
    relatedSlugs: ['generate-project-topics', 'write-project-chapters']
  },
  {
    slug: 'write-project-chapters',
    title: 'Write your five project chapters',
    category: 'Writing',
    summary:
      'Draft Chapter 1 to Chapter 5 with AI, then refine each one in the editor. Start from the workspace or the Edit project page.',
    keywords: ['chapter', 'write', 'draft', 'chapters', 'introduction', 'literature review', 'methodology', 'results', 'conclusion', 'generate chapter', 'outline'],
    questions: [
      'How do I write my chapters?',
      'How do I generate chapter 1?',
      'How do I draft my project?',
      'How do I generate all five chapters?',
      'How do I create an outline?'
    ],
    suggested: true,
    order: 20,
    steps: [
      {
        title: 'Open the workspace',
        body:
          'Go to Chat. Your latest project and topic are already loaded, so the AI knows what you are working on.'
      },
      {
        title: 'Ask for one chapter at a time',
        body:
          'Type a clear request such as “Draft Chapter 1 for my project.” The AI returns the chapter and offers the next chapter when it is ready.'
      },
      {
        title: 'Work through Chapters 1–5',
        body:
          'The standard structure is Introduction, Literature Review, Methodology, Results and Analysis, then Conclusion and Recommendations. Continue until all five are drafted.'
      },
      {
        title: 'Refine in the editor',
        body:
          'Open Edit project to see each chapter as a tab. Read, edit the text, and use the AI chat beside it to tighten sections or add detail.'
      }
    ],
    tips: [
      'A chapter comes out better when you mention your study area, population and objectives first.',
      'You can ask the AI for a project outline before drafting, so all chapters stay aligned.'
    ],
    links: [
      { label: 'Open the workspace', path: '/chat' },
      { label: 'Open Edit project', path: '/edit-project' }
    ],
    relatedSlugs: ['chat-with-ai', 'edit-and-import-chapters', 'download-export']
  },
  {
    slug: 'chat-with-ai',
    title: 'Ask the AI assistant for help',
    category: 'Writing',
    summary:
      'The AI workspace can draft chapters, review your writing, adjust tone, and turn Chapter 3 into a questionnaire. Conversations are saved.',
    keywords: ['ai', 'assistant', 'chat', 'ask', 'review', 'improve', 'rewrite', 'feedback', 'conversation'],
    questions: [
      'How do I use the AI chat?',
      'How do I ask the AI to improve my work?',
      'Can the AI review my chapter?',
      'How do I talk to the assistant?'
    ],
    order: 21,
    steps: [
      {
        title: 'Start a conversation',
        body:
          'Open Chat and type in the composer. Each conversation is saved in the sidebar so you can come back to it later.'
      },
      {
        title: 'Be specific',
        body:
          'Good requests name the chapter and the fix: “In Chapter 2, add one more empirical review paragraph” or “Shorten the sampling technique in Chapter 3.”'
      },
      {
        title: 'Use the results',
        body:
          'AI answers can update project content. When a chapter is ready, save it from the editor so the draft is stored on your project.'
      }
    ],
    tips: [
      'You can ask for a questionnaire while writing Chapter 3 — the AI can return questions with your objectives.',
      'Start a new conversation for a different job (topic search versus chapter editing) to keep context clean.'
    ],
    links: [
      { label: 'Open the workspace', path: '/chat' },
      { label: 'See prompt examples', path: '/prompt-examples' }
    ],
    relatedSlugs: ['write-project-chapters', 'conversations']
  },
  {
    slug: 'edit-and-import-chapters',
    title: 'Edit or import an existing chapter',
    category: 'Writing',
    summary:
      'Use Edit project to work chapter by chapter, paste text from another document, upload a .txt, .md or .docx file, and download the result.',
    keywords: ['edit', 'import', 'upload', 'paste', 'chapter file', 'docx', 'save chapter', 'download'],
    questions: [
      'How do I edit my chapter?',
      'How do I upload my chapter?',
      'Can I paste my own draft?',
      'How do I import a Word document?',
      'How do I save a chapter?'
    ],
    order: 22,
    steps: [
      {
        title: 'Open Edit project',
        body:
          'In the sidebar, click Edit project. Your newest project opens with Chapter 1 to Chapter 5 as tabs.'
      },
      {
        title: 'Choose how to add text',
        body:
          'Type or paste into the chapter box, or use the upload button to import a .txt, .md or .docx file. Uploaded text fills the editor.'
      },
      {
        title: 'Save before asking for edits',
        body:
          'Click Save so the chapter is stored. Then use the AI chat instructions beside the editor for changes.'
      },
      {
        title: 'Download the chapter',
        body:
          'Use the Download button to save the chapter currently in the editor as a Word (.docx) file.'
      }
    ],
    tips: [
      'Save after every big change — saving also keeps your project in sync with the questionnaire.',
      'The editor tabs show which chapters already have content.'
    ],
    links: [
      { label: 'Open Edit project', path: '/edit-project' },
      { label: 'Open the workspace', path: '/chat' }
    ],
    relatedSlugs: ['write-project-chapters', 'download-export']
  },
  {
    slug: 'download-export',
    title: 'Download or export your project',
    category: 'Writing',
    summary:
      'Download a chapter as a Word document from Edit project. Full-project PDF export is still being finished, so export chapter by chapter.',
    keywords: ['download', 'export', 'docx', 'word', 'pdf', 'save file', 'print', 'document'],
    questions: [
      'How do I export my project?',
      'How do I download my project as PDF?',
      'How do I download my chapter as Word?',
      'How do I export to DOCX?',
      'Where is the download button?'
    ],
    suggested: true,
    order: 23,
    steps: [
      {
        title: 'Open Edit project',
        body: 'Choose Edit project in the sidebar and select the chapter you want to export.'
      },
      {
        title: 'Download the chapter',
        body:
          'Click Download. The chapter text currently in the editor is saved as a .docx file you can open in Microsoft Word, Google Docs or WPS.'
      },
      {
        title: 'Repeat for each chapter',
        body:
          'Switch tabs and download each chapter. Combine them in your word processor to build the full project document.'
      }
    ],
    tips: [
      'Make sure the chapter in the editor is the latest version before downloading.',
      'Keep your own backup copy of every chapter after downloading.'
    ],
    links: [
      { label: 'Open Edit project', path: '/edit-project' },
      { label: 'Open the workspace', path: '/chat' }
    ],
    relatedSlugs: ['edit-and-import-chapters', 'saved-content']
  },
  {
    slug: 'questionnaire-overview',
    title: 'Create your project questionnaire',
    category: 'Questionnaire',
    summary:
      'Build the Chapter 3 instrument as a questionnaire: generate it from your objectives or import it from Chapter 3, then edit sections and question types.',
    keywords: ['questionnaire', 'survey', 'instrument', 'questions', 'chapter 3', 'objectives', 'likert', 'data collection'],
    questions: [
      'How do I create a questionnaire?',
      'How do I generate my survey questions?',
      'How do I make a questionnaire from chapter 3?',
      'Where is the questionnaire page?',
      'How do I add questions?'
    ],
    suggested: true,
    order: 30,
    steps: [
      {
        title: 'Open the questionnaire page',
        body:
          'Click Questionnaire in the sidebar, or scroll below the editor on the project page. Both use the same questionnaire panel.'
      },
      {
        title: 'Create one',
        body:
          'Click + New questionnaire. Then choose Generate from objectives or Import from Chapter 3 to fill it with questions from your instrument.'
      },
      {
        title: 'Edit the questions',
        body:
          'Add, remove or rewrite questions. Set the section, the objective each question measures, and the type: multiple choice, scale (Likert) or short answer.'
      },
      {
        title: 'Save changes',
        body:
          'Save the questionnaire after editing. Once responses start coming in, the question list locks so your data stays consistent.'
      }
    ],
    tips: [
      'Generate Chapter 3 first — the import option needs your methodology and instrument text.',
      'Keep each question tied to one objective so Chapter 4 analysis is easier.'
    ],
    links: [
      { label: 'Open questionnaires', path: '/questionnaire' },
      { label: 'Edit project', path: '/edit-project' }
    ],
    relatedSlugs: ['publish-questionnaire', 'write-project-chapters']
  },
  {
    slug: 'publish-questionnaire',
    title: 'Publish, share and collect responses',
    category: 'Questionnaire',
    summary:
      'Publish a questionnaire to get a public link, share it with respondents, and watch responses and charts update.',
    keywords: ['publish', 'share', 'link', 'responses', 'results', 'respondents', 'collect data', 'unpublish'],
    questions: [
      'How do I publish my questionnaire?',
      'How do I share my survey link?',
      'How do I see responses?',
      'How do respondents fill my questionnaire?',
      'How do I stop collecting responses?'
    ],
    order: 31,
    steps: [
      {
        title: 'Open the questionnaire',
        body: 'Go to Questionnaire and expand the questionnaire card you want to share.'
      },
      {
        title: 'Publish it',
        body:
          'Click Publish. The card switches to Published and a public link appears.'
      },
      {
        title: 'Share the link',
        body:
          'Click Copy link and send it to respondents on WhatsApp, email or any channel. Anyone with the link can answer without creating an account.'
      },
      {
        title: 'View results',
        body:
          'Responses count on the card and the Responses section shows charts for each question. Click Unpublish to stop accepting new answers.'
      }
    ],
    tips: [
      'Test the public link yourself once before sharing it widely.',
      'Publishing does not expose your project or account details — respondents only see the questionnaire.'
    ],
    links: [
      { label: 'Open questionnaires', path: '/questionnaire' },
      { label: 'Open the workspace', path: '/chat' }
    ],
    relatedSlugs: ['questionnaire-overview']
  },
  {
    slug: 'saved-content',
    title: 'Save and reuse content',
    category: 'Workspace',
    summary:
      'Save a useful AI answer into the matching chapter or preliminary page, then keep editing it inside your project.',
    keywords: ['saved content', 'save', 'snippet', 'reuse', 'bookmark', 'clipboard'],
    questions: [
      'How do I save content?',
      'Where are my saved answers?',
      'How do I reuse an AI response?'
    ],
    order: 40,
    steps: [
      {
        title: 'Save from a chat',
        body: 'When an AI answer is useful, use its save action and pick the chapter or preliminary page it belongs to.'
      },
      {
        title: 'It opens in the editor',
        body: 'The saved text is copied into that section of your project, so it sits with the rest of the draft instead of in a separate library.'
      },
      {
        title: 'Reuse it',
        body: 'Open the project editor to edit the text, export it, or keep building on it.'
      }
    ],
    tips: ['Save chapter drafts and references you plan to reuse in Chapter 2.'],
    links: [
      { label: 'Open the project editor', path: '/edit-project' },
      { label: 'Open the workspace', path: '/chat' }
    ],
    relatedSlugs: ['chat-with-ai', 'download-export']
  },
  {
    slug: 'conversations',
    title: 'Find, rename or delete conversations',
    category: 'Workspace',
    summary:
      'Every AI chat is saved in the sidebar. Open an old chat to continue, rename it, or delete it when you no longer need it.',
    keywords: ['conversation', 'history', 'chats', 'rename', 'delete chat', 'old chat'],
    questions: [
      'Where are my old chats?',
      'How do I continue a conversation?',
      'How do I rename a chat?',
      'How do I delete a conversation?'
    ],
    order: 41,
    steps: [
      {
        title: 'Open the list',
        body: 'Conversations appear in the sidebar under Conversations. Click one to reopen it in the workspace.'
      },
      {
        title: 'Use the menu',
        body:
          'Click the three dots beside a conversation to rename or delete it. Renaming keeps the chat easy to find later.'
      },
      {
        title: 'Start fresh',
        body: 'Click New chat to begin a new conversation without deleting the old one.'
      }
    ],
    tips: ['Name conversations after the job — for example “Chapter 2 empirical review”.'],
    links: [{ label: 'Open the workspace', path: '/chat' }],
    relatedSlugs: ['chat-with-ai']
  },
  {
    slug: 'account-settings',
    title: 'Change your profile, password or theme',
    category: 'Account',
    summary:
      'Settings holds your profile details, password change, appearance, and the option to delete your account.',
    keywords: ['settings', 'profile', 'password', 'theme', 'dark mode', 'delete account', 'email', 'appearance'],
    questions: [
      'How do I change my name?',
      'How do I change my password?',
      'How do I switch to dark mode?',
      'How do I delete my account?',
      'Where are my settings?'
    ],
    order: 50,
    steps: [
      {
        title: 'Open Settings',
        body: 'Click Settings in the sidebar, or click your name at the bottom of the sidebar.'
      },
      {
        title: 'Update your details',
        body:
          'Edit your profile information and save. University, faculty and department changes also affect the AI and topic generator.'
      },
      {
        title: 'Change password or theme',
        body:
          'Use the Change Password section for a new password, and the appearance options to switch light or dark mode.'
      },
      {
        title: 'Delete your account',
        body:
          'The delete option removes your account and its data. Use it only when you are sure, because it cannot be undone.'
      }
    ],
    tips: ['Changing your password signs you out of other sessions on your next request.'],
    links: [{ label: 'Open settings', path: '/settings' }],
    relatedSlugs: ['complete-profile', 'email-verification']
  },
  {
    slug: 'email-verification',
    title: 'Confirm your email address',
    category: 'Account',
    summary:
      'Email sign-ups must confirm their address before AI features work. Look for the confirmation email, or resend it from the banner.',
    keywords: ['email', 'verify', 'confirmation', 'confirm', 'verification', 'resend', 'link expired'],
    questions: [
      'How do I verify my email?',
      'I did not get the confirmation email',
      'Why is my account locked?',
      'How do I resend the confirmation email?',
      'Email not verified'
    ],
    order: 51,
    steps: [
      {
        title: 'Open the email',
        body:
          'Find the message from FinalYearNG and click the confirmation link. The link opens the app and verifies your account.'
      },
      {
        title: 'Resend if needed',
        body:
          'If nothing arrived, check spam and promotions, then use the resend option in the confirmation banner inside the app.'
      },
      {
        title: 'Still stuck',
        body:
          'If the link says expired, resend a fresh one and click it within the same session.'
      }
    ],
    tips: ['Google sign-in accounts are verified automatically.'],
    links: [
      { label: 'Sign in', path: '/signin' },
      { label: 'Open settings', path: '/settings' }
    ],
    relatedSlugs: ['create-account', 'account-settings']
  },
  {
    slug: 'universities',
    title: 'Find your university, faculty and department',
    category: 'Topics',
    summary:
      'The platform maps Nigerian universities to their faculties and departments so topics and AI answers match your field.',
    keywords: ['university', 'school', 'faculty', 'department', 'course', 'institution', 'list'],
    questions: [
      'Is my university on the platform?',
      'How do I find my department?',
      'My school is not listed',
      'Where is the university list?'
    ],
    order: 13,
    steps: [
      {
        title: 'Browse universities',
        body:
          'Open Universities to search schools. Each university page shows its faculties and departments.'
      },
      {
        title: 'Add a missing school',
        body:
          'In the Project info form, type the name and choose Add university. The same works for faculties and departments.'
      },
      {
        title: 'Pick the closest match',
        body:
          'Use your exact department name where possible — it keeps topic suggestions relevant.'
      }
    ],
    tips: ['You can change your university at any time without losing your project topic.'],
    links: [
      { label: 'Browse universities', path: '/universities' },
      { label: 'Open project info', path: '/chat' }
    ],
    relatedSlugs: ['complete-profile', 'generate-project-topics']
  },
  {
    slug: 'ai-quota',
    title: 'AI limit reached or request failed',
    category: 'Troubleshooting',
    summary:
      'AI requests have a daily limit. If you hit it, wait for the reset or continue editing what you already generated; nothing is lost.',
    keywords: ['quota', 'limit', 'ai limit', 'too many requests', 'failed', 'error', 'try again', 'daily limit'],
    questions: [
      'Why is the AI not responding?',
      'I reached my AI limit',
      'AI request failed',
      'Why am I seeing a quota error?',
      'How many AI requests do I have?'
    ],
    order: 60,
    steps: [
      {
        title: 'Read the message',
        body:
          'A quota message tells you the AI limit was reached. Your project and chapters are already saved.'
      },
      {
        title: 'Keep working offline',
        body:
          'Use Edit project to keep editing or writing chapters by hand while the limit resets.'
      },
      {
        title: 'Try again later',
        body:
          'Wait for the reset, then retry the same request. Short, specific prompts use less of your allowance.'
      }
    ],
    tips: [
      'Ask for one chapter or one fix at a time instead of the whole project in one message.',
      'Retrying immediately on a quota error will not work — the allowance must reset first.'
    ],
    links: [
      { label: 'Open the workspace', path: '/chat' },
      { label: 'Open Edit project', path: '/edit-project' }
    ],
    relatedSlugs: ['chat-with-ai', 'fix-common-problems']
  },
  {
    slug: 'fix-common-problems',
    title: 'Troubleshoot common problems',
    category: 'Troubleshooting',
    summary:
      'Quick fixes for missing projects, empty chapters, a stuck page, or the wrong department showing up in AI answers.',
    keywords: ['problem', 'bug', 'not working', 'stuck', 'missing', 'empty', 'wrong', 'refresh', 'help', 'support'],
    questions: [
      'My project is not showing',
      'My chapters are empty',
      'The page is stuck',
      'FYN cannot find my project',
      'Something is not working',
      'How do I contact support?'
    ],
    order: 61,
    steps: [
      {
        title: 'Refresh and reopen',
        body:
          'Reload the page and reopen the page from the sidebar. This re-fetches your project and clears a stale view.'
      },
      {
        title: 'Check Project info',
        body:
          'If AI answers use the wrong department or topic, open Project info and confirm the university, faculty, department and topic are correct.'
      },
      {
        title: 'Save before leaving',
        body:
          'If a chapter looks empty, return to Edit project and check the chapter tab. Generate or paste the content again if needed.'
      },
      {
        title: 'Contact support',
        body:
          'If the problem continues, use the Contact page and describe the page, what you clicked and what happened.'
      }
    ],
    tips: ['Take a screenshot of any error message — it makes support much faster.'],
    links: [
      { label: 'Open the workspace', path: '/chat' },
      { label: 'Contact support', path: '/contact' },
      { label: 'Read the FAQ', path: '/faq' }
    ],
    relatedSlugs: ['ai-quota', 'complete-profile', 'email-verification']
  },
  {
    slug: 'academic-integrity',
    title: 'Use AI responsibly in your project',
    category: 'Start here',
    summary:
      'FinalYearNG helps you plan, draft and edit. You remain responsible for accuracy, references and your school rules on AI use.',
    keywords: ['integrity', 'plagiarism', 'ethics', 'rules', 'ai policy', 'references', 'original', 'school rules'],
    questions: [
      'Can I use AI for my project?',
      'Is AI content plagiarism?',
      'Is using FinalYearNG allowed?',
      'How do I use AI responsibly?'
    ],
    order: 5,
    steps: [
      {
        title: 'Use AI as a drafting partner',
        body:
          'Treat generated text as a first draft. Rewrite it in your own voice and check every fact, figure and citation.'
      },
      {
        title: 'Verify references',
        body:
          'AI can invent sources. Confirm each reference exists and matches what you cite before submitting.'
      },
      {
        title: 'Follow your school rules',
        body:
          'Every university has its own policy. Check with your supervisor and follow your department guidelines.'
      }
    ],
    tips: ['Keep notes of what you generated and how you changed it.'],
    links: [
      { label: 'Read the integrity page', path: '/academic-integrity' },
      { label: 'Read the FAQ', path: '/faq' }
    ],
    relatedSlugs: ['write-project-chapters', 'getting-started']
  }
];

const HELP_CATEGORY_ORDER = [
  'Start here',
  'Topics',
  'Writing',
  'Questionnaire',
  'Workspace',
  'Account',
  'Troubleshooting'
];

module.exports = {
  HELP_ARTICLES,
  HELP_CATEGORY_ORDER
};
