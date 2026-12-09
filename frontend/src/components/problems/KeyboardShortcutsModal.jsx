import React from 'react';
import { motion } from 'framer-motion';
import { X, Keyboard } from 'lucide-react';
import { EASE_OUT } from '../common/MotionPrimitives';

export default function KeyboardShortcutsModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  const shortcuts = [
    { key: 'S', desc: 'Mark problem Solved (Promote Leitner box by +1)' },
    { key: 'R', desc: 'Mark Needs Revisit (Reset problem to Box 1 for next-day review)' },
    { key: 'Esc', desc: 'Close any open modal or drawer' },
    { key: '?', desc: 'Open this keyboard shortcuts reference guide' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.22, ease: EASE_OUT }}
        className="w-full max-w-md ds-modal rounded-2xl p-6 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3.5 border-b border-[var(--border-default)] mb-4">
          <div className="flex items-center gap-2 font-display text-[var(--text-primary)] font-bold text-base">
            <Keyboard className="h-4 w-4 text-[var(--accent)]" />
            <span>Keyboard Shortcuts</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1 rounded-lg transition-colors cursor-pointer"
            aria-label="Close shortcuts guide"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-2.5 text-sm">
          {shortcuts.map((s, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between gap-4 p-3 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
            >
              <span className="text-xs sm:text-sm text-[var(--text-secondary)]">{s.desc}</span>
              <kbd className="ds-kbd px-2.5 py-1 text-xs text-[var(--accent)] shrink-0">
                {s.key}
              </kbd>
            </div>
          ))}
        </div>

        <div className="mt-6">
          <button
            type="button"
            onClick={onClose}
            className="btn-primary w-full py-2.5 text-xs"
          >
            Got it
          </button>
        </div>
      </motion.div>
    </div>
  );
}
