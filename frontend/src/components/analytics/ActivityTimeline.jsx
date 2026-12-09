import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { TrendingUp } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export default function ActivityTimeline({ timelineData }) {
  const { theme } = useTheme();
  const data = (timelineData || []).slice(-30);

  const solvedColor = theme === 'dark' ? '#22C55E' : '#15803D';
  const attemptedColor = theme === 'dark' ? '#EA580C' : '#C2410C';
  const gridStroke = theme === 'dark' ? 'rgba(244,242,236,0.06)' : 'rgba(22,22,20,0.07)';
  const axisStroke = theme === 'dark' ? '#736F66' : '#8A867D';

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="ds-modal p-3 rounded-lg text-xs space-y-1 font-mono">
          <div className="font-semibold" style={{ color: 'var(--text-secondary)' }}>
            {new Date(label).toLocaleDateString(undefined, {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
            })}
          </div>
          <div className="flex items-center gap-2" style={{ color: solvedColor }}>
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: solvedColor }} />
            Solved: <strong style={{ color: 'var(--text-primary)' }}>{payload[0]?.value || 0}</strong>
          </div>
          {payload[1] && (
            <div className="flex items-center gap-2" style={{ color: attemptedColor }}>
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: attemptedColor }} />
              Attempted: <strong style={{ color: 'var(--text-primary)' }}>{payload[1]?.value || 0}</strong>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="ds-card rounded-xl p-6 h-full flex flex-col justify-between">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="font-display text-base font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <TrendingUp className="h-4 w-4" style={{ color: 'var(--info)' }} />
            <span>Daily Solves Velocity (30 Days)</span>
          </h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            Daily solved vs attempted problem trends
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-1.5 font-medium" style={{ color: solvedColor }}>
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: solvedColor }} />
            <span>Solved</span>
          </div>
          <div className="flex items-center gap-1.5 font-medium" style={{ color: attemptedColor }}>
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: attemptedColor }} />
            <span>Attempted</span>
          </div>
        </div>
      </div>

      <div className="h-56 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="solvedGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={solvedColor} stopOpacity={0.28} />
                <stop offset="95%" stopColor={solvedColor} stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="attemptedGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={attemptedColor} stopOpacity={0.22} />
                <stop offset="95%" stopColor={attemptedColor} stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />

            <XAxis
              dataKey="date"
              stroke={axisStroke}
              fontSize={10}
              tickFormatter={(val) => {
                const d = new Date(val);
                return `${d.getMonth() + 1}/${d.getDate()}`;
              }}
            />
            <YAxis stroke={axisStroke} fontSize={10} allowDecimals={false} />

            <Tooltip content={<CustomTooltip />} />

            <Area
              type="monotone"
              dataKey="problems_solved"
              stroke={solvedColor}
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#solvedGradient)"
            />
            <Area
              type="monotone"
              dataKey="problems_attempted"
              stroke={attemptedColor}
              strokeWidth={1.75}
              strokeDasharray="4 4"
              fillOpacity={1}
              fill="url(#attemptedGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
