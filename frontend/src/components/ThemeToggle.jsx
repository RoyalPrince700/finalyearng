import { LuMoon, LuSun } from 'react-icons/lu';
import { useTheme } from '../context/ThemeContext';

const ThemeToggle = ({ className = '', showLabel = false, variant = 'default' }) => {
  const { isDark, toggleTheme } = useTheme();

  const base =
    variant === 'glass'
      ? 'text-white/70 hover:text-white hover:bg-white/10 focus:ring-white/30'
      : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:text-white dark:hover:bg-neutral-800 focus:ring-primary-500';

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleTheme();
      }}
      className={`inline-flex items-center gap-2 rounded-2xl p-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-neutral-900 ${base} ${className}`}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
    >
      {isDark ? <LuSun className="h-5 w-5" aria-hidden /> : <LuMoon className="h-5 w-5" aria-hidden />}
      {showLabel && <span>{isDark ? 'Light' : 'Dark'}</span>}
    </button>
  );
};

export default ThemeToggle;