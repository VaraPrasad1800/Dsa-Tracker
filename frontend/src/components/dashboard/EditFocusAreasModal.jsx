import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Search, X, Check, RotateCcw, Target } from 'lucide-react';
import toast from 'react-hot-toast';
import { problemsApi, focusTopicsApi } from '../../api/client';
import { EASE_OUT } from '../common/MotionPrimitives';

export default function EditFocusAreasModal({ isOpen, onClose }) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');

  // Fetch all available tags
  const { data: allTags = [], isLoading: loadingTags } = useQuery({
    queryKey: ['tags'],
    queryFn: async () => {
      const res = await problemsApi.getTags();
      return res.data;
    },
    enabled: isOpen,
  });

  // Fetch current user focus topics
  const { data: focusData, isLoading: loadingFocus } = useQuery({
    queryKey: ['user-focus-topics'],
    queryFn: async () => {
      const res = await focusTopicsApi.getFocusTopics();
      return res.data;
    },
    enabled: isOpen,
  });

  const [selectedIds, setSelectedIds] = useState([]);
  const [hasInitialized, setHasInitialized] = useState(false);

  // Initialize selected IDs when data loads
  React.useEffect(() => {
    if (isOpen && focusData?.focus_topics && !hasInitialized) {
      if (focusData.is_custom) {
        setSelectedIds(focusData.focus_topics.map((t) => t.id));
      } else {
        setSelectedIds([]);
      }
      setHasInitialized(true);
    }
  }, [isOpen, focusData, hasInitialized]);

  // Reset initialization state on close
  React.useEffect(() => {
    if (!isOpen) {
      setHasInitialized(false);
      setSearch('');
    }
  }, [isOpen]);

  // Save mutation
  const saveMutation = useMutation({
    mutationFn: async (topicIds) => {
      const res = await focusTopicsApi.updateFocusTopics(topicIds);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['user-stats'] });
      queryClient.invalidateQueries({ queryKey: ['user-focus-topics'] });
      toast.success(
        data.is_custom
          ? `Saved ${selectedIds.length} target focus areas!`
          : 'Reverted to automatic weak-topic detection'
      );
      onClose();
    },
    onError: (err) => {
      toast.error(err.response?.data?.error || 'Failed to save focus areas');
    },
  });

  const handleToggle = (tagId) => {
    if (selectedIds.includes(tagId)) {
      setSelectedIds(selectedIds.filter((id) => id !== tagId));
    } else {
      if (selectedIds.length >= 5) {
        toast.error('You can select a maximum of 5 focus areas');
        return;
      }
      setSelectedIds([...selectedIds, tagId]);
    }
  };

  const handleSave = () => {
    saveMutation.mutate(selectedIds);
  };

  const handleResetToAuto = () => {
    saveMutation.mutate([]);
  };

  const filteredTags = useMemo(() => {
    if (!search.trim()) return allTags;
    const q = search.toLowerCase().trim();
    return allTags.filter(
      (t) => t.name.toLowerCase().includes(q) || t.slug.toLowerCase().includes(q)
    );
  }, [allTags, search]);

  const selectedTagObjects = useMemo(() => {
    const idSet = new Set(selectedIds);
    return allTags.filter((t) => idSet.has(t.id));
  }, [allTags, selectedIds]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.24, ease: EASE_OUT }}
        className="ds-modal rounded-2xl w-full max-w-xl max-h-[85vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-default)] bg-[var(--bg-subtle)] shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent)]">
              <Target className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[var(--text-primary)] tracking-tight">
                Customize Focus Areas
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Target up to 5 specific topics to track on your dashboard.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition cursor-pointer"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Selected Badges Bar */}
        <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] bg-[var(--bg-inset)] shrink-0">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="ds-eyebrow text-[10px]">Selected Focus Areas</span>
            <span
              className={`font-mono font-bold tabular-nums ${
                selectedIds.length === 5 ? 'text-[var(--warning)]' : 'text-[var(--accent)]'
              }`}
            >
              {selectedIds.length} / 5 selected
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5 min-h-[30px] items-center">
            {selectedTagObjects.length > 0 ? (
              selectedTagObjects.map((tag) => (
                <span
                  key={tag.id}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent-border)]"
                >
                  <span>{tag.name}</span>
                  <button
                    type="button"
                    onClick={() => handleToggle(tag.id)}
                    className="hover:opacity-75 transition cursor-pointer"
                    aria-label={`Remove ${tag.name}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))
            ) : (
              <span className="text-xs text-[var(--text-muted)] italic">
                No custom topics chosen. Automatic weak-topic detection is active.
              </span>
            )}
          </div>
        </div>

        {/* Search Filter */}
        <div className="px-5 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] shrink-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--text-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search topics (e.g. Dynamic Programming, Trees, Graphs)..."
              className="ds-input pl-9 pr-3 py-2 text-xs"
            />
          </div>
        </div>

        {/* Topics List */}
        <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-1.5 bg-[var(--bg-surface)]">
          {loadingTags || loadingFocus ? (
            <div className="space-y-2 py-2">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="skeleton h-11 rounded-lg" />
              ))}
            </div>
          ) : filteredTags.length === 0 ? (
            <div className="py-8 text-center text-xs text-[var(--text-muted)]">
              No matching topics found for "{search}".
            </div>
          ) : (
            filteredTags.map((tag) => {
              const isSelected = selectedIds.includes(tag.id);
              const isMaxReached = selectedIds.length >= 5 && !isSelected;
              const solvedCount = tag.user_progress?.solved || 0;
              const totalCount = tag.problem_count || 0;
              const pct = totalCount > 0 ? Math.round((solvedCount / totalCount) * 100) : 0;

              return (
                <button
                  key={tag.id}
                  type="button"
                  disabled={isMaxReached}
                  onClick={() => handleToggle(tag.id)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-lg border text-left transition-colors ${
                    isSelected
                      ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--text-primary)] cursor-pointer'
                      : isMaxReached
                        ? 'opacity-40 cursor-not-allowed border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)] cursor-pointer'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition ${
                        isSelected
                          ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-ink)]'
                          : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                      }`}
                    >
                      {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                    </div>

                    <div className="truncate">
                      <div className="text-xs font-semibold truncate">{tag.name}</div>
                      <div className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
                        {totalCount} problems • {solvedCount} solved ({pct}%)
                      </div>
                    </div>
                  </div>

                  <div className="text-[11px] font-mono shrink-0 ml-3 text-right">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-semibold tabular-nums ${
                        pct < 50 ? 'badge-hard' : 'badge-easy'
                      }`}
                    >
                      {pct}% solved
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-5 py-3.5 border-t border-[var(--border-default)] bg-[var(--bg-subtle)] shrink-0">
          <button
            type="button"
            onClick={handleResetToAuto}
            disabled={saveMutation.isPending}
            title="Clear manual selection and use automatic weak topic algorithm"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset to Auto</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={saveMutation.isPending}
              className="btn-secondary py-1.5 px-3.5 text-xs"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saveMutation.isPending}
              className="btn-primary py-1.5 px-4 text-xs"
            >
              {saveMutation.isPending ? 'Saving...' : 'Save Focus Areas'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
