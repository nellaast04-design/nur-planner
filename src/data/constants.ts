import type { DuaCategory, GoalCategory, GoalStatus, PracticeCategory, PrayerId } from '../types';

export const APP_NAME = 'Nur Planner';
export const TAGLINE = 'Plan your goals. Track your ibadah. Keep your heart close to Allah.';

export const PRAYERS: { id: PrayerId; name: string; time: string }[] = [
  { id: 'subuh', name: 'Sholat Subuh', time: 'Fajar' },
  { id: 'dzuhur', name: 'Sholat Dzuhur', time: 'Siang' },
  { id: 'ashar', name: 'Sholat Ashar', time: 'Sore' },
  { id: 'maghrib', name: 'Sholat Maghrib', time: 'Senja' },
  { id: 'isya', name: 'Sholat Isya', time: 'Malam' },
];

export const GOAL_CATEGORIES: Record<GoalCategory, { label: string; emoji: string }> = {
  spiritual: { label: 'Spiritual', emoji: '🕋' },
  keuangan: { label: 'Keuangan', emoji: '💰' },
  karier: { label: 'Karier', emoji: '💼' },
  keluarga: { label: 'Keluarga', emoji: '🏡' },
  pendidikan: { label: 'Pendidikan', emoji: '📚' },
  kesehatan: { label: 'Kesehatan', emoji: '🌿' },
  travel: { label: 'Travel', emoji: '✈️' },
  lainnya: { label: 'Lainnya', emoji: '✨' },
};

export const GOAL_STATUS: Record<GoalStatus, { label: string; tone: 'muted' | 'warning' | 'success' }> = {
  pending: { label: 'Belum', tone: 'muted' },
  progress: { label: 'Dalam Proses', tone: 'warning' },
  completed: { label: 'Terkabul', tone: 'success' },
};

export const GOAL_EMOJIS = ['🤲', '🕋', '🏡', '🚗', '✈️', '💰', '📱', '💻', '📚', '💍', '👶', '🌿', '🎓', '⛰️', '🕌', '✨'];

export const PRACTICE_CATEGORIES: Record<PracticeCategory, { label: string; emoji: string }> = {
  shalat: { label: 'Shalat', emoji: '🕌' },
  quran: { label: "Qur'an", emoji: '📖' },
  dzikir: { label: 'Dzikir', emoji: '📿' },
  sedekah: { label: 'Sedekah', emoji: '💝' },
  puasa: { label: 'Puasa', emoji: '🌙' },
  kebaikan: { label: 'Kebaikan', emoji: '🌱' },
  custom: { label: 'Custom', emoji: '✨' },
};

export const DUA_CATEGORIES: Record<DuaCategory, { label: string; emoji: string }> = {
  rezeki: { label: 'Rezeki', emoji: '💰' },
  ketenangan: { label: 'Ketenangan', emoji: '🌿' },
  hajat: { label: 'Hajat', emoji: '🤲' },
  ibadah: { label: 'Ibadah', emoji: '🕌' },
  keluarga: { label: 'Keluarga', emoji: '❤️' },
  quran: { label: "Qur'an", emoji: '📚' },
};

export const DZIKIR_PRESETS = [
  { label: 'Subhanallah', arabic: 'سُبْحَانَ اللّٰهِ', target: 33 },
  { label: 'Alhamdulillah', arabic: 'اَلْحَمْدُ لِلّٰهِ', target: 33 },
  { label: 'Allahu Akbar', arabic: 'اَللّٰهُ أَكْبَرُ', target: 33 },
  { label: 'Astaghfirullah', arabic: 'أَسْتَغْفِرُ اللّٰهَ', target: 100 },
  { label: 'Laa ilaaha illallah', arabic: 'لَا إِلٰهَ إِلَّا اللّٰهُ', target: 100 },
  { label: 'Shalawat', arabic: 'اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ', target: 100 },
];

export const TASBIH_TARGETS = [33, 99, 100, 1000];
