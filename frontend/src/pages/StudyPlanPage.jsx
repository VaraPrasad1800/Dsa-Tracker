import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { CalendarCheck, ArrowLeft } from 'lucide-react';
import { studyPlanApi, progressApi } from '../api/client';
import PlanGeneratorForm from '../components/study_plan/PlanGeneratorForm';
import PlanProgressMetrics from '../components/study_plan/PlanProgressMetrics';
import PlanTimelineCalendar from '../components/study_plan/PlanTimelineCalendar';
import ProblemDetailModal from '../components/problems/ProblemDetailModal';
import { toast } from '../components/common/Toast';
import { EASE_OUT } from '../components/common/MotionPrimitives';

export default function StudyPlanPage({ onSolve }) {
  const queryClient = useQueryClient();
  const [showGenerator, setShowGenerator] = useState(false);
  const [selectedProblem, setSelectedProblem] = useState(null);

  const { data: activePlanData, isLoading } = useQuery({
    queryKey: ['active-study-plan'],
    queryFn: async () => {
      const res = await studyPlanApi.getActive();
      return res.data;
    },
  });

  const generateMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await studyPlanApi.generate(payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['active-study-plan']);
      setShowGenerator(false);
      toast.success('Study plan generated');
    },
    onError: (err) => {
      toast.error(err?.response?.data?.detail || 'Failed to generate study plan');
    },
  });

  const deactivateMutation = useMutation({
    mutationFn: async (planId) => {
      return await studyPlanApi.deactivate(planId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['active-study-plan']);
      toast('Study plan archived');
    },
  });

  const updateProgressMutation = useMutation({
    mutationFn: async (payload) => {
      return await progressApi.saveProgress(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['active-study-plan']);
      queryClient.invalidateQueries(['problems']);
      queryClient.invalidateQueries(['due-today']);
      setSelectedProblem(null);
      toast.success('Progress saved');
    },
  });

  const activePlan = activePlanData?.active_plan;
  const progress = activePlanData?.progress;

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto py-16">
        <div className="ds-card rounded-2xl p-12 max-w-md mx-auto space-y-4 skeleton">
          <div className="h-10 w-10 mx-auto rounded-full skeleton" />
          <div className="h-4 w-48 mx-auto rounded skeleton" />
        </div>
      </div>
    );
  }

  return (
    <div className="py-6 sm:py-8 space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE_OUT }}
        className="pb-6 border-b"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="ds-eyebrow flex items-center gap-2 mb-2">
          <CalendarCheck className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
          <span>Deterministic Curriculum Planner</span>
        </div>

        <h1
          className="font-display font-bold tracking-tight"
          style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.65rem)', lineHeight: 1.05 }}
        >
          Study Plan Engine
        </h1>

        <p className="text-sm mt-1.5 max-w-[54ch]" style={{ color: 'var(--text-secondary)' }}>
          Daily problem schedules calibrated to your target interview deadline and weekly solve capacity.
        </p>
      </motion.div>

      {activePlan && !showGenerator ? (
        <div className="space-y-6">
          <PlanProgressMetrics
            progress={progress}
            plan={activePlan}
            onDeactivate={() => deactivateMutation.mutate(activePlan.id)}
            onRegenerate={() => setShowGenerator(true)}
          />

          <PlanTimelineCalendar
            planDays={activePlan.days || []}
            onSelectProblem={(prob) => setSelectedProblem(prob)}
          />
        </div>
      ) : (
        <div>
          {activePlan && (
            <div className="max-w-2xl mx-auto mb-4">
              <button
                type="button"
                onClick={() => setShowGenerator(false)}
                className="btn-secondary text-xs px-3 py-1.5"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back to active plan
              </button>
            </div>
          )}

          <PlanGeneratorForm
            onGenerate={(data) => generateMutation.mutate(data)}
            loading={generateMutation.isPending}
          />
        </div>
      )}

      {selectedProblem && (
        <ProblemDetailModal
          problem={selectedProblem}
          onClose={() => setSelectedProblem(null)}
          onSaveProgress={(data) => updateProgressMutation.mutate(data)}
          onSolve={onSolve}
        />
      )}
    </div>
  );
}
