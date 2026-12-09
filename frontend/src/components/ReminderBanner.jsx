import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, ArrowRight, X } from 'lucide-react';
import { EASE_OUT } from './common/MotionPrimitives';

export default function ReminderBanner({ dueCount = 0, onStartReview }) {
  const [dismissed, setDismissed] = React.useState(false);

  if (dueCount <= 0 || dismissed) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.25, ease: EASE_OUT }}
        className="relative border-b z-30"
        style={{
          backgroundColor: 'var(--warning-soft)',
          borderColor: 'var(--warning-border)',
        }}
      >
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-2.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="p-1.5 rounded-md shrink-0 border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--warning)',
                borderColor: 'var(--warning-border)',
              }}
            >
              <Bell className="h-3.5 w-3.5" />
            </div>
            <p className="text-xs sm:text-sm truncate" style={{ color: 'var(--text-primary)' }}>
              <span className="font-mono uppercase tracking-wider text-[11px] font-semibold mr-2" style={{ color: 'var(--warning)' }}>
                Review Due
              </span>
              <span className="font-mono font-bold px-1.5 py-0.5 rounded border mr-1.5" style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--warning-border)',
                color: 'var(--text-primary)',
              }}>
                {dueCount}
              </span>
              <span style={{ color: 'var(--text-secondary)' }}>
                {dueCount === 1 ? 'problem scheduled' : 'problems scheduled'} in your Leitner SRS cadence today.
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onStartReview}
              className="btn-primary px-3 py-1.5 text-xs rounded-lg"
            >
              <span>Review Now</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <button
              onClick={() => setDismissed(true)}
              className="p-1.5 rounded-md transition-colors cursor-pointer"
              style={{ color: 'var(--text-muted)' }}
              title="Dismiss banner"
              aria-label="Dismiss reminder"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
