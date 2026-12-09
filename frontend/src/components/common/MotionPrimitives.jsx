import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

/**
 * Locked Surgical Motion Personality — Three-Curve Maximum.
 * 1. Primary (entries, data reveals)
 * 2. Secondary (state shifts, modals, drawers)
 * 3. Utility (hover/press micro-feedback)
 */
export const EASE_OUT = [0.16, 1, 0.3, 1];
export const EASE_IN_OUT = [0.65, 0, 0.35, 1];
export const EASE_SNAP = [0.22, 1, 0.36, 1];

/**
 * Scroll-triggered architectural reveal container.
 */
export function RevealSection({ children, className = '', delay = 0 }) {
  const supportsObserver = typeof IntersectionObserver !== 'undefined';

  if (!supportsObserver) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay, ease: EASE_OUT }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.5, delay, ease: EASE_OUT }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Tabular numeral count-up animation using requestAnimationFrame.
 */
export function useCountUp(target, duration = 750) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const safeTarget = Number.isFinite(target) ? target : 0;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(safeTarget);
      return;
    }
    let start = null;
    let rafId = null;
    const step = (timestamp) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * safeTarget));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };
    rafId = requestAnimationFrame(step);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [target, duration]);

  return display;
}
