import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { BarChart3 } from 'lucide-react';
import { analyticsApi } from '../api/client';
import ActivityHeatmap from '../components/analytics/ActivityHeatmap';
import TopicStrengthChart from '../components/analytics/TopicStrengthChart';
import DifficultyPieChart from '../components/analytics/DifficultyPieChart';
import StreakCounter from '../components/analytics/StreakCounter';
import ActivityTimeline from '../components/analytics/ActivityTimeline';
import WeakTopicsAlert from '../components/analytics/WeakTopicsAlert';
import MasteryAndRevision from '../components/analytics/MasteryAndRevision';
import { EASE_OUT } from '../components/common/MotionPrimitives';

export default function AnalyticsPage({ onSelectFilterTopic, onSelectProblem }) {
  const [year, setYear] = useState(new Date().getFullYear());

  const { data: heatmapData, isLoading: loadingHeatmap } = useQuery({
    queryKey: ['analytics-heatmap', year],
    queryFn: async () => {
      const res = await analyticsApi.getHeatmap(year);
      return res.data;
    },
  });

  const { data: topicData, isLoading: loadingTopics } = useQuery({
    queryKey: ['analytics-topic-breakdown'],
    queryFn: async () => {
      const res = await analyticsApi.getTopicBreakdown();
      return res.data;
    },
  });

  const { data: streakData, isLoading: loadingStreaks } = useQuery({
    queryKey: ['analytics-streaks'],
    queryFn: async () => {
      const res = await analyticsApi.getStreaks();
      return res.data;
    },
  });

  const { data: difficultyData, isLoading: loadingDifficulty } = useQuery({
    queryKey: ['analytics-difficulty-breakdown'],
    queryFn: async () => {
      const res = await analyticsApi.getDifficultyBreakdown();
      return res.data;
    },
  });

  const { data: timelineData, isLoading: loadingTimeline } = useQuery({
    queryKey: ['analytics-timeline'],
    queryFn: async () => {
      const res = await analyticsApi.getTimeline(90);
      return res.data;
    },
  });

  return (
    <div className="space-y-6 w-full py-6 sm:py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE_OUT }}
        className="pb-6 border-b"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="ds-eyebrow flex items-center gap-2 mb-2">
          <BarChart3 className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
          <span>Performance & Retention Intelligence</span>
        </div>

        <h1
          className="font-display font-bold tracking-tight"
          style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.65rem)', lineHeight: 1.05 }}
        >
          Interview Preparation Analytics
        </h1>

        <p className="text-sm mt-1.5 max-w-[54ch]" style={{ color: 'var(--text-secondary)' }}>
          Daily solving velocity, topic coverage across patterns, and spaced repetition queue metrics.
        </p>
      </motion.div>

      {/* Streaks Row */}
      {loadingStreaks ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="ds-card rounded-xl p-5 h-28 skeleton" />
          ))}
        </div>
      ) : (
        <StreakCounter streaks={streakData} />
      )}

      {/* Weak Topics Diagnostic */}
      <WeakTopicsAlert topicData={topicData} onSelectTopic={onSelectFilterTopic} />

      {/* Year Activity Heatmap */}
      {loadingHeatmap ? (
        <div className="ds-card rounded-xl p-6 h-56 skeleton" />
      ) : (
        <ActivityHeatmap
          heatmapData={heatmapData}
          currentYear={year}
          onYearChange={(newYear) => setYear(newYear)}
        />
      )}

      {/* Asymmetric 1:2 Split: Difficulty Donut + 30-Day Velocity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          {loadingDifficulty ? (
            <div className="ds-card rounded-xl p-6 h-80 skeleton" />
          ) : (
            <DifficultyPieChart difficultyData={difficultyData} />
          )}
        </div>

        <div className="lg:col-span-2">
          {loadingTimeline ? (
            <div className="ds-card rounded-xl p-6 h-80 skeleton" />
          ) : (
            <ActivityTimeline timelineData={timelineData} />
          )}
        </div>
      </div>

      {/* Topic Mastery & Smart Revision Queue */}
      <MasteryAndRevision onSelectTopic={onSelectFilterTopic} onSelectProblem={onSelectProblem} />

      {/* Topic Mastery Progress Bars */}
      {loadingTopics ? (
        <div className="ds-card rounded-xl p-6 h-80 skeleton" />
      ) : (
        <TopicStrengthChart topicData={topicData} onTopicClick={onSelectFilterTopic} />
      )}
    </div>
  );
}
