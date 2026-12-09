import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  ExternalLink,
  Clock,
  MemoryStick,
  Copy,
  Check,
  AlertTriangle,
  Code2,
} from 'lucide-react';
import { problemsApi } from '../api/client';
import CodeBlock from '../components/common/CodeBlock';

export default function SolutionPage() {
  const { id } = useParams();
  const [showFullExplanation, setShowFullExplanation] = useState(false);
  const [activeTab, setActiveTab] = useState('code'); // 'description' | 'code' | 'explanation'
  const [copied, setCopied] = useState(false);

  // Fetch solution from our internal API
  const { data: solution, isLoading, error } = useQuery({
    queryKey: ['solution', id],
    queryFn: async () => {
      const res = await problemsApi.getProblemSolution(id);
      return res.data;
    },
    enabled: !!id,
    retry: 1,
    staleTime: 1000 * 60 * 30,
  });

  // Also fetch basic problem info for the title/link
  const { data: problem } = useQuery({
    queryKey: ['problem', id],
    queryFn: async () => {
      const res = await problemsApi.getProblem(id);
      return res.data;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex items-center justify-center p-8">
        <div className="text-center space-y-3">
          <div className="inline-block animate-spin rounded-full h-10 w-10 border-2 border-[var(--border-default)] border-t-[var(--accent)]" />
          <p className="text-sm font-mono text-[var(--text-muted)]">Loading solution...</p>
        </div>
      </div>
    );
  }

  if (error || !solution || solution.available === false) {
    const message = solution?.message || 'Solution not available';
    return (
      <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] py-16 px-4">
        <div className="max-w-xl mx-auto ds-card rounded-2xl p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-xl bg-[var(--warning-soft)] border border-[var(--warning-border)] flex items-center justify-center mx-auto">
            <AlertTriangle className="h-7 w-7 text-[var(--warning)]" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            Solution Not Available
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
            {message}
          </p>
          {problem && (
            <div className="pt-2">
              <Link to={`/problems/${problem.id}`} className="btn-primary text-xs no-underline">
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Problem</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    );
  }

  const {
    question_number,
    title,
    description = '',
    code = '',
    language = 'python',
    explanation = '',
    time_complexity,
    space_complexity,
    source_url,
    solution_source_url,
  } = solution;

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (e) {
      console.error('Copy failed:', e);
    }
  };

  const truncatedExplanation =
    explanation.length > 300 ? explanation.slice(0, 300) + '...' : explanation;

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header with back link and problem title */}
        <div className="ds-card rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <Link
              to={problem ? `/problems/${problem.id}` : '/'}
              className="btn-secondary p-2 rounded-lg shrink-0"
              title="Back to problem"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0">
              <div className="ds-eyebrow flex items-center gap-1.5">
                <Code2 className="h-3 w-3 text-[var(--accent)]" />
                <span>Reference Solution</span>
              </div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)] truncate mt-1">
                {question_number ? (
                  <span className="font-mono text-[var(--accent)] mr-1.5">#{question_number}</span>
                ) : null}
                {title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {problem?.leetcode_url && (
              <a
                href={problem.leetcode_url}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary py-2 px-3 text-xs no-underline"
                title="View on LeetCode"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">View on LeetCode</span>
              </a>
            )}
            {(solution_source_url || source_url) && (
              <a
                href={solution_source_url || source_url}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary py-2 px-3 text-xs text-[var(--warning)] border-[var(--warning-border)] bg-[var(--warning-soft)] no-underline"
                title="Source: scraped server-side from leetcode.ca — content is displayed internally"
              >
                <MemoryStick className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Source</span>
              </a>
            )}
          </div>
        </div>

        {/* Metadata strip */}
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 ds-card rounded-lg text-xs font-mono font-semibold text-[var(--accent)]">
            {language}
          </span>
          {time_complexity && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--success-soft)] border border-[var(--success-border)] rounded-lg text-xs font-mono text-[var(--success)]">
              <Clock className="h-3.5 w-3.5" />
              <span>Time: {time_complexity}</span>
            </span>
          )}
          {space_complexity && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--info-soft)] border border-[var(--info-border)] rounded-lg text-xs font-mono text-[var(--info)]">
              <MemoryStick className="h-3.5 w-3.5" />
              <span>Space: {space_complexity}</span>
            </span>
          )}
        </div>

        {/* Tab navigation */}
        <div className="flex border-b border-[var(--border-default)] gap-2">
          {[
            { id: 'description', label: 'Description' },
            { id: 'code', label: 'Code' },
            { id: 'explanation', label: 'Explanation' },
          ].map((tab) => (
            <button
              type="button"
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition cursor-pointer ${
                activeTab === tab.id
                  ? 'border-[var(--accent)] text-[var(--accent)]'
                  : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab panels */}
        {activeTab === 'description' ? (
          <div className="ds-card rounded-2xl p-6 space-y-3">
            <h3 className="ds-eyebrow">Problem Description</h3>
            <div className="text-sm text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap">
              {description || 'Problem description not available.'}
            </div>
          </div>
        ) : activeTab === 'code' ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="ds-eyebrow">Solution Code</span>
              <button
                type="button"
                onClick={copyCode}
                className="btn-secondary py-1.5 px-3 text-xs"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[var(--success)]" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <CodeBlock code={code} language={language} />
          </div>
        ) : (
          <div className="ds-card rounded-2xl p-6 space-y-5">
            <div className="text-sm text-[var(--text-primary)] leading-relaxed">
              {showFullExplanation || explanation.length <= 300 ? (
                <div className="whitespace-pre-wrap">{explanation}</div>
              ) : (
                <div className="space-y-3">
                  <div className="whitespace-pre-wrap">{truncatedExplanation}</div>
                  <button
                    type="button"
                    onClick={() => setShowFullExplanation(true)}
                    className="text-[var(--accent)] hover:underline text-xs font-mono font-semibold cursor-pointer"
                  >
                    Read full explanation
                  </button>
                </div>
              )}
            </div>
            {(time_complexity || space_complexity) && (
              <div className="p-4 bg-[var(--bg-subtle)] border border-[var(--border-default)] rounded-xl space-y-3">
                <h3 className="ds-eyebrow">Complexity Analysis</h3>
                <dl className="space-y-2 text-xs">
                  {time_complexity && (
                    <div className="flex items-center gap-3">
                      <dt className="text-[var(--text-muted)] uppercase font-mono min-w-[72px]">Time</dt>
                      <dd className="font-mono font-semibold text-[var(--success)]">{time_complexity}</dd>
                    </div>
                  )}
                  {space_complexity && (
                    <div className="flex items-center gap-3">
                      <dt className="text-[var(--text-muted)] uppercase font-mono min-w-[72px]">Space</dt>
                      <dd className="font-mono font-semibold text-[var(--info)]">{space_complexity}</dd>
                    </div>
                  )}
                </dl>
              </div>
            )}
          </div>
        )}

        {/* Footer note about source */}
        <div className="pt-4 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)] font-mono">
          <p>
            Solution content is fetched server-side from leetcode.ca and cached internally.
          </p>
        </div>
      </div>
    </div>
  );
}
