/**
 * FinalYearNG brand — "The Capstone".
 *
 * Five tiers stacked into a stepped summit: four ink tiers (Chapters 1–4)
 * carry the final tier — the capstone — in green. Geometry mirrors the master
 * files in the design studio (graphics/frontend/src/fliers/finalyearng) and
 * the static exports in /public/brand.
 *
 * The mark uses `currentColor` for the tiers, so it follows the surrounding
 * text color in light and dark mode; the capstone stays brand green.
 */
import { useId } from 'react';

const MARK_TIERS = [
  { x: 4, y: 79, w: 88 },
  { x: 13, y: 60, w: 70 },
  { x: 22, y: 41, w: 52 },
  { x: 31, y: 22, w: 34 },
];
const MARK_CAP = { x: 40, y: 3, w: 16 };
const TIER_H = 14;
const TIER_R = 4;

// Brand green: accent-600 on light grounds, accent-400 on dark (see /public/brand).
const BRAND_GREEN_BRIGHT = '#34D399';

const capClass = 'fill-accent-600 dark:fill-accent-400';

/** The symbol alone. Tiers follow `currentColor`; capstone is brand green. */
export const BrandMark = ({ size = 28, className = '', title = 'FinalYearNG logo', monochrome = false, ...rest }) => {
  const titleId = useId();
  return (
  <svg
    width={size}
    height={size}
    viewBox="0 0 96 96"
    role="img"
    aria-labelledby={titleId}
    className={`shrink-0 ${className}`}
    {...rest}
  >
    <title id={titleId}>{title}</title>
    {MARK_TIERS.map((t) => (
      <rect key={t.y} x={t.x} y={t.y} width={t.w} height={TIER_H} rx={TIER_R} fill="currentColor" />
    ))}
    <rect
      x={MARK_CAP.x}
      y={MARK_CAP.y}
      width={MARK_CAP.w}
      height={TIER_H}
      rx={TIER_R}
      fill={monochrome ? 'currentColor' : undefined}
      className={monochrome ? undefined : capClass}
    />
  </svg>
  );
};

/** App-icon tile: ink ground, white tiers, bright green capstone. */
export const BrandAppIcon = ({ size = 40, className = '', radius = 0.22 }) => {
  const titleId = useId();
  return (
  <svg width={size} height={size} viewBox="0 0 96 96" role="img" aria-labelledby={titleId} className={`shrink-0 ${className}`}>
    <title id={titleId}>FinalYearNG logo</title>
    <rect width="96" height="96" rx={96 * radius} fill="#0A0A0A" />
    <g transform="translate(48 49) scale(0.68) translate(-48 -48)">
      {MARK_TIERS.map((t) => (
        <rect key={t.y} x={t.x} y={t.y} width={t.w} height={TIER_H} rx={TIER_R} fill="#FFFFFF" />
      ))}
      <rect x={MARK_CAP.x} y={MARK_CAP.y} width={MARK_CAP.w} height={TIER_H} rx={TIER_R} fill={BRAND_GREEN_BRIGHT} />
    </g>
  </svg>
  );
};

/** Wordmark: Manrope 800, tight tracking, "NG" in brand green. */
const WORDMARK_FONT = "'Manrope', 'Noto Sans', system-ui, sans-serif";

export const BrandWordmark = ({ className = '', style, monochrome = false }) => (
  <span
    className={`whitespace-nowrap font-extrabold leading-none tracking-[-0.04em] ${className}`}
    style={{ fontFamily: WORDMARK_FONT, ...style }}
  >
    FinalYear
    <span className={monochrome ? undefined : 'text-accent-600 dark:text-accent-400'}>NG</span>
  </span>
);

/**
 * Primary horizontal lockup. `size` is the mark height in px; the wordmark
 * scales with it (0.5× the mark height, matching the master files).
 */
export const BrandLogo = ({ size = 28, className = '', monochrome = false, wordmarkClassName = '' }) => (
  <span className={`inline-flex items-center ${className}`} style={{ gap: Math.round(size * 0.28) }}>
    <BrandMark size={size} monochrome={monochrome} />
    <BrandWordmark monochrome={monochrome} className={wordmarkClassName} style={{ fontSize: size * 0.56 }} />
  </span>
);

/** Stacked lockup for empty states, auth pages and splash moments. */
export const BrandLogoStacked = ({ size = 72, className = '', monochrome = false, wordmarkClassName = '' }) => (
  <span className={`inline-flex flex-col items-center ${className}`} style={{ gap: Math.round(size * 0.22) }}>
    <BrandMark size={size} monochrome={monochrome} />
    <BrandWordmark monochrome={monochrome} className={wordmarkClassName} style={{ fontSize: size * 0.3 }} />
  </span>
);

export default BrandLogo;
