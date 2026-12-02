import { Link } from 'react-router-dom';
import MarketingPageShell from '../components/MarketingPageShell';
import { PageHero } from '../components/MarketingCta';

const PrivacyPolicy = () => {
  return (
    <MarketingPageShell>
      <PageHero
        eyebrow="Trust"
        title="Privacy Policy"
        description="This page explains what information FinalYearNG uses, why it is needed, and the measures used in the app to help protect it."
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
            <section className="space-y-3">
              <h2 className="text-xl font-medium tracking-tight text-neutral-950 dark:text-white">Information we use</h2>
              <p className="leading-7 text-neutral-600 dark:text-neutral-300">
                FinalYearNG uses the details you provide during registration, such as
                your name, email address, university, faculty, and department, to
                create and manage your account.
              </p>
              <p className="leading-7 text-neutral-600 dark:text-neutral-300">
                The app also uses the project content, saved drafts, generated topics,
                conversations, and other writing inputs you create so features like
                project editing, saved content, and AI-assisted generation can work as
                expected.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-medium tracking-tight text-neutral-950 dark:text-white">How your data is used</h2>
              <ul className="list-disc space-y-2 pl-5 leading-7 text-neutral-600 dark:text-neutral-300">
                <li>To create your account and sign you in securely.</li>
                <li>To personalize your workspace with your academic profile details.</li>
                <li>To save your projects, drafts, and saved content for later access.</li>
                <li>To process AI requests when you ask the platform to generate topics, outlines, chapters, or chat responses.</li>
                <li>To support administration features such as account and project oversight for authorized admins.</li>
              </ul>
              <p className="leading-7 text-neutral-600 dark:text-neutral-300">
                We do not sell, share, or disclose your personal information to third
                parties or to anyone outside the platform except where disclosure is
                required by law. Your information is used only to provide and support
                the FinalYearNG service.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-medium tracking-tight text-neutral-950 dark:text-white">How your data is protected</h2>
              <p className="leading-7 text-neutral-600 dark:text-neutral-300">
                FinalYearNG uses authenticated requests for protected areas of the app.
                After sign in, an access token is stored on your device and sent with
                authorized API requests so restricted pages and account data are only
                available to signed-in users.
              </p>
              <p className="leading-7 text-neutral-600 dark:text-neutral-300">
                The app removes invalid sessions automatically when authorization fails,
                which helps prevent continued access with expired or rejected tokens.
              </p>
              <p className="leading-7 text-neutral-600 dark:text-neutral-300">
                Protection in transit also depends on how the app is deployed. Using a
                secure HTTPS connection for production deployments is strongly
                recommended so data sent between your browser and the server stays
                encrypted in transit.
              </p>
              <p className="leading-7 text-neutral-600 dark:text-neutral-300">
                You can rest assured that we take the safety of your data seriously
                and work to keep your information secure within the platform.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-medium tracking-tight text-neutral-950 dark:text-white">Your choices</h2>
              <p className="leading-7 text-neutral-600 dark:text-neutral-300">
                You can review and update some account information from your profile
                settings. Logging out removes the stored session token from this device.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-medium tracking-tight text-neutral-950 dark:text-white">Contact and updates</h2>
              <p className="leading-7 text-neutral-600 dark:text-neutral-300">
                If your privacy practices change, this page should be updated to reflect
                the latest handling of user data and security protections.
              </p>
            </section>
        </div>
      </section>
    </MarketingPageShell>
  );
};

export default PrivacyPolicy;
