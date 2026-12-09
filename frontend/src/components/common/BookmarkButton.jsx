import React, { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Star } from 'lucide-react';
import { bookmarksApi } from '../../api/client';

export default function BookmarkButton({ problemId, bookmarked = false, className = '' }) {
  const queryClient = useQueryClient();
  const [isBookmarked, setIsBookmarked] = useState(bookmarked);

  useEffect(() => {
    setIsBookmarked(bookmarked);
  }, [bookmarked]);

  const toggleMutation = useMutation({
    mutationFn: () => bookmarksApi.toggle(problemId),
    onMutate: () => {
      setIsBookmarked((prev) => !prev);
    },
    onError: () => {
      setIsBookmarked((prev) => !prev);
    },
    onSuccess: (res) => {
      setIsBookmarked(res.data.bookmarked);
      queryClient.invalidateQueries(['problems']);
      queryClient.invalidateQueries(['company-problems']);
      queryClient.invalidateQueries(['bookmarks']);
    },
  });

  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        toggleMutation.mutate();
      }}
      className={`transition-transform active:scale-90 cursor-pointer ${className}`}
      title={isBookmarked ? 'Remove bookmark' : 'Bookmark this problem'}
      aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark problem'}
    >
      <Star
        className="h-3.5 w-3.5 transition-colors"
        style={{
          color: isBookmarked ? 'var(--warning)' : 'var(--text-muted)',
          fill: isBookmarked ? 'var(--warning)' : 'transparent',
        }}
      />
    </button>
  );
}
