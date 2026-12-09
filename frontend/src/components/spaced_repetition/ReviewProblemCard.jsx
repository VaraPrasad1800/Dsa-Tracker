import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  RotateCcw,
  MinusCircle,
  ExternalLink,
  Eye,
  EyeOff,
  Layers,
  Clock,
  Code,
  FileText,
} from 'lucide-react';
import { EASE_OUT } from '../common/MotionPrimitives';

export default function ReviewProblemCard({
  item,
  onAction,
  loading = false,
}) {
  const [showNotes, setShowNotes] = useState(false);
  const problem = item.problem;
  const currentBox = item.current_box || 1;

  const diffBadgeClass =
    problem.difficulty === 'Easy'
      ? 'badge-easy'
      : problem.difficulty === 'Medium'
      ? 'badge-medium'
      : 'badge-hard';

  return (
    <motion.div
      key={problem.id}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: EASE_OUT }}
      className="ds-card rounded-2xl p-6 sm:p-8 relative overflow-hidden"
    >
      {/* Top Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className="px-2.5 py-1 rounded-md border text-xs font-mono font-bold flex items-center gap-1.5"
            style={{
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--accent)',
              borderColor: 'var(--accent-border)',
            }}
          >
            <Layers className="h-3.5 w-3.5" />
            Currently in Box {currentBox}
          </span>
          <span className={`px-2.5 py-1 text-xs font-mono font-semibold rounded-md ${diffBadgeClass}`}>
            {problem.difficulty}
          </span>
          <span className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
            · {problem.source_platform}
          </span>
        </div>

        {item.next_review_date && (
          <div
            className="text-xs font-mono font-semibold flex items-center gap-1.5 px-2.5 py-1 rounded-md border"
            style={{
              backgroundColor: 'var(--danger-soft)',
              color: 'var(--danger)',
              borderColor: 'var(--danger-border)',
            }}
          >
            <Clock className="h-3.5 w-3.5" />
            <span>Due for Review</span>
          </div>
        )}
      </div>

      {/* Problem Heading */}
      <div className="mb-6">
        <h2
          className="font-display text-2xl sm:text-3xl font-bold flex flex-wrap items-baseline gap-3 tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          {problem.question_number && (
            <span className="font-mono text-xl font-bold" style={{ color: 'var(--accent)' }}>
              #{problem.question_number}
            </span>
          )}
          <span>{problem.title}</span>
          {problem.source_url && (
            <a
              href={problem.source_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-sans font-medium px-2 py-1 rounded-md border transition-colors"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border-default)',
                color: 'var(--text-secondary)',
              }}
              title="Open Problem on LeetCode"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              LeetCode
            </a>
          )}
        </h2>

        {/* Tags & Companies */}
        <div className="flex flex-wrap gap-1.5 mt-3">
          {problem.tags?.map((tag) => (
            <span
              key={tag.id}
              className="text-xs font-mono px-2.5 py-0.5 rounded-md border"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              {tag.name}
            </span>
          ))}
          {problem.companies?.map((comp) => (
            <span
              key={comp.id}
              className="text-xs font-mono px-2.5 py-0.5 rounded-md border"
              style={{
                backgroundColor: 'var(--info-soft)',
                borderColor: 'var(--info-border)',
                color: 'var(--info)',
              }}
            >
              {comp.name}
            </span>
          ))}
        </div>
      </div>

      {/* Solution & Notes Reveal Drawer */}
      <div
        className="border-t border-b py-4 my-6"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <button
          type="button"
          onClick={() => setShowNotes(!showNotes)}
          className="flex items-center gap-2 text-xs font-mono font-semibold transition-colors cursor-pointer"
          style={{ color: 'var(--accent)' }}
        >
          {showNotes ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          <span>{showNotes ? 'Hide Solution Notes & Code' : 'Reveal Solution Notes & Code'}</span>
        </button>

        <AnimatePresence initial={false}>
          {showNotes && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: EASE_OUT }}
              className="overflow-hidden"
            >
              <div className="mt-4 space-y-4">
                {item.notes ? (
                  <div
                    className="p-4 rounded-xl border text-sm"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      borderColor: 'var(--border-default)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <div className="ds-eyebrow mb-1.5 flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                      <span>Your Solution Notes</span>
                    </div>
                    <p
                      className="whitespace-pre-wrap text-xs sm:text-sm leading-relaxed"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {item.notes}
                    </p>
                  </div>
                ) : (
                  <div className="text-xs italic" style={{ color: 'var(--text-muted)' }}>
                    No personal notes recorded yet.
                  </div>
                )}

                {item.code_solution && (
                  <div
                    className="p-4 rounded-xl border"
                    style={{
                      backgroundColor: 'var(--code-bg)',
                      borderColor: 'var(--border-default)',
                    }}
                  >
                    <div className="text-[11px] font-mono uppercase tracking-wider text-[#A6A298] mb-2 flex items-center gap-1.5">
                      <Code className="h-3.5 w-3.5 text-[#22C55E]" />
                      <span>Code Solution</span>
                    </div>
                    <pre className="font-mono text-xs text-[#F4F2EC] overflow-x-auto leading-relaxed">
                      {item.code_solution}
                    </pre>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Review Actions Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-1">
        <div className="text-xs font-mono text-center sm:text-left" style={{ color: 'var(--text-secondary)' }}>
          Solved: <strong style={{ color: 'var(--text-primary)' }}>{item.times_solved || 0}</strong> · Attempted:{' '}
          <strong style={{ color: 'var(--text-primary)' }}>{item.times_attempted || 0}</strong>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 w-full sm:w-auto">
          {(item.problem?.leetcode_url || item.problem?.source_url) && (
            <a
              href={item.problem.leetcode_url || item.problem.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary px-4 py-2.5 text-xs rounded-lg"
              title="Practice this problem on LeetCode"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Practice on LeetCode</span>
            </a>
          )}

          <button
            type="button"
            onClick={() => onAction(item.problem.id, 'SOLVED')}
            disabled={loading}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 font-semibold text-xs rounded-lg border transition-transform active:scale-[0.98] cursor-pointer disabled:opacity-50"
            style={{
              backgroundColor: 'var(--success)',
              color: '#FAF8F4',
              borderColor: 'var(--success)',
            }}
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>Solved (+Box)</span>
            <kbd className="ml-1 px-1.5 py-0.5 rounded bg-black/20 font-mono text-[10px]">S</kbd>
          </button>

          <button
            type="button"
            onClick={() => onAction(item.problem.id, 'NEEDS_REVISIT')}
            disabled={loading}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 font-semibold text-xs rounded-lg border transition-transform active:scale-[0.98] cursor-pointer disabled:opacity-50"
            style={{
              backgroundColor: 'var(--danger)',
              color: '#FAF8F4',
              borderColor: 'var(--danger)',
            }}
          >
            <RotateCcw className="h-4 w-4" />
            <span>Needs Revisit (Box 1)</span>
            <kbd className="ml-1 px-1.5 py-0.5 rounded bg-black/20 font-mono text-[10px]">R</kbd>
          </button>

          <button
            type="button"
            onClick={() => onAction(item.problem.id, 'SKIPPED')}
            disabled={loading}
            className="btn-secondary px-3.5 py-2.5 text-xs rounded-lg"
          >
            <MinusCircle className="h-3.5 w-3.5" />
            <span>Skip</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
