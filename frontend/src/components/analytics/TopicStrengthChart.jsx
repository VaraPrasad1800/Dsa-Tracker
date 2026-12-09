import React from 'react';
import { motion } from 'framer-motion';
import { Tag, AlertTriangle, CheckCircle2, ChevronRight } from 'lucide-react';
import { EASE_OUT } from '../common/MotionPrimitives';

export default function TopicStrengthChart({ topicData, onTopicClick }) {
  const topics = topicData?.topics || [];

  return (
    <div className="ds-card rounded-xl p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="font-display text-base font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Tag className="h-4 w-4" style={{ color: 'var(--accent)' }} />
            <span>Topic Mastery & Pattern Coverage</span>
          </h3>
          <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            Completion rate per data structure and algorithm pattern — click any row to filter the problem bank
          </p>
        </div>
      </div>

      <div className="space-y-2.5 max-h-96 overflow-y-auto pr-2">
        {topics.map((t, idx) => {
          const isWeak = t.percentage < 50;
          const isMastered = t.percentage >= 80;

          const barColor = isMastered
            ? 'var(--success)'
            : isWeak
            ? 'var(--danger)'
            : 'var(--accent)';

          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: Math.min(idx * 0.02, 0.25), duration: 0.25, ease: EASE_OUT }}
              onClick={() => onTopicClick && onTopicClick(t.name)}
              className="p-3 rounded-lg border transition-colors cursor-pointer group hover:border-[var(--border-strong)]"
              style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-subtle)' }}
            >
              <div className="flex items-center justify-between text-xs font-semibold mb-2">
                <div className="flex items-center gap-2">
                  <span className="group-hover:text-[var(--accent)] transition-colors" style={{ color: 'var(--text-primary)' }}>
                    {t.name}
                  </span>

                  {isMastered && (
                    <span
                      className="text-[10px] font-mono px-2 py-0.5 rounded border flex items-center gap-1"
                      style={{
                        backgroundColor: 'var(--success-soft)',
                        color: 'var(--success)',
                        borderColor: 'var(--success-border)',
                      }}
                    >
                      <CheckCircle2 className="h-2.5 w-2.5" /> Mastered
                    </span>
                  )}

                  {isWeak && (
                    <span
                      className="text-[10px] font-mono px-2 py-0.5 rounded border flex items-center gap-1"
                      style={{
                        backgroundColor: 'var(--danger-soft)',
                        color: 'var(--danger)',
                        borderColor: 'var(--danger-border)',
                      }}
                    >
                      <AlertTriangle className="h-2.5 w-2.5" /> Weak
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 font-mono">
                  <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {t.solved} / {t.total}
                  </span>
                  <span className="font-bold tabular-nums" style={{ color: barColor }}>
                    {t.percentage}%
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 opacity-60 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>

              <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-inset)' }}>
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: Math.min(t.percentage / 100, 1) }}
                  transition={{ duration: 0.7, delay: Math.min(idx * 0.02, 0.25), ease: EASE_OUT }}
                  className="h-full origin-left rounded-full"
                  style={{ backgroundColor: barColor }}
                />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
