import React from 'react';
import { motion } from 'framer-motion';
import { EASE_OUT } from '../common/MotionPrimitives';

/**
 * Architectural Preparation Dial — replaces the generic 3D purple orb with a
 * crisp geometric gauge driven by real user solved/total telemetry.
 */
export default function HeroOrb({ size = 164, solved = 0, total = 0 }) {
  const safeTotal = total > 0 ? total : 1;
  const ratio = Math.min(Math.max(solved / safeTotal, 0), 1);
  const pct = Math.round(ratio * 100);

  const stroke = 7;
  const r = (size - stroke * 2) / 2 - 6;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ * (1 - ratio);

  return (
    <div
      style={{ width: size, height: size }}
      className="relative flex items-center justify-center shrink-0 select-none"
      aria-label={`Completion gauge: ${pct}%`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Outer architectural tick ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r + 8}
          fill="none"
          stroke="var(--border-default)"
          strokeWidth="1"
          strokeDasharray="2 6"
        />

        {/* Track circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--bg-inset)"
          strokeWidth={stroke}
        />

        {/* Animated progress arc */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.1 }}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>

      {/* Center Tabular Readout */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span
          className="font-display text-2xl sm:text-3xl font-bold tabular-nums tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          {pct}%
        </span>
        <span className="ds-eyebrow text-[9px] mt-0.5">
          {solved}/{total || 0} SOLVED
        </span>
      </div>
    </div>
  );
}
