import { Suspense, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  BarChart3,
  Bell,
  BookOpen,
  Brain,
  Calendar,
  CalendarRange,
  FileText,
  HelpCircle,
  Kanban,
  ListVideo,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Sun,
  Trophy,
  User,
  Wrench,
  Home,
  ArrowLeft,
} from 'lucide-react';
import { useMyStudy } from '../../context/MyStudyContext';
import { spring } from '../../config/motion';
import CommandPalette from './CommandPalette';
import QuickCapture from './QuickCapture';
import ShortcutsHelpModal from './ShortcutsHelpModal';
import Sheet from '../ui/Sheet';
import StreakFlame from '../ui/StreakFlame';
import mystudyLogo from '../../assets/mystudy-logo.svg';

const SIDEBAR_ITEMS = [
  { to: '/mystudy', label: 'Today', icon: Home, end: true },
  { to: '/mystudy/courses', label: 'Courses', icon: BookOpen },
  { to: '/mystudy/kanban', label: 'Board', icon: Kanban },
  { to: '/mystudy/flashcards', label: 'Flashcards', icon: Brain },
  { to: '/mystudy/playlists', label: 'Playlists', icon: ListVideo },
  { to: '/mystudy/notes', label: 'Notes', icon: FileText },
  { to: '/mystudy/tools', label: 'Tools', icon: Wrench },
  { to: '/mystudy/calendar', label: 'Calendar', icon: Calendar },
  { to: '/mystudy/recap', label: 'Weekly Recap', icon: CalendarRange },
  { to: '/mystudy/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/mystudy/badges', label: 'Badges', icon: Trophy },
  { to: '/mystudy/profile', label: 'Profile', icon: User },
  { to: '/mystudy/reminders', label: 'Reminders', icon: Bell },
];

const MOBILE_TABS = [
  { to: '/mystudy', label: 'Today', icon: Home, end: true },
  { to: '/mystudy/courses', label: 'Courses', icon: BookOpen },
  { to: '/mystudy/notes', label: 'Notes', icon: FileText },
  { to: '/mystudy/calendar', label: 'Calendar', icon: Calendar },
];

export function MyStudyLayout() {
  const { state, stats, saveStatus, updateSettings } = useMyStudy();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const themePref = state?.settings?.theme || 'system';
  const resolvedAttr = themePref === 'system' ? undefined : themePref;

  // Global keyboard shortcuts: Cmd/Ctrl+K (Search), Cmd/Ctrl+\ (Toggle Sidebar)
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if ((e.metaKey || e.ctrlKey) && e.key === '\\') {
        e.preventDefault();
        setCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Track scroll for sticky translucent toolbar polish
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggleTheme = () => {
    const isDark =
      themePref === 'dark' ||
      (themePref === 'system' &&
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches);
    updateSettings({ theme: isDark ? 'light' : 'dark' });
  };

  const pendingReminders = state?.reminders?.filter((r) => !r.done).length || 0;

  return (
    <div
      className="ms-scope flex min-h-screen"
      data-ms-theme={resolvedAttr}
      data-festival={state?.settings?.christmasTheme !== false ? 'christmas' : undefined}
    >
      {/* Full-bleed viewport portal target for wallpaper & snowfall (outside any motion transform) */}
      <div
        id="ms-wallpaper-root"
        className="fixed inset-0 pointer-events-none overflow-hidden"
        style={{ zIndex: 0 }}
      />

      {/* Delicate Christmas fairy lights along top edge */}
      {state?.settings?.christmasTheme !== false && (
        <div className="ms-xmas-lights" aria-hidden="true">
          {Array.from({ length: 24 }).map((_, i) => (
            <span key={i} className="ms-xmas-bulb" />
          ))}
        </div>
      )}
      {/* ── Desktop macOS-Style Frosted Glass Sidebar ──────────────────────── */}
      <aside
        aria-label="MyStudy navigation"
        className="hidden lg:flex flex-col sticky top-0 h-screen shrink-0 ms-glass transition-[width] duration-300 z-30"
        style={{
          width: collapsed ? 76 : 240,
          borderTop: 'none',
          borderBottom: 'none',
          borderLeft: 'none',
        }}
      >
        {/* Top brand / collapse row */}
        <div className="flex items-center justify-between px-4 h-16 shrink-0">
          {!collapsed && (
            <Link to="/mystudy" className="flex items-center gap-2.5 min-w-0">
              <img
                src={mystudyLogo}
                alt="MyStudy logo"
                className="w-8 h-8 rounded-[9px] shrink-0 object-contain"
                style={{ boxShadow: '0 2px 8px rgba(94, 92, 230, 0.35)' }}
                draggable={false}
              />
              <span className="text-[16px] font-semibold tracking-tight truncate" style={{ color: 'var(--text)' }}>
                MyStudy
              </span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title="Toggle Sidebar (Cmd/Ctrl+\)"
            className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition-colors hover:bg-[var(--fill)] mx-auto lg:mx-0"
            style={{ color: 'var(--text-secondary)' }}
          >
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>
        </div>

        {/* Search trigger */}
        <div className="px-3 mb-3">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="w-full flex items-center gap-2.5 px-3 min-h-[40px] rounded-[var(--r-sm)] text-[13px] cursor-pointer transition-colors hover:bg-[var(--fill-strong)]"
            style={{ background: 'var(--fill)', color: 'var(--text-secondary)' }}
            aria-label="Open global search"
          >
            <Search size={15} className="shrink-0" />
            {!collapsed && (
              <>
                <span className="flex-1 text-left">Search…</span>
                <kbd className="text-[11px] opacity-70">⌘K</kbd>
              </>
            )}
          </button>
        </div>

        {/* Nav items */}
        <nav className="flex-1 px-3 space-y-1 overflow-y-auto ms-scroll">
          {SIDEBAR_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `relative flex items-center gap-3 px-3 min-h-[42px] rounded-full text-[14px] font-medium transition-colors ${
                  isActive ? '' : 'hover:bg-[var(--fill)]'
                }`
              }
              style={({ isActive }) => ({
                color: isActive ? 'var(--text)' : 'var(--text-secondary)',
                background: isActive ? 'var(--fill)' : 'transparent',
              })}
              title={collapsed ? label : undefined}
            >
              <Icon size={18} strokeWidth={1.75} className="shrink-0" />
              {!collapsed && (
                <>
                  <span className="flex-1 truncate">{label}</span>
                  {label === 'Reminders' && pendingReminders > 0 && (
                    <span
                      className="text-[11px] font-semibold px-2 py-0.5 rounded-full ms-tabular"
                      style={{ background: 'rgba(255, 149, 0, 0.16)', color: 'var(--orange)' }}
                    >
                      {pendingReminders}
                    </span>
                  )}
                  {label === 'Flashcards' && (stats?.dueCardsCount || 0) > 0 && (
                    <span
                      className="text-[11px] font-semibold px-2 py-0.5 rounded-full ms-tabular"
                      style={{ background: 'rgba(0, 113, 227, 0.16)', color: 'var(--blue)' }}
                    >
                      {stats.dueCardsCount}
                    </span>
                  )}
                  {label === 'Profile' && (stats?.badges?.filter((b) => b.unlocked).length || 0) > 0 && (
                    <span
                      className="text-[11px] font-semibold px-2 py-0.5 rounded-full ms-tabular"
                      style={{ background: 'rgba(94, 92, 230, 0.16)', color: 'var(--purple)' }}
                    >
                      {stats.badges.filter((b) => b.unlocked).length}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Bottom mini streak + Settings + Return */}
        <div
          className="px-3 py-3 space-y-1.5 shrink-0"
          style={{ borderTop: '1px solid var(--separator)' }}
        >
          {!collapsed && stats && (
            <div className="px-2 py-1.5">
              <StreakFlame
                streak={stats.currentStreak}
                studiedToday={stats.studiedToday}
                compact
              />
            </div>
          )}

          <NavLink
            to="/mystudy/settings"
            className="flex items-center gap-3 px-3 min-h-[40px] rounded-full text-[14px] font-medium transition-colors hover:bg-[var(--fill)]"
            style={({ isActive }) => ({
              color: isActive ? 'var(--text)' : 'var(--text-secondary)',
              background: isActive ? 'var(--fill)' : 'transparent',
            })}
            title={collapsed ? 'Settings' : undefined}
          >
            <Settings size={18} strokeWidth={1.75} className="shrink-0" />
            {!collapsed && <span>Settings</span>}
          </NavLink>

          <Link
            to="/"
            className="flex items-center gap-3 px-3 min-h-[38px] rounded-full text-[13px] transition-colors hover:bg-[var(--fill)]"
            style={{ color: 'var(--text-tertiary)' }}
            title="Back to HttpTechNex"
          >
            <ArrowLeft size={16} className="shrink-0" />
            {!collapsed && <span>HttpTechNex</span>}
          </Link>
        </div>
      </aside>

      {/* ── Main Content Area ─────────────────────────────────────────────── */}
      <div className="relative z-10 flex-1 min-w-0 flex flex-col">
        {/* Sticky translucent toolbar */}
        <header
          className={`sticky top-0 z-20 px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3 transition-all ${
            scrolled ? 'ms-glass' : ''
          }`}
          style={{
            borderTop: 'none',
            borderLeft: 'none',
            borderRight: 'none',
            borderBottom: scrolled ? '1px solid var(--separator)' : '1px solid transparent',
          }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="lg:hidden font-semibold text-[16px] tracking-tight" style={{ color: 'var(--text)' }}>
              MyStudy
            </span>
            <span
              className="hidden sm:inline-flex items-center gap-1.5 text-[12px] font-medium"
              style={{ color: 'var(--text-tertiary)' }}
              aria-live="polite"
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{
                  background:
                    saveStatus === 'saving'
                      ? 'var(--orange)'
                      : saveStatus === 'error'
                        ? 'var(--red)'
                        : 'var(--green)',
                }}
              />
              {saveStatus === 'saving'
                ? 'Saving…'
                : saveStatus === 'error'
                  ? 'Sync failed'
                  : saveStatus === 'synced'
                    ? 'Synced to account'
                    : 'Saved locally'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Search"
              className="lg:hidden w-10 h-10 rounded-full flex items-center justify-center cursor-pointer"
              style={{ background: 'var(--fill)', color: 'var(--text)' }}
            >
              <Search size={17} />
            </button>

            <button
              type="button"
              onClick={() => setShortcutsOpen(true)}
              aria-label="Keyboard shortcuts"
              title="Keyboard shortcuts (?)"
              className="hidden sm:flex w-10 h-10 rounded-full items-center justify-center cursor-pointer transition-colors hover:bg-[var(--fill-strong)]"
              style={{ background: 'var(--fill)', color: 'var(--text)' }}
            >
              <HelpCircle size={17} />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle light or dark theme"
              className="w-10 h-10 rounded-full flex items-center justify-center cursor-pointer transition-colors hover:bg-[var(--fill-strong)]"
              style={{ background: 'var(--fill)', color: 'var(--text)' }}
            >
              {themePref === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
          </div>
        </header>

        {/* Route Content with smooth fade + slide up (no AnimatePresence mode="wait" deadlock with React.lazy) */}
        <main
          className={`flex-1 w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-28 lg:pb-12 ${
            location.pathname.includes('/lesson/') ? 'max-w-[1440px]' : 'max-w-[1200px]'
          }`}
        >
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0.01, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }}
          >
            <Suspense
              fallback={
                <div className="space-y-5 py-4">
                  <div className="h-10 w-64 ms-skeleton" />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="h-44 rounded-[22px] ms-skeleton" />
                    <div className="h-44 rounded-[22px] ms-skeleton" />
                  </div>
                </div>
              }
            >
              <Outlet />
            </Suspense>
          </motion.div>
        </main>
      </div>

      {/* ── Mobile iOS-Style Bottom Tab Bar ───────────────────────────────── */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 ms-glass ms-safe-bottom pt-2 px-2"
        style={{ borderBottom: 'none', borderLeft: 'none', borderRight: 'none' }}
      >
        <div className="grid grid-cols-5 items-center max-w-md mx-auto">
          {MOBILE_TABS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className="flex flex-col items-center justify-center gap-1 min-h-[46px]"
              style={({ isActive }) => ({
                color: isActive ? 'var(--blue)' : 'var(--text-tertiary)',
              })}
            >
              {({ isActive }) => (
                <>
                  <motion.span
                    animate={{ scale: isActive ? 1.12 : 1 }}
                    transition={spring.snappy}
                  >
                    <Icon size={21} strokeWidth={isActive ? 2.1 : 1.75} />
                  </motion.span>
                  <span className="text-[10px] font-semibold">{label}</span>
                </>
              )}
            </NavLink>
          ))}

          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            className="flex flex-col items-center justify-center gap-1 min-h-[46px] cursor-pointer"
            style={{ color: 'var(--text-tertiary)' }}
          >
            <Menu size={21} strokeWidth={1.75} />
            <span className="text-[10px] font-semibold">More</span>
          </button>
        </div>
      </nav>

      {/* Mobile "More" bottom sheet */}
      <Sheet
        isOpen={moreOpen}
        onClose={() => setMoreOpen(false)}
        title="More"
      >
        <div className="space-y-2">
          <NavLink
            to="/mystudy/profile"
            onClick={() => setMoreOpen(false)}
            className="flex items-center gap-3 px-4 py-3.5 rounded-[16px] text-[15px] font-medium"
            style={{ background: 'var(--fill)', color: 'var(--text)' }}
          >
            <User size={19} style={{ color: 'var(--purple)' }} />
            <span className="flex-1">Profile</span>
            {(stats?.badges?.filter((b) => b.unlocked).length || 0) > 0 && (
              <span className="text-[12px] font-semibold px-2 py-0.5 rounded-full" style={{ background: 'rgba(94, 92, 230, 0.18)', color: 'var(--purple)' }}>
                {stats.badges.filter((b) => b.unlocked).length}
              </span>
            )}
          </NavLink>
          <NavLink
            to="/mystudy/playlists"
            onClick={() => setMoreOpen(false)}
            className="flex items-center gap-3 px-4 py-3.5 rounded-[16px] text-[15px] font-medium"
            style={{ background: 'var(--fill)', color: 'var(--text)' }}
          >
            <ListVideo size={19} style={{ color: 'var(--purple)' }} />
            <span>Playlists</span>
          </NavLink>
          <NavLink
            to="/mystudy/reminders"
            onClick={() => setMoreOpen(false)}
            className="flex items-center gap-3 px-4 py-3.5 rounded-[16px] text-[15px] font-medium"
            style={{ background: 'var(--fill)', color: 'var(--text)' }}
          >
            <Bell size={19} style={{ color: 'var(--orange)' }} />
            <span className="flex-1">Reminders</span>
            {pendingReminders > 0 && (
              <span className="text-[12px] font-semibold px-2 py-0.5 rounded-full" style={{ background: 'var(--orange)', color: '#fff' }}>
                {pendingReminders}
              </span>
            )}
          </NavLink>
          <NavLink
            to="/mystudy/settings"
            onClick={() => setMoreOpen(false)}
            className="flex items-center gap-3 px-4 py-3.5 rounded-[16px] text-[15px] font-medium"
            style={{ background: 'var(--fill)', color: 'var(--text)' }}
          >
            <Settings size={19} style={{ color: 'var(--blue)' }} />
            <span>Settings</span>
          </NavLink>
          <Link
            to="/"
            onClick={() => setMoreOpen(false)}
            className="flex items-center gap-3 px-4 py-3.5 rounded-[16px] text-[15px] font-medium"
            style={{ background: 'var(--fill)', color: 'var(--text-secondary)' }}
          >
            <ArrowLeft size={19} />
            <span>Back to HttpTechNex</span>
          </Link>
        </div>
      </Sheet>

      <CommandPalette isOpen={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <ShortcutsHelpModal isOpen={shortcutsOpen} onClose={setShortcutsOpen} />
      <QuickCapture />
    </div>
  );
}

export default MyStudyLayout;
