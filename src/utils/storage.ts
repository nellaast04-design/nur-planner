import type { AppData } from '../types';
import { DATA_VERSION, createDefaultData } from '../data/defaults';

export const STORAGE_KEY = 'nur-planner:data';

export const uid = (prefix = 'id') =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

/** Unduh data aplikasi sebagai file JSON. */
export function exportJson(data: AppData): void {
  const blob = new Blob([JSON.stringify({ app: 'nur-planner', exportedAt: new Date().toISOString(), data }, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `nur-planner-backup-${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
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
    duas: arr(candidate.duas, base.duas),
    tasbih: isObj(candidate.tasbih) ? { ...base.tasbih, ...(candidate.tasbih as object) } : base.tasbih,
    settings: isObj(candidate.settings) ? { ...base.settings, ...(candidate.settings as object) } : base.settings,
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
