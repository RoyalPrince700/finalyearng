import { useEffect, useMemo, useRef, useState } from 'react';
import { FaFacebook, FaInstagram, FaTiktok, FaWhatsapp, FaXTwitter } from 'react-icons/fa6';
import { LuArrowLeft, LuArrowRight, LuCheck, LuCopy, LuImage, LuSparkles } from 'react-icons/lu';
import {
  SOCIAL_CAMPAIGNS,
  SOCIAL_PLATFORMS,
  campaignPlatforms,
  formatCampaign,
  formatVariant,
} from '../../constants/socialPosts';

const PLATFORM_ICONS = {
  twitter: FaXTwitter,
  whatsapp: FaWhatsapp,
  facebook: FaFacebook,
  instagram: FaInstagram,
  tiktok: FaTiktok,
};

/**
 * Copy the text without a library. navigator.clipboard needs a secure context;
 * the textarea fallback covers the rest so the button never silently fails.
 */
const copyText = async (text) => {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fall through to the legacy path
    }
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
};

const PlatformChip = ({ platform }) => {
  const Icon = PLATFORM_ICONS[platform.id];
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-black/[0.04] px-2 py-0.5 text-[11px] font-medium text-[#1d1d1f] dark:bg-white/[0.08] dark:text-neutral-200">
      {Icon ? <Icon className="h-3 w-3" aria-hidden /> : null}
      {platform.short}
    </span>
  );
};

const CopyButton = ({ label, text, className = '', onCopied }) => {
  const [state, setState] = useState('idle');
  const timerRef = useRef(null);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const handleCopy = async () => {
    const ok = await copyText(text);
    setState(ok ? 'copied' : 'failed');
    if (ok) onCopied?.(label);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setState('idle'), 2000);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-live="polite"
      className={`inline-flex items-center gap-1.5 rounded-[10px] px-3 py-1.5 text-[12px] font-medium transition-colors ${
        state === 'copied'
          ? 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
          : state === 'failed'
            ? 'bg-amber-500/10 text-amber-800 dark:text-amber-300'
            : 'bg-[#1d1d1f] text-white hover:bg-[#3a3a3c] dark:bg-white dark:text-[#1d1d1f] dark:hover:bg-neutral-200'
      } ${className}`}
    >
      {state === 'copied' ? (
        <LuCheck className="h-3.5 w-3.5" aria-hidden />
      ) : (
        <LuCopy className="h-3.5 w-3.5" aria-hidden />
      )}
      {state === 'copied' ? 'Copied' : state === 'failed' ? 'Select the text below' : label}
    </button>
  );
};

const CampaignCard = ({ campaign, index, onOpen }) => {
  const platforms = campaignPlatforms(campaign);

  return (
    <button
      type="button"
      onClick={() => onOpen(campaign.id)}
      className="group flex h-full flex-col rounded-[18px] border border-black/[0.06] bg-white p-5 text-left transition-colors hover:border-black/20 dark:border-white/[0.08] dark:bg-neutral-900 dark:hover:border-white/20"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-black/[0.04] text-[12px] font-semibold tabular-nums text-[#1d1d1f] dark:bg-white/[0.08] dark:text-white">
          {index + 1}
        </span>
        {campaign.badge ? (
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
              index === 0
                ? 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                : 'bg-black/[0.04] text-[#6e6e73] dark:bg-white/[0.08] dark:text-neutral-300'
            }`}
          >
            {campaign.badge}
          </span>
        ) : null}
      </div>

      <h3 className="mt-3 text-[15px] font-semibold tracking-tight text-[#1d1d1f] dark:text-white">
        {campaign.title}
      </h3>
      <p className="mt-1.5 flex-1 text-[13px] leading-6 text-[#6e6e73] dark:text-neutral-400">
        {campaign.summary}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        {platforms.map((platform) => (
          <PlatformChip key={platform.id} platform={platform} />
        ))}
      </div>

      <span className="mt-4 inline-flex items-center gap-1 text-[12px] font-medium text-[#1d1d1f] dark:text-white">
        Open versions
        <LuArrowRight
          className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
          aria-hidden
        />
      </span>
    </button>
  );
};

const CampaignDetail = ({ campaign, onBack }) => {
  const platforms = useMemo(() => campaignPlatforms(campaign), [campaign]);
  const [activePlatform, setActivePlatform] = useState(platforms[0]?.id || '');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    setActivePlatform(platforms[0]?.id || '');
    setNotice('');
  }, [campaign.id, platforms]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(''), 2500);
    return () => clearTimeout(timer);
  }, [notice]);

  const platform = platforms.find((item) => item.id === activePlatform) || platforms[0];
  const variant = campaign.variants[platform?.id];
  const text = formatVariant(campaign, platform?.id);
  const charCount = variant?.text.length || 0;
  const overLimit = platform?.limit ? charCount > platform.limit : false;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#6e6e73] transition-colors hover:text-[#1d1d1f] dark:text-neutral-400 dark:hover:text-white"
          >
            <LuArrowLeft className="h-3.5 w-3.5" aria-hidden />
            All campaigns
          </button>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <h2 className="text-[21px] font-semibold tracking-tight text-[#1d1d1f] dark:text-white">
              {campaign.title}
            </h2>
            {campaign.badge ? (
              <span className="rounded-full bg-black/[0.04] px-2 py-0.5 text-[11px] font-medium text-[#6e6e73] dark:bg-white/[0.08] dark:text-neutral-300">
                {campaign.badge}
              </span>
            ) : null}
          </div>
          <p className="mt-1.5 max-w-2xl text-[14px] leading-6 text-[#6e6e73] dark:text-neutral-400">
            {campaign.summary}
          </p>
          {campaign.goal ? (
            <p className="mt-1 text-[13px] text-[#86868b] dark:text-neutral-500">Goal: {campaign.goal}</p>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <CopyButton
            label="Copy all versions"
            text={formatCampaign(campaign)}
            onCopied={() => setNotice('Every version copied with its platform heading.')}
          />
        </div>
      </div>

      <div className="admin-seg flex-wrap gap-0.5" role="group" aria-label="Platform version">
        {platforms.map((item) => {
          const Icon = PLATFORM_ICONS[item.id];
          const active = item.id === platform?.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setActivePlatform(item.id)}
              className={`admin-seg-btn inline-flex items-center gap-1.5 ${
                active ? 'admin-seg-btn-active' : ''
              }`}
            >
              {Icon ? <Icon className="h-3.5 w-3.5" aria-hidden /> : null}
              {item.label}
            </button>
          );
        })}
      </div>

      {notice ? (
        <div className="rounded-[12px] border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-[13px] text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
          {notice}
        </div>
      ) : null}

      {variant ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="admin-surface overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] px-5 py-3 dark:border-white/[0.08]">
              <div className="flex items-center gap-2">
                <p className="text-[13px] font-medium text-[#1d1d1f] dark:text-white">{platform.label}</p>
                <span
                  className={`text-[11px] tabular-nums ${
                    overLimit ? 'text-red-600 dark:text-red-400' : 'text-[#86868b] dark:text-neutral-500'
                  }`}
                >
                  {charCount}
                  {platform.limit ? ` / ${platform.limit}` : ''} characters
                </span>
              </div>
              <CopyButton
                label={`Copy for ${platform.short}`}
                text={text}
                onCopied={() => setNotice(`${platform.label} version copied. Paste it straight into the app.`)}
              />
            </div>

            <div className="px-5 py-5">
              <pre className="whitespace-pre-wrap break-words font-sans text-[14px] leading-7 text-[#1d1d1f] dark:text-neutral-100">
                {variant.text}
              </pre>
            </div>

            {overLimit ? (
              <div className="border-t border-black/[0.06] px-5 py-3 text-[12px] text-red-600 dark:border-white/[0.08] dark:text-red-400">
                Over the {platform.limit}-character limit. Cut a line before you paste it in.
              </div>
            ) : null}
          </div>

          <aside className="space-y-4">
            <div className="admin-surface p-4">
              <h3 className="flex items-center gap-1.5 text-[13px] font-semibold text-[#1d1d1f] dark:text-white">
                <LuSparkles className="h-3.5 w-3.5 text-[#86868b]" aria-hidden />
                How to post it
              </h3>
              <p className="mt-2 text-[12px] leading-6 text-[#6e6e73] dark:text-neutral-400">
                {platform.hint}
              </p>
            </div>

            <div className="admin-surface p-4">
              <h3 className="flex items-center gap-1.5 text-[13px] font-semibold text-[#1d1d1f] dark:text-white">
                <LuImage className="h-3.5 w-3.5 text-[#86868b]" aria-hidden />
                Media
              </h3>
              <p className="mt-2 text-[12px] leading-6 text-[#6e6e73] dark:text-neutral-400">
                {variant.media || 'No media needed. Text-only posts work for this one.'}
              </p>
            </div>

            <div className="rounded-[16px] border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900/60 dark:bg-amber-950/30">
              <h3 className="text-[13px] font-semibold text-amber-900 dark:text-amber-200">
                Before you publish
              </h3>
              <ul className="mt-2 space-y-1.5 text-[12px] leading-5 text-amber-800/90 dark:text-amber-200/80">
                <li>· Read it once out loud. Cut anything you would not say in a group chat.</li>
                <li>· Never claim the draft is plagiarism-free or graded. You cannot promise that.</li>
                <li>· Check the link opens the live site, not localhost.</li>
              </ul>
            </div>
          </aside>
        </div>
      ) : null}
    </div>
  );
};

const AdminSocialPosts = () => {
  const [activeId, setActiveId] = useState(null);
  const activeCampaign = SOCIAL_CAMPAIGNS.find((campaign) => campaign.id === activeId) || null;

  return (
    <div className="space-y-8">
      <header>
        <p className="admin-eyebrow">Social</p>
        <h1 className="admin-page-title mt-1">Ready-to-post copy</h1>
        <p className="admin-page-subtitle">
          {SOCIAL_CAMPAIGNS.length} campaigns × {SOCIAL_PLATFORMS.length} platforms. Open a campaign,
          pick the platform, and copy the version — the wording is already sized for that app.
        </p>
      </header>

      {activeCampaign ? (
        <CampaignDetail campaign={activeCampaign} onBack={() => setActiveId(null)} />
      ) : (
        <>
          <div className="rounded-[16px] border border-black/[0.06] bg-white p-4 dark:border-white/[0.08] dark:bg-neutral-900">
            <p className="text-[13px] leading-6 text-[#6e6e73] dark:text-neutral-400">
              <span className="font-medium text-[#1d1d1f] dark:text-white">Post in this order:</span>{' '}
              {SOCIAL_CAMPAIGNS.map((campaign) => campaign.title).join(' → ')}. The launch post goes out
              first; the others only work once people know the product exists.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {SOCIAL_CAMPAIGNS.map((campaign, index) => (
              <CampaignCard
                key={campaign.id}
                campaign={campaign}
                index={index}
                onOpen={setActiveId}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default AdminSocialPosts;
