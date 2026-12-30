import type { AppData } from '../types';
import { DATA_VERSION, createDefaultData, normalizePrayerSettings } from '../data/defaults';
import { migrateDuas } from '../data/defaultDuas';

export const STORAGE_KEY = 'nur-planner:data';

export const uid = (prefix = 'id') =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

/** Unduh teks sebagai file. */
export function downloadFile(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/** Unduh data aplikasi sebagai file JSON. */
export function exportJson(data: AppData): void {
  const stamp = new Date().toISOString().slice(0, 10);
  downloadFile(
    `nur-planner-backup-${stamp}.json`,
    JSON.stringify({ app: 'nur-planner', exportedAt: new Date().toISOString(), data }, null, 2),
    'application/json',
  );
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/**
 * Validasi & normalisasi file import. Mendukung format backup
 * ({ app, data }) maupun objek AppData langsung.
 */
export function parseImport(text: string): AppData {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error('File bukan JSON yang valid.');
  }
  const candidate = isObj(raw) && isObj(raw.data) ? raw.data : raw;
  if (!isObj(candidate)) throw new Error('Format data tidak dikenali.');

  const base = createDefaultData(false);
  const arr = <T>(v: unknown, fallback: T[]): T[] => (Array.isArray(v) ? (v as T[]) : fallback);

  if (!Array.isArray(candidate.goals) && !Array.isArray(candidate.duas) && !isObj(candidate.worship)) {
    throw new Error('File ini bukan backup Nur Planner.');
  }

  return {
    version: DATA_VERSION,
    goals: arr(candidate.goals, base.goals),
    practices: arr(candidate.practices, base.practices),
    worship: isObj(candidate.worship) ? (candidate.worship as AppData['worship']) : {},
    duas: Array.isArray(candidate.duas)
      ? migrateDuas(candidate.duas as AppData['duas'], typeof candidate.version === 'number' ? candidate.version : 1)
      : base.duas,
    tasbih: isObj(candidate.tasbih) ? { ...base.tasbih, ...(candidate.tasbih as object) } : base.tasbih,
    bacaan: isObj(candidate.bacaan) ? { ...base.bacaan, ...(candidate.bacaan as object) } : base.bacaan,
    settings: isObj(candidate.settings)
      ? {
          ...base.settings,
          ...(candidate.settings as object),
          prayer: normalizePrayerSettings((candidate.settings as Record<string, unknown>).prayer),
        }
      : base.settings,
  };
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback untuk browser/iframe tanpa izin clipboard
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

export function vibrate(pattern: number | number[]) {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch {
      /* not supported */
    }
  }
}
