import { Link } from 'react-router-dom';
import MarketingPageShell from '../components/MarketingPageShell';
import { PageHero } from '../components/MarketingCta';
import {
  LegalList,
  LegalParagraph,
  LegalSection,
  LegalSummary,
} from '../components/LegalLayout';

const LAST_UPDATED = '10 December 2026';

const summaryPoints = [
  'FinalYearNG is a writing and research workspace. It helps you plan, draft and organise a final year project.',
  'It is not your supervisor, your department, or a substitute for your own reading, data, and thinking.',
  'You own your work. We store and process it to run the features you use, and — unless you opt out — to improve the product.',
  'AI output can be wrong, incomplete, or similar to other text. You must check facts, verify citations, and follow your department’s rules.',
  'If you misuse the service or break these terms, we may suspend or close your account.',
];

const TermsOfService = () => {
  return (
    <MarketingPageShell>
      <PageHero
        eyebrow="Trust"
        title="Terms of Service"
        description="The agreement between you and FinalYearNG: what the service does, what it does not do, what you are responsible for, and the limits of our responsibility."
      >
        <Link
          to="/privacy-policy"
          className="inline-flex items-center justify-center rounded-full border border-neutral-300 px-6 py-3 text-base font-medium text-neutral-950 transition-colors hover:border-neutral-950 hover:bg-neutral-100 dark:border-neutral-700 dark:text-white dark:hover:border-white dark:hover:bg-neutral-900"
        >
          Read the privacy policy
        </Link>
      </PageHero>

      <section className="border-t border-neutral-400/50 px-4 py-16 dark:border-neutral-800 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-3xl space-y-12">
          <LegalSummary
            updated={LAST_UPDATED}
            title="The short version"
            items={summaryPoints}
            footnote="This summary is for orientation only. The numbered sections below are the agreement, and they apply if there is ever a disagreement about how the service is used."
          />

          <LegalSection title="1. Who we are and what these terms cover">
            <LegalParagraph>
              FinalYearNG (&ldquo;we&rdquo;, &ldquo;us&rdquo;, &ldquo;the
              service&rdquo;) is a project writing workspace for Nigerian university
              students, available at finalyearng.com. These terms are the agreement
              between you and FinalYearNG for your use of the website, the sign-in
              pages, and the workspace.
            </LegalParagraph>
            <LegalParagraph>
              By creating an account or using the service, you accept these terms and our{' '}
              <Link
                to="/privacy-policy"
                className="font-medium text-neutral-950 underline decoration-neutral-400 underline-offset-4 transition-colors hover:decoration-neutral-950 dark:text-white dark:decoration-neutral-600 dark:hover:decoration-white"
              >
                Privacy Policy
              </Link>
              . If you do not accept them, do not use the service.
            </LegalParagraph>
            <LegalParagraph>
              You must be capable of entering into a binding agreement to use the
              service. If you are under 18, use it only with the permission of a parent or
              guardian, who agrees to these terms on your behalf.
            </LegalParagraph>
          </LegalSection>

          <LegalSection title="2. What FinalYearNG is, and what it is not">
            <LegalParagraph>
              FinalYearNG helps students plan topics, structure chapters, draft text,
              prepare preliminary pages, build questionnaires and surveys, and organise a
              project. Drafting assistance, structure guidance and editing suggestions are
              the product.
            </LegalParagraph>
            <LegalParagraph>
              FinalYearNG is not:
            </LegalParagraph>
            <LegalList
              items={[
                'Your supervisor, lecturer, department, or institution. Their instructions, handbook, and marking decisions always take priority over anything the service suggests.',
                'A guarantee of approval, a particular grade, admission to a defence, or acceptance of your work.',
                'A research ethics committee. You remain responsible for the ethics of any survey, interview, or data collection you carry out.',
                'A source of verified facts, references, statistics, law, or medical advice.',
                'A ghostwriting service. You are the author of the project you submit.',
              ]}
            />
          </LegalSection>

          <LegalSection title="3. Your account">
            <LegalList
              items={[
                'Give accurate information when you register and keep it up to date.',
                'Keep your password private. You are responsible for activity under your account. Tell us promptly if you believe someone else has access.',
                'Use one account for your own work. Do not create accounts to get around usage limits or to impersonate another person.',
                'You may delete your account at any time from Settings. Deleting your account ends this agreement, but it does not undo anything that already happened.',
              ]}
            />
          </LegalSection>

          <LegalSection title="4. Your work stays yours">
            <LegalParagraph>
              You own the topics, chapters, rough notes, questionnaire items, surveys, and
              datasets you create or upload. We claim no ownership of your project.
            </LegalParagraph>
            <LegalParagraph>
              You give us only the limited permission we need to run the service: to
              store your work, process it to produce the features you request, show it
              back to you, and — unless you opt out — study it internally so topics,
              prompts and drafts get better. That permission ends when you delete the
              content or your account, apart from routine backups, records we must keep by
              law, and de-identified improvements that no longer identify you.
            </LegalParagraph>
            <LegalParagraph>
              The improvement use is described in the{' '}
              <Link
                to="/privacy-policy"
                className="font-medium text-neutral-950 underline decoration-neutral-400 underline-offset-4 transition-colors hover:decoration-neutral-950 dark:text-white dark:decoration-neutral-600 dark:hover:decoration-white"
              >
                Privacy Policy
              </Link>
              . We do not publish your project, we do not sell it, and we do not hand it to
              another student as a finished piece of work. If you would rather your writing
              was not used to improve the product, switch it off in Settings under Data and
              privacy: you keep every feature, and only the improvement use stops.
            </LegalParagraph>
            <LegalParagraph>
              You are responsible for having the right to upload anything you upload, and
              for not putting into the workspace material that belongs to someone else
              without permission.
            </LegalParagraph>
          </LegalSection>

          <LegalSection title="5. AI output, accuracy, and academic responsibility">
            <LegalParagraph>
              The workspace generates text using third-party AI models. Generated text is a
              draft produced from patterns in data. It can be inaccurate, out of date,
              incomplete, or confident about something that is wrong. It can also resemble
              text that exists elsewhere.
            </LegalParagraph>
            <LegalParagraph>
              Before any generated text goes into a submission you must:
            </LegalParagraph>
            <LegalList
              items={[
                'Read and understand every sentence, and rewrite anything you cannot explain or defend.',
                'Check facts, figures, names, dates, and legal or scientific claims against reliable sources.',
                'Confirm that every citation exists and that you have actually read the source you cite.',
                'Use your own data, results, and analysis. Do not let the service invent findings.',
                'Follow your department’s rules on AI tools, and disclose AI use where your institution requires disclosure.',
              ]}
            />
            <LegalParagraph>
              We do not promise that generated text is original, plagiarism-free, or that it
              will pass a similarity checker or an AI detector. Those checks depend on many
              things outside our control, including how the text is edited and what else
              exists in the world. The author is you, and the responsibility for what you
              submit stays with you.
            </LegalParagraph>
            <LegalParagraph>
              Read the{' '}
              <Link
                to="/academic-integrity"
                className="font-medium text-neutral-950 underline decoration-neutral-400 underline-offset-4 transition-colors hover:decoration-neutral-950 dark:text-white dark:decoration-neutral-600 dark:hover:decoration-white"
              >
                academic integrity page
              </Link>{' '}
              for how to use the workspace without breaking your institution’s rules.
            </LegalParagraph>
          </LegalSection>

          <LegalSection title="6. Acceptable use">
            <LegalParagraph>You agree not to:</LegalParagraph>
            <LegalList
              items={[
                'Submit someone else’s project, thesis, or assignment as if the draft were your own work.',
                'Use the service to produce work you are prohibited from producing, including where your department bans AI writing tools for project work.',
                'Collect survey responses without the consent, information, and approvals your research requires, or use the survey tool for advertising, spam, or harassment.',
                'Upload malware, attempt to break, overload, scrape, or reverse engineer the service, or get around usage limits and paid features.',
                'Use the service to harass, defame, threaten, or discriminate against anyone, or to produce content that is unlawful in Nigeria.',
                'Resell, sublicense, or rebrand the service, or present it as your own product.',
                'Probe or test our security without written permission.',
              ]}
            />
            <LegalParagraph>
              We may suspend or close an account that breaks these rules. Where the issue
              is minor, we will try to explain it and give you a chance to correct it.
            </LegalParagraph>
          </LegalSection>

          <LegalSection title="7. Surveys and research involving other people">
            <LegalParagraph>
              The survey tool lets you publish a questionnaire and collect answers from
              respondents. Those respondents are giving their information to you, and you
              decide what to ask and how to use the answers.
            </LegalParagraph>
            <LegalParagraph>
              You are responsible for obtaining any consent, permission, or ethics approval
              your institution requires, for telling respondents why you are collecting
              their data, for keeping answers confidential, and for storing your own copies
              securely. Do not ask respondents for identifying details unless your research
              genuinely needs them and the respondents understand why.
            </LegalParagraph>
          </LegalSection>

          <LegalSection title="8. Availability, limits, and changes to the service">
            <LegalList
              items={[
                'We work to keep the service available, but we do not promise uninterrupted access. Maintenance, provider outages, and network problems can interrupt it.',
                'Usage limits exist to keep the service usable for everyone. We may change them, and we may apply fair-use limits to individual accounts.',
                'The service is currently free. If paid plans are introduced, prices and billing terms will be shown before you pay, and these terms will be updated.',
                'We may add, change, or remove features. We will not deliberately delete your work without giving you a reasonable chance to export it, except where we must act to stop abuse or comply with the law.',
              ]}
            />
          </LegalSection>

          <LegalSection title="9. Third-party services">
            <LegalParagraph>
              Some features rely on outside providers, including AI models, hosting, email
              delivery, and optional Google sign-in. Those providers are described in the{' '}
              <Link
                to="/privacy-policy"
                className="font-medium text-neutral-950 underline decoration-neutral-400 underline-offset-4 transition-colors hover:decoration-neutral-950 dark:text-white dark:decoration-neutral-600 dark:hover:decoration-white"
              >
                Privacy Policy
              </Link>
              . Their own terms apply to their services, and we are not responsible for
              their independent acts or outages.
            </LegalParagraph>
          </LegalSection>

          <LegalSection title="10. Ending your access">
            <LegalParagraph>
              You can stop using the service at any time, and you can delete your account
              from Settings. We may suspend or close an account that breaks these terms,
              that is used to harm someone, or where we are required to act by law. Where it
              is reasonable to do so, we will tell you why.
            </LegalParagraph>
            <LegalParagraph>
              Before you close or lose access to your account, export the versions of your
              work you want to keep. Your own copy should not depend on the workspace.
            </LegalParagraph>
          </LegalSection>

          <LegalSection title="11. Disclaimers">
            <LegalParagraph>
              The service and all generated content are provided &ldquo;as is&rdquo; and
              &ldquo;as available&rdquo;. To the extent permitted by law, we make no
              warranties of any kind, express or implied, including any warranty that the
              service will be error-free, that generated text will be accurate or original,
              or that it will meet your institution’s requirements.
            </LegalParagraph>
            <LegalParagraph>
              Nothing on the service is legal, medical, financial, or professional advice.
              Do not rely on generated text for a decision that matters without checking a
              qualified source.
            </LegalParagraph>
          </LegalSection>

          <LegalSection title="12. Limitation of liability">
            <LegalParagraph>
              To the maximum extent permitted by Nigerian law, FinalYearNG is not liable for
              indirect or consequential loss, loss of marks, loss of academic standing,
              loss of opportunity, loss of data, or loss of reputation arising from your use
              of the service or from generated content. Our total liability for any claim
              relating to the service is limited to the amount you paid us in the twelve
              months before the claim arose, or to the equivalent of one month of the
              applicable subscription where the service is free.
            </LegalParagraph>
            <LegalParagraph>
              Nothing in these terms excludes liability that cannot lawfully be excluded,
              including liability for fraud or for death or personal injury caused by our
              negligence.
            </LegalParagraph>
          </LegalSection>

          <LegalSection title="13. Indemnity">
            <LegalParagraph>
              You agree to cover FinalYearNG against claims, losses, and reasonable costs
              that arise from your content, from your research or survey activity, from your
              breach of these terms, or from your use of the service in a way that harms
              another person. This does not apply where the claim is caused by our own
              breach or negligence.
            </LegalParagraph>
          </LegalSection>

          <LegalSection title="14. Changes to these terms">
            <LegalParagraph>
              We may update these terms as the service develops. The effective date at the
              top of this page will change when we do. Material changes will be highlighted
              here before they take effect; continuing to use the service after a change
              means you accept the updated terms.
            </LegalParagraph>
          </LegalSection>

          <LegalSection title="15. Governing law and disputes">
            <LegalParagraph>
              These terms are governed by the laws of the Federal Republic of Nigeria, and
              the courts of Nigeria have jurisdiction over any dispute arising from them.
              Before starting a formal claim, please write to us through the contact page:
              most problems are easier to fix directly.
            </LegalParagraph>
          </LegalSection>

          <LegalSection title="16. Contact">
            <LegalParagraph>
              Questions about these terms, or a request relating to your account, can be
              sent through the{' '}
              <Link
                to="/contact"
                className="font-medium text-neutral-950 underline decoration-neutral-400 underline-offset-4 transition-colors hover:decoration-neutral-950 dark:text-white dark:decoration-neutral-600 dark:hover:decoration-white"
              >
                contact page
              </Link>
              . Privacy questions are handled under the Privacy Policy.
            </LegalParagraph>
          </LegalSection>
        </div>
      </section>
    </MarketingPageShell>
  );
};

export default TermsOfService;
