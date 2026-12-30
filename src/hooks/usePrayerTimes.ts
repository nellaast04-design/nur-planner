import { useEffect, useMemo, useState } from 'react';
import { useAppStore } from '../store/appStore';
import { computeDayTimes, findNextPrayer, resolveLocation } from '../utils/prayerTimes';

/** Waktu sekarang yang diperbarui berkala (default tiap 30 detik). */
export function useNow(intervalMs = 30000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    const onVisible = () => document.visibilityState === 'visible' && setNow(new Date());
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [intervalMs]);
  return now;
}

/** Jadwal sholat untuk satu tanggal di lokasi aktif. */
export function usePrayerTimes(dateKey: string) {
  const prayer = useAppStore((s) => s.settings.prayer);
  const location = useMemo(() => resolveLocation(prayer), [prayer]);
  const times = useMemo(() => computeDayTimes(dateKey, location, prayer), [dateKey, location, prayer]);
  return { times, location, settings: prayer };
}

/** Sholat berikutnya + hitung mundur. */
export function useNextPrayer() {
  const now = useNow(20000);
  const prayer = useAppStore((s) => s.settings.prayer);
  const location = useMemo(() => resolveLocation(prayer), [prayer]);
  const next = useMemo(() => findNextPrayer(now, location, prayer), [now, location, prayer]);
  return { next, now, location };
}
