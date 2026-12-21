// ===== Goals =====
export type GoalStatus = 'pending' | 'progress' | 'completed';

export type GoalCategory =
  | 'spiritual'
  | 'keuangan'
  | 'karier'
  | 'keluarga'
  | 'pendidikan'
  | 'kesehatan'
  | 'travel'
  | 'lainnya';

export interface Goal {
  id: string;
  title: string;
  category: GoalCategory;
  status: GoalStatus;
  /** 0–100 */
  progress: number;
  emoji: string;
  createdAt: string;
  targetDate?: string;
  completedAt?: string;
  notes?: string;
}

// ===== Ibadah =====
export type PrayerId = 'subuh' | 'dzuhur' | 'ashar' | 'maghrib' | 'isya';

export interface Prayer {
  id: PrayerId;
  name: string;
  completed: boolean;
}

export type PracticeCategory =
  | 'shalat'
  | 'quran'
  | 'dzikir'
  | 'sedekah'
  | 'puasa'
  | 'kebaikan'
  | 'custom';

/** Definisi amalan (template) yang muncul setiap hari. */
export interface Practice {
  id: string;
  name: string;
  category: PracticeCategory;
  /** Target angka per hari, mis. 100 (Istighfar 100x). */
  target?: number;
  unit?: string;
  notes?: string;
  createdAt: string;
}

/** Catatan harian untuk satu amalan. */
export interface PracticeLog {
  completed: boolean;
  current: number;
}

export interface DailyWorship {
  /** yyyy-mm-dd */
  date: string;
  prayers: Partial<Record<PrayerId, boolean>>;
  practices: Record<string, PracticeLog>;
  notes?: string;
}

// ===== Doa =====
export type DuaCategory =
  | 'rezeki'
  | 'ketenangan'
  | 'hajat'
  | 'ibadah'
  | 'keluarga'
  | 'quran';

export interface Dua {
  id: string;
  title: string;
  category: DuaCategory;
  arabic: string;
  transliteration: string;
  translation: string;
  source?: string;
  notes?: string;
  favorite: boolean;
  readCount: number;
  target?: number;
  createdAt: string;
}

// ===== Tasbih =====
export interface TasbihState {
  label: string;
  count: number;
  target: number;
  /** Jika menghitung untuk doa tertentu */
  duaId?: string;
  /** total tap per tanggal (yyyy-mm-dd) */
  log: Record<string, number>;
}

// ===== Settings =====
export type ThemeMode = 'light' | 'dark' | 'system';
export type Accent = 'blue' | 'teal' | 'lavender';

export interface Settings {
  name: string;
  mode: ThemeMode;
  accent: Accent;
  language: 'id';
  vibration: boolean;
}

export interface AppData {
  version: number;
  goals: Goal[];
  practices: Practice[];
  worship: Record<string, DailyWorship>;
  duas: Dua[];
  tasbih: TasbihState;
  settings: Settings;
}
