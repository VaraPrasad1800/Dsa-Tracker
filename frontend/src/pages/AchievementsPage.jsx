import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Trophy, Lock, CheckCircle2, Zap, Award } from 'lucide-react';
import { achievementsApi, pointsApi } from '../api/client';
import { RevealSection, EASE_OUT } from '../components/common/MotionPrimitives';

export default function AchievementsPage() {
  const [filter, setFilter] = useState('all'); // 'all' | 'unlocked' | 'locked'

  // Fetch achievements
  const { data, isLoading } = useQuery({
    queryKey: ['achievements'],
    queryFn: async () => {
      const res = await achievementsApi.getAchievements();
      return res.data;
    },
  });

  // Fetch user points
  const { data: userPoints } = useQuery({
    queryKey: ['points'],
    queryFn: async () => {
      const res = await pointsApi.getPoints();
      return res.data;
    },
  });

  const achievements = data?.achievements || [];
  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const totalCount = achievements.length;
  const progressPct = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;

  const filtered = achievements.filter((a) => {
    if (filter === 'unlocked') return a.unlocked;
    if (filter === 'locked') return !a.unlocked;
    return true;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Header & Points Card */}
      <RevealSection className="ds-card rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 ds-eyebrow">
            <Trophy className="h-3.5 w-3.5 text-[var(--warning)]" />
            <span>Mastery Ledger</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Milestones & Achievements
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Track consistency milestones and earn points as you solve problems, maintain streaks, and complete rounds.
          </p>
        </div>

        {userPoints && (
          <div className="flex items-center gap-3.5 bg-[var(--bg-subtle)] px-5 py-3.5 rounded-xl border border-[var(--border-default)] shrink-0">
            <div className="h-10 w-10 rounded-lg bg-[var(--warning-soft)] border border-[var(--warning-border)] text-[var(--warning)] flex items-center justify-center">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <div className="ds-eyebrow text-[10px]">Total Points</div>
              <div className="text-xl font-bold text-[var(--text-primary)] font-mono tabular-nums">
                {userPoints.total}
              </div>
            </div>
          </div>
        )}
      </RevealSection>

      {/* Progress Bar & Filter */}
      <RevealSection delay={0.05} className="ds-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-[var(--accent)]" />
            <span className="text-sm font-semibold text-[var(--text-primary)]">
              Unlocked <span className="font-mono tabular-nums">{unlockedCount}</span> of{' '}
              <span className="font-mono tabular-nums">{totalCount}</span> Badges{' '}
              <span className="font-mono text-[var(--accent)] tabular-nums">({progressPct}%)</span>
            </span>
          </div>

          {/* Filter Pills */}
          <div className="inline-flex items-center gap-1 bg-[var(--bg-subtle)] p-1 rounded-lg border border-[var(--border-default)] self-start sm:self-auto">
            {['all', 'unlocked', 'locked'].map((f) => (
              <button
                type="button"
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1 rounded-md text-xs font-mono font-semibold capitalize transition cursor-pointer ${
                  filter === f
                    ? 'bg-[var(--bg-surface)] text-[var(--accent)] border border-[var(--accent-border)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="h-2.5 w-full bg-[var(--bg-inset)] border border-[var(--border-subtle)] rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.7, ease: EASE_OUT }}
            className="h-full rounded-full"
            style={{
              background: 'linear-gradient(90deg, var(--accent) 0%, var(--warning) 100%)',
            }}
          />
        </div>
      </RevealSection>

      {/* Achievements Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="ds-card rounded-2xl p-5 space-y-4">
              <div className="skeleton h-12 w-12 rounded-xl" />
              <div className="skeleton h-4 w-2/3" />
              <div className="skeleton h-3 w-full" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((ach, idx) => (
            <motion.div
              key={ach.code}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: Math.min(idx * 0.03, 0.25), ease: EASE_OUT }}
              className={`ds-card p-5 rounded-2xl flex flex-col justify-between gap-4 transition-all ${
                ach.unlocked
                  ? 'ds-card-interactive border-[var(--accent-border)] bg-[var(--bg-surface)]'
                  : 'opacity-70 bg-[var(--bg-subtle)]'
              }`}
            >
              <div className="flex items-start gap-4">
                <div
                  className={`h-12 w-12 rounded-xl text-xl flex items-center justify-center shrink-0 border ${
                    ach.unlocked
                      ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--text-primary)]'
                      : 'bg-[var(--bg-inset)] border-[var(--border-default)] text-[var(--text-muted)] grayscale'
                  }`}
                >
                  {ach.unlocked ? ach.icon : <Lock className="h-4 w-4 text-[var(--text-muted)]" />}
                </div>

                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-display font-bold text-[var(--text-primary)] text-sm truncate">
                      {ach.name}
                    </h3>
                    {ach.unlocked && (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[var(--success)] shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {ach.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)] text-xs">
                <span className="font-mono font-bold text-[var(--warning)] flex items-center gap-1 tabular-nums">
                  <Zap className="h-3.5 w-3.5" />
                  +{ach.points} pts
                </span>

                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                  {ach.unlocked && ach.unlocked_at
                    ? `Unlocked ${new Date(ach.unlocked_at).toLocaleDateString()}`
                    : 'Locked'}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
