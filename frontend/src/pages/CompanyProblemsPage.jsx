import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Building2, SlidersHorizontal } from 'lucide-react';
import { problemsApi, progressApi } from '../api/client';
import FilterSidebar from '../components/problems/FilterSidebar';
import SearchBar from '../components/problems/SearchBar';
import ProblemsTable from '../components/problems/ProblemsTable';
import ProblemDetailModal from '../components/problems/ProblemDetailModal';
import { toast } from '../components/common/Toast';

const SORT_OPTIONS = [
  { value: 'frequency', label: 'Most Asked' },
  { value: 'easy', label: 'Easy First' },
  { value: 'medium', label: 'Medium First' },
  { value: 'hard', label: 'Hard First' },
  { value: 'question_number', label: 'Problem # (1 → 99)' },
];

export default function CompanyProblemsPage({ company, onBack, onNavigateToProblems, onSolve }) {
  const { companySlug } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({
    difficulty: '',
    status: '',
    topic: '',
    company: '',
    bookmarked: '',
  });
  const [sort, setSort] = useState('frequency');
  const [page, setPage] = useState(1);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [selectedProblem, setSelectedProblem] = useState(null);

  const targetSlug = company?.slug || company?.id || companySlug;

  const { data: problemsData, isLoading: loadingProblems } = useQuery({
    queryKey: ['company-problems', targetSlug, filters, search, sort, page],
    queryFn: async () => {
      const params = {
        page,
        sort: sort || undefined,
        difficulty: filters.difficulty || undefined,
        status: filters.status || undefined,
        topic: filters.topic || undefined,
        bookmarked: filters.bookmarked || undefined,
        search: search || undefined,
      };
      const res = await problemsApi.getCompanyProblems(targetSlug, params);
      return res.data;
    },
    enabled: !!targetSlug,
  });

  const { data: tags = [] } = useQuery({
    queryKey: ['tags'],
    queryFn: async () => {
      const res = await problemsApi.getTags();
      return res.data;
    },
  });

  const updateProgressMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await progressApi.saveProgress(payload);
      return res.data;
    },
    onSuccess: (updatedProgress) => {
      queryClient.invalidateQueries(['company-problems']);
      queryClient.invalidateQueries(['user-stats']);
      queryClient.invalidateQueries(['due-today']);
      queryClient.invalidateQueries(['spaced-repetition-stats']);

      if (updatedProgress.status === 'SOLVED') {
        toast.success('Marked as solved');
      }

      if (selectedProblem && selectedProblem.id === updatedProgress.problem) {
        setSelectedProblem((prev) => ({ ...prev, user_progress: updatedProgress }));
      }
    },
  });

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const handleClearFilters = () => {
    setFilters({ difficulty: '', status: '', topic: '', company: '', bookmarked: '' });
    setSearch('');
    setPage(1);
  };

  const handleQuickUpdateStatus = (problemId, newStatus) => {
    updateProgressMutation.mutate({ problem_id: problemId, status: newStatus });
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate('/companies');
    }
  };

  const handleNavigateToProblems = () => {
    if (onNavigateToProblems) {
      onNavigateToProblems();
    } else {
      navigate('/problems');
    }
  };

  const handleSolve = (prob) => {
    if (onSolve) {
      onSolve(prob);
    } else {
      const pId = typeof prob === 'object' ? prob.id : prob;
      navigate('/problems', { state: { targetProblemId: pId } });
    }
  };

  const responseCompany = problemsData?.company || company || { name: companySlug || 'Company' };
  const totalCount = problemsData?.count || 0;
  const solvedCount = responseCompany?.user_progress?.solved ?? company?.user_progress?.solved ?? 0;

  return (
    <div className="py-6 sm:py-8 space-y-6 w-full">
      <div
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={handleBack}
            className="btn-secondary p-2.5 rounded-lg shrink-0"
            title="Back to all companies"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2.5 truncate" style={{ color: 'var(--text-primary)' }}>
              <Building2 className="h-6 w-6 shrink-0" style={{ color: 'var(--accent)' }} />
              <span className="truncate">{responseCompany?.name || 'Company'} Problem Bank</span>
            </h1>
            <p className="text-xs font-mono mt-1" style={{ color: 'var(--text-secondary)' }}>
              {totalCount} problems curated ·{' '}
              <span className="font-semibold" style={{ color: 'var(--success)' }}>{solvedCount} solved</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleNavigateToProblems}
          className="btn-secondary text-xs px-3.5 py-2 self-start sm:self-auto"
        >
          View Full Problem Bank
        </button>
      </div>

      <div className="flex items-start gap-5">
        <FilterSidebar
          filters={filters}
          onFilterChange={handleFilterChange}
          onClearFilters={handleClearFilters}
          counts={problemsData?.counts}
          availableTags={tags}
          availableCompanies={responseCompany?.name ? [responseCompany] : []}
          hideCompanies
          isOpenMobile={isMobileFilterOpen}
          onCloseMobile={() => setIsMobileFilterOpen(false)}
        />

        <div className="flex-1 min-w-0 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex-1 min-w-[200px]">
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
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setIsMobileFilterOpen(true)}
              className="lg:hidden btn-secondary px-3.5 py-2.5 text-xs"
            >
              <SlidersHorizontal className="h-4 w-4" style={{ color: 'var(--accent)' }} />
              <span>Filters</span>
            </button>
          </div>

          <ProblemsTable
            problems={problemsData?.results || []}
            totalCount={totalCount}
            page={page}
            pageSize={20}
            onPageChange={(newPage) => setPage(newPage)}
            onSelectProblem={(prob) => setSelectedProblem(prob)}
            onQuickUpdateStatus={handleQuickUpdateStatus}
            onSolve={handleSolve}
            loading={loadingProblems}
          />
        </div>
      </div>

      {selectedProblem && (
        <ProblemDetailModal
          problem={selectedProblem}
          onClose={() => setSelectedProblem(null)}
          onSaveProgress={(data) => updateProgressMutation.mutate(data)}
          onSolve={handleSolve}
        />
      )}
    </div>
  );
}
