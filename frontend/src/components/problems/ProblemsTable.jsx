import React from 'react';
import { motion } from 'framer-motion';
import {
  ExternalLink,
  Check,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  FileText,
  Clock,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import TagBadge from '../common/TagBadge';
import TagToggle from '../common/TagToggle';
import BookmarkButton from '../common/BookmarkButton';
import EmptyState from '../common/EmptyState';
import { TableRowSkeleton } from '../common/SkeletonCard';
import { useTags } from '../../context/TagContext';

export default function ProblemsTable({
  problems = [],
  totalCount = 0,
  page = 1,
  pageSize = 20,
  onPageChange,
  onSelectProblem,
  onQuickUpdateStatus,
  loading = false,
}) {
  const { showTags } = useTags();
  const totalPages = Math.ceil(totalCount / pageSize) || 1;

  const getDifficultyBadge = (difficulty) => {
    switch (difficulty) {
      case 'Easy':
        return <span className="px-2 py-0.5 text-[11px] font-mono font-semibold rounded-md badge-easy">Easy</span>;
      case 'Medium':
        return <span className="px-2 py-0.5 text-[11px] font-mono font-semibold rounded-md badge-medium">Medium</span>;
      case 'Hard':
        return <span className="px-2 py-0.5 text-[11px] font-mono font-semibold rounded-md badge-hard">Hard</span>;
      default:
        return (
          <span
            className="px-2 py-0.5 text-[11px] font-mono rounded-md"
            style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-muted)' }}
          >
            {difficulty}
          </span>
        );
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'SOLVED':
        return (
          <span
            className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-medium rounded-md border"
            style={{
              backgroundColor: 'var(--success-soft)',
              color: 'var(--success)',
              borderColor: 'var(--success-border)',
            }}
          >
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: 'var(--success)' }} />
            Solved
          </span>
        );
      case 'NEEDS_REVISIT':
        return (
          <span
            className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-medium rounded-md border"
            style={{
              backgroundColor: 'var(--danger-soft)',
              color: 'var(--danger)',
              borderColor: 'var(--danger-border)',
            }}
          >
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: 'var(--danger)' }} />
            Revisit
          </span>
        );
      case 'SKIPPED':
        return (
          <span
            className="inline-flex items-center px-2 py-0.5 text-[11px] font-medium rounded-md border"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              color: 'var(--text-muted)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            Skipped
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[11px]" style={{ color: 'var(--text-muted)' }}>
            <Clock className="h-3 w-3" />
            Unsolved
          </span>
        );
    }
  };

  const getBoxBadge = (box, nextReview) => {
    if (!box) return <span className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>—</span>;
    const isDue = nextReview && new Date(nextReview) <= new Date();
    return (
      <div className="inline-flex items-center justify-center gap-1.5">
        <span
          className="px-1.5 py-0.5 text-[11px] font-mono font-semibold rounded border"
          style={{
            backgroundColor: box === 5 ? 'var(--success-soft)' : box >= 3 ? 'var(--info-soft)' : 'var(--bg-subtle)',
            color: box === 5 ? 'var(--success)' : box >= 3 ? 'var(--info)' : 'var(--text-secondary)',
            borderColor: box === 5 ? 'var(--success-border)' : box >= 3 ? 'var(--info-border)' : 'var(--border-subtle)',
          }}
        >
          B{box}
        </span>
        {isDue && (
          <span
            className="h-1.5 w-1.5 rounded-full shrink-0"
            style={{ backgroundColor: 'var(--danger)' }}
            title="Due for Leitner review today!"
          />
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="ds-card rounded-xl overflow-hidden">
        <table className="data-table">
          <thead>
            <tr>
              <th className="min-w-[150px]">Problem Title</th>
              <th className="w-20 text-center">Difficulty</th>
              <th className="w-28">Topics</th>
              <th className="hidden md:table-cell w-24">Companies</th>
              <th className="w-16 text-center">Box</th>
              <th className="hidden sm:table-cell w-14 text-center">Solved</th>
              <th className="w-24 text-center">Status</th>
              <th className="text-right pr-3 w-36">Actions</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 10 }).map((_, i) => (
              <TableRowSkeleton key={i} columns={8} />
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (problems.length === 0) {
    return (
      <div className="ds-card rounded-xl p-8">
        <EmptyState
          preset="search"
          title="No problems found"
          body="Try adjusting your filters, tags, or search keywords to find what you're looking for."
        />
      </div>
    );
  }

  return (
    <div className="ds-card rounded-xl overflow-hidden flex flex-col justify-between">
      <div
        className="flex items-center justify-between px-4 py-2.5 border-b"
        style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)' }}
      >
        <span className="text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>
          Showing <strong style={{ color: 'var(--text-primary)' }}>{(page - 1) * pageSize + 1}</strong>–
          <strong style={{ color: 'var(--text-primary)' }}>{Math.min(page * pageSize, totalCount)}</strong> of{' '}
          <strong style={{ color: 'var(--accent)' }}>{totalCount}</strong>
        </span>
        <TagToggle compact />
      </div>

      <div className="overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr>
              <th className="min-w-[180px]">Problem Title</th>
              <th className="w-20 text-center">Difficulty</th>
              <th className="w-28">Topics</th>
              <th className="hidden md:table-cell w-28">Companies</th>
              <th className="w-16 text-center">Box</th>
              <th className="hidden sm:table-cell w-14 text-center">Count</th>
              <th className="w-24 text-center">Status</th>
              <th className="text-right pr-3 w-36">Actions</th>
            </tr>
          </thead>
          <tbody>
            {problems.map((prob) => {
              const progress = prob.user_progress;
              const status = progress?.status || 'UNSOLVED';
              const box = progress?.current_box;
              const nextReview = progress?.next_review_date;

              return (
                <tr
                  key={prob.id}
                  onClick={() => onSelectProblem(prob)}
                  className="group"
                >
                  <td className="font-medium min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono font-bold text-xs shrink-0" style={{ color: 'var(--accent)' }}>
                        #{prob.question_number || prob.leetcode_id}
                      </span>
                      <span
                        className="group-hover:text-[var(--accent)] transition-colors font-semibold truncate flex-1 min-w-0"
                        style={{ color: 'var(--text-primary)' }}
                        title={prob.title}
                      >
                        {prob.title}
                      </span>

                      {prob.solution_api_url && (
                        <Link
                          to={`/problems/${prob.id}/solution`}
                          onClick={(e) => e.stopPropagation()}
                          className="p-1 rounded shrink-0 transition-colors"
                          style={{ color: 'var(--text-muted)' }}
                          title="View Solution"
                        >
                          <FileText className="h-3.5 w-3.5" />
                        </Link>
                      )}

                      {prob.is_premium && (
                        <span
                          className="text-[9px] px-1.5 py-0.5 rounded font-mono font-semibold border shrink-0"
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

                      <BookmarkButton
                        problemId={prob.id}
                        bookmarked={prob.is_bookmarked}
                        className="p-1 rounded shrink-0"
                      />
                    </div>
                  </td>

                  <td className="whitespace-nowrap text-center">{getDifficultyBadge(prob.difficulty)}</td>

                  <td>
                    {showTags && prob.tags?.length > 0 ? (
                      <div className="flex flex-wrap gap-1 max-w-[120px]">
                        {prob.tags.slice(0, 2).map((t) => (
                          <TagBadge key={t.id} name={t.name} color={t.color} compact className="max-w-[85px]" />
                        ))}
                        {prob.tags.length > 2 && (
                          <span className="text-[10px] font-mono self-center" style={{ color: 'var(--text-muted)' }}>
                            +{prob.tags.length - 2}
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>—</span>
                    )}
                  </td>

                  <td className="hidden md:table-cell">
                    <div className="flex flex-wrap gap-1 max-w-[110px]">
                      {prob.companies?.slice(0, 2).map((c) => (
                        <span
                          key={c.id}
                          className="text-[10px] font-mono px-1.5 py-0.5 rounded border truncate max-w-[72px]"
                          style={{
                            backgroundColor: 'var(--bg-subtle)',
                            color: 'var(--text-secondary)',
                            borderColor: 'var(--border-subtle)',
                          }}
                          title={c.name}
                        >
                          {c.name}
                        </span>
                      ))}
                      {prob.companies?.length > 2 && (
                        <span className="text-[10px] font-mono self-center" style={{ color: 'var(--text-muted)' }}>
                          +{prob.companies.length - 2}
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="whitespace-nowrap text-center">{getBoxBadge(box, nextReview)}</td>

                  <td className="whitespace-nowrap hidden sm:table-cell text-center font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {progress?.times_solved ? `${progress.times_solved}×` : '0×'}
                  </td>

                  <td className="whitespace-nowrap text-center">{getStatusBadge(status)}</td>

                  <td className="text-right pr-3 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-1">
                      {(prob.leetcode_url || prob.source_url) && (
                        <a
                          href={prob.leetcode_url || prob.source_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer shrink-0"
                          style={{
                            backgroundColor: 'var(--bg-subtle)',
                            color: 'var(--text-primary)',
                            borderColor: 'var(--border-default)',
                          }}
                          title="Practice on LeetCode"
                        >
                          <ExternalLink className="h-3 w-3" />
                          <span>LeetCode</span>
                        </a>
                      )}
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.9 }}
                        onClick={() => onQuickUpdateStatus(prob.id, 'SOLVED', status)}
                        className="p-1.5 rounded-md border transition-colors shrink-0 cursor-pointer"
                        style={{
                          backgroundColor: status === 'SOLVED' ? 'var(--success-soft)' : 'transparent',
                          color: status === 'SOLVED' ? 'var(--success)' : 'var(--text-muted)',
                          borderColor: status === 'SOLVED' ? 'var(--success-border)' : 'transparent',
                        }}
                        title={status === 'SOLVED' ? 'Unmark Solved' : 'Mark Solved (Advance Box)'}
                      >
                        <Check className="h-4 w-4" />
                      </motion.button>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.9 }}
                        onClick={() => onQuickUpdateStatus(prob.id, 'NEEDS_REVISIT', status)}
                        className="p-1.5 rounded-md border transition-colors shrink-0 cursor-pointer"
                        style={{
                          backgroundColor: status === 'NEEDS_REVISIT' ? 'var(--danger-soft)' : 'transparent',
                          color: status === 'NEEDS_REVISIT' ? 'var(--danger)' : 'var(--text-muted)',
                          borderColor: status === 'NEEDS_REVISIT' ? 'var(--danger-border)' : 'transparent',
                        }}
                        title={status === 'NEEDS_REVISIT' ? 'Unmark Needs Revisit' : 'Mark Needs Revisit (Reset Box)'}
                      >
                        <RotateCcw className="h-4 w-4" />
                      </motion.button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div
        className="flex items-center justify-between px-5 py-3 border-t text-xs font-mono"
        style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}
      >
        <div>
          Page <strong style={{ color: 'var(--text-primary)' }}>{page}</strong> of{' '}
          <strong style={{ color: 'var(--text-primary)' }}>{totalPages}</strong>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className="p-1.5 rounded-md border disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="px-2 font-semibold" style={{ color: 'var(--text-primary)' }}>
            {page} / {totalPages}
          </span>
          <button
            type="button"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            className="p-1.5 rounded-md border disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
