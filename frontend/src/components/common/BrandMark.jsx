import React from 'react';

/**
 * Geometric BrandMark for DSA Tracker (3 stepped pillars representing Leitner mastery).
 * Passes 16px favicon test and light/dark inversion test.
 */
export default function BrandMark({ size = 32, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        width="32"
        height="32"
        rx="8"
        fill="var(--text-primary)"
      />
      <rect
        x="7"
        y="17"
        width="4.5"
        height="8"
        rx="1.5"
        fill="var(--bg-surface)"
        opacity="0.5"
      />
      <rect
        x="13.75"
        y="12"
        width="4.5"
        height="13"
        rx="1.5"
        fill="var(--bg-surface)"
        opacity="0.82"
      />
      <rect
        x="20.5"
        y="7"
        width="4.5"
        height="18"
        rx="1.5"
        fill="var(--accent)"
      />
    </svg>
  );
}
