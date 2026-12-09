import React from 'react';
import { Tag as TagIcon, EyeOff } from 'lucide-react';
import { useTags } from '../../context/TagContext';

export default function TagToggle({ compact = false, sidebarMode = false, collapsed = false }) {
  const { showTags, toggleShowTags } = useTags();

  if (sidebarMode) {
    return (
      <button
        onClick={toggleShowTags}
        title={showTags ? 'Hide topic tags (spoilers)' : 'Show topic tags'}
        className={`w-full flex items-center gap-3 cursor-pointer ${collapsed ? 'justify-center' : ''}`}
      >
        {showTags ? (
          <TagIcon className="h-4 w-4 shrink-0" style={{ width: 16, height: 16, color: 'var(--accent)' }} />
        ) : (
          <EyeOff className="h-4 w-4 shrink-0" style={{ width: 16, height: 16, color: 'var(--text-muted)' }} />
        )}
        {!collapsed && (
          <span className="text-[13px] whitespace-nowrap">
            {showTags ? 'Tags Visible' : 'Tags Hidden'}
          </span>
        )}
      </button>
    );
  }

  return (
    <button
      onClick={toggleShowTags}
      title={showTags ? 'Hide topic tags to avoid spoilers' : 'Show topic tags'}
      className={`flex items-center gap-1.5 rounded-lg border transition-colors cursor-pointer ${
        compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs font-medium'
      }`}
      style={{
        backgroundColor: showTags ? 'var(--accent-soft)' : 'var(--bg-subtle)',
        color: showTags ? 'var(--accent)' : 'var(--text-secondary)',
        borderColor: showTags ? 'var(--accent-border)' : 'var(--border-default)',
      }}
    >
      {showTags ? (
        <TagIcon className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
      ) : (
        <EyeOff className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
      )}
      <span className="font-medium">{showTags ? 'Tags On' : 'Tags Hidden'}</span>
    </button>
  );
}
