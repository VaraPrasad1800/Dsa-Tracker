import React, { useState } from 'react';
import { Calendar, Target } from 'lucide-react';

export default function PlanGeneratorForm({ onGenerate, loading = false }) {
  const defaultDate = new Date();
  defaultDate.setDate(defaultDate.getDate() + 30);
  const defaultDateStr = defaultDate.toISOString().split('T')[0];

  const [targetDate, setTargetDate] = useState(defaultDateStr);
  const [problemsPerDay, setProblemsPerDay] = useState(5);

  const calculateDaysRemaining = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(targetDate);
    target.setHours(0, 0, 0, 0);
    const diffTime = target - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 1;
  };

  const daysRemaining = calculateDaysRemaining();
  const totalCapacity = daysRemaining * problemsPerDay;

  const handleSubmit = (e) => {
    e.preventDefault();
    onGenerate({
      target_date: targetDate,
      problems_per_day: problemsPerDay,
    });
  };

  return (
    <div className="ds-card rounded-2xl p-6 sm:p-8 max-w-2xl mx-auto">
      <div className="mb-6">
        <div className="ds-eyebrow mb-1.5">Plan Calibration</div>
        <h2 className="font-display text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
          Generate Rule-Based Study Plan
        </h2>
        <p className="text-xs mt-1.5 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          Weighted daily schedule: 40% weak patterns, 30% spaced revisit, 20% medium, 10% hard.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="ds-eyebrow mb-2 flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
            <span>Target Interview / Deadline Date</span>
          </label>
          <input
            type="date"
            value={targetDate}
            min={new Date().toISOString().split('T')[0]}
            onChange={(e) => setTargetDate(e.target.value)}
            required
            className="ds-input"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="ds-eyebrow flex items-center gap-1.5">
              <Target className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
              <span>Daily Capacity (Problems / Day)</span>
            </span>
            <span className="font-mono text-sm font-bold tabular-nums" style={{ color: 'var(--accent)' }}>
              {problemsPerDay} problems
            </span>
          </div>
          <input
            type="range"
            min="1"
            max="15"
            value={problemsPerDay}
            onChange={(e) => setProblemsPerDay(parseInt(e.target.value, 10))}
            className="w-full h-2 rounded-lg cursor-pointer accent-[var(--accent)]"
            style={{ backgroundColor: 'var(--bg-inset)' }}
          />
          <div className="flex justify-between text-[11px] font-mono mt-1.5" style={{ color: 'var(--text-muted)' }}>
            <span>1 (Casual)</span>
            <span>5 (Balanced)</span>
            <span>15 (Intensive)</span>
          </div>
        </div>

        <div
          className="p-4 rounded-xl border grid grid-cols-3 gap-4 text-xs"
          style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-default)' }}
        >
          <div>
            <div className="ds-eyebrow text-[10px]">Days Remaining</div>
            <div className="font-display text-lg font-bold tabular-nums mt-1" style={{ color: 'var(--text-primary)' }}>
              {daysRemaining} days
            </div>
          </div>
          <div>
            <div className="ds-eyebrow text-[10px]">Total Target</div>
            <div className="font-display text-lg font-bold tabular-nums mt-1" style={{ color: 'var(--accent)' }}>
              {totalCapacity} problems
            </div>
          </div>
          <div>
            <div className="ds-eyebrow text-[10px]">Engine</div>
            <div className="text-xs font-mono font-semibold mt-1.5" style={{ color: 'var(--success)' }}>
              Deterministic
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full py-3 text-sm"
        >
          {loading ? (
            <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          ) : (
            <span>Generate Study Plan</span>
          )}
        </button>
      </form>
    </div>
  );
}
