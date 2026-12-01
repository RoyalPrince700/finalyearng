import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LuMenu, LuLayoutDashboard } from 'react-icons/lu';
import ProjectTopicBar from './ProjectTopicBar';
import ThemeToggle from './ThemeToggle';

const Navbar = ({ onMenuClick }) => {
  const { user } = useAuth();

  return (
    <nav className="bg-white dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-800 h-14 shrink-0">
      <div className="h-full w-full px-4 sm:px-6 lg:px-8">
        <div className="flex h-full items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              type="button"
              className="md:hidden p-2 -ml-2 rounded-2xl text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:text-white dark:hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500 shrink-0"
              onClick={onMenuClick}
              aria-label="Open menu"
            >
              <LuMenu className="h-6 w-6" />
            </button>
            <ProjectTopicBar />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle />
            {user ? (
              user.role === 'admin' && (
                <Link
                  to="/admin"
                  className="hidden md:flex items-center gap-2 px-3 py-2 rounded-2xl text-sm font-medium text-white bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white transition-colors"
                >
                  <LuLayoutDashboard className="w-4 h-4" />
                  Admin Dashboard
                </Link>
              )
            ) : (
              <>
                <Link
                  to="/signin"
                  className="px-3 py-2 rounded-2xl text-sm font-medium text-neutral-700 hover:text-neutral-900 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:text-white dark:hover:bg-neutral-800 transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  className="px-3 py-2 rounded-2xl text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200 transition-colors"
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
