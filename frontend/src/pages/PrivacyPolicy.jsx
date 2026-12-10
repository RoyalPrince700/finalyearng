import { Link } from 'react-router-dom';
import MarketingPageShell from '../components/MarketingPageShell';
import { PageHero } from '../components/MarketingCta';
import {
  LegalList,
  LegalParagraph,
  LegalSection,
  LegalSubheading,
  LegalSummary,
} from '../components/LegalLayout';

const LAST_UPDATED = '10 December 2026';

const promises = [
  'We collect only what the workspace needs: your account, the academic profile you enter, and the work you create.',
  'We use it to sign you in, save your project, generate the content you ask for, and support you when something goes wrong.',
  'We also use your topics and writing to improve FinalYearNG itself: better topic suggestions, better prompts, better drafts. We strip names, emails, and matric numbers first, and you can opt out.',
  'We do not sell, rent, or trade your personal information. No data broker or advertiser buys your data from us.',
  'We do not publish your projects, drafts, chats, or survey responses, and we do not use them for advertising.',
  'You can export your work, delete individual projects and conversations, or delete your whole account from Settings.',
];

const PrivacyPolicy = () => {
  return (
    <MarketingPageShell>
      <PageHero
        eyebrow="Trust"
        title="Privacy Policy"
        description="What FinalYearNG collects, why each piece is needed, who can see it, and the control you have over it. Written in plain English so you can read it before you sign up."
      >
        <Link
          to="/signin"
          className="inline-flex items-center justify-center rounded-full border border-neutral-300 px-6 py-3 text-base font-medium text-neutral-950 transition-colors hover:border-neutral-950 hover:bg-neutral-100 dark:border-neutral-700 dark:text-white dark:hover:border-white dark:hover:bg-neutral-900"
        >
          Back to sign in
        </Link>
      </PageHero>

      <section className="border-t border-neutral-400/50 px-4 py-16 dark:border-neutral-800 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-3xl space-y-12">
          <LegalSummary
            updated={LAST_UPDATED}
            title="The short version"
            items={promises}
            footnote="This summary is for orientation. The sections below are the full explanation, and they are what applies if there is ever a question about how your data is handled."
          />

          <LegalSection title="Who we are">
            <LegalParagraph>
              FinalYearNG (&ldquo;we&rdquo;, &ldquo;us&rdquo;) is a project writing
              workspace for Nigerian university students, available at
              finalyearng.com. We decide what data the service collects and why, which
              makes us the data controller for that information under the Nigeria Data
              Protection Act 2023.
            </LegalParagraph>
            <LegalParagraph>
              This policy covers the website, the sign-in pages, and the workspace
              itself: the project editor, topic tools, chat, surveys, and exports. It
              should be read together with the{' '}
              <Link
                to="/terms"
                className="font-medium text-neutral-950 underline decoration-neutral-400 underline-offset-4 transition-colors hover:decoration-neutral-950 dark:text-white dark:decoration-neutral-600 dark:hover:decoration-white"
              >
                Terms of Service
              </Link>
              , which covers how the service may be used.
            </LegalParagraph>
          </LegalSection>

          <LegalSection title="Information we collect">
            <LegalParagraph>
              We collect information in three ways: what you give us, what you create in
              the workspace, and a small amount of technical information needed to keep
              the service running.
            </LegalParagraph>

            <LegalSubheading>
              Account and sign-in details
            </LegalSubheading>
            <LegalList
              items={[
                'Your email address, which identifies your account and receives sign-in, confirmation, and password reset messages.',
                'Your password. It is stored as a one-way hash and never in readable form, and we can never see or send it back to you.',
                'If you choose Continue with Google, Google shares your name, email address, and profile picture with us. We do not receive your Google password.',
                'Your name, university, faculty, department, and supervisor name when you add them to your profile or a project.',
                'Details you type for preliminary pages, such as your matric number, degree, supervisor name, and expected submission month.',
              ]}
            />

            <LegalSubheading>
              Your work in the workspace
            </LegalSubheading>
            <LegalList
              items={[
                'Project topics, titles, outlines, chapters, preliminary pages, references, and word counts.',
                'Drafts and saved content you keep for later.',
                'Messages you send in chat and the replies you receive, including edits and regenerations.',
                'Questionnaire items, surveys you publish, the answers respondents submit, and datasets you import for analysis.',
              ]}
            />

            <LegalSubheading>
              Messages you send us
            </LegalSubheading>
            <LegalParagraph>
              When you use the contact form or ask the in-app help assistant a question,
              we store the message, the email address you reply from, and whether the
              answer was helpful. We use this to respond and to improve the help content.
            </LegalParagraph>

            <LegalSubheading>
              Technical and usage information
            </LegalSubheading>
            <LegalList
              items={[
                'A session token stored in your browser so you stay signed in. It is removed when you log out or when it stops being valid.',
                'Your theme preference and a few small interface flags, kept in your browser.',
                'Usage counters for fair-use limits: which AI provider answered, how many tokens were used, the task type, and whether the request succeeded. These records measure cost and abuse. They do not contain a separate copy of your prompt or your chapter text.',
                'Basic technical details a web server sees with any request, such as browser type, approximate location, and the page you loaded.',
              ]}
            />
          </LegalSection>

          <LegalSection title="How we use your information">
            <LegalList
              items={[
                'To create your account, confirm your email, sign you in, and reset your password when you ask.',
                'To run your workspace: save projects, chapters, preliminary pages, drafts, chats, and saved content so you can return to them.',
                'To produce the content you request, such as topic suggestions, outlines, chapters, edits, and questionnaire items.',
                'To personalize the experience with the university, faculty, department, and location details you provide, so topics and examples sit closer to your field.',
                'To collect and report survey responses for the survey you published, and to analyze datasets you import.',
                'To improve the service: to make topic suggestions more relevant, to tune the prompts and instructions behind generation, and to measure whether a generated draft was useful or needed rewriting. The section below explains exactly how.',
                'To enforce fair-use limits, prevent abuse, and keep the service available.',
                'To answer your support messages and fix problems you report.',
                'To keep records required by law, and to protect the rights and safety of users and of FinalYearNG.',
              ]}
            />
            <LegalParagraph>
              We do not use your project content to build advertising profiles, and we do
              not use it to decide what adverts you see. Improving the product and selling
              advertising are different things, and only the first one happens here.
            </LegalParagraph>
          </LegalSection>

          <LegalSection title="Using your work to improve FinalYearNG">
            <LegalParagraph>
              This section is here because it is the part of a privacy policy students
              most often feel was hidden from them, so it gets its own heading rather
              than a clause at the end.
            </LegalParagraph>
            <LegalParagraph>
              We review topics, drafts, and chat exchanges to understand where the
              workspace is weak. A topic that every student rewrites is a signal the topic
              was poorly framed. A chapter that is consistently regenerated three times
              tells us the first prompt is doing too little. Over time this is how the
              topics, prompts, and drafts get better.
            </LegalParagraph>
            <LegalParagraph>What that means in practice:</LegalParagraph>
            <LegalList
              items={[
                'We use your content to improve our own prompts, our topic bank, our writing guidance, and our quality checks. This is an internal improvement process, not a public release of your project.',
                'Before content is used for this purpose, identifying details are removed: your name, email address, matric number, supervisor name, and anything else that points back to you or your institution.',
                'We do not publish improved topics in a form that would let another student trace them to your project.',
                'We do not use survey responses submitted by your respondents for this purpose. Those answers belong to your study and to the people who filled them in, and they are excluded.',
                'Your content is not sold, and it is not handed to another student as a ready-made project.',
                'You can opt out yourself, at any time, from Settings under Data and privacy. Switch off “Use my writing to improve FinalYearNG” and your account stops being included from that point on.',
              ]}
            />
            <LegalParagraph>
              If we ever want to go further, for example by fine-tuning a model on student
              work rather than improving prompts and topic framing, this page will say so
              explicitly and the effective date will change before that happens. We will
              not quietly widen this section.
            </LegalParagraph>
            <LegalParagraph>
              If you are unsure whether to opt out, consider this: opting out does not
              remove any feature from your account. You keep the same workspace, the same
              AI chat, and the same drafts. You are only saying that your writing should
              not be read to improve the product.
            </LegalParagraph>
            <LegalParagraph>
              The switch is in Settings, under Data and privacy. It takes effect
              immediately and you can change your mind in either direction at any time.
            </LegalParagraph>
          </LegalSection>

          <LegalSection title="AI features and how your text is processed">
            <LegalParagraph>
              FinalYearNG generates text with third-party AI models. When you ask for a
              topic, chapter, edit, questionnaire, or chat reply, we send the text needed
              for that request to our AI provider: your message plus the relevant context
              from your project. The provider returns the generated text, and we save it
              to your project.
            </LegalParagraph>
            <LegalList
              items={[
                'Our AI providers are Google (Gemini models) and DeepSeek. We may change providers as the service develops.',
                'They act as processors for that request. They receive your text to produce the response, not to reuse, publish, or resell it.',
                'Our providers do not train their own models on your project text through our use of them. Any improvement we make is our own internal work, described in the section above.',
                'We do not grant any AI provider ownership of your project, and we do not permit the use of your work for advertising.',
                'Generated text is a draft. You decide what stays in your project, and you are responsible for checking it against your department’s rules and your supervisor’s guidance.',
              ]}
            />
          </LegalSection>

          <LegalSection title="Surveys you publish and other people’s data">
            <LegalParagraph>
              The survey tool lets you publish a questionnaire and collect answers from
              respondents. Those answers are stored in your account so you can analyze
              them and report results. Respondents are giving their information to you,
              through a tool we host.
            </LegalParagraph>
            <LegalList
              items={[
                'You are responsible for what you ask respondents and for explaining why you are collecting it, as your department and ethics rules require.',
                'Ask only what your study needs. Do not collect names, phone numbers, or other identifiers unless your research genuinely requires them and your respondents understand why.',
                'We do not read survey responses for our own purposes, and we do not publish them.',
              ]}
            />
          </LegalSection>

          <LegalSection title="What we do not do with your data">
            <LegalList
              items={[
                'We do not sell, rent, trade, or license your personal information to anyone.',
                'We do not give your account details, projects, drafts, chats, or survey responses to data brokers, advertisers, or marketing partners.',
                'We do not publish your work or share it on social media without your instruction.',
                'We do not sell access to your projects, and we do not hand them to other students as a ready-made library.',
                'We do not send your project text to any service that is not needed to deliver a feature you used.',
                'We do not use your password, and we cannot recover it in readable form. We will never ask you for it by email or chat.',
              ]}
            />
          </LegalSection>

          <LegalSection title="The outside services that help us run FinalYearNG">
            <LegalParagraph>
              Running a web application requires specialist providers. These are the only
              outside services that come into contact with your data, and each one is
              limited to a specific job:
            </LegalParagraph>
            <LegalList
              items={[
                'Hosting and database providers that store the application and its data.',
                'An email delivery provider that sends account confirmation and password reset messages.',
                'Google, only if you choose Continue with Google, to confirm your identity.',
                'Google (Gemini) and DeepSeek, to generate the text you request in the workspace.',
                'Google Tag Manager (Google Analytics) and the Meta Pixel, which measure page visits and completed sign-ups on the public site.',
              ]}
            />
            <LegalParagraph>
              These providers work on our instructions and for the purpose we engaged them
              for. They are not allowed to use your information for their own marketing, and
              none of them receives your password or your project content for advertising.
              If we ever need to involve a new provider in handling personal data, this page
              will be updated first.
            </LegalParagraph>
          </LegalSection>

          <LegalSection title="When the law requires disclosure">
            <LegalParagraph>
              We may disclose information if we are legally required to: for example, in
              response to a valid court order, a lawful request from a regulator, or where
              disclosure is necessary to investigate fraud, abuse, or a serious threat to
              someone’s safety. Where we are allowed to tell you about such a request, we
              will.
            </LegalParagraph>
            <LegalParagraph>
              Administrative accounts at FinalYearNG can see account and project records
              for support, moderation, and abuse investigation. That access is limited to
              staff who need it for those tasks, and it is not used to browse student work
              out of curiosity.
            </LegalParagraph>
          </LegalSection>

          <LegalSection title="Cookies, local storage, and measurement">
            <LegalParagraph>
              The workspace keeps your session token and a few preferences in your
              browser’s local storage rather than in tracking cookies. Logging out removes
              the session token from that device.
            </LegalParagraph>
            <LegalParagraph>
              The public site also loads Google Tag Manager, which includes Google
              Analytics, and the Meta Pixel. These tools measure how many people visit,
              which pages they open, and whether a sign-up was completed. They may set
              cookies and receive your IP address, browser details, the page address, and
              the sign-up event.
            </LegalParagraph>
            <LegalParagraph>
              They do not receive your password, your project text, drafts, chat messages,
              survey answers, or imported data. You can block or clear these cookies in
              your browser settings. The workspace will still work; only the site-wide
              measurement stops.
            </LegalParagraph>
          </LegalSection>

          <LegalSection title="How we protect your information">
            <LegalList
              items={[
                'Passwords are hashed before they are stored and are never returned in API responses.',
                'Protected pages and data are served only to signed-in requests that carry a valid session token.',
                'Invalid or expired sessions are cleared automatically, so a rejected token cannot keep opening restricted pages.',
                'Sessions are invalidated when you log out or change your password.',
                'Traffic between your browser and our servers is served over HTTPS in production, so it is encrypted in transit.',
                'Access to production systems and the database is limited to people who need it to operate the service.',
              ]}
            />
            <LegalParagraph>
              No online service can promise perfect security. If we ever become aware of a
              breach that affects your personal information, we will notify affected users
              and the relevant authority as required by applicable law.
            </LegalParagraph>
          </LegalSection>

          <LegalSection title="How long we keep your information">
            <LegalParagraph>
              We keep your account and workspace data while your account is open, because
              that is what lets you return to your project.
            </LegalParagraph>
            <LegalList
              items={[
                'If you delete a project, conversation, saved item, survey, or dataset, it is removed from your workspace.',
                'If you delete your account from Settings, we delete your account record along with your projects, chapters, preliminary pages, saved content, and conversations.',
                'Routine backups may keep a copy for a short period before they are overwritten.',
                'De-identified lessons drawn from your work, such as an improved topic framing or a better prompt, may outlive your account. They are not your project, they do not name you, and they cannot be traced back to you.',
                'Usage counters for fair-use limits are kept only as long as they are needed to measure limits and prevent abuse.',
                'Support messages are kept while they are useful for resolving issues and improving help content.',
              ]}
            />
            <LegalParagraph>
              We recommend exporting any work you want to keep before you delete a project
              or your account, so your own copy does not depend on the workspace.
            </LegalParagraph>
          </LegalSection>

          <LegalSection title="Your rights">
            <LegalParagraph>
              Under the Nigeria Data Protection Act 2023 you have the right to:
            </LegalParagraph>
            <LegalList
              items={[
                'Know what personal information we hold about you and receive a copy of it.',
                'Correct information that is inaccurate or out of date. Most of it you can edit yourself in Settings and the project editor.',
                'Delete your account and the work attached to it. Settings has a Delete Account option.',
                'Export your work. Chapters and preliminary pages can be downloaded as documents.',
                'Object to, or ask us to restrict, a particular use of your information. That includes asking us to stop using your work to improve the product.',
                'Withdraw consent where a feature relies on consent, without affecting what already happened lawfully.',
                'Complain to the Nigeria Data Protection Commission if you believe we have handled your information badly.',
              ]}
            />
            <LegalParagraph>
              To exercise a right that is not covered by a button in the app, send us a
              message through the{' '}
              <Link
                to="/contact"
                className="font-medium text-neutral-950 underline decoration-neutral-400 underline-offset-4 transition-colors hover:decoration-neutral-950 dark:text-white dark:decoration-neutral-600 dark:hover:decoration-white"
              >
                contact page
              </Link>
              . We will confirm what we need to verify your identity, and we will respond
              within the period the law allows.
            </LegalParagraph>
          </LegalSection>

          <LegalSection title="Age and eligibility">
            <LegalParagraph>
              FinalYearNG is built for university students working on an academic project.
              It is not directed at children. If you are under 18, use the service with the
              permission of a parent or guardian, and follow your institution’s rules about
              research involving minors. We do not knowingly collect information from
              children outside that context.
            </LegalParagraph>
          </LegalSection>

          <LegalSection title="Where your information is processed">
            <LegalParagraph>
              We serve students in Nigeria, and some of the providers listed above may
              process data on servers outside Nigeria. Where information is transferred
              across borders, we rely on providers that offer contractual protections for
              the data they handle, and we keep the scope of that processing limited to the
              service you asked for.
            </LegalParagraph>
          </LegalSection>

          <LegalSection title="Your work stays yours">
            <LegalParagraph>
              You own the topics, chapters, drafts, and other content you create or upload.
              We claim no ownership of your project, and we do not need a licence to use it
              beyond storing it, processing it to deliver the features you requested, and
              showing it back to you. If you stop using FinalYearNG, export the versions you
              want to keep.
            </LegalParagraph>
          </LegalSection>

          <LegalSection title="Changes to this policy">
            <LegalParagraph>
              If how we handle data changes, this page will be updated and the effective
              date at the top will change with it. Material changes that affect how your
              existing data is used will be highlighted here before they take effect, so you
              can decide whether to continue using the service.
            </LegalParagraph>
          </LegalSection>

          <LegalSection title="Questions about this policy">
            <LegalParagraph>
              If anything here is unclear, or you want to make a request about your data,
              use the{' '}
              <Link
                to="/contact"
                className="font-medium text-neutral-950 underline decoration-neutral-400 underline-offset-4 transition-colors hover:decoration-neutral-950 dark:text-white dark:decoration-neutral-600 dark:hover:decoration-white"
              >
                contact page
              </Link>
              . Questions about privacy go to the same place as account questions, and
              they reach us directly.
            </LegalParagraph>
          </LegalSection>
        </div>
      </section>
    </MarketingPageShell>
  );
};

export default PrivacyPolicy;
