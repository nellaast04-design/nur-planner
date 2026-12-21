import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useAppStore } from '../store/appStore';
import { dayStats } from '../utils/calculations';

/** Data ibadah untuk satu tanggal beserta actions-nya. */
export function useWorship(date: string) {
  const day = useAppStore((s) => s.worship[date]);
  const practices = useAppStore((s) => s.practices);
  const actions = useAppStore(
    useShallow((s) => ({
      togglePrayer: s.togglePrayer,
      togglePractice: s.togglePractice,
      setPracticeCount: s.setPracticeCount,
      setDayNotes: s.setDayNotes,
      addPractice: s.addPractice,
      updatePractice: s.updatePractice,
      deletePractice: s.deletePractice,
    })),
  );
  const stats = useMemo(() => dayStats(day, practices), [day, practices]);
  return { day, practices, stats, ...actions };
}

export function useWorshipHistory() {
  const worship = useAppStore((s) => s.worship);
  const practices = useAppStore((s) => s.practices);
  return { worship, practices };
}
