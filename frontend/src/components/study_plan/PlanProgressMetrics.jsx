import React from 'react';
import { CheckCircle2, Archive, Plus } from 'lucide-react';

export default function PlanProgressMetrics({ progress, plan, onDeactivate, onRegenerate }) {
  if (!progress) return null;

  const total = progress.total_problems || 1;
  const completed = progress.total_completed || 0;
  const pct = Math.round((completed / total) * 100);

  return (
    <div className="ds-card rounded-2xl p-6 mb-6">
      <div
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span
              className="px-2 py-0.5 rounded-md font-mono text-[10px] font-bold uppercase tracking-wider border"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent)',
                borderColor: 'var(--accent-border)',
              }}
            >
              Active Study Plan
            </span>
            <span className="text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>
              Target: <strong style={{ color: 'var(--text-primary)' }}>{plan?.target_date}</strong> ({plan?.problems_per_day}/day)
            </span>
          </div>
          <h3 className="font-display text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
            Preparation Pace &amp; Readiness
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRegenerate}
            className="btn-secondary px-3 py-1.5 text-xs"
            style={{ color: 'var(--accent)', borderColor: 'var(--accent-border)' }}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Plan</span>
          </button>
          <button
            type="button"
            onClick={onDeactivate}
            className="btn-secondary px-3 py-1.5 text-xs"
            title="Archive current plan"
          >
            <Archive className="h-3.5 w-3.5" />
            <span>Archive</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
        <div
          className="p-4 rounded-xl border"
          style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="ds-eyebrow text-[10px] mb-2">Pace Status</div>
          <div>
            {progress.on_pace ? (
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-mono font-bold"
                style={{
                  backgroundColor: 'var(--success-soft)',
                  color: 'var(--success)',
                  borderColor: 'var(--success-border)',
                }}
              >
                <CheckCircle2 className="h-3.5 w-3.5" /> On Pace
              </span>
            ) : (
              <span
                className="inline-flex items-center px-2.5 py-1 rounded-md border text-xs font-mono font-bold"
                style={{
                  backgroundColor: 'var(--danger-soft)',
                  color: 'var(--danger)',
                  borderColor: 'var(--danger-border)',
                }}
              >
                Behind Pace
              </span>
            )}
          </div>
          <div className="text-[11px] mt-2" style={{ color: 'var(--text-muted)' }}>Daily quota evaluation</div>
        </div>

        <div
          className="p-4 rounded-xl border"
          style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="ds-eyebrow text-[10px] mb-1">Today's Quota</div>
          <div className="font-display text-2xl font-bold tabular-nums mt-1" style={{ color: 'var(--text-primary)' }}>
            {progress.completed_today || '0/0'}
          </div>
          <div className="text-[11px] mt-2" style={{ color: 'var(--text-muted)' }}>Finished today</div>
        </div>

        <div
          className="p-4 rounded-xl border"
          style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="ds-eyebrow text-[10px] mb-1">Plan Progress</div>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="font-display text-2xl font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>
              {completed}
            </span>
            <span className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
              / {total} ({pct}%)
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full mt-2.5 overflow-hidden" style={{ backgroundColor: 'var(--bg-inset)' }}>
            <div
              className="h-full rounded-full"
              style={{ width: `${Math.min(pct, 100)}%`, backgroundColor: 'var(--accent)' }}
            />
          </div>
        </div>

        <div
          className="p-4 rounded-xl border"
          style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="ds-eyebrow text-[10px] mb-1">Readiness</div>
          <div className="font-display text-2xl font-bold tabular-nums mt-1" style={{ color: 'var(--success)' }}>
            {progress.estimated_readiness || 0}%
          </div>
          <div className="text-[11px] mt-2" style={{ color: 'var(--text-muted)' }}>Weak-pattern coverage</div>
        </div>
      </div>
    </div>
  );
}
