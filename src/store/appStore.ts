import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type {
  AppData,
  BacaanState,
  DzikirTime,
  DailyWorship,
  Dua,
  Goal,
  GoalStatus,
  Practice,
  PrayerId,
  PrayerSettings,
  Settings,
  TasbihState,
} from '../types';
import { DATA_VERSION, createDefaultBacaan, createDefaultData, normalizePrayerSettings } from '../data/defaults';
import { migrateDuas } from '../data/defaultDuas';
import { STORAGE_KEY, uid } from '../utils/storage';
import { clamp } from '../utils/calculations';
import { todayKey } from '../utils/date';

export type GoalInput = Pick<Goal, 'title' | 'category' | 'emoji' | 'status' | 'progress'> &
  Partial<Pick<Goal, 'targetDate' | 'notes'>>;
export type PracticeInput = Pick<Practice, 'name' | 'category'> & Partial<Pick<Practice, 'target' | 'unit' | 'notes'>>;
export type DuaInput = Omit<Dua, 'id' | 'createdAt' | 'readCount'>;

interface Actions {
  // goals
  addGoal: (input: GoalInput) => Goal;
  updateGoal: (id: string, patch: Partial<GoalInput>) => void;
  setGoalStatus: (id: string, status: GoalStatus) => void;
  deleteGoal: (id: string) => void;
  moveGoal: (activeId: string, overId: string) => void;
  // practices
  addPractice: (input: PracticeInput) => void;
  updatePractice: (id: string, patch: Partial<PracticeInput>) => void;
  deletePractice: (id: string) => void;
  // daily worship
  togglePrayer: (date: string, id: PrayerId) => boolean;
  togglePractice: (date: string, id: string) => boolean;
  setPracticeCount: (date: string, id: string, value: number) => boolean;
  setDayNotes: (date: string, notes: string) => void;
  // duas
  addDua: (input: DuaInput) => void;
  updateDua: (id: string, patch: Partial<DuaInput>) => void;
  deleteDua: (id: string) => void;
  toggleFavorite: (id: string) => boolean;
  readDua: (id: string, n?: number) => void;
  // tasbih
  setTasbih: (patch: Partial<Omit<TasbihState, 'log'>>) => void;
  tasbihTap: () => number;
  tasbihUndo: () => void;
  tasbihReset: () => void;
  // bacaan (dzikir & Al-Waqi'ah)
  setDzikirCount: (date: string, time: DzikirTime, id: string, value: number) => void;
  resetDzikir: (date: string, time: DzikirTime) => void;
  setWaqiahLast: (ayat: number) => void;
  setWaqiahDone: (date: string, done: boolean) => void;
  // settings & data
  updateSettings: (patch: Partial<Settings>) => void;
  updatePrayerSettings: (patch: Partial<PrayerSettings>) => void;
  replaceAll: (data: AppData) => void;
  resetAll: (withDemo: boolean) => void;
}

export type AppState = AppData & Actions;

export function normalizeBacaan(raw?: Partial<BacaanState>): BacaanState {
  const d = createDefaultBacaan();
  if (!raw || typeof raw !== 'object') return d;
  return {
    dzikir: raw.dzikir && typeof raw.dzikir === 'object' ? raw.dzikir : d.dzikir,
    waqiahLast: Number.isFinite(raw.waqiahLast) ? Number(raw.waqiahLast) : 0,
    waqiahDone: raw.waqiahDone && typeof raw.waqiahDone === 'object' ? raw.waqiahDone : d.waqiahDone,
  };
}

const emptyDay = (date: string): DailyWorship => ({ date, prayers: {}, practices: {} });

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => {
      /** helper: ubah data satu hari */
      const patchDay = (date: string, fn: (d: DailyWorship) => DailyWorship) =>
        set((s) => ({ worship: { ...s.worship, [date]: fn(s.worship[date] ?? emptyDay(date)) } }));

      return {
        ...createDefaultData(true),

        // ===== Goals =====
        addGoal: (input) => {
          const now = new Date().toISOString();
          const goal: Goal = {
            id: uid('goal'),
            createdAt: now,
            ...input,
            progress: input.status === 'completed' ? 100 : clamp(input.progress),
            completedAt: input.status === 'completed' ? now : undefined,
          };
          set((s) => ({ goals: [goal, ...s.goals] }));
          return goal;
        },
        updateGoal: (id, patch) =>
          set((s) => ({
            goals: s.goals.map((g) => {
              if (g.id !== id) return g;
              const next = { ...g, ...patch };
              // Sinkronkan status ↔ progress
              if (patch.progress !== undefined && patch.status === undefined) {
                if (next.progress >= 100) next.status = 'completed';
                else if (next.progress > 0) next.status = 'progress';
                else if (g.status === 'completed') next.status = 'pending';
              }
              if (next.status === 'completed') {
                next.progress = 100;
                next.completedAt = g.completedAt ?? new Date().toISOString();
              } else {
                next.completedAt = undefined;
                if (next.progress >= 100) next.progress = 90;
              }
              next.progress = clamp(next.progress);
              return next;
            }),
          })),
        setGoalStatus: (id, status) =>
          set((s) => ({
            goals: s.goals.map((g) => {
              if (g.id !== id) return g;
              if (status === 'completed')
                return { ...g, status, progress: 100, completedAt: g.completedAt ?? new Date().toISOString() };
              let progress = g.progress;
              if (status === 'pending' && progress >= 100) progress = 0;
              if (status === 'progress' && (progress >= 100 || progress === 0)) progress = progress === 0 ? 10 : 90;
              return { ...g, status, progress, completedAt: undefined };
            }),
          })),
        deleteGoal: (id) => set((s) => ({ goals: s.goals.filter((g) => g.id !== id) })),
        moveGoal: (activeId, overId) =>
          set((s) => {
            const from = s.goals.findIndex((g) => g.id === activeId);
            const to = s.goals.findIndex((g) => g.id === overId);
            if (from < 0 || to < 0 || from === to) return s;
            const goals = [...s.goals];
            const [item] = goals.splice(from, 1);
            goals.splice(to, 0, item);
            return { goals };
          }),

        // ===== Practices =====
        addPractice: (input) =>
          set((s) => ({
            practices: [...s.practices, { id: uid('pr'), createdAt: new Date().toISOString(), ...input }],
          })),
        updatePractice: (id, patch) =>
          set((s) => ({ practices: s.practices.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
        deletePractice: (id) => set((s) => ({ practices: s.practices.filter((p) => p.id !== id) })),

        // ===== Worship =====
        togglePrayer: (date, id) => {
          const next = !get().worship[date]?.prayers[id];
          patchDay(date, (d) => ({ ...d, prayers: { ...d.prayers, [id]: next } }));
          return next;
        },
        togglePractice: (date, id) => {
          const practice = get().practices.find((p) => p.id === id);
          const next = !get().worship[date]?.practices[id]?.completed;
          patchDay(date, (d) => ({
            ...d,
            practices: {
              ...d.practices,
              [id]: { completed: next, current: next ? practice?.target ?? 0 : 0 },
            },
          }));
          return next;
        },
        setPracticeCount: (date, id, value) => {
          const practice = get().practices.find((p) => p.id === id);
          const target = practice?.target ?? 0;
          const current = Math.max(0, Math.round(value));
          const completed = target > 0 && current >= target;
          patchDay(date, (d) => ({ ...d, practices: { ...d.practices, [id]: { completed, current } } }));
          return completed;
        },
        setDayNotes: (date, notes) => patchDay(date, (d) => ({ ...d, notes })),

        // ===== Duas =====
        addDua: (input) =>
          set((s) => ({
            duas: [{ ...input, id: uid('dua'), readCount: 0, createdAt: new Date().toISOString() }, ...s.duas],
          })),
        updateDua: (id, patch) => set((s) => ({ duas: s.duas.map((d) => (d.id === id ? { ...d, ...patch } : d)) })),
        deleteDua: (id) =>
          set((s) => ({
            duas: s.duas.filter((d) => d.id !== id),
            tasbih: s.tasbih.duaId === id ? { ...s.tasbih, duaId: undefined } : s.tasbih,
          })),
        toggleFavorite: (id) => {
          const next = !get().duas.find((d) => d.id === id)?.favorite;
          set((s) => ({ duas: s.duas.map((d) => (d.id === id ? { ...d, favorite: next } : d)) }));
          return next;
        },
        readDua: (id, n = 1) =>
          set((s) => ({
            duas: s.duas.map((d) => (d.id === id ? { ...d, readCount: Math.max(0, d.readCount + n) } : d)),
          })),

        // ===== Tasbih =====
        setTasbih: (patch) => set((s) => ({ tasbih: { ...s.tasbih, ...patch } })),
        tasbihTap: () => {
          const { tasbih } = get();
          const count = tasbih.count + 1;
          const day = todayKey();
          set((s) => ({
            tasbih: { ...s.tasbih, count, log: { ...s.tasbih.log, [day]: (s.tasbih.log[day] ?? 0) + 1 } },
          }));
          if (tasbih.duaId) get().readDua(tasbih.duaId, 1);
          return count;
        },
        tasbihUndo: () => {
          const { tasbih } = get();
          if (tasbih.count <= 0) return;
          const day = todayKey();
          set((s) => ({
            tasbih: {
              ...s.tasbih,
              count: s.tasbih.count - 1,
              log: { ...s.tasbih.log, [day]: Math.max(0, (s.tasbih.log[day] ?? 0) - 1) },
            },
          }));
          if (tasbih.duaId) get().readDua(tasbih.duaId, -1);
        },
        tasbihReset: () => set((s) => ({ tasbih: { ...s.tasbih, count: 0 } })),

        // ===== Bacaan =====
        setDzikirCount: (date, time, id, value) =>
          set((s) => {
            const day = s.bacaan.dzikir[date] ?? {};
            const session = { ...(day[time] ?? {}), [id]: Math.max(0, value) };
            return { bacaan: { ...s.bacaan, dzikir: { ...s.bacaan.dzikir, [date]: { ...day, [time]: session } } } };
          }),
        resetDzikir: (date, time) =>
          set((s) => {
            const day = { ...(s.bacaan.dzikir[date] ?? {}) };
            delete day[time];
            return { bacaan: { ...s.bacaan, dzikir: { ...s.bacaan.dzikir, [date]: day } } };
          }),
        setWaqiahLast: (ayat) => set((s) => ({ bacaan: { ...s.bacaan, waqiahLast: ayat } })),
        setWaqiahDone: (date, done) =>
          set((s) => {
            const waqiahDone = { ...s.bacaan.waqiahDone };
            if (done) waqiahDone[date] = true;
            else delete waqiahDone[date];
            return { bacaan: { ...s.bacaan, waqiahDone } };
          }),

        // ===== Settings & data =====
        updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
        updatePrayerSettings: (patch) =>
          set((s) => ({ settings: { ...s.settings, prayer: { ...s.settings.prayer, ...patch } } })),
        replaceAll: (data) => set(() => ({ ...data, bacaan: normalizeBacaan(data.bacaan) })),
        resetAll: (withDemo) =>
          set((s) => {
            const fresh = createDefaultData(withDemo);
            // Pertahankan preferensi tampilan
            return { ...fresh, settings: { ...fresh.settings, ...s.settings } };
          }),
      };
    },
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // Gabung dalam (deep) agar field baru di settings tetap ada untuk data lama
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<AppData>;
        return {
          ...current,
          ...p,
          ...(p.duas ? { duas: migrateDuas(p.duas, p.version ?? 1) } : {}),
          version: DATA_VERSION,
          bacaan: normalizeBacaan(p.bacaan),
          settings: {
            ...current.settings,
            ...(p.settings ?? {}),
            prayer: normalizePrayerSettings(p.settings?.prayer),
          },
        };
      },
      partialize: (s): AppData => ({
        version: s.version,
        goals: s.goals,
        practices: s.practices,
        worship: s.worship,
        duas: s.duas,
        tasbih: s.tasbih,
        bacaan: s.bacaan,
        settings: s.settings,
      }),
    },
  ),
);

/** Snapshot data murni (tanpa actions) untuk export. */
export function getAppData(): AppData {
  const s = useAppStore.getState();
  return {
    version: s.version,
    goals: s.goals,
    practices: s.practices,
    worship: s.worship,
    duas: s.duas,
    tasbih: s.tasbih,
    bacaan: s.bacaan,
    settings: s.settings,
  };
}
