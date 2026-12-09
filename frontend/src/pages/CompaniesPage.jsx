import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Building2, ChevronRight, ChevronLeft, TrendingUp, X, Loader2 } from 'lucide-react';
import { problemsApi } from '../api/client';
import EmptyState from '../components/common/EmptyState';
import SearchBar from '../components/problems/SearchBar';
import { EASE_OUT, EASE_SNAP } from '../components/common/MotionPrimitives';

const PAGE_SIZE = 50;

export default function CompaniesPage({ onSelectCompany }) {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, isLoading, isError, isFetching } = useQuery({
    queryKey: ['companies', page, debouncedSearch],
    queryFn: async () => {
      const res = await problemsApi.getCompanies({
        page,
        search: debouncedSearch || undefined,
      });
      return res.data;
    },
    keepPreviousData: true,
  });

  const companies = Array.isArray(data) ? data : (data?.results || []);
  const totalCount = data?.count ?? companies.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const handleSelectCompany = (comp) => {
    if (onSelectCompany) {
      onSelectCompany(comp);
    }
    navigate(`/companies/${comp.slug || comp.id}`);
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isLoading) {
    return (
      <div className="py-6 sm:py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="ds-card rounded-xl p-5 h-44 skeleton" />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="py-6 sm:py-8">
        <div className="ds-card rounded-xl p-8 text-center" style={{ borderColor: 'var(--danger-border)' }}>
          <p className="text-sm" style={{ color: 'var(--danger)' }}>
            Failed to load companies. Please check your connection and reload.
          </p>
        </div>
      </div>
    );
  }

  const startIdx = totalCount === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const endIdx = Math.min(page * PAGE_SIZE, totalCount);

  return (
    <div className="py-6 sm:py-8 space-y-6 w-full">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE_OUT }}
        className="pb-6 border-b"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="ds-eyebrow flex items-center gap-2 mb-2">
          <Building2 className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
          <span>Company Directory</span>
        </div>

        <h1
          className="font-display font-bold tracking-tight"
          style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.65rem)', lineHeight: 1.05 }}
        >
          Interview by Company
        </h1>

        <p className="text-sm mt-1.5" style={{ color: 'var(--text-secondary)' }}>
          {totalCount} tech giants &amp; high-growth startups tracked — practice the exact problem sets each asks
        </p>
      </motion.div>

      {/* Search & Summary Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="w-full sm:max-w-md">
          <SearchBar
            value={search}
            onChange={(val) => setSearch(val)}
            onClear={() => setSearch('')}
            placeholder="Search companies... (e.g. Google, Amazon, Meta)"
          />
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 text-xs font-mono px-1" style={{ color: 'var(--text-secondary)' }}>
          {isFetching && (
            <span className="flex items-center gap-1.5 font-medium" style={{ color: 'var(--accent)' }}>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Updating...
            </span>
          )}
          {debouncedSearch ? (
            <span>
              Found <strong style={{ color: 'var(--text-primary)' }}>{totalCount}</strong> matching{' '}
              {totalCount === 1 ? 'company' : 'companies'}
            </span>
          ) : (
            <span>
              Showing <strong style={{ color: 'var(--text-primary)' }}>{startIdx}–{endIdx}</strong> of{' '}
              <strong style={{ color: 'var(--text-primary)' }}>{totalCount}</strong> companies
            </span>
          )}
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="text-xs font-semibold hover:underline cursor-pointer"
              style={{ color: 'var(--accent)' }}
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Company Grid / Empty State */}
      {totalCount === 0 && !debouncedSearch ? (
        <div className="ds-card rounded-xl p-8">
          <EmptyState
            preset="noproblems"
            title="No companies tracked yet"
            body="Companies will appear here once problems are linked to company tags."
          />
        </div>
      ) : companies.length === 0 ? (
        <div className="ds-card rounded-xl p-10 text-center space-y-3">
          <Building2 className="h-10 w-10 mx-auto" style={{ color: 'var(--text-muted)' }} />
          <h3 className="font-display text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
            No companies found
          </h3>
          <p className="text-xs max-w-sm mx-auto" style={{ color: 'var(--text-secondary)' }}>
            No companies matching &quot;<span className="font-semibold" style={{ color: 'var(--accent)' }}>{search.trim()}</span>&quot;.
          </p>
          <button
            type="button"
            onClick={() => setSearch('')}
            className="btn-secondary text-xs px-3.5 py-2"
          >
            <X className="h-3.5 w-3.5" />
            Clear search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {companies.map((comp, idx) => {
            const solved = comp.user_progress?.solved || 0;
            const total = comp.problem_count || 0;
            const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
            const monogram = (comp.name || '?').slice(0, 2).toUpperCase();

            return (
              <motion.button
                key={comp.id}
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: Math.min(idx * 0.01, 0.2), ease: EASE_OUT }}
                whileHover={{ y: -2 }}
                onClick={() => handleSelectCompany(comp)}
                className="group text-left ds-card ds-card-interactive rounded-xl p-5 flex flex-col justify-between cursor-pointer"
              >
                <div className="flex items-start justify-between">
                  <div
                    className="h-10 w-10 rounded-lg border flex items-center justify-center font-mono text-xs font-bold tracking-wider"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      borderColor: 'var(--border-default)',
                      color: 'var(--accent)',
                    }}
                  >
                    {monogram}
                  </div>
                  <ChevronRight
                    className="h-4 w-4 group-hover:translate-x-1 transition-transform"
                    style={{ color: 'var(--text-muted)' }}
                  />
                </div>

                <div className="mt-4 w-full">
                  <h3
                    className="font-display font-bold text-base group-hover:text-[var(--accent)] transition-colors truncate"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {comp.name}
                  </h3>

                  <div className="mt-2 flex items-center justify-between text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>
                    <span className="flex items-center gap-1">
                      <TrendingUp className="h-3.5 w-3.5" style={{ color: 'var(--text-muted)' }} />
                      {total} problems
                    </span>
                    <span
                      className="font-semibold"
                      style={{ color: solved > 0 ? 'var(--success)' : 'var(--text-muted)' }}
                    >
                      {solved} solved
                    </span>
                  </div>

                  <div
                    className="mt-3 h-1.5 rounded-full overflow-hidden"
                    style={{ backgroundColor: 'var(--bg-inset)' }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: pct >= 100 ? 'var(--success)' : 'var(--accent)',
                      }}
                    />
                  </div>
                  <div className="mt-1.5 text-[10px] font-mono tabular-nums" style={{ color: 'var(--text-muted)' }}>
                    {pct}% complete
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div
          className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t font-mono text-xs"
          style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
        >
          <span>
            Page <strong style={{ color: 'var(--text-primary)' }}>{page}</strong> of{' '}
            <strong style={{ color: 'var(--text-primary)' }}>{totalPages}</strong> ({totalCount} total companies)
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => handlePageChange(page - 1)}
              className="btn-secondary px-3 py-1.5 text-xs disabled:opacity-40 disabled:pointer-events-none"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Previous</span>
            </button>

            <div className="hidden sm:flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                .map((p, idx, arr) => {
                  const prevP = arr[idx - 1];
                  const showEllipsis = prevP && p - prevP > 1;
                  return (
                    <React.Fragment key={p}>
                      {showEllipsis && <span className="px-1" style={{ color: 'var(--text-muted)' }}>...</span>}
                      <button
                        type="button"
                        onClick={() => handlePageChange(p)}
                        className="h-7 min-w-7 px-2 rounded-md text-xs font-bold transition-colors cursor-pointer"
                        style={{
                          backgroundColor: p === page ? 'var(--accent)' : 'transparent',
                          color: p === page ? 'var(--accent-ink)' : 'var(--text-secondary)',
                        }}
                      >
                        {p}
                      </button>
                    </React.Fragment>
                  );
                })}
            </div>

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => handlePageChange(page + 1)}
              className="btn-secondary px-3 py-1.5 text-xs disabled:opacity-40 disabled:pointer-events-none"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
