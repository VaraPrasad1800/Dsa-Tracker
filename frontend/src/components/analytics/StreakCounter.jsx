import React from 'react';
import { motion } from 'framer-motion';
import { Flame, Trophy, Calendar } from 'lucide-react';
import { EASE_OUT, useCountUp } from '../common/MotionPrimitives';

export default function StreakCounter({ streaks }) {
  const currentStreak = streaks?.current_streak || 0;
  const longestStreak = streaks?.longest_streak || 0;
  const displayCurrent = useCountUp(currentStreak);
  const displayLongest = useCountUp(longestStreak);

  if (!streaks) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE_OUT }}
        className="ds-card rounded-xl p-5 flex flex-col justify-between"
      >
        <div className="flex items-center justify-between mb-3">
          <span className="ds-eyebrow">Current Streak</span>
          <div
            className="p-1.5 rounded-md border"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--accent-border)',
              color: 'var(--accent)',
            }}
          >
            <Flame className="h-4 w-4" />
          </div>
        </div>

        <div className="font-display text-4xl font-bold flex items-baseline gap-2 tabular-nums" style={{ color: 'var(--accent)' }}>
          <span>{displayCurrent}</span>
          <span className="text-xs font-mono font-normal" style={{ color: 'var(--text-muted)' }}>
            days active
          </span>
        </div>

        <p className="text-xs mt-2" style={{ color: 'var(--text-secondary)' }}>
          {currentStreak > 0
            ? 'Consistent daily solving streak active.'
            : 'Solve a problem today to start a new streak.'}
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.06, ease: EASE_OUT }}
        className="ds-card rounded-xl p-5 flex flex-col justify-between"
      >
        <div className="flex items-center justify-between mb-3">
          <span className="ds-eyebrow">Personal Record</span>
          <div
            className="p-1.5 rounded-md border"
            style={{
              backgroundColor: 'var(--warning-soft)',
              borderColor: 'var(--warning-border)',
              color: 'var(--warning)',
            }}
          >
            <Trophy className="h-4 w-4" />
          </div>
        </div>

        <div className="font-display text-4xl font-bold flex items-baseline gap-2 tabular-nums" style={{ color: 'var(--warning)' }}>
          <span>{displayLongest}</span>
          <span className="text-xs font-mono font-normal" style={{ color: 'var(--text-muted)' }}>
            days all-time high
          </span>
        </div>

        <p className="text-xs mt-2" style={{ color: 'var(--text-secondary)' }}>
          {currentStreak >= longestStreak && longestStreak > 0
            ? 'At your all-time personal best.'
            : `${longestStreak - currentStreak} days to beat your personal record.`}
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.12, ease: EASE_OUT }}
        className="ds-card rounded-xl p-5 flex flex-col justify-between"
      >
        <div className="flex items-center justify-between mb-3">
          <span className="ds-eyebrow">Last Activity</span>
          <div
            className="p-1.5 rounded-md border"
            style={{
              backgroundColor: 'var(--info-soft)',
              borderColor: 'var(--info-border)',
              color: 'var(--info)',
            }}
          >
            <Calendar className="h-4 w-4" />
          </div>
        </div>

        <div className="font-display text-2xl font-bold mt-1" style={{ color: 'var(--text-primary)' }}>
          {streaks.last_solved_date
            ? new Date(streaks.last_solved_date).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })
            : 'No solves recorded'}
        </div>

        <p className="text-xs mt-2" style={{ color: 'var(--text-secondary)' }}>
          Latest algorithmic problem completed
        </p>
      </motion.div>
    </div>
  );
}
