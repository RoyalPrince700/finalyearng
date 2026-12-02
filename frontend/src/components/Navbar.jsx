import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LuMenu, LuLayoutDashboard } from 'react-icons/lu';
import ProjectTopicBar from './ProjectTopicBar';
import ThemeToggle from './ThemeToggle';

const Navbar = ({ onMenuClick }) => {
  const { user } = useAuth();

  return (
    <nav className="nav-bar border-b border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
      <div className="nav-bar-pad h-full w-full">
        <div className="flex h-full items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              type="button"
              className="nav-hit -ml-2 w-11 shrink-0 rounded-2xl text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white md:hidden"
              onClick={onMenuClick}
              aria-label="Open menu"
            >
              <LuMenu className="h-6 w-6" />
            </button>
            <ProjectTopicBar />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle className="!h-11 !w-11 !justify-center !p-0" />
            {user ? (
              user.role === 'admin' && (
                <Link
                  to="/admin"
                  className="nav-hit hidden gap-2 rounded-2xl bg-neutral-900 px-4 text-sm font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white md:flex"
                >
                  <LuLayoutDashboard className="w-4 h-4" />
                  Admin Dashboard
                </Link>
              )
            ) : (
              <>
                <Link
                  to="/signin"
                  className="nav-hit rounded-2xl px-4 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  className="nav-hit rounded-2xl bg-primary-600 px-4 text-sm font-medium text-white transition-colors hover:bg-primary-700 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
