import React, { useState, Suspense, lazy } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  SlidersHorizontal,
  Shuffle,
  LayoutGrid,
  LayoutList,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  ArrowRight,
} from 'lucide-react';
import { problemsApi, progressApi } from '../api/client';
import StatsSummary from '../components/StatsSummary';
import FilterSidebar from '../components/problems/FilterSidebar';
import SearchBar from '../components/problems/SearchBar';
import ProblemsTable from '../components/problems/ProblemsTable';
import ProblemCard from '../components/problems/ProblemCard';
import ProblemDetailModal from '../components/problems/ProblemDetailModal';
import { ProblemCardGridSkeleton } from '../components/common/SkeletonCard';
import EmptyState from '../components/common/EmptyState';
import { toast } from '../components/common/Toast';
import { EASE_OUT } from '../components/common/MotionPrimitives';

const HeroOrb = lazy(() => import('../components/dashboard/HeroOrb'));

const SORT_OPTIONS = [
  { value: 'frequency', label: 'Most Asked' },
  { value: 'easy', label: 'Easy First' },
  { value: 'medium', label: 'Medium First' },
  { value: 'hard', label: 'Hard First' },
  { value: 'question_number', label: 'Problem # (1 → 99)' },
];

export default function ProblemsPage({ activeTopicFilter, onSelectTopicFilter, initialProblemId, onSolve }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const topicParam = searchParams.get('topic');
  const effectiveTopic = activeTopicFilter || location.state?.activeTopicFilter || topicParam || '';
  const effectiveProblemId = initialProblemId || location.state?.targetProblemId;

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filters, setFilters] = useState({
    difficulty: '',
    status: '',
    topic: effectiveTopic,
    company: '',
    bookmarked: '',
  });
  const [sort, setSort] = useState('question_number');
  const [shuffleNonce, setShuffleNonce] = useState(0);
  const [viewMode, setViewMode] = useState('cards');
  const [page, setPage] = useState(1);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [selectedProblem, setSelectedProblem] = useState(null);

  React.useEffect(() => {
    if (effectiveProblemId) {
      problemsApi.getProblem(effectiveProblemId)
        .then((res) => setSelectedProblem(res.data))
        .catch(() => {});
    }
  }, [effectiveProblemId]);

  React.useEffect(() => {
    if (effectiveTopic) {
      setFilters((prev) => ({ ...prev, topic: effectiveTopic }));
      setPage(1);
    }
  }, [effectiveTopic]);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  React.useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const {
    data: problemsData,
    isLoading: loadingProblems,
    isError: problemsError,
    error: problemsErrorObj,
    refetch: refetchProblems,
  } = useQuery({
    queryKey: ['problems', filters, debouncedSearch, page, sort, shuffleNonce],
    queryFn: async () => {
      const params = {
        page,
        sort: sort === 'random' ? 'random' : sort || undefined,
        difficulty: filters.difficulty || undefined,
        status: filters.status || undefined,
        topic: filters.topic || undefined,
        company: filters.company || undefined,
        bookmarked: filters.bookmarked || undefined,
        search: debouncedSearch || undefined,
      };
      const res = await problemsApi.getProblems(params);
      return res.data;
    },
    staleTime: 1000 * 60 * 2,
    placeholderData: (prev) => prev,
  });

  const { data: tags = [] } = useQuery({
    queryKey: ['tags'],
    queryFn: async () => {
      const res = await problemsApi.getTags();
      return res.data;
    },
  });

  const { data: rawCompanies = [] } = useQuery({
    queryKey: ['companies', 'filter-list'],
    queryFn: async () => {
      const res = await problemsApi.getCompanies({ pagination: 'none' });
      return res.data;
    },
  });
  const companies = Array.isArray(rawCompanies) ? rawCompanies : (rawCompanies?.results || []);

  const { data: userStats } = useQuery({
    queryKey: ['user-stats'],
    queryFn: async () => {
      const res = await progressApi.getStats();
      return res.data;
    },
  });

  const updateProgressMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await progressApi.saveProgress(payload);
      return res.data;
    },
    onSuccess: (updatedProgress) => {
      queryClient.invalidateQueries(['problems']);
      queryClient.invalidateQueries(['user-stats']);
      queryClient.invalidateQueries(['due-today']);
      queryClient.invalidateQueries(['due-today-count']);
      queryClient.invalidateQueries(['spaced-repetition-stats']);
      queryClient.invalidateQueries(['analytics-heatmap']);
      queryClient.invalidateQueries(['analytics-topic-breakdown']);
      queryClient.invalidateQueries(['analytics-streaks']);
      queryClient.invalidateQueries(['analytics-difficulty-breakdown']);

      if (updatedProgress.status === 'SOLVED') {
        toast.success(`Solved — advanced to Box ${updatedProgress.current_box || 1}`);
      } else if (updatedProgress.status === 'NEEDS_REVISIT') {
        toast.error('Reset to Box 1 for revisit');
      }

      if (selectedProblem && selectedProblem.id === updatedProgress.problem) {
        setSelectedProblem((prev) => ({
          ...prev,
          user_progress: updatedProgress,
        }));
      }
    },
  });

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
    if (key === 'topic' && onSelectTopicFilter) {
      onSelectTopicFilter(value);
    }
  };

  const handleClearFilters = () => {
    setFilters({ difficulty: '', status: '', topic: '', company: '', bookmarked: '' });
    setSearch('');
    setPage(1);
    if (onSelectTopicFilter) onSelectTopicFilter('');
  };

  const handleQuickUpdateStatus = (problemId, newStatus, currentStatus) => {
    let finalStatus = newStatus;
    if (newStatus === 'SOLVED' && currentStatus === 'SOLVED') {
      finalStatus = 'UNSOLVED';
    } else if (newStatus === 'NEEDS_REVISIT' && currentStatus === 'NEEDS_REVISIT') {
      finalStatus = 'UNSOLVED';
    }

    updateProgressMutation.mutate({
      problem_id: problemId,
      status: finalStatus,
    });
  };

  const handleShuffle = () => {
    setSort('random');
    setShuffleNonce((n) => n + 1);
    setPage(1);
    toast('Shuffled problem set');
  };

  const handlePracticeTopic = async (topic) => {
    try {
      const toastId = toast.loading(`Finding practice question for ${topic}...`);
      const res = await problemsApi.getTopicPractice(topic);
      toast.dismiss(toastId);
      if (res.data?.target_problem) {
        if (onSolve) {
          onSolve(res.data.target_problem);
        } else if (typeof res.data.target_problem === 'object') {
          setSelectedProblem(res.data.target_problem);
        } else {
          handleFilterChange('topic', topic);
        }
      } else {
        toast.error(`No practice questions found for ${topic}`);
        handleFilterChange('topic', topic);
      }
    } catch (err) {
      toast.error(`Could not load practice question for ${topic}`);
      handleFilterChange('topic', topic);
    }
  };

  const rawProblems = problemsData?.results || [];
  const problems = React.useMemo(() => {
    const seen = new Set();
    return rawProblems.filter((p) => {
      if (!p || seen.has(p.id)) return false;
      seen.add(p.id);
      return true;
    });
  }, [rawProblems]);
  const totalCount = problemsData?.count || 0;
  const totalPages = Math.ceil(totalCount / 20) || 1;

  const dueCount = userStats?.due_today_count || 0;

  return (
    <div className="py-6 sm:py-8 space-y-6 w-full">
      {/* Command Hero — Asymmetric Split Architecture */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.48, ease: EASE_OUT }}
        className="ds-card rounded-2xl p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-[1.35fr_0.9fr] items-center gap-6"
      >
        <div className="space-y-4">
          <div className="ds-eyebrow">
            Problem Bank · Leitner Spaced Repetition
          </div>

          <h1
            className="font-display font-bold tracking-tight"
            style={{
              fontSize: 'clamp(1.85rem, 3.6vw, 3rem)',
              lineHeight: 1.03,
              letterSpacing: '-0.035em',
              color: 'var(--text-primary)',
            }}
          >
            Algorithmic Problem Ledger.
          </h1>

          <p className="text-sm leading-relaxed max-w-[50ch]" style={{ color: 'var(--text-secondary)' }}>
            Track solved patterns, schedule spaced retrieval intervals across five Leitner boxes, and focus preparation on weak topics.
          </p>

          <div className="pt-1 flex flex-wrap items-center gap-3">
            {dueCount > 0 ? (
              <button
                type="button"
                onClick={() => navigate('/today-review')}
                className="btn-primary rounded-full px-6 py-2.5 text-xs uppercase tracking-wider"
              >
                <span>Review {dueCount} Due Today</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleShuffle}
                className="btn-primary rounded-full px-6 py-2.5 text-xs uppercase tracking-wider"
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span>Shuffle Next Problem</span>
              </button>
            )}
          </div>
        </div>

        {/* Right Column: Geometric Preparation Index Gauge */}
        <div
          className="flex items-center justify-between sm:justify-end lg:justify-center gap-6 pt-4 lg:pt-0 lg:border-l lg:pl-8"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <Suspense
            fallback={
              <div className="h-40 w-40 rounded-full skeleton" />
            }
          >
            <HeroOrb
              size={162}
              solved={userStats?.total_solved || 0}
              total={userStats?.total_problems || totalCount || 0}
            />
          </Suspense>

          <div className="hidden sm:flex lg:hidden xl:flex flex-col gap-2 text-xs font-mono">
            <div>
              <div className="ds-eyebrow text-[10px]">Bank Size</div>
              <div className="text-base font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                {userStats?.total_problems ?? totalCount}
              </div>
            </div>
            <div>
              <div className="ds-eyebrow text-[10px]">Active Streak</div>
              <div className="text-base font-bold tabular-nums" style={{ color: 'var(--warning)' }}>
                {userStats?.current_streak || 0} days
              </div>
            </div>
            <div>
              <div className="ds-eyebrow text-[10px]">Due Queue</div>
              <div className="text-base font-bold tabular-nums" style={{ color: 'var(--accent)' }}>
                {dueCount} cards
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Telemetry Strip */}
      <StatsSummary
        stats={userStats}
        onSelectFilterTopic={(topic) => handleFilterChange('topic', topic)}
        onPracticeTopic={handlePracticeTopic}
      />

      {/* Main Layout: Filter Rail + Problem Bank Workspace */}
      <div className="flex items-start gap-5">
        <FilterSidebar
          filters={filters}
          onFilterChange={handleFilterChange}
          onClearFilters={handleClearFilters}
          counts={problemsData?.counts}
          availableTags={tags}
          availableCompanies={companies}
          isOpenMobile={isMobileFilterOpen}
          onCloseMobile={() => setIsMobileFilterOpen(false)}
        />

        <div className="flex-1 min-w-0 space-y-4">
          {/* Controls Toolbar */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex-1 min-w-[220px]">
              <SearchBar
                value={search}
                onChange={(val) => {
                  setSearch(val);
                  setPage(1);
                }}
                onClear={() => {
                  setSearch('');
                  setPage(1);
                }}
              />
            </div>

            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="ds-input w-auto px-3 py-2.5 text-xs font-medium cursor-pointer"
              aria-label="Sort problems"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleShuffle}
              title="Surprise me with a fresh shuffle"
              className="btn-secondary px-3 py-2.5 text-xs"
            >
              <Shuffle className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
              <span className="hidden sm:inline">Shuffle</span>
            </button>

            <div
              className="flex items-center rounded-lg p-1 border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-default)',
              }}
            >
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className="p-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer"
                style={{
                  backgroundColor: viewMode === 'cards' ? 'var(--accent)' : 'transparent',
                  color: viewMode === 'cards' ? 'var(--accent-ink)' : 'var(--text-secondary)',
                }}
                title="Card grid view"
                aria-label="Card grid view"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className="p-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer"
                style={{
                  backgroundColor: viewMode === 'table' ? 'var(--accent)' : 'transparent',
                  color: viewMode === 'table' ? 'var(--accent-ink)' : 'var(--text-secondary)',
                }}
                title="Data table view"
                aria-label="Data table view"
              >
                <LayoutList className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsMobileFilterOpen(true)}
              className="lg:hidden btn-secondary px-3 py-2.5 text-xs"
            >
              <SlidersHorizontal className="h-4 w-4" style={{ color: 'var(--accent)' }} />
              <span>Filters</span>
            </button>
          </div>

          {problemsError ? (
            <div
              className="ds-card rounded-xl p-8 text-center border"
              style={{ borderColor: 'var(--danger-border)' }}
            >
              <EmptyState
                preset="error"
                title="Failed to Load Problems"
                body={
                  problemsErrorObj?.response?.data?.detail ||
                  problemsErrorObj?.message ||
                  'Could not connect to the backend server. Please verify that the local server is running on http://127.0.0.1:8001.'
                }
                action={
                  <button
                    type="button"
                    onClick={() => refetchProblems()}
                    className="btn-primary text-xs"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Retry Loading</span>
                  </button>
                }
              />
            </div>
          ) : viewMode === 'table' ? (
            <ProblemsTable
              problems={problems}
              totalCount={totalCount}
              page={page}
              pageSize={20}
              onPageChange={(newPage) => setPage(newPage)}
              onSelectProblem={(prob) => setSelectedProblem(prob)}
              onQuickUpdateStatus={handleQuickUpdateStatus}
              loading={loadingProblems}
            />
          ) : loadingProblems ? (
            <ProblemCardGridSkeleton count={6} />
          ) : problems.length === 0 ? (
            <div className="ds-card rounded-xl p-8">
              <EmptyState
                preset="search"
                title="No problems found"
                body="Try adjusting your search criteria or clearing your filters."
                action={
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="btn-secondary text-xs px-4 py-2"
                  >
                    Clear All Filters
                  </button>
                }
              />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {problems.map((prob) => (
                  <ProblemCard
                    key={prob.id}
                    problem={prob}
                    onSelect={(p) => setSelectedProblem(p)}
                    onQuickUpdateStatus={handleQuickUpdateStatus}
                  />
                ))}
              </div>

              {totalCount > 20 && (
                <div className="flex items-center justify-between px-5 py-3 ds-card rounded-xl text-xs font-mono">
                  <div style={{ color: 'var(--text-secondary)' }}>
                    Showing <strong style={{ color: 'var(--text-primary)' }}>{(page - 1) * 20 + 1}</strong> to{' '}
                    <strong style={{ color: 'var(--text-primary)' }}>{Math.min(page * 20, totalCount)}</strong> of{' '}
                    <strong style={{ color: 'var(--accent)' }}>{totalCount}</strong> problems
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPage(page - 1)}
                      disabled={page <= 1}
                      className="p-1.5 rounded-md border disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      style={{
                        backgroundColor: 'var(--bg-subtle)',
                        borderColor: 'var(--border-default)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <span className="px-2 font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {page} / {totalPages}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPage(page + 1)}
                      disabled={page >= totalPages}
                      className="p-1.5 rounded-md border disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      style={{
                        backgroundColor: 'var(--bg-subtle)',
                        borderColor: 'var(--border-default)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {selectedProblem && (
        <ProblemDetailModal
          problem={selectedProblem}
          onClose={() => setSelectedProblem(null)}
          onSaveProgress={(data) => updateProgressMutation.mutate(data)}
        />
      )}
    </div>
  );
}
