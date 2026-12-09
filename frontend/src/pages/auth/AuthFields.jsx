import React from 'react';
import { motion } from 'framer-motion';

export function Field({
  label,
  id,
  type = 'text',
  value,
  onChange,
  placeholder,
  required = false,
  autoComplete,
  hint,
}) {
  return (
    <div>
      <label htmlFor={id} className="ds-eyebrow block mb-1.5 text-[11px]">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        autoComplete={autoComplete}
        className="ds-input text-sm py-2.5"
      />
      {hint && <p className="text-[11px] text-[var(--text-muted)] mt-1.5">{hint}</p>}
    </div>
  );
}

export function SubmitButton({ children, disabled = false }) {
  return (
    <motion.button
      type="submit"
      whileTap={{ scale: 0.98 }}
      disabled={disabled}
      className="btn-primary w-full py-2.5 px-4 text-sm font-semibold rounded-lg"
    >
      {children}
    </motion.button>
  );
}

export function ErrorBanner({ message }) {
  if (!message) return null;
  return (
    <div className="mb-4 p-3 rounded-lg bg-[var(--danger-soft)] border border-[var(--danger-border)] text-[var(--danger)] text-xs font-medium leading-relaxed">
      {message}
    </div>
  );
}

export function SuccessBanner({ message }) {
  if (!message) return null;
  return (
    <div className="mb-4 p-3 rounded-lg bg-[var(--success-soft)] border border-[var(--success-border)] text-[var(--success)] text-xs font-medium leading-relaxed">
      {message}
    </div>
  );
}
