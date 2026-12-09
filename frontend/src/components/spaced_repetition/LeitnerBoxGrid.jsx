import React from 'react';
import { Layers, ShieldCheck, ArrowRight } from 'lucide-react';

export default function LeitnerBoxGrid({ stats }) {
  const boxes = [
    {
      box: 1,
      interval: '1 Day',
      count: stats?.box_1_count || 0,
      desc: 'Daily Review',
      accent: 'var(--danger)',
      soft: 'var(--danger-soft)',
      border: 'var(--danger-border)',
    },
    {
      box: 2,
      interval: '3 Days',
      count: stats?.box_2_count || 0,
      desc: 'Short Term',
      accent: 'var(--warning)',
      soft: 'var(--warning-soft)',
      border: 'var(--warning-border)',
    },
    {
      box: 3,
      interval: '7 Days',
      count: stats?.box_3_count || 0,
      desc: 'Weekly Review',
      accent: 'var(--accent)',
      soft: 'var(--accent-soft)',
      border: 'var(--accent-border)',
    },
    {
      box: 4,
      interval: '14 Days',
      count: stats?.box_4_count || 0,
      desc: 'Bi-Weekly',
      accent: 'var(--info)',
      soft: 'var(--info-soft)',
      border: 'var(--info-border)',
    },
    {
      box: 5,
      interval: '30 Days',
      count: stats?.box_5_count || 0,
      desc: 'Mastered',
      accent: 'var(--success)',
      soft: 'var(--success-soft)',
      border: 'var(--success-border)',
    },
  ];

  const totalInBoxes = boxes.reduce((sum, b) => sum + b.count, 0);

  return (
    <div className="ds-card rounded-2xl p-6 mb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h3 className="font-display text-lg font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Layers className="h-4 w-4" style={{ color: 'var(--accent)' }} />
            Leitner 5-Box Memory Engine
          </h3>
          <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            Solve correctly to advance boxes (+1d, +3d, +7d, +14d, +30d). Resetting returns a card to Box 1.
          </p>
        </div>
        <div
          className="text-xs font-mono px-3 py-1.5 rounded-lg border self-start sm:self-auto"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            borderColor: 'var(--border-default)',
            color: 'var(--text-secondary)',
          }}
        >
          Active Memory Cards:{' '}
          <strong className="tabular-nums" style={{ color: 'var(--text-primary)' }}>
            {totalInBoxes}
          </strong>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {boxes.map((b) => (
          <div
            key={b.box}
            className="rounded-xl border p-4 flex flex-col justify-between relative overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border-default)',
            }}
          >
            {/* Top cadence bar */}
            <div className="absolute top-0 left-0 right-0 h-[3px]" style={{ backgroundColor: b.accent }} />

            <div className="flex items-center justify-between mb-2 pt-1">
              <span className="font-mono text-xs font-bold uppercase tracking-wider" style={{ color: b.accent }}>
                Box {b.box}
              </span>
              <span className="text-[11px] font-mono" style={{ color: 'var(--text-muted)' }}>
                {b.interval}
              </span>
            </div>

            <div className="my-3">
              <div
                className="font-display text-3xl font-bold tabular-nums"
                style={{ color: 'var(--text-primary)' }}
              >
                {b.count}
              </div>
              <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                {b.desc}
              </div>
            </div>

            <div
              className="text-[10px] font-mono flex items-center gap-1 border-t pt-2"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
            >
              {b.box === 5 ? (
                <>
                  <ShieldCheck className="h-3 w-3" style={{ color: 'var(--success)' }} />
                  <span>Permanent memory</span>
                </>
              ) : (
                <>
                  <ArrowRight className="h-3 w-3 opacity-70" />
                  <span>Advance on solve</span>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
