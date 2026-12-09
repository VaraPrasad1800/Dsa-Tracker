import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trophy,
  Clock,
  Plus,
  CheckCircle2,
  XCircle,
  Timer,
  Target,
  Zap,
  Award,
  Search,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { challengesApi, pointsApi, problemsApi } from '../api/client';
import { RevealSection, EASE_OUT, EASE_SNAP } from '../components/common/MotionPrimitives';

export default function ChallengesPage({ onSolve }) {
  const queryClient = useQueryClient();
  const [showCreateModal, setShowCreateModal] = useState(false);

  // New challenge form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [template, setTemplate] = useState('CUSTOM');
  const [targetCount, setTargetCount] = useState(3);
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [difficultyFilter, setDifficultyFilter] = useState('');
  const [selectedProblemIds, setSelectedProblemIds] = useState([]);
  const [problemSearch, setProblemSearch] = useState('');

  // Fetch problems for challenge problem picker
  const { data: pickerProblemsData } = useQuery({
    queryKey: ['challenge_picker_problems', problemSearch],
    queryFn: async () => {
      const params = { page_size: 25, sort: 'question_number' };
      if (problemSearch.trim()) params.search = problemSearch.trim();
      const res = await problemsApi.getProblems(params);
      return res.data;
    },
    enabled: showCreateModal,
  });
  const pickerProblems = pickerProblemsData?.results || [];

  // Fetch challenges
  const { data, isLoading } = useQuery({
    queryKey: ['challenges'],
    queryFn: async () => {
      const res = await challengesApi.getChallenges();
      return res.data;
    },
    refetchInterval: 15000,
  });

  // Fetch points summary
  const { data: userPoints } = useQuery({
    queryKey: ['points'],
    queryFn: async () => {
      const res = await pointsApi.getPoints();
      return res.data;
    },
  });

  // Create Challenge Mutation
  const createMutation = useMutation({
    mutationFn: (payload) => challengesApi.createChallenge(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['challenges'] });
      setShowCreateModal(false);
      setTitle('');
      setDescription('');
      setSelectedProblemIds([]);
      setProblemSearch('');
      toast.success('Challenge created! Timer started.');
    },
    onError: (err) => {
      toast.error(err.response?.data?.error || 'Failed to create challenge');
    },
  });

  // Finalize / Complete Mutation
  const completeMutation = useMutation({
    mutationFn: (id) => challengesApi.completeChallenge(id),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['challenges'] });
      queryClient.invalidateQueries({ queryKey: ['points'] });
      toast.success(`Challenge finalized! Earned ${res.data.points_earned || 0} pts`);
    },
  });

  // Cancel Mutation
  const cancelMutation = useMutation({
    mutationFn: (id) => challengesApi.cancelChallenge(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['challenges'] });
      toast.success('Challenge cancelled');
    },
  });

  const handleCreate = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('Please enter a challenge title');
      return;
    }
    createMutation.mutate({
      title,
      description,
      template,
      target_count: selectedProblemIds.length > 0 ? selectedProblemIds.length : Number(targetCount),
      duration_minutes: Number(durationMinutes),
      difficulty_filter: difficultyFilter,
      problem_ids: selectedProblemIds,
    });
  };

  const activeChallenges = data?.active || [];
  const historyChallenges = data?.history || [];

  const formatRemaining = (seconds) => {
    if (!seconds || seconds <= 0) return 'Ended';
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    if (hrs > 0) return `${hrs}h ${mins}m remaining`;
    return `${mins}m ${secs}s remaining`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
      {/* Editorial Header & Points Telemetry */}
      <RevealSection className="ds-card rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 ds-eyebrow">
            <Trophy className="h-3.5 w-3.5 text-[var(--warning)]" />
            <span>Timed Sprints & Benchmarks</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            DSA Challenges & Targets
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Commit to scoped problem sprints under explicit deadlines to sharpen execution speed and earn bonus points.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {userPoints && (
            <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[var(--warning-soft)] border border-[var(--warning-border)]">
              <Zap className="h-4 w-4 text-[var(--warning)] shrink-0" />
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-sm font-bold text-[var(--text-primary)] tabular-nums">
                  {userPoints.total} pts
                </span>
                <span className="text-xs text-[var(--text-muted)] font-mono">
                  ({userPoints.challenge_points} challenge)
                </span>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="btn-primary rounded-xl"
          >
            <Plus className="h-4 w-4" />
            <span>New Challenge</span>
          </button>
        </div>
      </RevealSection>

      {/* Active Challenges */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
            <Timer className="h-4 w-4 text-[var(--accent)]" />
            <span>Active Challenges</span>
            <span className="ml-1 px-2 py-0.5 rounded-md font-mono text-xs bg-[var(--bg-subtle)] border border-[var(--border-default)] text-[var(--text-secondary)] tabular-nums">
              {activeChallenges.length}
            </span>
          </h2>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="ds-card rounded-2xl p-5 space-y-4">
                <div className="skeleton h-5 w-2/3" />
                <div className="skeleton h-3 w-1/2" />
                <div className="skeleton h-2 w-full" />
              </div>
            ))}
          </div>
        ) : activeChallenges.length === 0 ? (
          <div className="ds-card ds-dot-grid rounded-2xl p-10 text-center space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-default)] flex items-center justify-center mx-auto">
              <Target className="h-5 w-5 text-[var(--accent)]" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                No active challenges right now
              </h3>
              <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto">
                Create a timed challenge to lock in focused problem sets and earn streak multipliers.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="btn-secondary text-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create your first challenge</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeChallenges.map((ch) => {
              const pct = ch.target_count > 0
                ? Math.min(100, Math.round((ch.completed_count / ch.target_count) * 100))
                : 0;
              return (
                <motion.div
                  key={ch.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease: EASE_OUT }}
                  className="ds-card ds-card-interactive rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display font-bold text-[var(--text-primary)] text-base leading-snug">
                        {ch.title}
                      </h3>
                      <span className="px-2 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] text-[10px] font-mono font-bold uppercase tracking-wider border border-[var(--accent-border)] shrink-0">
                        {ch.template}
                      </span>
                    </div>

                    {ch.description && (
                      <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{ch.description}</p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 text-xs pt-1">
                      <span className="inline-flex items-center gap-1 font-mono font-semibold text-[var(--warning)]">
                        <Award className="h-3.5 w-3.5" />
                        +{ch.points + ch.bonus_points} pts
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[var(--text-secondary)]">
                        <Clock className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                        {formatRemaining(ch.time_remaining_seconds)}
                      </span>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="space-y-1.5 pt-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-[var(--text-muted)] font-mono uppercase tracking-wider text-[10px]">
                        Completion
                      </span>
                      <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                        {ch.completed_count} / {ch.target_count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full bg-[var(--bg-inset)] border border-[var(--border-subtle)] rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.6, ease: EASE_OUT }}
                        className="h-full rounded-full"
                        style={{
                          background: pct >= 100 ? 'var(--success)' : 'var(--accent)',
                        }}
                      />
                    </div>
                  </div>

                  {/* Assigned Challenge Problems */}
                  {ch.problems && ch.problems.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <span className="ds-eyebrow text-[10px] block">Assigned Problems</span>
                      <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
                        {ch.problems.map((cp) => (
                          <button
                            type="button"
                            key={cp.id}
                            onClick={() => onSolve && onSolve(cp.problem || cp.problem_id)}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                              cp.is_completed
                                ? 'bg-[var(--success-soft)] text-[var(--success)] border-[var(--success-border)] line-through'
                                : 'bg-[var(--bg-subtle)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)] border-[var(--border-default)]'
                            }`}
                            title="View and practice problem"
                          >
                            <span className="text-[var(--accent)] font-mono font-bold">
                              #{cp.question_number || '—'}
                            </span>
                            <span className="truncate max-w-[140px]">{cp.problem_title}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--border-subtle)]">
                    <button
                      type="button"
                      onClick={() => completeMutation.mutate(ch.id)}
                      disabled={completeMutation.isPending}
                      className="text-xs font-semibold text-[var(--success)] hover:underline transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Finalize / Claim</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => cancelMutation.mutate(ch.id)}
                      disabled={cancelMutation.isPending}
                      className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--danger)] transition cursor-pointer disabled:opacity-50"
                    >
                      Cancel
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>

      {/* Challenge History */}
      {historyChallenges.length > 0 && (
        <section className="space-y-4 pt-2">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[var(--success)]" />
            <span>Challenge Log</span>
          </h2>

          <div className="ds-card rounded-2xl overflow-hidden">
            <div className="divide-y divide-[var(--border-subtle)]">
              {historyChallenges.map((ch) => (
                <div
                  key={ch.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs hover:bg-[var(--bg-subtle)] transition-colors"
                >
                  <div>
                    <div className="font-semibold text-[var(--text-primary)] text-sm">{ch.title}</div>
                    <div className="text-[var(--text-muted)] font-mono text-[11px] mt-0.5 tabular-nums">
                      {ch.completed_count} / {ch.target_count} solved • {new Date(ch.created_at).toLocaleDateString()}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-start sm:self-center">
                    <span
                      className={`px-2.5 py-0.5 rounded-md font-mono font-bold text-[10px] uppercase tracking-wider border ${
                        ch.status === 'COMPLETED'
                          ? 'bg-[var(--success-soft)] text-[var(--success)] border-[var(--success-border)]'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] border-[var(--border-default)]'
                      }`}
                    >
                      {ch.status}
                    </span>
                    <span className="font-mono font-semibold text-[var(--warning)] tabular-nums">
                      +{ch.points_earned} pts
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Create Challenge Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE_SNAP }}
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowCreateModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.26, ease: EASE_OUT }}
              className="ds-modal rounded-2xl p-6 max-w-md w-full space-y-5 max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                <h3 className="font-display text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
                  <Target className="h-5 w-5 text-[var(--accent)]" />
                  <span>Create New Challenge</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1 rounded-lg transition-colors cursor-pointer"
                  aria-label="Close modal"
                >
                  <XCircle className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                    Challenge Title *
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Solve 3 Medium Problems in 1 Hour"
                    className="ds-input text-xs py-2.5"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                    Description
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Optional goal notes..."
                    rows={2}
                    className="ds-input text-xs py-2.5 resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                      Target Problems
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="50"
                      value={targetCount}
                      onChange={(e) => setTargetCount(e.target.value)}
                      className="ds-input text-xs py-2.5 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                      Duration (Minutes)
                    </label>
                    <input
                      type="number"
                      min="5"
                      max="10080"
                      value={durationMinutes}
                      onChange={(e) => setDurationMinutes(e.target.value)}
                      className="ds-input text-xs py-2.5 font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                      Template
                    </label>
                    <select
                      value={template}
                      onChange={(e) => setTemplate(e.target.value)}
                      className="ds-input text-xs py-2.5"
                    >
                      <option value="CUSTOM">Custom Target</option>
                      <option value="TIMED">Timed Speedrun</option>
                      <option value="DIFFICULTY">Difficulty Focused</option>
                      <option value="REVIEW">SRS Review Challenge</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                      Difficulty Filter
                    </label>
                    <select
                      value={difficultyFilter}
                      onChange={(e) => setDifficultyFilter(e.target.value)}
                      className="ds-input text-xs py-2.5"
                    >
                      <option value="">Any Difficulty</option>
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                    </select>
                  </div>
                </div>

                {/* Optional Problem Picker */}
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)] mb-1.5 flex items-center justify-between">
                    <span>Assign Specific Problems (Optional)</span>
                    {selectedProblemIds.length > 0 && (
                      <span className="font-mono text-[var(--accent)] font-bold">
                        {selectedProblemIds.length} selected
                      </span>
                    )}
                  </label>
                  <div className="relative mb-2">
                    <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[var(--text-muted)]" />
                    <input
                      type="text"
                      value={problemSearch}
                      onChange={(e) => setProblemSearch(e.target.value)}
                      placeholder="Search by question # or title..."
                      className="ds-input text-xs pl-8 pr-3.5 py-2"
                    />
                  </div>
                  <div className="max-h-36 overflow-y-auto border border-[var(--border-default)] rounded-lg bg-[var(--bg-subtle)] divide-y divide-[var(--border-subtle)]">
                    {pickerProblems.length === 0 ? (
                      <div className="p-3 text-center text-xs text-[var(--text-muted)]">No problems found</div>
                    ) : (
                      pickerProblems.slice(0, 15).map((p) => {
                        const isSelected = selectedProblemIds.includes(p.id);
                        return (
                          <button
                            type="button"
                            key={p.id}
                            onClick={() => {
                              if (isSelected) {
                                setSelectedProblemIds(selectedProblemIds.filter((id) => id !== p.id));
                              } else {
                                setSelectedProblemIds([...selectedProblemIds, p.id]);
                              }
                            }}
                            className={`w-full text-left p-2 px-3 text-xs flex items-center justify-between cursor-pointer transition-colors ${
                              isSelected
                                ? 'bg-[var(--accent-soft)] text-[var(--text-primary)] font-medium'
                                : 'hover:bg-[var(--bg-surface-hover)] text-[var(--text-secondary)]'
                            }`}
                          >
                            <div className="flex items-center gap-2 truncate mr-2">
                              <span className="font-mono font-bold text-[var(--accent)]">
                                #{p.question_number || '—'}
                              </span>
                              <span className="truncate">{p.title}</span>
                            </div>
                            <span
                              className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-medium shrink-0 ${
                                p.difficulty === 'Hard'
                                  ? 'badge-hard'
                                  : p.difficulty === 'Medium'
                                    ? 'badge-medium'
                                    : 'badge-easy'
                              }`}
                            >
                              {p.difficulty}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>

                <div className="pt-3 flex items-center justify-end gap-2 border-t border-[var(--border-subtle)]">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="btn-secondary text-xs py-2"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={createMutation.isPending}
                    className="btn-primary text-xs py-2"
                  >
                    {createMutation.isPending ? 'Creating...' : 'Start Challenge'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
