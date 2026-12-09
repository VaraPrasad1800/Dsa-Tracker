import React from 'react';
import { Search, Inbox, BarChart3, CalendarX, BookOpen, AlertCircle } from 'lucide-react';

const PRESETS = {
  search: {
    Icon: Search,
    title: 'No results found',
    body: 'Try adjusting your search or clearing active filters.',
    color: 'var(--text-muted)',
    bg: 'var(--bg-subtle)',
    border: 'var(--border-default)',
  },
  error: {
    Icon: AlertCircle,
    title: 'Failed to load content',
    body: 'Could not connect to the server. Please check that the backend is running and try again.',
    color: 'var(--danger)',
    bg: 'var(--danger-soft)',
    border: 'var(--danger-border)',
  },
  noproblems: {
    Icon: Inbox,
    title: 'No problems here yet',
    body: 'Problems you add will show up here. Start by exploring the full problem bank.',
    color: 'var(--accent)',
    bg: 'var(--accent-soft)',
    border: 'var(--accent-border)',
  },
  noanalytics: {
    Icon: BarChart3,
    title: 'Nothing to analyze yet',
    body: 'Solve a few problems to start seeing your performance trends and insights.',
    color: 'var(--info)',
    bg: 'var(--info-soft)',
    border: 'var(--info-border)',
  },
  noreview: {
    Icon: CalendarX,
    title: "You're all caught up!",
    body: 'No problems are due for spaced review today. Check back tomorrow to keep your streak alive.',
    color: 'var(--success)',
    bg: 'var(--success-soft)',
    border: 'var(--success-border)',
  },
  nostudyplan: {
    Icon: BookOpen,
    title: 'No active study plan',
    body: 'Generate a personalized study plan based on your current skill gaps and target timeline.',
    color: 'var(--accent)',
    bg: 'var(--accent-soft)',
    border: 'var(--accent-border)',
  },
  recent: {
    Icon: Inbox,
    title: 'No recent activity',
    body: 'Start solving problems to track your progress here.',
    color: 'var(--text-muted)',
    bg: 'var(--bg-subtle)',
    border: 'var(--border-default)',
  },
};

export default function EmptyState({ preset = 'search', title, body, action, size = 'md' }) {
  const p = PRESETS[preset] ?? PRESETS.search;
  const Icon = p.Icon;

  const sizeClasses = {
    sm: 'py-8',
    md: 'py-12',
    lg: 'py-16',
  };

  const iconSizes = {
    sm: 'h-7 w-7',
    md: 'h-9 w-9',
    lg: 'h-11 w-11',
  };

  const iconPadding = {
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-5',
  };

  return (
    <div className={`flex flex-col items-center justify-center text-center ${sizeClasses[size]}`}>
      <div
        className={`${iconPadding[size]} rounded-xl border mb-4`}
        style={{ backgroundColor: p.bg, borderColor: p.border, color: p.color }}
      >
        <Icon className={iconSizes[size]} />
      </div>

      <h3 className="font-display text-lg font-semibold mb-1.5" style={{ color: 'var(--text-primary)' }}>
        {title ?? p.title}
      </h3>
      <p className="text-sm max-w-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
        {body ?? p.body}
      </p>

      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
