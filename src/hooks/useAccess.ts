import { useEffect, useSyncExternalStore } from 'react';

/**
 * Status akses berbayar. Server (Cloudflare Pages Functions) menjawab /api/status.
 * - Saat offline, atau server tidak punya /api/status (mis. saat pengembangan), aplikasi tetap jalan.
 * - Hanya jawaban tegas `{akses:false}` yang mengunci aplikasi.
 */
export interface AccessInfo {
  state: 'unknown' | 'active' | 'locked';
  nama?: string;
  email?: string;
  terpakai?: number;
  batas?: number;
  alasan?: string;
}

let info: AccessInfo = { state: 'unknown' };
const listeners = new Set<() => void>();
const setInfo = (next: AccessInfo) => {
  info = next;
  listeners.forEach((l) => l());
};

let inflight: Promise<void> | null = null;

export function checkAccess(): Promise<void> {
  if (inflight) return inflight;
  inflight = (async () => {
    try {
      const res = await fetch('./api/status', { credentials: 'same-origin', cache: 'no-store' });
      const isJson = (res.headers.get('content-type') ?? '').includes('application/json');
      if (!isJson) return; // tidak ada server akses (dev/preview) → abaikan
      const body = (await res.json()) as { akses?: boolean } & Omit<AccessInfo, 'state'>;
      if (body.akses === true) setInfo({ state: 'active', ...body });
      else if (body.akses === false) {
        setInfo({ state: 'locked', alasan: body.alasan });
        await lockDevice();
      }
    } catch {
      /* offline: biarkan aplikasi tetap berjalan */
    } finally {
      inflight = null;
    }
  })();
  return inflight;
}

/** Hapus cache aplikasi agar pembukaan berikutnya melewati pemeriksaan server. Catatan pengguna TIDAK dihapus. */
async function lockDevice() {
  try {
    const regs = (await navigator.serviceWorker?.getRegistrations()) ?? [];
    await Promise.all(regs.map((r) => r.unregister()));
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
  } catch {
    /* abaikan */
  }
}

export function useAccess(autoCheck = false): AccessInfo {
  const value = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => info,
  );
  useEffect(() => {
    if (!autoCheck) return;
    void checkAccess();
    const onOnline = () => void checkAccess();
    const onVisible = () => document.visibilityState === 'visible' && void checkAccess();
    window.addEventListener('online', onOnline);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('online', onOnline);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [autoCheck]);
  return value;
}
