import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LuArrowUpRight,
  LuChevronDown,
  LuCornerDownLeft,
  LuMenu,
  LuSearch,
  LuX,
} from 'react-icons/lu';
import { NAV_MENUS } from '../constants/navigation';
import { useAuth } from '../context/AuthContext';
import SiteLink from './SiteLink';
import ThemeToggle from './ThemeToggle';
import { BrandLogo, BrandMark, BrandWordmark } from './brand/Logo';

const Wordmark = ({ onClick }) => (
  <Link
    to="/"
    onClick={onClick}
    className="nav-hit -ml-1 rounded-lg pl-0 pr-1.5 text-neutral-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:text-white xl:ml-0 xl:px-2"
    aria-label="FinalYearNG home"
  >
    <span className="inline-flex items-center gap-1.5 xl:hidden">
      <BrandMark size={22} />
      <BrandWordmark className="!leading-5" style={{ fontSize: 16 }} />
    </span>
    <span className="hidden xl:inline-flex">
      <BrandLogo size={30} />
    </span>
  </Link>
);

const MegaPanel = ({ menu, onNavigate }) => (
  <div className="nav-bar-pad mx-auto flex max-w-7xl flex-wrap gap-x-20 gap-y-8 py-8">
    {menu.columns.map((column) => (
      <div key={column.heading} className="w-72 shrink-0">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400">{column.heading}</p>
        <ul className="mt-4 space-y-1">
          {column.links.map((link) => (
            <li key={link.label}>
              <SiteLink
                to={link.to}
                onClick={onNavigate}
                className="group -mx-2 block rounded-xl px-2 py-2 transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-900"
              >
                <span className="flex items-center gap-1 text-sm font-medium text-neutral-950 dark:text-white">
                  {link.label}
                  <LuArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-60" aria-hidden />
                </span>
                {link.description && (
                  <span className="mt-0.5 block text-xs leading-5 text-neutral-500 dark:text-neutral-400">{link.description}</span>
                )}
              </SiteLink>
            </li>
          ))}
        </ul>
      </div>
    ))}
  </div>
);

const SearchOverlay = ({ open, onClose }) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const allLinks = useMemo(
    () =>
      NAV_MENUS.flatMap((menu) => {
        if (menu.to) {
          return [{ label: menu.label, description: menu.description, to: menu.to, group: menu.label }];
        }
        return menu.columns.flatMap((column) =>
          column.links.map((link) => ({ ...link, group: `${menu.label} / ${column.heading}` })),
        );
      }),
    [],
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allLinks.slice(0, 8);
    return allLinks
      .filter((link) =>
        [link.label, link.description, link.group].filter(Boolean).some((text) => text.toLowerCase().includes(q)),
      )
      .slice(0, 8);
  }, [allLinks, query]);

  useEffect(() => {
    if (!open) return undefined;
    setQuery('');
    setActiveIndex(0);
    const id = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(id);
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const go = (link) => {
    onClose();
    if (link) {
      if (link.to.startsWith('/#')) {
        navigate({ pathname: '/', hash: link.to.slice(1) });
      } else {
        navigate(link.to);
      }
      return;
    }
    navigate('/chat');
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, results.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      go(results[activeIndex]);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center bg-neutral-950/40 px-4 pt-20 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Search FinalYearNG">
      <button type="button" className="absolute inset-0 cursor-default rounded-none" onClick={onClose} aria-label="Close search" />
      <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-neutral-400/50 bg-white shadow-2xl dark:border-neutral-800 dark:bg-neutral-950">
        <div className="flex items-center gap-3 border-b border-neutral-400/50 px-4 dark:border-neutral-800">
          <LuSearch className="h-4 w-4 text-neutral-500" aria-hidden />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search features, chapters, resources..."
            className="h-14 flex-1 border-0 bg-transparent !rounded-none text-base text-neutral-950 placeholder:text-neutral-500 focus:outline-none focus:ring-0 dark:text-white"
            aria-label="Search"
          />
          <kbd className="hidden rounded-md border border-neutral-400/50 px-1.5 py-0.5 text-[11px] text-neutral-500 dark:border-neutral-700 sm:block">Esc</kbd>
        </div>
        <ul className="max-h-[50vh] overflow-y-auto p-2">
          {results.map((link, index) => (
            <li key={`${link.group}-${link.label}`}>
              <button
                type="button"
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => go(link)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                  index === activeIndex ? 'bg-neutral-100 dark:bg-neutral-900' : ''
                }`}
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-neutral-950 dark:text-white">{link.label}</span>
                  <span className="block truncate text-xs text-neutral-500 dark:text-neutral-400">{link.group}</span>
                </span>
                {index === activeIndex && <LuCornerDownLeft className="h-4 w-4 shrink-0 text-neutral-400" aria-hidden />}
              </button>
            </li>
          ))}
          {results.length === 0 && (
            <li>
              <button
                type="button"
                onClick={() => go(null)}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm text-neutral-700 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-900"
              >
                Ask FinalYearNG about “{query}”
                <LuArrowUpRight className="h-4 w-4" aria-hidden />
              </button>
            </li>
          )}
        </ul>
      </div>
    </div>
  );
};

const PublicNavbar = () => {
  const [openMenu, setOpenMenu] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const headerRef = useRef(null);
  const closeTimer = useRef(null);
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  const closeAll = useCallback(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, []);

  const scheduleClose = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpenMenu(null), 120);
  };

  const cancelClose = () => window.clearTimeout(closeTimer.current);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const scroller = headerRef.current?.parentElement;
    const previous = scroller?.style.overflow;
    if (scroller) scroller.style.overflow = 'hidden';
    return () => {
      if (scroller) scroller.style.overflow = previous;
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') {
        closeAll();
        setSearchOpen(false);
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    const onPointer = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [closeAll]);

  const activeMenu = NAV_MENUS.find((menu) => menu.id === openMenu && menu.columns);
  const elevated = Boolean(activeMenu) || mobileOpen;

  const primaryCta = isAuthenticated
    ? { to: '/chat', label: 'Chat' }
    : { to: '/chat', label: 'Try FinalYearNG' };

  return (
    <>
      <header
        ref={headerRef}
        onMouseLeave={scheduleClose}
        className={`sticky top-0 z-50 border-b transition-colors ${
          elevated
            ? 'border-neutral-400/50 bg-white dark:border-neutral-800 dark:bg-neutral-950'
            : 'border-neutral-400/40 bg-white/85 backdrop-blur-xl dark:border-neutral-800/70 dark:bg-neutral-950/85'
        }`}
      >
        <nav className="nav-bar mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 xl:px-10" aria-label="Main navigation">
          <div className="flex min-w-0 items-center">
            <button
              type="button"
              className="nav-hit -ml-2.5 w-11 shrink-0 rounded-full text-neutral-800 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-900 xl:hidden"
              onClick={() => setMobileOpen((value) => !value)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <LuX className="h-6 w-6" strokeWidth={2.25} aria-hidden /> : <LuMenu className="h-6 w-6" strokeWidth={2.25} aria-hidden />}
            </button>
            <Wordmark />

            <ul className="ml-4 hidden items-center xl:flex" role="menubar">
              {NAV_MENUS.map((menu) => {
                if (menu.to) {
                  const matches = menu.match?.length ? menu.match : [menu.to];
                  const isCurrent = matches.some(
                    (path) => location.pathname === path || location.pathname.startsWith(`${path}/`),
                  );
                  return (
                    <li key={menu.id} role="none" onMouseEnter={() => { cancelClose(); setOpenMenu(null); }}>
                      <SiteLink
                        to={menu.to}
                        role="menuitem"
                        aria-current={isCurrent ? 'page' : undefined}
                        className={`nav-hit rounded-lg px-4 text-sm font-medium transition-colors ${
                          isCurrent
                            ? 'bg-neutral-100 text-neutral-950 dark:bg-neutral-900 dark:text-white'
                            : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-neutral-900 dark:hover:text-white'
                        }`}
                      >
                        {menu.label}
                      </SiteLink>
                    </li>
                  );
                }
                const isOpen = openMenu === menu.id;
                return (
                  <li key={menu.id} role="none" onMouseEnter={() => { cancelClose(); setOpenMenu(menu.id); }}>
                    <button
                      type="button"
                      role="menuitem"
                      aria-haspopup="true"
                      aria-expanded={isOpen}
                      onClick={() => setOpenMenu(isOpen ? null : menu.id)}
                      className={`nav-hit rounded-lg px-4 text-sm font-medium transition-colors ${
                        isOpen
                          ? 'bg-neutral-100 text-neutral-950 dark:bg-neutral-900 dark:text-white'
                          : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-neutral-900 dark:hover:text-white'
                      }`}
                    >
                      {menu.label}
                    </button>
                  </li>
                );
              })}
              <li role="none">
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  className="nav-hit ml-1 w-11 rounded-lg text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-neutral-900 dark:hover:text-white"
                  aria-label="Search (Ctrl+K)"
                  title="Search (Ctrl+K)"
                >
                  <LuSearch className="h-4 w-4" aria-hidden />
                </button>
              </li>
            </ul>
          </div>

          <div className="hidden items-center gap-3 xl:flex">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="nav-hit rounded-full px-4 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-neutral-900 dark:hover:text-white"
              >
                Dashboard
              </Link>
            ) : (
              <Link
                to="/signin"
                className="nav-hit rounded-full px-4 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-neutral-900 dark:hover:text-white"
              >
                Sign in
              </Link>
            )}

            {!isAuthenticated && (
              <Link
                to="/signup"
                className="nav-hit rounded-full border border-neutral-300 px-5 text-sm font-medium text-neutral-950 transition-colors hover:border-neutral-950 hover:bg-neutral-100 dark:border-neutral-700 dark:text-white dark:hover:border-white dark:hover:bg-neutral-900"
              >
                Sign up
              </Link>
            )}

            <Link
              to={primaryCta.to}
              className="nav-hit gap-1.5 rounded-full bg-neutral-950 px-5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
            >
              {primaryCta.label}
              <LuArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>

            <ThemeToggle className="!h-11 !w-11 !justify-center !rounded-full !p-0" />
          </div>

          <div className="flex items-center gap-2 xl:hidden">
            <Link
              to={primaryCta.to}
              className="nav-hit gap-1 rounded-full bg-neutral-950 px-4 text-sm font-medium leading-5 text-white dark:bg-white dark:text-neutral-950"
            >
              {isAuthenticated ? 'Chat' : 'Try'}
              <LuArrowUpRight className="h-4 w-4 shrink-0" aria-hidden />
            </Link>
          </div>
        </nav>

        {activeMenu && (
          <div
            onMouseEnter={cancelClose}
            className="absolute inset-x-0 top-full hidden border-b border-neutral-400/50 bg-white shadow-[0_24px_48px_-24px_rgba(0,0,0,0.25)] dark:border-neutral-800 dark:bg-neutral-950 xl:block"
          >
            <MegaPanel menu={activeMenu} onNavigate={closeAll} />
          </div>
        )}

      </header>

      {mobileOpen && createPortal(
        <div className="fixed inset-0 z-[60] xl:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-neutral-950/40"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
          />
          <div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="nav-drawer absolute inset-y-0 left-0 flex h-dvh w-[90%] flex-col bg-white shadow-[8px_0_32px_-12px_rgba(0,0,0,0.35)] dark:bg-neutral-950"
          >
            <div className="flex h-[4.5rem] shrink-0 items-center border-b border-neutral-400/40 px-4 dark:border-neutral-800">
              <button
                type="button"
                className="nav-hit -ml-2.5 w-11 shrink-0 rounded-full text-neutral-800 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-900"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
              >
                <LuX className="h-6 w-6" strokeWidth={2.25} aria-hidden />
              </button>
              <Wordmark onClick={closeAll} />
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-10 pt-2">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setSearchOpen(true);
                }}
                className="mb-2 flex w-full items-center justify-between rounded-xl px-1 py-4 text-left text-lg font-medium text-neutral-950 transition-colors hover:bg-neutral-100 dark:text-white dark:hover:bg-neutral-900"
              >
                Search
                <LuSearch className="h-5 w-5 text-neutral-500" aria-hidden />
              </button>
              <ul className="divide-y divide-neutral-400/50 dark:divide-neutral-800">
                {NAV_MENUS.map((menu) => {
                  if (menu.to) {
                    return (
                      <li key={menu.id}>
                        <SiteLink
                          to={menu.to}
                          onClick={closeAll}
                          className="flex w-full items-center py-4 text-left text-lg font-medium text-neutral-950 dark:text-white"
                        >
                          {menu.label}
                        </SiteLink>
                      </li>
                    );
                  }
                  const expanded = mobileSection === menu.id;
                  return (
                    <li key={menu.id}>
                      <button
                        type="button"
                        onClick={() => setMobileSection(expanded ? null : menu.id)}
                        aria-expanded={expanded}
                        className="flex w-full items-center justify-between py-4 text-left text-lg font-medium text-neutral-950 dark:text-white"
                      >
                        {menu.label}
                        <LuChevronDown className={`h-5 w-5 text-neutral-500 transition-transform ${expanded ? 'rotate-180' : ''}`} aria-hidden />
                      </button>
                      {expanded && (
                        <div className="grid gap-6 pb-5">
                          {menu.columns.map((column) => (
                            <div key={column.heading}>
                              <p className="text-xs font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400">{column.heading}</p>
                              <ul className="mt-2 space-y-1">
                                {column.links.map((link) => (
                                  <li key={link.label}>
                                    <SiteLink to={link.to} onClick={closeAll} className="block py-2.5 text-base text-neutral-800 dark:text-neutral-200">
                                      {link.label}
                                    </SiteLink>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>

              <div className="mt-6 grid gap-2">
                <Link
                  to={primaryCta.to}
                  onClick={closeAll}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-neutral-950 px-4 py-3 text-base font-medium text-white dark:bg-white dark:text-neutral-950"
                >
                  {primaryCta.label}
                  <LuArrowUpRight className="h-4 w-4" aria-hidden />
                </Link>
                {!isAuthenticated && (
                  <>
                    <Link to="/signup" onClick={closeAll} className="inline-flex items-center justify-center rounded-full border border-neutral-300 px-4 py-3 text-base font-medium text-neutral-950 dark:border-neutral-700 dark:text-white">
                      Sign up
                    </Link>
                    <Link to="/signin" onClick={closeAll} className="inline-flex items-center justify-center rounded-full px-4 py-3 text-base font-medium text-neutral-700 dark:text-neutral-300">
                      Sign in
                    </Link>
                  </>
                )}
                <div className="mt-2 flex items-center justify-between border-t border-neutral-400/50 pt-4 text-sm text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
                  <span>Appearance</span>
                  <ThemeToggle showLabel className="!rounded-full" />
                </div>
              </div>
            </div>
          </div>
        </div>,
        document.body,
      )}

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
};

export default PublicNavbar;
