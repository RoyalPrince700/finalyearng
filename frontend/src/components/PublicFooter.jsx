import { Link } from 'react-router-dom';
import { FaFacebook, FaInstagram, FaTiktok, FaXTwitter } from 'react-icons/fa6';
import { LuArrowUpRight } from 'react-icons/lu';
import { FOOTER_COLUMNS } from '../constants/navigation';
import { LOGO_ALT, SOCIAL_LINKS } from '../constants/site';
import SiteLink from './SiteLink';
import ThemeToggle from './ThemeToggle';

const socialIconClass =
  'inline-flex h-10 w-10 items-center justify-center rounded-full border border-neutral-300 text-neutral-600 transition-colors hover:border-neutral-950 hover:text-neutral-950 dark:border-neutral-700 dark:text-neutral-400 dark:hover:border-white dark:hover:text-white';

const PublicFooter = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-neutral-400/50 bg-white dark:border-neutral-800 dark:bg-neutral-950">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div className="max-w-xs">
            <Link to="/" className="inline-flex">
              <img
                src="/brand/finalyearng-logo.png"
                alt={LOGO_ALT}
                width="1200"
                height="295"
                className="h-8 w-auto dark:hidden"
              />
              <img
                src="/brand/finalyearng-logo-on-dark.png"
                alt={LOGO_ALT}
                width="1200"
                height="295"
                className="hidden h-8 w-auto dark:block"
              />
            </Link>
            <p className="mt-3 text-sm leading-6 text-neutral-600 dark:text-neutral-400">
              An AI workspace for undergraduate research. Generate topics, draft chapters, plan literature reviews and export project work.
            </p>
            <Link
              to="/chat"
              className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-950 transition-colors hover:border-neutral-950 hover:bg-neutral-100 dark:border-neutral-700 dark:text-white dark:hover:border-white dark:hover:bg-neutral-900"
            >
              Start a chat
              <LuArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
            <div className="mt-5 flex items-center gap-2">
              <a
                href={SOCIAL_LINKS.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className={socialIconClass}
                aria-label="FinalYearNG on Facebook"
              >
                <FaFacebook className="h-4 w-4" aria-hidden />
              </a>
              <a
                href={SOCIAL_LINKS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className={socialIconClass}
                aria-label="FinalYearNG on Instagram"
              >
                <FaInstagram className="h-4 w-4" aria-hidden />
              </a>
              <a
                href={SOCIAL_LINKS.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className={socialIconClass}
                aria-label="FinalYearNG on TikTok"
              >
                <FaTiktok className="h-4 w-4" aria-hidden />
              </a>
              <a
                href={SOCIAL_LINKS.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className={socialIconClass}
                aria-label="FinalYearNG on X (Twitter)"
              >
                <FaXTwitter className="h-4 w-4" aria-hidden />
              </a>
            </div>
          </div>

          {FOOTER_COLUMNS.map((column) => (
            <div key={column.heading}>
              <p className="text-sm font-medium text-neutral-950 dark:text-white">{column.heading}</p>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <SiteLink
                      to={link.to}
                      className="text-sm text-neutral-600 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                    >
                      {link.label}
                    </SiteLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-neutral-400/50 pt-6 text-sm text-neutral-500 dark:border-neutral-800 dark:text-neutral-400 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {year} FinalYearNG. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/privacy-policy" className="transition-colors hover:text-neutral-950 dark:hover:text-white">
              Privacy policy
            </Link>
            <Link to="/terms" className="transition-colors hover:text-neutral-950 dark:hover:text-white">
              Terms of service
            </Link>
            <Link to="/academic-integrity" className="transition-colors hover:text-neutral-950 dark:hover:text-white">
              Academic integrity
            </Link>
            <span className="hidden text-neutral-300 dark:text-neutral-700 sm:inline">|</span>
            <span className="inline-flex items-center gap-1">
              English (Nigeria)
            </span>
            <ThemeToggle showLabel className="!rounded-full !px-2 !py-1 text-xs" />
          </div>
        </div>
      </div>
    </footer>
  );
};

export default PublicFooter;
