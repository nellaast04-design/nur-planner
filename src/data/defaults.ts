import type { AppData, BacaanState, DailyWorship, Goal, Practice, PrayerId, PrayerSettings } from '../types';
import { DEFAULT_SAVED_LOCATIONS } from './locations';
import { DEFAULT_ADJUSTMENTS } from '../utils/prayerTimes';
import { createDefaultDuas } from './defaultDuas';
import { PRAYERS } from './constants';
import { addDays, todayKey } from '../utils/date';

export const DATA_VERSION = 1;

export function createDefaultGoals(now = new Date()): Goal[] {
  const iso = now.toISOString();
  const daysAgo = (n: number) => new Date(now.getTime() - n * 86400000).toISOString();
  const g = (
    id: string,
    title: string,
    category: Goal['category'],
    emoji: string,
    status: Goal['status'],
    progress: number,
    completedAt?: string,
    notes?: string,
  ): Goal => ({ id, title, category, emoji, status, progress, createdAt: iso, completedAt, notes });

  return [
    g('goal-umroh', 'Umroh', 'spiritual', '🕋', 'completed', 100, daysAgo(120), 'Bersama keluarga, Alhamdulillah 🤍'),
    g('goal-income', 'Income 2 Digit Halal & Berkah', 'keuangan', '💰', 'completed', 100, daysAgo(80)),
    g('goal-ipad', 'Beli iPad', 'pendidikan', '💻', 'completed', 100, daysAgo(60)),
    g('goal-iphone', 'Upgrade iPhone', 'lainnya', '📱', 'completed', 100, daysAgo(45)),
    g('goal-rumah', 'Beli Rumah Cash', 'keuangan', '🏡', 'progress', 35, undefined, 'Tabungan rutin tiap gajian'),
    g('goal-mobil', 'Beli Mobil', 'keuangan', '🚗', 'pending', 0),
    g('goal-singapura', 'Trip Singapura', 'travel', '✈️', 'progress', 60),
    g('goal-bromo', 'Trip Bromo', 'travel', '⛰️', 'completed', 100, daysAgo(30)),
    g('goal-khatam', "Khatam Al-Qur'an", 'spiritual', '📖', 'completed', 100, daysAgo(14)),
    g('goal-sedekah', 'Rutin Sedekah Subuh', 'spiritual', '💝', 'completed', 100, daysAgo(5)),
  ];
}

export function createDefaultPractices(now = new Date().toISOString()): Practice[] {
  const p = (id: string, name: string, category: Practice['category'], target?: number, unit?: string): Practice => ({
    id, name, category, target, unit, createdAt: now,
  });
  return [
    p('pr-tahajud', 'Tahajud', 'shalat'),
    p('pr-dhuha', 'Dhuha', 'shalat'),
    p('pr-tilawah', "Tilawah Al-Qur'an", 'quran', 2, 'halaman'),
    p('pr-istighfar', 'Istighfar 100x', 'dzikir', 100, 'x'),
    p('pr-shalawat', 'Shalawat 100x', 'dzikir', 100, 'x'),
    p('pr-dzikir', 'Dzikir Pagi & Petang', 'dzikir'),
  ];
}

/** Pseudo-random deterministik agar data contoh selalu sama. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/** Riwayat contoh ~3 minggu terakhir agar kalender riwayat tidak kosong. */
export function createDemoWorship(practices: Practice[]): Record<string, DailyWorship> {
  const rand = seeded(42);
  const today = todayKey();
  const out: Record<string, DailyWorship> = {};
  for (let i = 1; i <= 20; i++) {
    const date = addDays(today, -i);
    const skipDay = rand() < 0.1;
    if (skipDay) continue;
    const quality = rand();
    const prayers: Partial<Record<PrayerId, boolean>> = {};
    PRAYERS.forEach((pr) => {
      prayers[pr.id] = rand() < 0.55 + quality * 0.45;
    });
    const logs: DailyWorship['practices'] = {};
    practices.forEach((pr) => {
      const done = rand() < 0.25 + quality * 0.6;
      logs[pr.id] = { completed: done, current: done ? pr.target ?? 0 : Math.floor((pr.target ?? 0) * rand() * 0.6) };
    });
    out[date] = { date, prayers, practices: logs };
  }
  return out;
}

export function createDefaultPrayerSettings(): PrayerSettings {
  return {
    locationId: DEFAULT_SAVED_LOCATIONS[0],
    savedIds: [...DEFAULT_SAVED_LOCATIONS],
    adjustments: { ...DEFAULT_ADJUSTMENTS },
    imsakOffset: 10,
    notify: false,
    notifyBefore: 10,
    calendarBefore: 10,
  };
}

/** Lengkapi pengaturan jadwal sholat dari data lama/backup yang belum punya field baru. */
export function normalizePrayerSettings(raw: unknown): PrayerSettings {
  const base = createDefaultPrayerSettings();
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Partial<PrayerSettings>;
  return {
    ...base,
    ...r,
    savedIds: Array.isArray(r.savedIds) ? r.savedIds : base.savedIds,
    adjustments: { ...base.adjustments, ...(r.adjustments ?? {}) },
  };
}

export function createDefaultBacaan(): BacaanState {
  return { dzikir: {}, waqiahLast: 0, waqiahDone: {} };
}

export function createDefaultData(withDemo = true): AppData {
  const practices = createDefaultPractices();
  return {
    version: DATA_VERSION,
    goals: withDemo ? createDefaultGoals() : [],
    practices,
    worship: withDemo ? createDemoWorship(practices) : {},
    duas: createDefaultDuas(),
    tasbih: { label: 'Subhanallah', count: 0, target: 33, log: {} },
    bacaan: createDefaultBacaan(),
    settings: {
      name: '',
      mode: 'light',
      accent: 'blue',
      language: 'id',
      vibration: true,
      prayer: createDefaultPrayerSettings(),
    },
  };
}
