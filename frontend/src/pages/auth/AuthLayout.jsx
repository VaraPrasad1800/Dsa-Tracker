import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import BrandMark from '../../components/common/BrandMark';
import { EASE_OUT } from '../../components/common/MotionPrimitives';

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] ds-dot-grid flex items-center justify-center p-4 sm:p-6 relative">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.36, ease: EASE_OUT }}
        className="w-full max-w-md relative z-10"
      >
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-6">
          <Link to="/" className="group flex flex-col items-center no-underline">
            <div className="mb-3 transition-transform duration-200 group-hover:scale-105">
              <BrandMark size={44} />
            </div>
            <h1 className="font-display font-bold text-2xl text-[var(--text-primary)] tracking-tight">
              DSA Tracker
            </h1>
          </Link>
          {subtitle && (
            <p className="text-[var(--text-secondary)] text-xs sm:text-sm mt-1.5 text-center max-w-xs">
              {subtitle}
            </p>
          )}
        </div>

        {/* Editorial Auth Card */}
        <div className="ds-modal rounded-2xl p-6 sm:p-8 relative overflow-hidden">
          <div className="h-0.5 w-full bg-[var(--accent)] absolute top-0 left-0 opacity-85" />
          {title && (
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)] mb-2">
              {title}
            </h2>
          )}
          {children}
        </div>

        <p className="text-center ds-eyebrow text-[10px] mt-6">
          DSA Tracker • Editorial Preparation System
        </p>
      </motion.div>
    </div>
  );
}
