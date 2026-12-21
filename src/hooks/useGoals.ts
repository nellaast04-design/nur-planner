import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useAppStore } from '../store/appStore';
import { goalStats } from '../utils/calculations';

export function useGoals() {
  const goals = useAppStore((s) => s.goals);
  const actions = useAppStore(
    useShallow((s) => ({
      addGoal: s.addGoal,
      updateGoal: s.updateGoal,
      setGoalStatus: s.setGoalStatus,
      deleteGoal: s.deleteGoal,
      moveGoal: s.moveGoal,
    })),
  );
  const stats = useMemo(() => goalStats(goals), [goals]);
  return { goals, stats, ...actions };
}
