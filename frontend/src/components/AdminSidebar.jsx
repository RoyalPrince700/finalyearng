import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import { BrandLogo, BrandMark } from './brand/Logo';
import {
  LuLayoutDashboard,
  LuUsers,
  LuBookOpen,
  LuLogOut,
  LuChevronLeft,
  LuChevronRight,
  LuGraduationCap,
  LuActivity,
  LuBot,
  LuSparkles,
  LuMegaphone,
} from 'react-icons/lu';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LuLayoutDashboard },
  { id: 'users', label: 'Users', icon: LuUsers },
  { id: 'projects', label: 'Projects', icon: LuBookOpen },
  { id: 'faculties', label: 'Faculties', icon: LuGraduationCap },
  { id: 'usage', label: 'Usage', icon: LuActivity },
  { id: 'topics', label: 'Topic generator', icon: LuSparkles },
  { id: 'social', label: 'Social', icon: LuMegaphone },
  { id: 'help', label: 'FYN help', icon: LuBot },
];

const AdminSidebar = ({ collapsed = false, onToggle, activeTab, setActiveTab }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/signin');
  };

  const userInitials = user?.name
    ? user.name
        .split(' ')
        .map((part) => part.charAt(0))
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'A';

  return (
    <aside
      className={`admin-sidebar fixed z-50 transition-[width] duration-300 md:relative ${
        collapsed ? 'w-[72px]' : 'w-[240px]'
      }`}
    >
      <div
        className={`flex h-14 items-center border-b border-black/[0.06] px-3 dark:border-white/[0.08] ${
          collapsed ? 'justify-center' : 'justify-between gap-2'
        }`}
      >
        {!collapsed && <ThemeToggle />}
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] text-[#6e6e73] transition-colors hover:bg-black/[0.04] hover:text-[#1d1d1f] dark:text-neutral-400 dark:hover:bg-white/[0.06] dark:hover:text-white"
        >
          {collapsed ? <LuChevronRight className="h-4 w-4" /> : <LuChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      <div className="border-b border-black/[0.06] px-4 py-5 dark:border-white/[0.08]">
        {!collapsed ? (
          <div className="flex flex-col gap-1">
            <BrandLogo size={24} />
            <span className="admin-eyebrow">Admin</span>
          </div>
        ) : (
          <div className="flex justify-center" title="FinalYearNG admin">
            <BrandMark size={24} />
          </div>
        )}
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 py-4">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              title={collapsed ? label : undefined}
              className={`admin-nav-item ${collapsed ? 'justify-center' : 'gap-3'} ${
                active ? 'admin-nav-item-active' : 'admin-nav-item-idle'
              }`}
            >
              <Icon className="h-[18px] w-[18px] shrink-0 opacity-80" aria-hidden />
              {!collapsed && <span>{label}</span>}
            </button>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-black/[0.06] px-2 py-3 dark:border-white/[0.08]">
        <NavLink
          to="/"
          className={`admin-nav-item admin-nav-item-idle ${collapsed ? 'justify-center' : 'gap-3'}`}
        >
          <LuChevronLeft className="h-[18px] w-[18px]" aria-hidden />
          {!collapsed && <span>Home</span>}
        </NavLink>

        <div
          className={`flex items-center px-2 py-2 ${
            collapsed ? 'flex-col-reverse justify-center gap-3' : 'justify-between gap-2'
          }`}
        >
          <div className={`flex min-w-0 items-center ${collapsed ? '' : 'gap-3'}`}>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1d1d1f] text-[11px] font-semibold text-white dark:bg-white dark:text-[#1d1d1f]">
              {userInitials}
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium text-[#1d1d1f] dark:text-white">{user?.name}</p>
                <p className="truncate text-[11px] text-[#6e6e73] dark:text-neutral-400">Administrator</p>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Log out"
            className="inline-flex items-center gap-1 rounded-[10px] px-2 py-1.5 text-[12px] font-medium text-[#6e6e73] transition-colors hover:bg-black/[0.04] hover:text-[#1d1d1f] dark:text-neutral-400 dark:hover:bg-white/[0.06] dark:hover:text-white"
          >
            <LuLogOut className="h-4 w-4" />
            {!collapsed && <span>Log out</span>}
          </button>
        </div>
      </div>
    </aside>
  );
};

export default AdminSidebar;
