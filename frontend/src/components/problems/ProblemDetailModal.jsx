import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  X,
  ExternalLink,
  CheckCircle2,
  RotateCcw,
  MinusCircle,
  Clock,
  FileText,
  Code,
  History,
  Save,
  Play,
  Pause,
  RotateCw,
  Sparkles,
  Tag as TagIcon,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { progressApi } from '../../api/client';
import CodeEditor from './CodeEditor';
import TagBadge from '../common/TagBadge';
import BookmarkButton from '../common/BookmarkButton';
import { useTags } from '../../context/TagContext';
import { EASE_OUT } from '../common/MotionPrimitives';

export default function ProblemDetailModal({ problem, onClose, onSaveProgress, onSolve }) {
  const [status, setStatus] = useState('UNSOLVED');
  const [notes, setNotes] = useState('');
  const [codeSolution, setCodeSolution] = useState('');
  const [codeLanguage, setCodeLanguage] = useState('python');
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const timerTickRef = useRef(Date.now());
  const [activeSubTab, setActiveSubTab] = useState(problem?.description ? 'statement' : 'notes');
  const [historyData, setHistoryData] = useState(null);
  const [saving, setSaving] = useState(false);
  const { showTags } = useTags();

  useEffect(() => {
    if (problem) {
      const p = problem.user_progress;
      setStatus(p?.status || 'UNSOLVED');
      setNotes(p?.notes || '');
      setCodeSolution(p?.code_solution || '');
      setTimerSeconds(0);
      setTimerRunning(false);
      setActiveSubTab(problem.description ? 'statement' : 'notes');

      if (p?.id) {
        progressApi
          .getHistory(p.id)
          .then((res) => setHistoryData(res.data))
          .catch((err) => console.error('Failed to load history:', err));
      } else {
        setHistoryData(null);
      }
    }
  }, [problem]);

  // Stopwatch timer interval
  useEffect(() => {
    if (!timerRunning) return;
    timerTickRef.current = Date.now();
    const interval = setInterval(() => {
      const now = Date.now();
      setTimerSeconds((s) => s + Math.floor((now - timerTickRef.current) / 1000));
      timerTickRef.current = now;
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning]);

  // Keyboard shortcut listener: S = Solved, R = Revisit, Esc = Close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;

      if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        handleUpdateStatus('SOLVED');
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleUpdateStatus('NEEDS_REVISIT');
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [problem, notes, codeSolution, timerSeconds]);

  if (!problem) return null;

  const timeSpentMinutes = timerSeconds > 0 ? Math.max(1, Math.round(timerSeconds / 60)) : 0;

  const formatTimer = () => {
    const m = String(Math.floor(timerSeconds / 60)).padStart(2, '0');
    const s = String(timerSeconds % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleUpdateStatus = async (newStatus) => {
    setSaving(true);
    setStatus(newStatus);
    await onSaveProgress({
      problem_id: problem.id,
      status: newStatus,
      notes,
      code_solution: codeSolution,
      time_spent_minutes: timeSpentMinutes,
    });
    setSaving(false);
  };

  const handleSaveNotesAndCode = async () => {
    setSaving(true);
    await onSaveProgress({
      problem_id: problem.id,
      status,
      notes,
      code_solution: codeSolution,
      code_language: codeLanguage,
      time_spent_minutes: timeSpentMinutes,
    });
    setSaving(false);
  };

  const progress = problem.user_progress;
  const currentBox = progress?.current_box || 1;
  const nextReview = progress?.next_review_date;

  const getDiffBadgeClass = (diff) => {
    if (diff === 'Easy') return 'badge-easy';
    if (diff === 'Medium') return 'badge-medium';
    return 'badge-hard';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/55 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 8 }}
        transition={{ duration: 0.24, ease: EASE_OUT }}
        className="relative w-full max-w-4xl ds-modal rounded-2xl overflow-hidden my-4 max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-[var(--border-default)] flex items-start justify-between gap-4 bg-[var(--bg-subtle)] sticky top-0 z-10">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xl sm:text-2xl font-bold text-[var(--accent)] font-mono tracking-tight tabular-nums">
                #{problem.question_number || problem.leetcode_id}
              </span>
              <span className={`px-2.5 py-0.5 text-[11px] font-mono font-semibold rounded-md ${getDiffBadgeClass(problem.difficulty)}`}>
                {problem.difficulty}
              </span>
              <span className="text-xs font-mono text-[var(--text-muted)]">• {problem.source_platform}</span>
              {progress && (
                <span className="text-[11px] px-2.5 py-0.5 rounded-md font-mono font-semibold bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent-border)]">
                  Leitner Box {currentBox}
                </span>
              )}
            </div>

            <h2 className="font-display text-lg sm:text-2xl font-bold text-[var(--text-primary)] flex flex-wrap items-center gap-2.5 leading-snug">
              <span>{problem.title}</span>

              {(problem.leetcode_url || problem.source_url) && (
                <a
                  href={problem.leetcode_url || problem.source_url}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex items-center gap-1 text-xs font-medium no-underline transition-colors ${
                    problem.is_premium
                      ? 'text-[var(--warning)] hover:underline'
                      : 'text-[var(--text-secondary)] hover:text-[var(--accent)]'
                  }`}
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>{problem.is_premium ? 'LeetCode Premium' : 'LeetCode'}</span>
                </a>
              )}

              {problem.solution_api_url && (
                <Link
                  to={`/problems/${problem.id}/solution`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline no-underline"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>Solution Guide</span>
                </Link>
              )}

              {(problem.leetcode_url || problem.source_url) && (
                <a
                  href={problem.leetcode_url || problem.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary py-1 px-2.5 text-xs ml-0.5 no-underline"
                  title="Practice this problem on LeetCode"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Practice on LeetCode</span>
                </a>
              )}
            </h2>

            {/* Tags & Companies */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {showTags && problem.tags?.map((t) => (
                <TagBadge key={t.id} name={t.name} color={t.color} compact />
              ))}
              {problem.companies?.map((c) => (
                <span
                  key={c.id}
                  className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-default)]"
                >
                  {c.name}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <BookmarkButton
              problemId={problem.id}
              bookmarked={problem.is_bookmarked}
              className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]"
            />
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1 bg-[var(--bg-surface)]">
          {/* Quick Actions Panel */}
          <div className="ds-panel rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="ds-eyebrow text-[10px] mb-1">
                Leitner Status & Consistency
              </div>
              <div className="text-sm text-[var(--text-secondary)] flex flex-wrap items-center gap-3">
                <span>
                  Status: <strong className="font-mono text-[var(--text-primary)]">{status}</strong>
                </span>
                <span>
                  Times Solved:{' '}
                  <strong className="font-mono text-[var(--accent)] tabular-nums">
                    {progress?.times_solved || 0}
                  </strong>
                </span>
                {nextReview && (
                  <span className="text-xs font-mono text-[var(--info)] flex items-center gap-1">
                    <Clock className="h-3 w-3" /> Next review: {new Date(nextReview).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>

            {/* Status Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleUpdateStatus(status === 'SOLVED' ? 'UNSOLVED' : 'SOLVED')}
                disabled={saving}
                className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-all cursor-pointer disabled:opacity-50 ${
                  status === 'SOLVED'
                    ? 'btn-secondary py-2 px-3.5 text-xs'
                    : 'bg-[var(--success)] text-white border-transparent shadow-sm hover:opacity-90'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{status === 'SOLVED' ? 'Unmark Solved' : 'Mark Solved'}</span>
                <kbd className="ds-kbd ml-0.5">S</kbd>
              </button>

              <button
                type="button"
                onClick={() => handleUpdateStatus(status === 'NEEDS_REVISIT' ? 'UNSOLVED' : 'NEEDS_REVISIT')}
                disabled={saving}
                className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-all cursor-pointer disabled:opacity-50 ${
                  status === 'NEEDS_REVISIT'
                    ? 'btn-secondary py-2 px-3.5 text-xs'
                    : 'bg-[var(--danger-soft)] text-[var(--danger)] border-[var(--danger-border)] hover:opacity-90'
                }`}
              >
                <RotateCcw className="h-4 w-4" />
                <span>{status === 'NEEDS_REVISIT' ? 'Unmark Revisit' : 'Needs Revisit'}</span>
                <kbd className="ds-kbd ml-0.5">R</kbd>
              </button>

              <button
                type="button"
                onClick={() => handleUpdateStatus('SKIPPED')}
                disabled={saving}
                className="btn-secondary py-2 px-3 text-xs"
              >
                <MinusCircle className="h-3.5 w-3.5" />
                <span>Skip</span>
              </button>
            </div>
          </div>

          {/* Stopwatch Timer */}
          <div className="ds-panel rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                className={`p-2.5 rounded-lg border ${
                  timerRunning
                    ? 'bg-[var(--success-soft)] border-[var(--success-border)] text-[var(--success)]'
                    : 'bg-[var(--bg-surface)] border-[var(--border-default)] text-[var(--text-muted)]'
                }`}
              >
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <div className="ds-eyebrow text-[10px] mb-0.5">Practice Stopwatch</div>
                <div className="font-mono text-2xl font-bold text-[var(--text-primary)] tabular-nums flex items-center gap-2">
                  <span>{formatTimer()}</span>
                  {timerRunning && (
                    <span className="inline-block h-2 w-2 rounded-full bg-[var(--success)] animate-pulse" />
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className={timerRunning ? 'btn-secondary py-2 px-3.5 text-xs' : 'btn-primary py-2 px-4 text-xs'}
              >
                {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{timerRunning ? 'Pause' : 'Start Timer'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setTimerSeconds(0);
                }}
                className="btn-secondary py-2 px-3 text-xs"
                title="Reset timer"
              >
                <RotateCw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Sub Navigation Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 border-b border-[var(--border-default)] pb-2.5">
            {[
              { id: 'statement', icon: FileText, label: 'Problem Statement' },
              { id: 'notes', icon: Code, label: 'Solution Notes & Code' },
              { id: 'related', icon: Sparkles, label: 'Related Patterns' },
              { id: 'history', icon: History, label: 'Review Transitions' },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeSubTab === tab.id;
              return (
                <button
                  type="button"
                  key={tab.id}
                  onClick={() => setActiveSubTab(tab.id)}
                  className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent-border)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border-transparent hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Sub Tab: Problem Statement */}
          {activeSubTab === 'statement' && (
            <div className="space-y-4 text-sm text-[var(--text-primary)] leading-relaxed">
              <div className="p-4 rounded-xl ds-panel space-y-2">
                <h4 className="ds-eyebrow">Description</h4>
                <div className="whitespace-pre-line text-[var(--text-primary)] text-xs sm:text-sm leading-relaxed">
                  {problem.description || 'No description provided.'}
                </div>
              </div>

              {problem.examples && problem.examples.length > 0 && (
                <div className="p-4 rounded-xl ds-panel space-y-2">
                  <h4 className="ds-eyebrow">Examples</h4>
                  <div className="space-y-2">
                    {problem.examples.map((ex, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] font-mono text-xs text-[var(--text-primary)] whitespace-pre-wrap"
                      >
                        {typeof ex === 'string' ? ex : JSON.stringify(ex, null, 2)}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {problem.constraints && problem.constraints.length > 0 && (
                <div className="p-4 rounded-xl ds-panel space-y-2">
                  <h4 className="ds-eyebrow">Constraints</h4>
                  <ul className="list-disc list-inside space-y-1 text-xs font-mono text-[var(--text-secondary)]">
                    {problem.constraints.map((c, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {typeof c === 'string' ? c : JSON.stringify(c)}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Sub Tab: Notes & Code */}
          {activeSubTab === 'notes' && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5 flex items-center justify-between">
                  <span>Approach, Complexity, Key Insights</span>
                  <span className="text-[11px] text-[var(--text-muted)] font-mono lowercase">
                    markdown supported
                  </span>
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Record key intuition, edge cases (e.g. empty array, duplicates), and complexity O(N log N)..."
                  rows={4}
                  className="ds-input font-mono text-xs sm:text-sm p-3.5"
                />
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5 flex items-center gap-1.5">
                  <Code className="h-3.5 w-3.5 text-[var(--accent)]" />
                  <span>Code Solution Snippet</span>
                </label>
                <CodeEditor
                  value={codeSolution}
                  onChange={setCodeSolution}
                  language={codeLanguage}
                  onLanguageChange={setCodeLanguage}
                  placeholder="# Paste clean optimal solution implementation..."
                  readOnly={false}
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={handleSaveNotesAndCode}
                  disabled={saving}
                  className="btn-primary"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{saving ? 'Saving...' : 'Save Notes & Code'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Sub Tab: Related Patterns */}
          {activeSubTab === 'related' && (
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] text-xs text-[var(--text-primary)] leading-relaxed">
                <p className="font-semibold mb-1 flex items-center gap-1.5 text-[var(--accent)]">
                  <Sparkles className="h-3.5 w-3.5" /> Algorithmic Pattern Association
                </p>
                Problems sharing tags ({problem.tags?.map((t) => t.name).join(', ') || 'General DSA'}) test similar invariants and traversal mechanics.
              </div>

              {problem.tags?.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {problem.tags.map((tag) => (
                    <div
                      key={tag.id}
                      className="p-3.5 rounded-xl ds-panel flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <TagIcon className="h-3.5 w-3.5 text-[var(--accent)]" />
                        <span className="text-xs font-semibold text-[var(--text-primary)]">{tag.name}</span>
                      </div>
                      <span className="text-[11px] font-mono text-[var(--text-muted)]">
                        {tag.problem_count || 0} curated problems
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-[var(--text-muted)] text-xs">
                  No related patterns categorized for this problem yet.
                </div>
              )}
            </div>
          )}

          {/* Sub Tab: History */}
          {activeSubTab === 'history' && (
            <div className="space-y-3">
              {historyData && historyData.box_transitions?.length > 0 ? (
                <div className="space-y-2">
                  {historyData.box_transitions.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3.5 rounded-xl ds-panel text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-md font-mono font-bold border ${
                            item.action === 'SOLVED'
                              ? 'bg-[var(--success-soft)] text-[var(--success)] border-[var(--success-border)]'
                              : 'bg-[var(--danger-soft)] text-[var(--danger)] border-[var(--danger-border)]'
                          }`}
                        >
                          {item.action}
                        </span>
                        <span className="text-[var(--text-secondary)]">
                          Transition: <strong className="text-[var(--text-primary)]">Box {item.old_box}</strong> →{' '}
                          <strong className="text-[var(--accent)]">Box {item.new_box}</strong>
                        </span>
                      </div>
                      <span className="text-[var(--text-muted)] font-mono tabular-nums">{item.date}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-[var(--text-muted)] text-xs">
                  No review transitions recorded yet for this problem.
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
