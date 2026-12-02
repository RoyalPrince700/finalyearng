import { FaFacebook, FaInstagram, FaTiktok, FaXTwitter } from 'react-icons/fa6';
import { SOCIAL_LINKS } from '../constants/site';

const LINKS = [
  { href: SOCIAL_LINKS.facebook, label: 'FinalYearNG on Facebook', Icon: FaFacebook },
  { href: SOCIAL_LINKS.instagram, label: 'FinalYearNG on Instagram', Icon: FaInstagram },
  { href: SOCIAL_LINKS.tiktok, label: 'FinalYearNG on TikTok', Icon: FaTiktok },
  { href: SOCIAL_LINKS.twitter, label: 'FinalYearNG on X (Twitter)', Icon: FaXTwitter },
];

const sizeClasses = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
};

const SocialMediaLinks = ({ size = 'md', className = '' }) => {
  const box = sizeClasses[size] || sizeClasses.md;

  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      {LINKS.map(({ href, label, Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className={`inline-flex ${box} items-center justify-center rounded-full border border-neutral-300 text-neutral-600 transition-colors hover:border-neutral-950 hover:text-neutral-950 dark:border-neutral-700 dark:text-neutral-400 dark:hover:border-white dark:hover:text-white`}
        >
          <Icon className="h-3.5 w-3.5" aria-hidden />
        </a>
      ))}
    </div>
  );
};

export default SocialMediaLinks;
