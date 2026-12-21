import type { DailyWorship, Goal, Practice } from '../types';
import { PRAYERS } from '../data/constants';
import { addDays, startOfWeek } from './date';

export const clamp = (n: number, min = 0, max = 100) => Math.min(max, Math.max(min, n));
export const pct = (done: number, total: number) => (total === 0 ? 0 : Math.round((done / total) * 100));

export interface DayStats {
  prayerDone: number;
  prayerTotal: number;
  practiceDone: number;
  practiceTotal: number;
  percent: number;
  hasData: boolean;
}

export function dayStats(day: DailyWorship | undefined, practices: Practice[]): DayStats {
  const prayerDone = PRAYERS.filter((p) => day?.prayers[p.id]).length;
  const practiceDone = practices.filter((p) => day?.practices[p.id]?.completed).length;
  const prayerTotal = PRAYERS.length;
  const practiceTotal = practices.length;
  const hasData =
    !!day && (prayerDone > 0 || Object.values(day.practices).some((l) => l.completed || l.current > 0) || !!day.notes);
  return {
    prayerDone,
    prayerTotal,
    practiceDone,
    practiceTotal,
    percent: pct(prayerDone + practiceDone, prayerTotal + practiceTotal),
    hasData,
  };
}

export type DayLevel = 'good' | 'partial' | 'low' | 'none';

export function dayLevel(stats: DayStats): DayLevel {
  if (!stats.hasData) return 'none';
  if (stats.percent >= 75) return 'good';
  if (stats.percent >= 40) return 'partial';
  return 'low';
}

/** Rata-rata persentase ibadah dari Senin s/d hari ini (hari tanpa data dihitung 0%). */
export function weekAverage(worship: Record<string, DailyWorship>, practices: Practice[], today: string): number {
  const start = startOfWeek(today);
  const values: number[] = [];
  for (let k = start; k <= today; k = addDays(k, 1)) {
    values.push(dayStats(worship[k], practices).percent);
  }
  return values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : 0;
}

/** Persentase N hari terakhir (lama → baru) untuk grafik mini. */
export function lastDays(
  worship: Record<string, DailyWorship>,
  practices: Practice[],
  today: string,
  n = 7,
): { date: string; percent: number }[] {
  return Array.from({ length: n }, (_, i) => {
    const date = addDays(today, i - (n - 1));
    return { date, percent: dayStats(worship[date], practices).percent };
  });
}

/** Jumlah hari berturut-turut (sampai kemarin/hari ini) dengan 5 waktu lengkap. */
export function prayerStreak(worship: Record<string, DailyWorship>, today: string): number {
  const full = (k: string) => PRAYERS.every((p) => worship[k]?.prayers[p.id]);
  let streak = full(today) ? 1 : 0;
  let k = addDays(today, -1);
  while (full(k)) {
    streak++;
    k = addDays(k, -1);
  }
  return streak;
}

export function goalStats(goals: Goal[]) {
  const completed = goals.filter((g) => g.status === 'completed').length;
  const inProgress = goals.filter((g) => g.status === 'progress').length;
  return { total: goals.length, completed, inProgress, percent: pct(completed, goals.length) };
}
