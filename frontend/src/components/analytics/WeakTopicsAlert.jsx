import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Target } from 'lucide-react';
import { EASE_OUT } from '../common/MotionPrimitives';

export default function WeakTopicsAlert({ topicData, onSelectTopic }) {
  const weakTopics = (topicData?.topics || []).filter((t) => t.is_weak);

  if (weakTopics.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE_OUT }}
      className="ds-card rounded-xl p-5 border"
      style={{
        backgroundColor: 'var(--danger-soft)',
        borderColor: 'var(--danger-border)',
      }}
    >
      <div className="flex items-start gap-3.5">
        <div
          className="p-2 rounded-lg border shrink-0 mt-0.5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--danger-border)',
            color: 'var(--danger)',
          }}
        >
          <AlertTriangle className="h-4 w-4" />
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="font-display text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
              Focus Recommendation: Weak Patterns Detected
            </h4>
            <span
              className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded font-semibold border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--danger)',
                borderColor: 'var(--danger-border)',
              }}
            >
              Under 50%
            </span>
          </div>

          <p className="text-xs max-w-2xl leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Targeting these underrepresented patterns will close the largest coverage gaps in your preparation:
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            {weakTopics.slice(0, 6).map((t) => (
              <button
                type="button"
                key={t.id}
                onClick={() => onSelectTopic && onSelectTopic(t.name)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold border transition-transform hover:-translate-y-0.5 flex items-center gap-1.5 cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--danger)',
                  borderColor: 'var(--danger-border)',
                }}
              >
                <Target className="h-3 w-3" />
                <span>{t.name}</span>
                <span className="text-[10px] font-mono opacity-80">({t.percentage}%)</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
