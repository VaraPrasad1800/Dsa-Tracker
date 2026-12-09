import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, BookOpen, Layers } from 'lucide-react';
import { extendedAnalyticsApi } from '../../api/client';

const MASTERY_STYLE = {
  Mastered: { bg: 'var(--success-soft)', color: 'var(--success)', border: 'var(--success-border)' },
  Strong: { bg: 'var(--info-soft)', color: 'var(--info)', border: 'var(--info-border)' },
  Practicing: { bg: 'var(--accent-soft)', color: 'var(--accent)', border: 'var(--accent-border)' },
  Familiar: { bg: 'var(--warning-soft)', color: 'var(--warning)', border: 'var(--warning-border)' },
  Beginner: { bg: 'var(--bg-subtle)', color: 'var(--text-muted)', border: 'var(--border-subtle)' },
};

export default function MasteryAndRevision({ onSelectTopic, onSelectProblem }) {
  const { data: masteryData } = useQuery({
    queryKey: ['analytics_mastery'],
    queryFn: async () => {
      const res = await extendedAnalyticsApi.getMastery();
      return res.data;
    },
  });

  const { data: revisionData } = useQuery({
    queryKey: ['analytics_revision_queue'],
    queryFn: async () => {
      const res = await extendedAnalyticsApi.getRevisionQueue();
      return res.data;
    },
  });

  const topics = masteryData?.topics || [];
  const queue = revisionData?.revision_queue || [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Topic Mastery Levels */}
      <div className="ds-card rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4" style={{ color: 'var(--accent)' }} />
            <h2 className="font-display text-base font-bold" style={{ color: 'var(--text-primary)' }}>
              Algorithmic Topic Mastery
            </h2>
          </div>
          <span className="ds-eyebrow text-[10px]">{topics.length} Topics</span>
        </div>

        <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
          {topics.length === 0 ? (
            <div className="text-xs py-8 text-center" style={{ color: 'var(--text-muted)' }}>
              No topic data yet
            </div>
          ) : (
            topics.map((t) => {
              const badge = MASTERY_STYLE[t.mastery_level] || MASTERY_STYLE.Beginner;
              return (
                <div
                  key={t.id}
                  onClick={() => onSelectTopic && onSelectTopic(t.name)}
                  className="p-3.5 rounded-xl border transition-colors cursor-pointer flex items-center justify-between gap-3 hover:border-[var(--border-strong)]"
                  style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-subtle)' }}
                >
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-xs" style={{ color: 'var(--text-primary)' }}>
                        {t.name}
                      </span>
                      <span
                        className="px-2 py-0.5 rounded font-mono text-[10px] font-bold border"
                        style={{ backgroundColor: badge.bg, color: badge.color, borderColor: badge.border }}
                      >
                        {t.mastery_level}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono mt-1" style={{ color: 'var(--text-secondary)' }}>
                      Solved {t.solved}/{t.total} ({t.percentage}%) · {t.medium_hard_solved} Med/Hard
                    </div>
                  </div>

                  <div className="w-20 text-right shrink-0">
                    <div className="text-xs font-mono font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                      {t.percentage}%
                    </div>
                    <div className="h-1.5 w-full rounded-full mt-1 overflow-hidden" style={{ backgroundColor: 'var(--bg-inset)' }}>
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${Math.min(100, t.percentage)}%`, backgroundColor: 'var(--accent)' }}
                      />
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Priority Revision Queue */}
      <div className="ds-card rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" style={{ color: 'var(--warning)' }} />
            <h2 className="font-display text-base font-bold" style={{ color: 'var(--text-primary)' }}>
              Smart Revision Queue
            </h2>
          </div>
          <span className="text-xs font-mono font-semibold" style={{ color: 'var(--warning)' }}>
            {queue.length} Recommended
          </span>
        </div>

        <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
          {queue.length === 0 ? (
            <div className="text-xs py-8 text-center" style={{ color: 'var(--text-muted)' }}>
              All caught up. No overdue cards or revisits in queue.
            </div>
          ) : (
            queue.map((item, idx) => (
              <div
                key={`${item.problem_id}-${idx}`}
                className="p-3.5 rounded-xl border flex items-center justify-between gap-3"
                style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 truncate">
                    {item.question_number && (
                      <span className="font-mono font-bold text-xs shrink-0" style={{ color: 'var(--accent)' }}>
                        #{item.question_number}
                      </span>
                    )}
                    <span className="font-semibold text-xs truncate" style={{ color: 'var(--text-primary)' }}>
                      {item.problem_title}
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded font-mono text-[10px] font-semibold shrink-0 ${
                        item.difficulty === 'Easy'
                          ? 'badge-easy'
                          : item.difficulty === 'Medium'
                          ? 'badge-medium'
                          : 'badge-hard'
                      }`}
                    >
                      {item.difficulty}
                    </span>
                  </div>

                  <div className="text-[11px] font-mono mt-1 capitalize" style={{ color: 'var(--text-secondary)' }}>
                    Reason: <span style={{ color: 'var(--text-primary)' }}>{item.reason.replace(/_/g, ' ')}</span>
                    {item.leitner_box && (
                      <span className="ml-2 font-semibold" style={{ color: 'var(--accent)' }}>
                        (Box {item.leitner_box})
                      </span>
                    )}
                  </div>
                </div>

                {onSelectProblem && (
                  <button
                    type="button"
                    onClick={() => onSelectProblem(item.problem_id)}
                    className="p-2 rounded-lg border transition-colors cursor-pointer shrink-0 hover:border-[var(--accent)]"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-default)',
                      color: 'var(--accent)',
                    }}
                    title="Practice Now"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
