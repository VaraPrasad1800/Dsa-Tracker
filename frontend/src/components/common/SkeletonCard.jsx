import React from 'react';

export function Skeleton({ className = '', rounded = 'md', style }) {
  const radii = {
    sm: 'rounded',
    md: 'rounded-md',
    lg: 'rounded-lg',
    xl: 'rounded-xl',
    '2xl': 'rounded-2xl',
    full: 'rounded-full',
  };
  return (
    <div
      className={`skeleton ${radii[rounded] ?? 'rounded-md'} ${className}`}
      style={style}
      aria-hidden="true"
    />
  );
}

export function StatCardSkeleton() {
  return (
    <div className="ds-card rounded-xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <Skeleton className="h-3 w-24" rounded="full" />
        <Skeleton className="h-5 w-5" rounded="full" />
      </div>
      <Skeleton className="h-8 w-16" rounded="lg" />
      <Skeleton className="h-2 w-full" rounded="full" />
    </div>
  );
}

export function ProblemCardSkeleton() {
  return (
    <div className="ds-card rounded-xl p-5 space-y-3">
      <div className="flex items-center justify-between">
        <Skeleton className="h-5 w-16" rounded="full" />
        <Skeleton className="h-4 w-4" rounded="full" />
      </div>
      <Skeleton className="h-4 w-4/5" rounded="md" />
      <Skeleton className="h-3 w-3/5" rounded="md" />
      <div className="flex gap-1.5 pt-1">
        <Skeleton className="h-5 w-14" rounded="full" />
        <Skeleton className="h-5 w-20" rounded="full" />
        <Skeleton className="h-5 w-12" rounded="full" />
      </div>
      <div className="pt-3 border-t flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
        <Skeleton className="h-4 w-20" rounded="md" />
        <div className="flex gap-1.5">
          <Skeleton className="h-7 w-7" rounded="lg" />
          <Skeleton className="h-7 w-7" rounded="lg" />
        </div>
      </div>
    </div>
  );
}

export function ProblemCardGridSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <ProblemCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function TableRowSkeleton({ columns = 7 }) {
  return (
    <tr>
      {Array.from({ length: columns }).map((_, i) => (
        <td key={i} className="py-3 px-4">
          <Skeleton className={`h-4 ${i === 0 ? 'w-36' : i === 1 ? 'w-14' : 'w-20'}`} rounded="md" />
        </td>
      ))}
    </tr>
  );
}

const CHART_BAR_HEIGHTS = [35, 62, 48, 78, 54, 86, 42, 68, 90, 58, 74, 46];

export function ChartSkeleton({ height = 'h-48' }) {
  return (
    <div className={`ds-card rounded-xl p-5 ${height} flex flex-col gap-3`}>
      <div className="flex items-center gap-2">
        <Skeleton className="h-4 w-4" rounded="full" />
        <Skeleton className="h-4 w-32" rounded="md" />
      </div>
      <div className="flex-1 flex items-end gap-1.5 pt-4">
        {CHART_BAR_HEIGHTS.map((pct, i) => (
          <Skeleton
            key={i}
            className="flex-1"
            style={{ height: `${pct}%` }}
            rounded="sm"
          />
        ))}
      </div>
    </div>
  );
}

export default Skeleton;
