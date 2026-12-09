import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Award } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export default function DifficultyPieChart({ difficultyData }) {
  const { theme } = useTheme();

  if (!difficultyData) return null;

  const palette = theme === 'dark'
    ? { easy: '#22C55E', medium: '#F59E0B', hard: '#FB7185' }
    : { easy: '#15803D', medium: '#B45309', hard: '#BE123C' };

  const data = [
    { name: 'Easy', solved: difficultyData.Easy?.solved || 0, total: difficultyData.Easy?.total || 0, color: palette.easy },
    { name: 'Medium', solved: difficultyData.Medium?.solved || 0, total: difficultyData.Medium?.total || 0, color: palette.medium },
    { name: 'Hard', solved: difficultyData.Hard?.solved || 0, total: difficultyData.Hard?.total || 0, color: palette.hard },
  ];

  const totalSolved = data.reduce((acc, cur) => acc + cur.solved, 0);

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const d = payload[0].payload;
      return (
        <div
          className="ds-modal p-3 rounded-lg text-xs space-y-1 font-mono"
          style={{ borderColor: 'var(--border-default)' }}
        >
          <div className="font-bold" style={{ color: d.color }}>{d.name}</div>
          <div style={{ color: 'var(--text-primary)' }}>
            Solved: <strong>{d.solved}</strong> / {d.total}
          </div>
          <div style={{ color: 'var(--text-muted)' }}>
            Ratio: {d.total > 0 ? Math.round((d.solved / d.total) * 100) : 0}%
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="ds-card rounded-xl p-6 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-display text-base font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Award className="h-4 w-4" style={{ color: 'var(--accent)' }} />
            <span>Difficulty Distribution</span>
          </h3>
          <span className="ds-eyebrow text-[10px]">Tiers</span>
        </div>
        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
          Solved problem ratio across tiers
        </p>
      </div>

      <div className="h-56 relative flex items-center justify-center my-2">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              innerRadius={58}
              outerRadius={84}
              paddingAngle={4}
              dataKey="solved"
              stroke="none"
              animationBegin={80}
              animationDuration={800}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} style={{ outline: 'none' }} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        <div className="absolute text-center pointer-events-none">
          <div className="font-display text-3xl font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>
            {totalSolved}
          </div>
          <div className="ds-eyebrow text-[9px] mt-0.5">Total Solved</div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 pt-4 border-t text-center text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
        {data.map((d) => {
          const pct = d.total > 0 ? Math.round((d.solved / d.total) * 100) : 0;
          return (
            <div
              key={d.name}
              className="p-2.5 rounded-lg border"
              style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-subtle)' }}
            >
              <div className="font-mono font-bold text-[11px]" style={{ color: d.color }}>
                {d.name}
              </div>
              <div className="font-display text-sm font-bold mt-0.5 tabular-nums" style={{ color: 'var(--text-primary)' }}>
                {d.solved}{' '}
                <span className="text-[10px] font-mono font-normal" style={{ color: 'var(--text-muted)' }}>
                  / {d.total}
                </span>
              </div>
              <div className="text-[10px] font-mono mt-0.5" style={{ color: 'var(--text-muted)' }}>{pct}%</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
