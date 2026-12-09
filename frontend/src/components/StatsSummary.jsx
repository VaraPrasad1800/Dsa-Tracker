import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Flame, Clock, AlertTriangle, Trophy, Pencil, Play, Target } from 'lucide-react';
import EditFocusAreasModal from './dashboard/EditFocusAreasModal';
import { EASE_OUT, useCountUp } from './common/MotionPrimitives';

export default function StatsSummary({ stats, onSelectFilterTopic, onPracticeTopic }) {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const solved = stats?.total_solved || 0;
  const total = stats?.total_problems || 1;
  const percentage = Math.round((solved / total) * 100);
  const streak = stats?.current_streak || 0;
  const longestStreak = stats?.longest_streak || 0;
  const dueToday = stats?.due_today_count || 0;
  const revisit = stats?.total_revisit || 0;
  const weakTopics = stats?.weak_topics || [];
  const focusTopicsDetail = stats?.focus_topics_detail || [];
  const isCustomFocus = stats?.is_custom_focus || false;

  const displaySolved = useCountUp(solved);
  const displayStreak = useCountUp(streak);
  const displayDue = useCountUp(dueToday);

  if (!stats) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-6">
        <div className="md:col-span-4 ds-card rounded-xl p-5 h-32 skeleton" />
        <div className="md:col-span-2 ds-card rounded-xl p-5 h-32 skeleton" />
        <div className="md:col-span-2 ds-card rounded-xl p-5 h-32 skeleton" />
        <div className="md:col-span-4 ds-card rounded-xl p-5 h-32 skeleton" />
      </div>
    );
  }

  const displayedTopics = (
    focusTopicsDetail.length > 0
      ? focusTopicsDetail
      : weakTopics.slice(0, 4).map((name) => ({ name }))
  ).slice(0, 4);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 mb-6">
      {/* Primary Anchor Telemetry: Problems Solved (4 cols) */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0, ease: EASE_OUT }}
        className="sm:col-span-2 lg:col-span-4 ds-card rounded-xl p-5 flex flex-col justify-between"
      >
        <div className="flex items-center justify-between mb-3">
          <span className="ds-eyebrow">Problems Solved</span>
          <CheckCircle2 className="h-4 w-4" style={{ color: 'var(--success)' }} />
        </div>

        <div className="flex items-baseline justify-between gap-4">
          <div className="flex items-baseline gap-2">
            <span
              className="font-display text-3xl sm:text-4xl font-bold tabular-nums tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              {displaySolved}
            </span>
            <span className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
              of {total} ({percentage}%)
            </span>
          </div>
        </div>

        <div
          className="mt-4 h-2 w-full rounded-full overflow-hidden"
          style={{ backgroundColor: 'var(--bg-inset)' }}
        >
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: Math.min(percentage / 100, 1) }}
            transition={{ duration: 0.85, ease: EASE_OUT, delay: 0.12 }}
            className="h-full origin-left rounded-full"
            style={{ backgroundColor: 'var(--success)' }}
          />
        </div>
      </motion.div>

      {/* Streak (2 cols) */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.06, ease: EASE_OUT }}
        className="lg:col-span-2 ds-card rounded-xl p-5 flex flex-col justify-between"
      >
        <div className="flex items-center justify-between mb-2">
          <span className="ds-eyebrow">Daily Streak</span>
          <Flame className="h-4 w-4" style={{ color: 'var(--warning)' }} />
        </div>

        <div>
          <div
            className="font-display text-3xl font-bold tabular-nums"
            style={{ color: 'var(--warning)' }}
          >
            {displayStreak}
            <span className="text-sm font-mono font-normal ml-1" style={{ color: 'var(--text-muted)' }}>
              d
            </span>
          </div>
          <div className="text-xs mt-1.5 flex items-center gap-1 font-mono" style={{ color: 'var(--text-secondary)' }}>
            <Trophy className="h-3 w-3 shrink-0" style={{ color: 'var(--warning)' }} />
            <span>Best: {longestStreak}d</span>
          </div>
        </div>
      </motion.div>

      {/* Due for Review (2 cols) */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.12, ease: EASE_OUT }}
        className="lg:col-span-2 ds-card rounded-xl p-5 flex flex-col justify-between"
      >
        <div className="flex items-center justify-between mb-2">
          <span className="ds-eyebrow">Due Review</span>
          <Clock className="h-4 w-4" style={{ color: 'var(--accent)' }} />
        </div>

        <div>
          <div
            className="font-display text-3xl font-bold tabular-nums"
            style={{ color: dueToday > 0 ? 'var(--accent)' : 'var(--text-primary)' }}
          >
            {displayDue}
          </div>
          <div className="text-xs mt-1.5 font-mono" style={{ color: 'var(--text-secondary)' }}>
            Revisit queue: <span style={{ color: 'var(--danger)' }}>{revisit}</span>
          </div>
        </div>
      </motion.div>

      {/* Target Focus / Weak Patterns (4 cols) */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.18, ease: EASE_OUT }}
        className="sm:col-span-2 lg:col-span-4 ds-card rounded-xl p-5 flex flex-col justify-between"
      >
        <div className="flex items-center justify-between mb-2.5">
          <span className="ds-eyebrow">
            {isCustomFocus ? 'Target Focus' : 'Focus Areas'}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(true)}
              title="Customize Focus Areas"
              className="p-1 rounded-md transition-colors cursor-pointer hover:bg-[var(--bg-subtle)]"
              style={{ color: 'var(--text-muted)' }}
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            {isCustomFocus ? (
              <Target className="h-4 w-4" style={{ color: 'var(--accent)' }} />
            ) : (
              <AlertTriangle className="h-4 w-4" style={{ color: 'var(--danger)' }} />
            )}
          </div>
        </div>

        {displayedTopics.length > 0 ? (
          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-1.5">
              {displayedTopics.map((topicObj) => {
                const name = topicObj.name || topicObj;
                return (
                  <div
                    key={name}
                    className="inline-flex items-center rounded-md border text-xs overflow-hidden"
                    style={{
                      backgroundColor: isCustomFocus ? 'var(--accent-soft)' : 'var(--danger-soft)',
                      borderColor: isCustomFocus ? 'var(--accent-border)' : 'var(--danger-border)',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectFilterTopic?.(name)}
                      title={`Filter problems by ${name}`}
                      className="px-2 py-1 font-medium transition-opacity hover:opacity-80 cursor-pointer"
                      style={{ color: isCustomFocus ? 'var(--accent)' : 'var(--danger)' }}
                    >
                      {name}
                    </button>

                    {onPracticeTopic && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onPracticeTopic(name);
                        }}
                        title={`Practice ${name} problems`}
                        className="px-1.5 py-1 border-l flex items-center justify-center cursor-pointer transition-opacity hover:opacity-80"
                        style={{
                          borderColor: isCustomFocus ? 'var(--accent-border)' : 'var(--danger-border)',
                          color: isCustomFocus ? 'var(--accent)' : 'var(--danger)',
                        }}
                      >
                        <Play className="h-2.5 w-2.5 fill-current" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-[11px]" style={{ color: 'var(--text-muted)' }}>
              <span>{isCustomFocus ? 'Custom targets' : 'Under 50% solved'}</span>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(true)}
                className="font-mono text-[11px] font-semibold hover:underline cursor-pointer"
                style={{ color: 'var(--accent)' }}
              >
                Edit
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-1.5">
            <div className="text-sm font-semibold" style={{ color: 'var(--success)' }}>
              All topics balanced
            </div>
            <div className="text-xs flex items-center justify-between" style={{ color: 'var(--text-muted)' }}>
              <span>Strong coverage across patterns</span>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(true)}
                className="font-mono text-[11px] font-semibold hover:underline cursor-pointer"
                style={{ color: 'var(--accent)' }}
              >
                Set Targets
              </button>
            </div>
          </div>
        )}
      </motion.div>

      <EditFocusAreasModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
      />
    </div>
  );
}
