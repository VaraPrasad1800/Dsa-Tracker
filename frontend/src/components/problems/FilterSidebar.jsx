import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Filter,
  X,
  Building2,
  Tag as TagIcon,
  Star,
  ChevronDown,
  ChevronUp,
  Zap,
  Clock,
} from 'lucide-react';
import { EASE_OUT } from '../common/MotionPrimitives';

const FILTER_PRESETS = [
  { id: 'unsolved', name: 'Unsolved', filters: { status: 'UNSOLVED' }, icon: Zap },
  { id: 'revisit', name: 'Revisit Due', filters: { status: 'NEEDS_REVISIT' }, icon: Clock },
  { id: 'solved', name: 'Solved', filters: { status: 'SOLVED' }, icon: Zap },
  { id: 'bookmarked', name: 'Bookmarked', filters: { bookmarked: 'true' }, icon: Star },
  { id: 'easy', name: 'Easy', filters: { difficulty: 'Easy' }, icon: Zap },
  { id: 'medium', name: 'Medium', filters: { difficulty: 'Medium' }, icon: Zap },
  { id: 'hard', name: 'Hard', filters: { difficulty: 'Hard' }, icon: Zap },
];

export default function FilterSidebar({
  filters,
  onFilterChange,
  onClearFilters,
  onApplyPreset,
  counts,
  availableTags = [],
  availableCompanies = [],
  hideCompanies = false,
  isOpenMobile,
  onCloseMobile,
}) {
  const [expandedSections, setExpandedSections] = useState({
    presets: true,
    difficulty: true,
    status: true,
    bookmarks: true,
    topics: true,
    companies: false,
  });

  const difficulties = [
    { value: '', label: 'All', count: counts?.total },
    { value: 'Easy', label: 'Easy', count: counts?.easy },
    { value: 'Medium', label: 'Medium', count: counts?.medium },
    { value: 'Hard', label: 'Hard', count: counts?.hard },
  ];

  const statuses = [
    { value: '', label: 'All Statuses', count: counts?.total },
    { value: 'UNSOLVED', label: 'Unsolved', count: counts?.unsolved },
    { value: 'SOLVED', label: 'Solved', count: counts?.solved },
    { value: 'NEEDS_REVISIT', label: 'Needs Revisit', count: counts?.needs_revisit },
    { value: 'SKIPPED', label: 'Skipped', count: counts?.skipped },
  ];

  const hasActiveFilters = Boolean(
    filters.difficulty || filters.status || filters.topic || filters.company || filters.bookmarked
  );

  const toggleSection = (section) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const renderSection = ({ title, icon: Icon, children, sectionKey, count }) => (
    <div className="border-b pb-3.5 last:border-b-0" style={{ borderColor: 'var(--border-subtle)' }}>
      <button
        type="button"
        onClick={() => toggleSection(sectionKey)}
        className="flex items-center gap-2 w-full py-1 text-left group cursor-pointer"
      >
        <Icon className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
        <span className="ds-eyebrow flex-1 group-hover:text-[var(--text-primary)] transition-colors">
          {title}
        </span>
        {count !== undefined && (
          <span
            className="text-[10px] font-mono px-1.5 py-0.5 rounded-md"
            style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-muted)' }}
          >
            {count}
          </span>
        )}
        {expandedSections[sectionKey] ? (
          <ChevronUp className="h-3.5 w-3.5" style={{ color: 'var(--text-muted)' }} />
        ) : (
          <ChevronDown className="h-3.5 w-3.5" style={{ color: 'var(--text-muted)' }} />
        )}
      </button>

      <AnimatePresence initial={false}>
        {expandedSections[sectionKey] && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            className="overflow-hidden pt-2.5 space-y-2"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  const sidebarContent = (
    <div className="space-y-4 text-sm">
      <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="flex items-center gap-2 font-display font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
          <Filter className="h-4 w-4" style={{ color: 'var(--accent)' }} />
          <span>Filters</span>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="text-xs font-mono flex items-center gap-1 px-2 py-0.5 rounded-md transition-colors cursor-pointer"
            style={{ color: 'var(--accent)', backgroundColor: 'var(--accent-soft)' }}
          >
            <X className="h-3 w-3" /> Clear
          </button>
        )}
      </div>

      {renderSection({
        title: 'Presets',
        icon: Zap,
        sectionKey: 'presets',
        children: (
          <div className="grid grid-cols-2 gap-1.5">
            {FILTER_PRESETS.map((preset) => {
              const Icon = preset.icon;
              const isActive = Object.entries(preset.filters).every(([k, v]) => filters[k] === v);
              return (
                <button
                  type="button"
                  key={preset.id}
                  onClick={() =>
                    onApplyPreset
                      ? onApplyPreset(preset.filters)
                      : onFilterChange(Object.keys(preset.filters)[0], Object.values(preset.filters)[0])
                  }
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 border transition-colors cursor-pointer"
                  style={{
                    backgroundColor: isActive ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                    borderColor: isActive ? 'var(--accent-border)' : 'var(--border-subtle)',
                    color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                  }}
                >
                  <Icon className="h-3 w-3 shrink-0" />
                  <span className="truncate">{preset.name}</span>
                </button>
              );
            })}
          </div>
        ),
      })}

      {renderSection({
        title: 'Difficulty',
        icon: Zap,
        sectionKey: 'difficulty',
        count: counts?.total,
        children: (
          <div className="grid grid-cols-2 gap-1.5">
            {difficulties.map((d) => {
              const isSelected = (filters.difficulty || '') === d.value;
              return (
                <button
                  type="button"
                  key={d.value}
                  onClick={() => onFilterChange('difficulty', d.value)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center justify-between border transition-colors cursor-pointer"
                  style={{
                    backgroundColor: isSelected ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                    borderColor: isSelected ? 'var(--accent-border)' : 'var(--border-subtle)',
                    color: isSelected ? 'var(--accent)' : 'var(--text-primary)',
                  }}
                >
                  <span>{d.label}</span>
                  {d.count !== undefined && (
                    <span className="text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>
                      {d.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ),
      })}

      {renderSection({
        title: 'Status',
        icon: Clock,
        sectionKey: 'status',
        count: counts?.total,
        children: (
          <div className="space-y-1">
            {statuses.map((s) => {
              const isSelected = (filters.status || '') === s.value;
              const dotColor =
                s.value === 'SOLVED'
                  ? 'var(--success)'
                  : s.value === 'NEEDS_REVISIT'
                  ? 'var(--danger)'
                  : 'var(--text-muted)';
              return (
                <button
                  type="button"
                  key={s.value}
                  onClick={() => onFilterChange('status', s.value)}
                  className="w-full px-3 py-1.5 rounded-lg text-xs font-medium flex items-center justify-between border transition-colors cursor-pointer"
                  style={{
                    backgroundColor: isSelected ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                    borderColor: isSelected ? 'var(--accent-border)' : 'var(--border-subtle)',
                    color: isSelected ? 'var(--accent)' : 'var(--text-primary)',
                  }}
                >
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: dotColor }} />
                    <span>{s.label}</span>
                  </div>
                  {s.count !== undefined && (
                    <span className="text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>
                      {s.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ),
      })}

      {renderSection({
        title: 'Bookmarks',
        icon: Star,
        sectionKey: 'bookmarks',
        count: counts?.bookmarked,
        children: (
          <button
            type="button"
            onClick={() => onFilterChange('bookmarked', filters.bookmarked === 'true' ? '' : 'true')}
            className="w-full px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between border transition-colors cursor-pointer"
            style={{
              backgroundColor: filters.bookmarked === 'true' ? 'var(--warning-soft)' : 'var(--bg-subtle)',
              borderColor: filters.bookmarked === 'true' ? 'var(--warning-border)' : 'var(--border-subtle)',
              color: filters.bookmarked === 'true' ? 'var(--warning)' : 'var(--text-primary)',
            }}
          >
            <div className="flex items-center gap-2">
              <Star
                className="h-3.5 w-3.5"
                style={{
                  color: filters.bookmarked === 'true' ? 'var(--warning)' : 'var(--text-muted)',
                  fill: filters.bookmarked === 'true' ? 'var(--warning)' : 'transparent',
                }}
              />
              <span>Bookmarked only</span>
            </div>
            {counts?.bookmarked !== undefined && (
              <span className="text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>
                {counts.bookmarked}
              </span>
            )}
          </button>
        ),
      })}

      {renderSection({
        title: 'Topic / Pattern',
        icon: TagIcon,
        sectionKey: 'topics',
        count: availableTags.length,
        children: (
          <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pr-1">
            {availableTags.map((tag) => {
              const isSelected = filters.topic === tag.name;
              return (
                <button
                  type="button"
                  key={tag.id}
                  onClick={() => onFilterChange('topic', isSelected ? '' : tag.name)}
                  className="px-2.5 py-1 rounded-md text-xs border transition-colors cursor-pointer"
                  style={{
                    backgroundColor: isSelected ? 'var(--accent)' : 'var(--bg-subtle)',
                    borderColor: isSelected ? 'var(--accent)' : 'var(--border-subtle)',
                    color: isSelected ? 'var(--accent-ink)' : 'var(--text-secondary)',
                  }}
                >
                  {tag.name}
                  {tag.problem_count ? (
                    <span className="ml-1 opacity-70 font-mono text-[10px]">({tag.problem_count})</span>
                  ) : null}
                </button>
              );
            })}
          </div>
        ),
      })}

      {!hideCompanies &&
        availableCompanies.length > 0 &&
        renderSection({
          title: 'Target Company',
          icon: Building2,
          sectionKey: 'companies',
          count: availableCompanies.length,
          children: (
            <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1">
              {availableCompanies.map((comp) => {
                const isSelected = filters.company === comp.name;
                return (
                  <button
                    type="button"
                    key={comp.id}
                    onClick={() => onFilterChange('company', isSelected ? '' : comp.name)}
                    className="px-2.5 py-1 rounded-md text-xs border transition-colors cursor-pointer"
                    style={{
                      backgroundColor: isSelected ? 'var(--accent)' : 'var(--bg-subtle)',
                      borderColor: isSelected ? 'var(--accent)' : 'var(--border-subtle)',
                      color: isSelected ? 'var(--accent-ink)' : 'var(--text-secondary)',
                    }}
                  >
                    {comp.name}
                  </button>
                );
              })}
            </div>
          ),
        })}
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-60 shrink-0 ds-card rounded-xl p-4 self-start sticky top-6">
        {sidebarContent}
      </aside>

      <AnimatePresence>
        {isOpenMobile && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm"
              onClick={onCloseMobile}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.28, ease: EASE_OUT }}
              className="relative w-80 max-w-full ds-modal p-5 overflow-y-auto z-10 h-full"
            >
              <div className="flex justify-end mb-3">
                <button
                  type="button"
                  onClick={onCloseMobile}
                  className="p-1.5 rounded-lg cursor-pointer"
                  style={{ color: 'var(--text-secondary)' }}
                  aria-label="Close filters"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {sidebarContent}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
