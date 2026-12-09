import React, { useState } from 'react';
import { Calendar } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export default function ActivityHeatmap({ heatmapData, currentYear, onYearChange }) {
  const [hoveredDay, setHoveredDay] = useState(null);
  const { theme } = useTheme();

  const days = heatmapData?.data || [];
  const totalContributions = days.reduce((sum, d) => sum + (d.count || 0), 0);

  const weeks = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  // Cohesive intensity scale matching Paper Light & Obsidian Dark
  const scaleColors = theme === 'dark'
    ? ['#161614', '#163824', '#1B5E36', '#228B4E', '#22C55E']
    : ['#EFECE5', '#C6E6CE', '#82CC96', '#33A05B', '#15803D'];

  const getCellStyle = (count) => {
    if (!count || count === 0) return { backgroundColor: scaleColors[0], borderColor: 'var(--border-subtle)' };
    if (count === 1) return { backgroundColor: scaleColors[1], borderColor: 'transparent' };
    if (count === 2) return { backgroundColor: scaleColors[2], borderColor: 'transparent' };
    if (count === 3) return { backgroundColor: scaleColors[3], borderColor: 'transparent' };
    return { backgroundColor: scaleColors[4], borderColor: 'transparent' };
  };

  return (
    <div className="ds-card rounded-xl p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="font-display text-base font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Calendar className="h-4 w-4" style={{ color: 'var(--success)' }} />
            <span>Annual Activity Matrix</span>
          </h3>
          <p className="text-xs mt-1 font-mono" style={{ color: 'var(--text-secondary)' }}>
            <strong style={{ color: 'var(--success)' }}>{totalContributions}</strong> problems solved in {currentYear}
          </p>
        </div>

        <div
          className="flex items-center gap-1 p-1 rounded-lg border text-xs font-mono self-start sm:self-auto"
          style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-default)' }}
        >
          {[2024, 2025, 2026].map((yr) => (
            <button
              type="button"
              key={yr}
              onClick={() => onYearChange(yr)}
              className="px-3 py-1 rounded-md font-semibold transition-colors cursor-pointer"
              style={{
                backgroundColor: currentYear === yr ? 'var(--accent)' : 'transparent',
                color: currentYear === yr ? 'var(--accent-ink)' : 'var(--text-secondary)',
              }}
            >
              {yr}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="inline-flex gap-1.5 min-w-[740px]">
          {weeks.map((week, wIdx) => (
            <div key={wIdx} className="flex flex-col gap-1.5">
              {week.map((day) => (
                <div
                  key={day.date}
                  onMouseEnter={() => setHoveredDay(day)}
                  onMouseLeave={() => setHoveredDay(null)}
                  className="h-3.5 w-3.5 rounded-[3px] border cursor-pointer transition-transform duration-150 hover:scale-125"
                  style={getCellStyle(day.count)}
                  title={`${day.date}: ${day.count} solved`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div
        className="flex flex-wrap items-center justify-between gap-4 mt-4 pt-4 border-t text-xs font-mono"
        style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
      >
        <div>
          {hoveredDay ? (
            <span>
              <strong style={{ color: 'var(--success)' }}>{hoveredDay.count} problems</strong> on{' '}
              {new Date(hoveredDay.date).toLocaleDateString(undefined, {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
          ) : (
            <span style={{ color: 'var(--text-muted)' }}>Hover over any cell to inspect daily solve count</span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-[11px] mr-1" style={{ color: 'var(--text-muted)' }}>Less</span>
          {scaleColors.map((hex, i) => (
            <div
              key={i}
              className="h-3 w-3 rounded-[3px] border"
              style={{ backgroundColor: hex, borderColor: i === 0 ? 'var(--border-default)' : 'transparent' }}
            />
          ))}
          <span className="text-[11px] ml-1" style={{ color: 'var(--text-muted)' }}>More</span>
        </div>
      </div>
    </div>
  );
}
