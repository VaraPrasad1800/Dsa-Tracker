import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Code2,
  CalendarClock,
  BarChart3,
  CalendarCheck,
  Building2,
  HelpCircle,
  LogOut,
  User,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  Trophy,
  Video,
  Award,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import BrandMark from './common/BrandMark';
import ExportProgress from './common/ExportProgress';
import TagToggle from './common/TagToggle';
import NotificationCenter from './common/NotificationCenter';
import { EASE_IN_OUT, EASE_SNAP } from './common/MotionPrimitives';

const NAV_ITEMS = [
  { id: 'problems',     path: '/problems',       label: 'Problem Bank',   icon: Code2,         shortcut: 'P' },
  { id: 'review',       path: '/today-review',   label: "Today's Review", icon: CalendarClock, shortcut: 'R' },
  { id: 'analytics',    path: '/analytics',      label: 'Analytics',      icon: BarChart3,     shortcut: 'A' },
  { id: 'companies',    path: '/companies',      label: 'Companies',      icon: Building2,     shortcut: 'C' },
  { id: 'study-plan',   path: '/study-plan',     label: 'Study Plan',     icon: CalendarCheck, shortcut: 'S' },
  { id: 'challenges',   path: '/challenges',     label: 'Challenges',     icon: Trophy,        shortcut: 'H' },
  { id: 'interview',    path: '/interview-mode', label: 'Interview Mode', icon: Video,         shortcut: 'I' },
  { id: 'achievements', path: '/achievements',   label: 'Achievements',   icon: Award,         shortcut: 'M' },
];

export default function Navbar({ activeTab: activeTabProp, setActiveTab, dueCount = 0, onOpenShortcuts }) {
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const pathname = location.pathname;
  let currentTab = activeTabProp;
  if (!currentTab) {
    if (pathname.startsWith('/problems') || pathname === '/') currentTab = 'problems';
    else if (pathname.startsWith('/challenges')) currentTab = 'challenges';
    else if (pathname.startsWith('/interview')) currentTab = 'interview';
    else if (pathname.startsWith('/companies')) currentTab = 'companies';
    else if (pathname.startsWith('/today-review') || pathname.startsWith('/review')) currentTab = 'review';
    else if (pathname.startsWith('/analytics')) currentTab = 'analytics';
    else if (pathname.startsWith('/achievements')) currentTab = 'achievements';
    else if (pathname.startsWith('/study-plan')) currentTab = 'study-plan';
    else currentTab = 'problems';
  }

  const handleNavClick = (item) => {
    navigate(item.path);
    if (setActiveTab) setActiveTab(item.id);
  };

  const handleNotificationNavigate = (target) => {
    const tabItem = NAV_ITEMS.find((n) => n.id === target);
    if (tabItem) {
      navigate(tabItem.path);
    } else if (target && target.startsWith('/')) {
      navigate(target);
    } else if (target) {
      navigate(`/${target}`);
    }
    if (setActiveTab) setActiveTab(target);
  };

  const handleLogout = (e) => {
    e.preventDefault();
    logout();
    navigate('/login', { replace: true });
  };

  const sidebarWidth = collapsed ? 74 : 236;

  return (
    <motion.aside
      animate={{ width: sidebarWidth }}
      transition={{ duration: 0.24, ease: EASE_IN_OUT }}
      className="ds-nav hidden lg:flex flex-col sticky top-0 h-[100dvh] z-40 overflow-hidden shrink-0"
      style={{ width: sidebarWidth }}
      aria-label="Primary Sidebar Navigation"
    >
      {/* Brand Header */}
      <div
        className="px-4 py-4 flex items-center justify-between border-b"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <BrandMark size={34} className="shrink-0" />
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -6 }}
                transition={{ duration: 0.18, ease: EASE_SNAP }}
                className="overflow-hidden min-w-0"
              >
                <div
                  className="font-display font-bold text-sm leading-tight whitespace-nowrap tracking-tight"
                  style={{ color: 'var(--text-primary)' }}
                >
                  DSA Tracker
                </div>
                <div className="ds-eyebrow text-[9px] whitespace-nowrap mt-0.5">
                  LEITNER SRS
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        {!collapsed && <NotificationCenter onNavigateTab={handleNotificationNavigate} />}
      </div>

      {/* Navigation Section Label */}
      {!collapsed && (
        <div className="px-4 pt-4 pb-1.5 ds-eyebrow text-[10px]">
          Workspace
        </div>
      )}

      {/* Nav Items */}
      <nav className={`flex-1 overflow-y-auto px-2.5 space-y-0.5 ${collapsed ? 'pt-3' : ''}`}>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          const hasBadge = item.id === 'review' && dueCount > 0;

          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item)}
              title={collapsed ? item.label : undefined}
              className={`nav-item w-full ${isActive ? 'active' : ''} ${collapsed ? 'justify-center px-2' : ''}`}
            >
              <div className="relative shrink-0">
                <Icon
                  className="transition-colors"
                  style={{
                    width: 17,
                    height: 17,
                    color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                  }}
                />
                {collapsed && hasBadge && (
                  <span
                    className="absolute -top-1.5 -right-1.5 h-4 min-w-4 px-1 rounded-full text-[9px] font-mono font-bold flex items-center justify-center leading-none"
                    style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                  >
                    {dueCount}
                  </span>
                )}
              </div>

              <AnimatePresence>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -4 }}
                    transition={{ duration: 0.15, ease: EASE_SNAP }}
                    className="text-[13px] whitespace-nowrap flex-1 text-left"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>

              {!collapsed && hasBadge && (
                <span
                  className="ml-auto px-1.5 py-0.5 rounded-full font-mono text-[10px] font-bold"
                  style={{
                    backgroundColor: 'var(--danger-soft)',
                    color: 'var(--danger)',
                    border: '1px solid var(--danger-border)',
                  }}
                >
                  {dueCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Controls */}
      <div
        className="p-2.5 border-t space-y-0.5"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className={`nav-item w-full ${collapsed ? 'justify-center px-2' : ''}`}>
          <TagToggle sidebarMode collapsed={collapsed} />
        </div>

        <div className={`nav-item w-full ${collapsed ? 'justify-center px-2' : ''}`}>
          <ExportProgress sidebarMode collapsed={collapsed} />
        </div>

        <button
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Paper Light Mode' : 'Switch to Obsidian Dark Mode'}
          className={`nav-item w-full ${collapsed ? 'justify-center px-2' : ''}`}
        >
          {theme === 'dark' ? (
            <Sun className="shrink-0" style={{ width: 16, height: 16, color: 'var(--warning)' }} />
          ) : (
            <Moon className="shrink-0" style={{ width: 16, height: 16, color: 'var(--text-secondary)' }} />
          )}
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-[13px] whitespace-nowrap"
              >
                {theme === 'dark' ? 'Paper Light' : 'Obsidian Dark'}
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        <button
          onClick={onOpenShortcuts}
          title="Keyboard Shortcuts (?)"
          className={`nav-item w-full ${collapsed ? 'justify-center px-2' : ''}`}
        >
          <HelpCircle className="shrink-0" style={{ width: 16, height: 16 }} />
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-[13px] whitespace-nowrap flex-1 text-left"
              >
                Shortcuts
              </motion.span>
            )}
          </AnimatePresence>
          {!collapsed && <kbd className="ds-kbd ml-auto">?</kbd>}
        </button>

        {/* User Profile Row */}
        {isAuthenticated && user && (
          <div
            className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg mt-1.5 border ${
              collapsed ? 'justify-center' : ''
            }`}
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div
              className="h-7 w-7 shrink-0 rounded-md flex items-center justify-center font-display font-bold text-xs"
              style={{ backgroundColor: 'var(--text-primary)', color: 'var(--bg-surface)' }}
            >
              {user.username ? user.username.slice(0, 1).toUpperCase() : <User className="h-3.5 w-3.5" />}
            </div>
            <AnimatePresence>
              {!collapsed && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex-1 min-w-0"
                >
                  <div
                    className="text-xs font-semibold truncate"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {user.username}
                  </div>
                  <div
                    className="text-[10px] truncate font-mono"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {user.email}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            {!collapsed && (
              <button
                onClick={handleLogout}
                title="Sign out"
                aria-label="Logout"
                className="p-1.5 rounded-md transition-colors cursor-pointer"
                style={{ color: 'var(--text-muted)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--danger)';
                  e.currentTarget.style.backgroundColor = 'var(--danger-soft)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'var(--text-muted)';
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <LogOut style={{ width: 14, height: 14 }} />
              </button>
            )}
          </div>
        )}

        {/* Collapse Sidebar */}
        <button
          onClick={() => setCollapsed((c) => !c)}
          className={`nav-item w-full mt-1 border-t pt-2.5 ${collapsed ? 'justify-center px-2' : ''}`}
          style={{ borderColor: 'var(--border-subtle)' }}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? (
            <ChevronRight style={{ width: 16, height: 16 }} />
          ) : (
            <ChevronLeft style={{ width: 16, height: 16 }} />
          )}
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-[13px] whitespace-nowrap"
              >
                Collapse
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.aside>
  );
}
