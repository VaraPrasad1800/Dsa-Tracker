import React from 'react';
import { Toaster, toast } from 'react-hot-toast';

export { toast };

/**
 * Global toaster — styled with semantic editorial theme tokens.
 */
export function AppToaster() {
  return (
    <Toaster
      position="bottom-right"
      gutter={10}
      toastOptions={{
        duration: 3000,
        style: {
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-default)',
          borderRadius: '10px',
          color: 'var(--text-primary)',
          fontSize: '13px',
          fontWeight: '500',
          padding: '12px 16px',
          boxShadow: 'var(--shadow-lg)',
          maxWidth: '360px',
        },
        success: {
          iconTheme: { primary: 'var(--success)', secondary: 'var(--bg-surface)' },
          style: {
            background: 'var(--bg-surface)',
            border: '1px solid var(--success-border)',
          },
        },
        error: {
          iconTheme: { primary: 'var(--danger)', secondary: 'var(--bg-surface)' },
          style: {
            background: 'var(--bg-surface)',
            border: '1px solid var(--danger-border)',
          },
        },
        loading: {
          iconTheme: { primary: 'var(--accent)', secondary: 'var(--bg-surface)' },
        },
      }}
    />
  );
}
