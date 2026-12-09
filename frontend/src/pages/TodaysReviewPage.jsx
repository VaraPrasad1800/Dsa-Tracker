import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { CalendarClock, CheckCircle2, ArrowRight } from 'lucide-react';
import { spacedRepetitionApi, progressApi } from '../api/client';
import ReviewProblemCard from '../components/spaced_repetition/ReviewProblemCard';
import LeitnerBoxGrid from '../components/spaced_repetition/LeitnerBoxGrid';
import { toast } from '../components/common/Toast';
import { EASE_OUT } from '../components/common/MotionPrimitives';

export default function TodaysReviewPage({ onNavigateToProblems, onSolve }) {
  const queryClient = useQueryClient();
  const [completedCount, setCompletedCount] = useState(0);

  const { data: dueProblems = [], isLoading: loadingDue } = useQuery({
    queryKey: ['due-today'],
    queryFn: async () => {
      const res = await spacedRepetitionApi.getDueToday();
      return res.data;
    },
  });

  const { data: boxStats } = useQuery({
    queryKey: ['spaced-repetition-stats'],
    queryFn: async () => {
      const res = await spacedRepetitionApi.getStats();
      return res.data;
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ problemId, status }) => {
      return await progressApi.saveProgress({ problem_id: problemId, status });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries(['due-today']);
      queryClient.invalidateQueries(['due-today-count']);
      queryClient.invalidateQueries(['spaced-repetition-stats']);
      queryClient.invalidateQueries(['user-stats']);
      queryClient.invalidateQueries(['problems']);
      setCompletedCount((prev) => prev + 1);

      if (variables.status === 'SOLVED') {
        toast.success('Advanced to next Leitner Box');
      } else {
        toast('Reset to Box 1 for reinforcement');
      }
    },
  });

  const handleAction = (problemId, status) => {
    updateStatusMutation.mutate({ problemId, status });
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
      if (!dueProblems || dueProblems.length === 0) return;

      const currentItem = dueProblems[0];
      if (!currentItem) return;

      if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        handleAction(currentItem.problem.id, 'SOLVED');
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleAction(currentItem.problem.id, 'NEEDS_REVISIT');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dueProblems]);

  const totalDueInitial = (dueProblems?.length || 0) + completedCount;
  const progressPercentage =
    totalDueInitial > 0 ? Math.round((completedCount / totalDueInitial) * 100) : 100;

  if (loadingDue) {
    return (
      <div className="max-w-4xl mx-auto py-16">
        <div className="ds-card rounded-2xl p-12 max-w-md mx-auto space-y-4 skeleton">
          <div className="h-10 w-10 mx-auto rounded-full skeleton" />
          <div className="h-4 w-48 mx-auto rounded skeleton" />
        </div>
      </div>
    );
  }

  const currentItem = dueProblems[0];

  return (
    <div className="max-w-4xl mx-auto py-6 sm:py-8 space-y-8">
      {/* Header + Session Progress Strip */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE_OUT }}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="space-y-2">
          <div className="ds-eyebrow flex items-center gap-2">
            <CalendarClock className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
            <span>Spaced Retrieval Workflow</span>
          </div>

          <h1
            className="font-display font-bold tracking-tight"
            style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.5rem)', lineHeight: 1.05 }}
          >
            Today's Review Queue
          </h1>

          <p className="text-sm max-w-[52ch]" style={{ color: 'var(--text-secondary)' }}>
            Review cards scheduled by Leitner retention intervals to strengthen algorithmic recall.
          </p>
        </div>

        {totalDueInitial > 0 && (
          <div className="ds-card rounded-xl px-4 py-3 flex items-center gap-3 self-start sm:self-auto">
            <div className="text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>
              Reviewed: <strong style={{ color: 'var(--text-primary)' }}>{completedCount}</strong> / {totalDueInitial}
            </div>
            <div
              className="w-24 h-2 rounded-full overflow-hidden"
              style={{ backgroundColor: 'var(--bg-inset)' }}
            >
              <div
                className="h-full transition-all duration-300 rounded-full"
                style={{ width: `${progressPercentage}%`, backgroundColor: 'var(--accent)' }}
              />
            </div>
            <span className="text-xs font-mono font-bold tabular-nums" style={{ color: 'var(--accent)' }}>
              {progressPercentage}%
            </span>
          </div>
        )}
      </motion.div>

      {/* Active Review Stage or Caught-Up State */}
      {currentItem ? (
        <div className="space-y-3">
          <div className="text-xs font-mono flex flex-wrap items-center justify-between gap-2 px-1" style={{ color: 'var(--text-secondary)' }}>
            <span>
              Card <strong style={{ color: 'var(--text-primary)' }}>1</strong> of{' '}
              <strong style={{ color: 'var(--text-primary)' }}>{dueProblems.length}</strong> remaining
            </span>
            <span>
              Shortcuts: <kbd className="ds-kbd">S</kbd> solved · <kbd className="ds-kbd">R</kbd> revisit
            </span>
          </div>

          <ReviewProblemCard
            item={currentItem}
            onAction={handleAction}
            onSolve={onSolve}
            loading={updateStatusMutation.isPending}
          />
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
          className="ds-card rounded-2xl p-10 sm:p-14 text-center"
        >
          <div
            className="h-14 w-14 mx-auto rounded-xl border flex items-center justify-center mb-5"
            style={{
              backgroundColor: 'var(--success-soft)',
              borderColor: 'var(--success-border)',
              color: 'var(--success)',
            }}
          >
            <CheckCircle2 className="h-7 w-7" />
          </div>

          <h2 className="font-display text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
            All Caught Up for Today
          </h2>
          <p className="text-sm max-w-md mx-auto mb-6 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            You have reviewed every scheduled problem in today's Leitner rotation. Explore the problem bank to add new patterns to your queue.
          </p>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={onNavigateToProblems}
              className="btn-primary rounded-full px-6 py-2.5 text-xs uppercase tracking-wider"
            >
              <span>Explore Problem Bank</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}

      {/* Leitner 5-Box Memory Engine */}
      <LeitnerBoxGrid stats={boxStats} />
    </div>
  );
}
