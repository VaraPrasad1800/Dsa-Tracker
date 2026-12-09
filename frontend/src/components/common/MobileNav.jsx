import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Code2,
  CalendarClock,
  BarChart3,
  Building2,
  MoreHorizontal,
  X,
  CalendarCheck,
  Trophy,
  Video,
  Award,
  Sun,
  Moon,
  LogOut,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { EASE_OUT, EASE_SNAP } from './MotionPrimitives';

const PRIMARY_ITEMS = [
  { id: 'problems',  path: '/problems',     label: 'Problems',  icon: Code2 },
  { id: 'review',    path: '/today-review', label: 'Review',    icon: CalendarClock },
  { id: 'analytics', path: '/analytics',    label: 'Analytics', icon: BarChart3 },
  { id: 'companies', path: '/companies',    label: 'Companies', icon: Building2 },
];

const MORE_ITEMS = [
  { id: 'study-plan',   path: '/study-plan',     label: 'Study Plan',     icon: CalendarCheck },
  { id: 'challenges',   path: '/challenges',     label: 'Challenges',     icon: Trophy },
  { id: 'interview',    path: '/interview-mode', label: 'Interview Mode', icon: Video },
  { id: 'achievements', path: '/achievements',   label: 'Achievements',   icon: Award },
];

export default function MobileNav({ activeTab: activeTabProp, setActiveTab, dueCount = 0 }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { logout } = useAuth();
  const [moreOpen, setMoreOpen] = useState(false);

  const pathname = location.pathname;
  let currentTab = activeTabProp;
  if (!currentTab) {
    if (pathname.startsWith('/problems') || pathname === '/') currentTab = 'problems';
    else if (pathname.startsWith('/companies')) currentTab = 'companies';
    else if (pathname.startsWith('/today-review') || pathname.startsWith('/review')) currentTab = 'review';
    else if (pathname.startsWith('/analytics')) currentTab = 'analytics';
    else if (pathname.startsWith('/study-plan')) currentTab = 'study-plan';
    else if (pathname.startsWith('/challenges')) currentTab = 'challenges';
    else if (pathname.startsWith('/interview')) currentTab = 'interview';
    else if (pathname.startsWith('/achievements')) currentTab = 'achievements';
    else currentTab = 'problems';
  }

  const handleNavClick = (item) => {
    navigate(item.path);
    if (setActiveTab) setActiveTab(item.id);
    setMoreOpen(false);
  };

  return (
    <>
      <AnimatePresence>
        {moreOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
              onClick={() => setMoreOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.28, ease: EASE_OUT }}
              className="relative z-10 rounded-t-2xl border-t p-5 pb-24 space-y-4"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-default)',
                boxShadow: 'var(--shadow-lg)',
              }}
            >
              <div className="flex items-center justify-between">
                <span className="ds-eyebrow">More Routes & Settings</span>
                <button
                  onClick={() => setMoreOpen(false)}
                  className="p-2 rounded-lg"
                  style={{ color: 'var(--text-secondary)' }}
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {MORE_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = currentTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleNavClick(item)}
                      className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl border text-left text-xs font-semibold min-h-[44px]"
                      style={{
                        backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                        borderColor: active ? 'var(--accent-border)' : 'var(--border-subtle)',
                        color: active ? 'var(--accent)' : 'var(--text-primary)',
                      }}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2.5 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                <button
                  onClick={toggleTheme}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border text-xs font-semibold min-h-[44px]"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  <span>{theme === 'dark' ? 'Paper Light' : 'Obsidian Dark'}</span>
                </button>
                <button
                  onClick={() => {
                    logout();
                    navigate('/login', { replace: true });
                  }}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-semibold min-h-[44px]"
                  style={{
                    backgroundColor: 'var(--danger-soft)',
                    borderColor: 'var(--danger-border)',
                    color: 'var(--danger)',
                  }}
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50" aria-label="Mobile Navigation">
        <div
          className="flex items-center justify-around px-2 py-1.5 border-t backdrop-blur-xl"
          style={{
            backgroundColor: 'var(--nav-bg)',
            borderColor: 'var(--border-default)',
          }}
        >
          {PRIMARY_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            const hasBadge = item.id === 'review' && dueCount > 0;

            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item)}
                className="relative flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 min-h-[44px] min-w-[56px] rounded-xl cursor-pointer"
              >
                {isActive && (
                  <motion.div
                    layoutId="mobile-nav-pill"
                    className="absolute inset-0 rounded-xl"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      border: '1px solid var(--accent-border)',
                    }}
                    transition={{ duration: 0.22, ease: EASE_SNAP }}
                  />
                )}

                <div className="relative z-10">
                  <Icon
                    style={{
                      width: 18,
                      height: 18,
                      color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                    }}
                  />
                  {hasBadge && (
                    <span
                      className="absolute -top-1.5 -right-2 h-4 min-w-4 px-1 rounded-full text-[9px] font-mono font-bold flex items-center justify-center"
                      style={{ backgroundColor: 'var(--danger)', color: '#FAF8F4' }}
                    >
                      {dueCount}
                    </span>
                  )}
                </div>

                <span
                  className="text-[10px] font-semibold relative z-10"
                  style={{ color: isActive ? 'var(--accent)' : 'var(--text-muted)' }}
                >
                  {item.label}
                </span>
              </button>
            );
          })}

          <button
            onClick={() => setMoreOpen((o) => !o)}
            className="relative flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 min-h-[44px] min-w-[56px] rounded-xl cursor-pointer"
          >
            <MoreHorizontal
              style={{
                width: 18,
                height: 18,
                color: moreOpen ? 'var(--accent)' : 'var(--text-secondary)',
              }}
            />
            <span
              className="text-[10px] font-semibold"
              style={{ color: moreOpen ? 'var(--accent)' : 'var(--text-muted)' }}
            >
              More
            </span>
          </button>
        </div>
      </nav>
    </>
  );
}
