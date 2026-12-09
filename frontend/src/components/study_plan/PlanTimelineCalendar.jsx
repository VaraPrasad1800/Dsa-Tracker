import React from 'react';
import { Calendar, CheckCircle2, Lightbulb } from 'lucide-react';

export default function PlanTimelineCalendar({ planDays = [], onSelectProblem }) {
  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-base font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <Calendar className="h-4 w-4" style={{ color: 'var(--accent)' }} />
          <span>Day-by-Day Practice Timeline</span>
        </h3>
        <span className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
          {planDays.length} scheduled days
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {planDays.map((day, idx) => {
          const isToday = day.date === todayStr;
          const isPast = day.date < todayStr;

          return (
            <div
              key={day.id}
              className={`ds-card rounded-xl p-5 flex flex-col justify-between ${isPast ? 'opacity-80' : ''}`}
              style={{
                borderColor: isToday ? 'var(--accent)' : 'var(--border-default)',
                boxShadow: isToday ? '0 0 0 1px var(--accent-soft), var(--shadow-md)' : undefined,
              }}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                      Day {idx + 1}
                    </span>
                    <span className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
                      {new Date(day.date).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                  {isToday && (
                    <span
                      className="px-2 py-0.5 rounded font-mono text-[10px] font-bold uppercase tracking-wider"
                      style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                    >
                      Today
                    </span>
                  )}
                </div>

                <div className="mb-3 space-y-2">
                  {day.focus_topic && (
                    <span
                      className="inline-block px-2 py-0.5 rounded font-mono text-[11px] font-semibold border"
                      style={{
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--accent)',
                        borderColor: 'var(--accent-border)',
                      }}
                    >
                      Focus: {day.focus_topic}
                    </span>
                  )}
                  <div
                    className="text-xs font-medium flex items-start gap-1.5 p-2.5 rounded-lg border"
                    style={{
                      backgroundColor: 'var(--warning-soft)',
                      borderColor: 'var(--warning-border)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <Lightbulb className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: 'var(--warning)' }} />
                    <span className="text-[11px] leading-snug" style={{ color: 'var(--text-secondary)' }}>
                      {day.reason}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 mt-3">
                  {day.problems?.map((prob) => {
                    const isSolved = prob.user_progress?.status === 'SOLVED';

                    return (
                      <div
                        key={prob.id}
                        onClick={() => onSelectProblem && onSelectProblem(prob)}
                        className="flex items-center justify-between p-2 rounded-lg border transition-colors cursor-pointer group text-xs hover:border-[var(--border-strong)]"
                        style={{
                          backgroundColor: 'var(--bg-subtle)',
                          borderColor: 'var(--border-subtle)',
                        }}
                      >
                        <div className="flex items-center gap-2 truncate pr-2">
                          <CheckCircle2
                            className="h-3.5 w-3.5 shrink-0"
                            style={{ color: isSolved ? 'var(--success)' : 'var(--text-muted)' }}
                          />
                          {prob.question_number && (
                            <span className="font-mono font-bold text-[11px] shrink-0" style={{ color: 'var(--accent)' }}>
                              #{prob.question_number}
                            </span>
                          )}
                          <span
                            className={`truncate ${isSolved ? 'line-through opacity-60' : 'group-hover:text-[var(--accent)]'}`}
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {prob.title}
                          </span>
                        </div>
                        <span
                          className={`text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded shrink-0 ${
                            prob.difficulty === 'Easy'
                              ? 'badge-easy'
                              : prob.difficulty === 'Medium'
                              ? 'badge-medium'
                              : 'badge-hard'
                          }`}
                        >
                          {prob.difficulty}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div
                className="mt-4 pt-3 border-t flex items-center justify-between text-[11px] font-mono"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
              >
                <span>Target: {day.difficulty_target}</span>
                <span>{day.problems?.length || 0} problems</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
