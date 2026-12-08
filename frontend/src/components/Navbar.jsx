import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSignInPrompt } from '../context/SignInPromptContext';
import { LuArrowUpRight, LuBot, LuLayoutDashboard, LuMenu } from 'react-icons/lu';
import ProjectTopicBar from './ProjectTopicBar';
import ThemeToggle from './ThemeToggle';
import { openFyn } from '../utils/fyn';

const Navbar = ({ onMenuClick }) => {
  const { user } = useAuth();
  const { openSignIn } = useSignInPrompt();

  return (
    <nav className="nav-bar border-b border-neutral-400/40 bg-white/85 backdrop-blur-xl dark:border-neutral-800/70 dark:bg-neutral-950/85">
      <div className="nav-bar-pad h-full w-full">
        <div className="flex h-full items-center justify-between gap-4">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              className="nav-hit -ml-2 w-11 shrink-0 rounded-full text-neutral-800 hover:bg-neutral-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:text-neutral-200 dark:hover:bg-neutral-900 md:hidden"
              onClick={onMenuClick}
              aria-label="Open menu"
            >
              <LuMenu className="h-6 w-6" strokeWidth={2.25} />
            </button>
            <ProjectTopicBar />
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => openFyn()}
              className="nav-hit w-11 rounded-full text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-neutral-900 dark:hover:text-white sm:w-auto sm:gap-2 sm:px-3"
              aria-label="Ask FYN, the platform guide"
              title="Ask FYN"
            >
              <LuBot className="h-5 w-5 sm:h-4 sm:w-4" aria-hidden />
              <span className="hidden text-sm font-medium lg:inline">FYN</span>
            </button>
            <ThemeToggle className="!h-11 !w-11 !justify-center !rounded-full !p-0" />
            {user ? (
              user.role === 'admin' && (
                <Link
                  to="/admin"
                  className="nav-hit hidden gap-2 rounded-full bg-neutral-950 px-4 text-sm font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 md:flex"
                >
                  <LuLayoutDashboard className="h-4 w-4" />
                  Admin
                </Link>
              )
            ) : (
              <>
                <button
                  type="button"
                  onClick={openSignIn}
                  className="nav-hit rounded-full px-4 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-neutral-900 dark:hover:text-white"
                >
                  Sign in
                </button>
                <Link
                  to="/signup"
                  className="nav-hit gap-1 rounded-full bg-neutral-950 px-4 text-sm font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
                >
                  Sign up
                  <LuArrowUpRight className="h-4 w-4" aria-hidden />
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
