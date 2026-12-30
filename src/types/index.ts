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

// ===== Jadwal sholat =====
export type TimeKey = 'imsak' | 'subuh' | 'terbit' | 'dzuhur' | 'ashar' | 'maghrib' | 'isya';

export interface PrayerLocation {
  id: string;
  name: string;
  region: string;
  lat: number;
  lng: number;
  /** IANA timezone, mis. Asia/Jakarta */
  tz: string;
}

export interface PrayerSettings {
  /** lokasi aktif */
  locationId: string;
  /** lokasi favorit yang tampil sebagai pilihan cepat */
  savedIds: string[];
  /** lokasi dari GPS */
  gps?: PrayerLocation;
  /** koreksi menit per waktu (ihtiyat) */
  adjustments: Record<TimeKey, number>;
  /** menit sebelum Subuh untuk Imsak */
  imsakOffset: number;
  /** notifikasi saat aplikasi terbuka */
  notify: boolean;
  /** menit sebelum waktu sholat untuk notifikasi (0 = tepat waktu) */
  notifyBefore: number;
  /** menit sebelum waktu sholat untuk alarm kalender */
  calendarBefore: number;
}

export interface Settings {
  name: string;
  mode: ThemeMode;
  accent: Accent;
  language: 'id';
  vibration: boolean;
  prayer: PrayerSettings;
}

export type DzikirTime = 'pagi' | 'petang';

export interface Dzikir {
  id: string;
  title: string;
  /** both = dibaca pagi & petang */
  time: 'both' | DzikirTime;
  count: number;
  arabic: string;
  latin: string;
  translation: string;
  source: string;
}

export interface BacaanState {
  /** hitungan per tanggal → sesi → id dzikir */
  dzikir: Record<string, Partial<Record<DzikirTime, Record<string, number>>>>;
  /** ayat Al-Waqi'ah terakhir dibaca (0 = belum) */
  waqiahLast: number;
  /** tanggal-tanggal Al-Waqi'ah selesai dibaca */
  waqiahDone: Record<string, boolean>;
}

export interface AppData {
  version: number;
  goals: Goal[];
  practices: Practice[];
  worship: Record<string, DailyWorship>;
  duas: Dua[];
  tasbih: TasbihState;
  bacaan: BacaanState;
  settings: Settings;
}
