import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Video,
  Play,
  CheckCircle2,
  ListOrdered,
  ExternalLink,
  Clock,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { interviewApi, problemsApi } from '../api/client';
import { RevealSection, EASE_OUT } from '../components/common/MotionPrimitives';

export default function InterviewModePage({ onNavigateToProblem }) {
  const queryClient = useQueryClient();

  // New session configuration
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [numProblems, setNumProblems] = useState(2);
  const [difficulty, setDifficulty] = useState('Medium');
  const [companyId, setCompanyId] = useState('');

  // Active session tracking
  const [activeSession, setActiveSession] = useState(null);
  const [remainingSeconds, setRemainingSeconds] = useState(0);

  // Fetch companies for dropdown
  const { data: companiesData } = useQuery({
    queryKey: ['companies_list'],
    queryFn: async () => {
      const res = await problemsApi.getCompanies({ pagination: 'none' });
      return res.data;
    },
  });

  // Fetch past interview sessions
  const { data: sessionsData } = useQuery({
    queryKey: ['interview_sessions'],
    queryFn: async () => {
      const res = await interviewApi.getSessions();
      return res.data;
    },
  });

  const companies = Array.isArray(companiesData) ? companiesData : (companiesData?.results || []);
  const pastSessions = sessionsData?.sessions || [];

  // Find active session on load
  useEffect(() => {
    const active = pastSessions.find((s) => s.status === 'ACTIVE');
    if (active) {
      setActiveSession(active);
      const deadline = new Date(active.deadline).getTime();
      const now = new Date().getTime();
      setRemainingSeconds(Math.max(0, Math.floor((deadline - now) / 1000)));
    }
  }, [pastSessions]);

  // Live timer tick
  useEffect(() => {
    if (!activeSession || remainingSeconds <= 0) return;
    const interval = setInterval(() => {
      setRemainingSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [activeSession, remainingSeconds]);

  // Start Session Mutation
  const startMutation = useMutation({
    mutationFn: (payload) => interviewApi.startSession(payload),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['interview_sessions'] });
      setActiveSession(res.data);
      setRemainingSeconds(res.data.duration_minutes * 60);
      toast.success('Interview simulation started! Good luck.');
    },
    onError: (err) => {
      toast.error(err.response?.data?.error || 'Failed to start simulation');
    },
  });

  // End Session Mutation
  const endMutation = useMutation({
    mutationFn: (id) => interviewApi.endSession(id),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['interview_sessions'] });
      queryClient.invalidateQueries({ queryKey: ['points'] });
      setActiveSession(null);
      toast.success(`Simulation completed! Score: ${res.data.score} pts`);
    },
  });

  // Solve Problem Mutation
  const solveMutation = useMutation({
    mutationFn: ({ sessionId, problemId }) => interviewApi.solveProblem(sessionId, problemId),
    onSuccess: (res, variables) => {
      setActiveSession((prev) => {
        if (!prev) return prev;
        const updated = (prev.interview_problems || []).map((ip) => {
          if (ip.problem === variables.problemId || ip.id === variables.problemId) {
            return { ...ip, solved: true, attempts: (ip.attempts || 0) + 1 };
          }
          return ip;
        });
        return {
          ...prev,
          interview_problems: updated,
          problems_solved: res.data?.problems_solved ?? (prev.problems_solved + 1),
        };
      });
      queryClient.invalidateQueries({ queryKey: ['interview_sessions'] });
      toast.success('Problem marked as solved in interview!');
    },
    onError: (err) => {
      toast.error(err.response?.data?.error || 'Failed to update problem status');
    },
  });

  const handleStart = (e) => {
    e.preventDefault();
    startMutation.mutate({
      duration_minutes: Number(durationMinutes),
      num_problems: Number(numProblems),
      difficulty,
      company_id: companyId || null,
    });
  };

  const formatTimer = (sec) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
      {/* Header Banner */}
      <RevealSection className="ds-card rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 ds-eyebrow">
            <Video className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>Timed Mock Round</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Interview Simulation Mode
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Simulate realistic timed coding interviews under strict time pressure with company-curated problems.
          </p>
        </div>

        {activeSession && (
          <div className="flex items-center gap-4 bg-[var(--bg-subtle)] px-5 py-3.5 rounded-xl border border-[var(--danger-border)] shrink-0">
            <div className="text-right">
              <div className="ds-eyebrow text-[10px]">Time Remaining</div>
              <div className="text-2xl font-mono font-bold text-[var(--danger)] tabular-nums flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                <span>{formatTimer(remainingSeconds)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => endMutation.mutate(activeSession.id)}
              disabled={endMutation.isPending}
              className="px-4 py-2 rounded-lg bg-[var(--danger)] text-white font-semibold text-xs shadow-sm hover:opacity-90 transition cursor-pointer disabled:opacity-50"
            >
              End Interview
            </button>
          </div>
        )}
      </RevealSection>

      {/* Active Session View */}
      {activeSession ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: EASE_OUT }}
          className="ds-card rounded-2xl p-6 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
              <ListOrdered className="h-4 w-4 text-[var(--accent)]" />
              <span>Interview Problems ({activeSession.interview_problems?.length})</span>
            </h2>
            <div className="text-xs font-mono text-[var(--text-secondary)] flex flex-wrap items-center gap-3">
              <span>
                Target: <strong className="text-[var(--text-primary)]">{activeSession.difficulty}</strong>
              </span>
              {activeSession.company_name && (
                <span>
                  Company: <strong className="text-[var(--accent)]">{activeSession.company_name}</strong>
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeSession.interview_problems?.map((ip, index) => (
              <div
                key={ip.id}
                className="p-5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-default)] flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="ds-eyebrow text-[11px]">Problem #{index + 1}</span>
                    <span
                      className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-semibold border ${
                        ip.solved
                          ? 'bg-[var(--success-soft)] text-[var(--success)] border-[var(--success-border)]'
                          : 'bg-[var(--warning-soft)] text-[var(--warning)] border-[var(--warning-border)]'
                      }`}
                    >
                      {ip.solved ? 'Solved ✓' : 'Unsolved'}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-[var(--text-primary)] text-base mt-2 flex items-center gap-2">
                    {ip.question_number && (
                      <span className="font-mono text-[var(--accent)] font-bold">
                        #{ip.question_number}
                      </span>
                    )}
                    <span>{ip.problem_title}</span>
                  </h3>
                  <div className="text-xs text-[var(--text-secondary)] mt-1">
                    Difficulty: <span className="font-medium text-[var(--text-primary)]">{ip.problem_difficulty}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2">
                  {(() => {
                    const leetcodeLink =
                      ip.leetcode_url ||
                      ip.source_url ||
                      (ip.problem_slug ? `https://leetcode.com/problems/${ip.problem_slug}/` : null);
                    return (
                      leetcodeLink && (
                        <a
                          href={leetcodeLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-secondary flex-1 min-w-[140px] py-2 px-3 text-xs text-[var(--warning)] hover:border-[var(--warning-border)] no-underline"
                          title="Open and solve problem externally on LeetCode"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>Open on LeetCode</span>
                        </a>
                      )
                    );
                  })()}

                  {onNavigateToProblem && (
                    <button
                      type="button"
                      onClick={() => onNavigateToProblem(ip.problem)}
                      className="btn-secondary py-2 px-3 text-xs"
                      title="View problem statement, examples and constraints"
                    >
                      <span>Details</span>
                    </button>
                  )}

                  {!ip.solved ? (
                    <button
                      type="button"
                      disabled={solveMutation.isPending}
                      onClick={() => solveMutation.mutate({ sessionId: activeSession.id, problemId: ip.problem })}
                      className="flex-1 min-w-[140px] py-2 px-3 rounded-lg bg-[var(--success-soft)] hover:opacity-90 text-[var(--success)] text-xs font-bold border border-[var(--success-border)] flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                      title="Click when you have solved the problem"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Mark as Solved</span>
                    </button>
                  ) : (
                    <div className="flex-1 min-w-[140px] py-2 px-3 rounded-lg bg-[var(--success-soft)] text-[var(--success)] text-xs font-bold border border-[var(--success-border)] flex items-center justify-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Solved ✓</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      ) : (
        /* Configuration Form to Start Interview */
        <RevealSection delay={0.05} className="ds-card rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="border-b border-[var(--border-subtle)] pb-4">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Start New Interview Simulation
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Select interview length, problem count, difficulty, and optional company pool to begin a timed round.
            </p>
          </div>

          <form onSubmit={handleStart} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                Duration (Minutes)
              </label>
              <select
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                className="ds-input text-xs py-2.5"
              >
                <option value={30}>30 Minutes (Speedrun)</option>
                <option value={45}>45 Minutes (Standard Technical)</option>
                <option value={60}>60 Minutes (Full Round)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                Number of Problems
              </label>
              <select
                value={numProblems}
                onChange={(e) => setNumProblems(e.target.value)}
                className="ds-input text-xs py-2.5"
              >
                <option value={1}>1 Problem</option>
                <option value={2}>2 Problems (Recommended)</option>
                <option value={3}>3 Problems</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                Difficulty
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="ds-input text-xs py-2.5"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
                <option value="Mixed">Mixed (Realistic)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                Target Company
              </label>
              <select
                value={companyId}
                onChange={(e) => setCompanyId(e.target.value)}
                className="ds-input text-xs py-2.5"
              >
                <option value="">Any / General</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4 pt-2">
              <button
                type="submit"
                disabled={startMutation.isPending}
                className="btn-primary w-full sm:w-auto px-7 py-3 rounded-xl"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>{startMutation.isPending ? 'Preparing Session...' : 'Start Interview Simulation'}</span>
              </button>
            </div>
          </form>
        </RevealSection>
      )}

      {/* Past Sessions History */}
      {pastSessions.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
            <ListOrdered className="h-4 w-4 text-[var(--text-muted)]" />
            <span>Past Simulation Rounds</span>
          </h2>

          <div className="ds-card rounded-2xl overflow-hidden">
            <div className="divide-y divide-[var(--border-subtle)]">
              {pastSessions.map((s) => (
                <div
                  key={s.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs hover:bg-[var(--bg-subtle)] transition-colors"
                >
                  <div>
                    <div className="font-semibold text-[var(--text-primary)] text-sm">
                      {s.difficulty} Round • {s.duration_minutes} mins
                      {s.company_name && (
                        <span className="text-[var(--accent)] ml-2 font-mono text-xs">({s.company_name})</span>
                      )}
                    </div>
                    <div className="text-[var(--text-muted)] font-mono text-[11px] mt-0.5 tabular-nums">
                      Solved {s.problems_solved} / {s.num_problems} problems •{' '}
                      {new Date(s.started_at).toLocaleDateString()}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-start sm:self-center">
                    <span
                      className={`px-2.5 py-0.5 rounded-md font-mono font-bold text-[10px] uppercase tracking-wider border ${
                        s.status === 'COMPLETED'
                          ? 'bg-[var(--success-soft)] text-[var(--success)] border-[var(--success-border)]'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] border-[var(--border-default)]'
                      }`}
                    >
                      {s.status}
                    </span>
                    <span className="font-mono font-semibold text-[var(--warning)] tabular-nums">
                      +{s.score} pts
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
