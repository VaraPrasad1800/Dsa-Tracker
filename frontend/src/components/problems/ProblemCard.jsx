import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ExternalLink,
  Check,
  RotateCcw,
  Clock,
  Building2,
  FileText,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import TagBadge from '../common/TagBadge';
import BookmarkButton from '../common/BookmarkButton';
import { useTags } from '../../context/TagContext';
import { EASE_SNAP } from '../common/MotionPrimitives';

function DiffBadge({ difficulty }) {
  const cls = {
    Easy: 'badge-easy',
    Medium: 'badge-medium',
    Hard: 'badge-hard',
  }[difficulty] || 'badge-easy';

  return (
    <span className={`px-2 py-0.5 text-[11px] font-mono font-semibold rounded-md ${cls}`}>
      {difficulty}
    </span>
  );
}

function StatusDot({ status }) {
  const config = {
    SOLVED: { color: 'var(--success)', label: 'Solved' },
    NEEDS_REVISIT: { color: 'var(--danger)', label: 'Revisit' },
    SKIPPED: { color: 'var(--text-muted)', label: 'Skipped' },
    UNSOLVED: { color: 'var(--text-muted)', label: null },
  }[status] || { color: 'var(--text-muted)', label: null };

  return (
    <span className="flex items-center gap-1.5 text-[11px] font-medium" style={{ color: config.color }}>
      <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: config.color }} />
      {config.label}
    </span>
  );
}

function ProblemCardInner({ problem, onSelect, onQuickUpdateStatus }) {
  const { showTags } = useTags();
  const [justSolved, setJustSolved] = useState(false);
  const status = problem.user_progress?.status || 'UNSOLVED';
  const box = problem.user_progress?.current_box;
  const link = problem.leetcode_url || problem.source_url;

  const diffStripeColor = {
    Easy: 'var(--success)',
    Medium: 'var(--warning)',
    Hard: 'var(--danger)',
  }[problem.difficulty] || 'var(--border-default)';

  const handleAction = (e, newStatus, currentStatus) => {
    e.stopPropagation();
    if (newStatus === 'SOLVED' && currentStatus !== 'SOLVED') {
      setJustSolved(true);
      setTimeout(() => setJustSolved(false), 600);
    }
    onQuickUpdateStatus?.(problem.id, newStatus, currentStatus);
  };

  return (
    <motion.div
      onClick={() => onSelect?.(problem)}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2, ease: EASE_SNAP }}
      className="ds-card ds-card-interactive rounded-xl p-4 cursor-pointer flex flex-col gap-3 relative overflow-hidden group"
    >
      {/* Subtle architectural left accent hairline by difficulty */}
      <div
        className="absolute top-0 bottom-0 left-0 w-[3px]"
        style={{ backgroundColor: diffStripeColor, opacity: status === 'SOLVED' ? 1 : 0.45 }}
      />

      {/* Top row: difficulty + box + quick links */}
      <div className="flex items-center justify-between gap-2 pl-1">
        <div className="flex items-center gap-2">
          <DiffBadge difficulty={problem.difficulty} />
          {box && (
            <span
              className="px-2 py-0.5 text-[10px] font-mono font-semibold rounded-md border"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                color: 'var(--text-secondary)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              BOX {box}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          {problem.is_premium && (
            <span
              className="text-[9px] px-1.5 py-0.5 rounded font-mono font-semibold border"
              style={{
                backgroundColor: 'var(--warning-soft)',
                color: 'var(--warning)',
                borderColor: 'var(--warning-border)',
              }}
              title="LeetCode Premium"
            >
              PRO
            </span>
          )}
          {problem.solution_api_url && (
            <Link
              to={`/problems/${problem.id}/solution`}
              onClick={(e) => e.stopPropagation()}
              className="p-1 rounded-md transition-colors hover:bg-[var(--bg-subtle)]"
              style={{ color: 'var(--text-muted)' }}
              title="View Solution"
            >
              <FileText style={{ width: 13, height: 13 }} />
            </Link>
          )}
          <BookmarkButton
            problemId={problem.id}
            bookmarked={problem.is_bookmarked}
            className="p-1 rounded-md"
          />
        </div>
      </div>

      {/* Title */}
      <h3
        className="font-display font-semibold text-[15px] leading-snug flex items-baseline gap-2 pl-1 group-hover:text-[var(--accent)] transition-colors"
        style={{ color: 'var(--text-primary)' }}
      >
        <span className="font-mono text-xs font-bold shrink-0" style={{ color: 'var(--accent)' }}>
          #{problem.question_number || problem.leetcode_id}
        </span>
        <span className="truncate">{problem.title}</span>
      </h3>

      {/* Tags */}
      {showTags && problem.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1 pl-1">
          {problem.tags.slice(0, 4).map((t) => (
            <TagBadge key={t.id} name={t.name} color={t.color} compact />
          ))}
          {problem.tags.length > 4 && (
            <span className="text-[10px] font-mono self-center" style={{ color: 'var(--text-muted)' }}>
              +{problem.tags.length - 4}
            </span>
          )}
        </div>
      )}

      {/* Companies */}
      {problem.companies?.length > 0 && (
        <div className="flex items-center gap-1.5 flex-wrap pl-1">
          <Building2 style={{ width: 11, height: 11, color: 'var(--text-muted)', flexShrink: 0 }} />
          {problem.companies.slice(0, 3).map((c) => (
            <span
              key={c.id}
              className="text-[10px] font-mono px-1.5 py-0.5 rounded border"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                color: 'var(--text-secondary)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              {c.name}
            </span>
          ))}
          {problem.companies.length > 3 && (
            <span className="text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>
              +{problem.companies.length - 3}
            </span>
          )}
        </div>
      )}

      {/* Footer: status + actions */}
      <div
        className="mt-auto pt-3 pl-1 flex items-center justify-between border-t"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-center gap-1.5">
          {status === 'SOLVED' ? (
            <StatusDot status="SOLVED" />
          ) : status === 'NEEDS_REVISIT' ? (
            <StatusDot status="NEEDS_REVISIT" />
          ) : (
            <span className="text-[11px] flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
              <Clock style={{ width: 11, height: 11 }} />
              Unsolved
            </span>
          )}
          {status === 'SOLVED' && problem.user_progress?.times_solved > 1 && (
            <span className="text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>
              ×{problem.user_progress.times_solved}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {link && (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer hover:border-[var(--border-strong)]"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                color: 'var(--text-primary)',
                borderColor: 'var(--border-default)',
              }}
              title="Practice on LeetCode"
            >
              <ExternalLink style={{ width: 11, height: 11 }} />
              <span>LeetCode</span>
            </a>
          )}

          <motion.button
            type="button"
            onClick={(e) => handleAction(e, 'SOLVED', status)}
            whileTap={{ scale: 0.9 }}
            animate={justSolved ? { scale: [1, 1.18, 1] } : {}}
            transition={{ duration: 0.28, ease: EASE_SNAP }}
            className="p-1.5 rounded-md border transition-colors cursor-pointer"
            style={{
              backgroundColor: status === 'SOLVED' ? 'var(--success-soft)' : 'var(--bg-subtle)',
              color: status === 'SOLVED' ? 'var(--success)' : 'var(--text-muted)',
              borderColor: status === 'SOLVED' ? 'var(--success-border)' : 'var(--border-subtle)',
            }}
            title={status === 'SOLVED' ? 'Unmark Solved' : 'Mark Solved'}
          >
            <Check style={{ width: 14, height: 14 }} />
          </motion.button>

          <motion.button
            type="button"
            onClick={(e) => handleAction(e, 'NEEDS_REVISIT', status)}
            whileTap={{ scale: 0.9 }}
            className="p-1.5 rounded-md border transition-colors cursor-pointer"
            style={{
              backgroundColor: status === 'NEEDS_REVISIT' ? 'var(--danger-soft)' : 'var(--bg-subtle)',
              color: status === 'NEEDS_REVISIT' ? 'var(--danger)' : 'var(--text-muted)',
              borderColor: status === 'NEEDS_REVISIT' ? 'var(--danger-border)' : 'var(--border-subtle)',
            }}
            title={status === 'NEEDS_REVISIT' ? 'Unmark Needs Revisit' : 'Mark Needs Revisit'}
          >
            <RotateCcw style={{ width: 14, height: 14 }} />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

const ProblemCard = React.memo(ProblemCardInner);
export default ProblemCard;
