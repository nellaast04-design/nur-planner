import { useEffect } from 'react';
import { useAppStore } from '../store/appStore';
import { toast } from '../store/toastStore';
import { TIME_LABEL, WAJIB_KEYS, computeDayTimes, formatTime, resolveLocation } from '../utils/prayerTimes';
import { toKey } from '../utils/date';
import { vibrate } from '../utils/storage';

const FIRED_KEY = 'nur-planner:reminders-fired';
/** Pengingat yang terlewat lebih dari ini (mis. HP tidur) tidak dimunculkan lagi. */
const GRACE_MS = 5 * 60000;

function loadFired(): string[] {
  try {
    return JSON.parse(localStorage.getItem(FIRED_KEY) ?? '[]');
  } catch {
    return [];
  }
}

export function notificationsSupported() {
  return typeof window !== 'undefined' && 'Notification' in window;
}

/** Tampilkan notifikasi sistem (lewat service worker bila ada, agar jalan di PWA Android). */
export async function showSystemNotification(title: string, body: string) {
  if (!notificationsSupported() || Notification.permission !== 'granted') return false;
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) {
      await reg.showNotification(title, { body, icon: './pwa-192.png', badge: './pwa-192.png', tag: title });
    } else {
      new Notification(title, { body, icon: './pwa-192.png' });
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Cek jadwal secara berkala selama aplikasi terbuka dan munculkan pengingat
 * (toast di dalam aplikasi + notifikasi sistem bila diizinkan).
 */
export function usePrayerReminder() {
  const prayer = useAppStore((s) => s.settings.prayer);
  const vibration = useAppStore((s) => s.settings.vibration);

  useEffect(() => {
    if (!prayer.notify) return;
    const location = resolveLocation(prayer);

    const check = () => {
      const now = new Date();
      const day = toKey(now);
      const times = computeDayTimes(day, location, prayer);
      const fired = loadFired();
      let changed = false;
      for (const k of WAJIB_KEYS) {
        const at = times[k].getTime() - prayer.notifyBefore * 60000;
        const id = `${day}-${k}-${prayer.notifyBefore}`;
        if (now.getTime() >= at && now.getTime() - at < GRACE_MS && !fired.includes(id)) {
          fired.push(id);
          changed = true;
          const jam = formatTime(times[k], location.tz);
          const title = prayer.notifyBefore > 0 ? `${prayer.notifyBefore} menit lagi ${TIME_LABEL[k]}` : `Waktunya sholat ${TIME_LABEL[k]} 🕌`;
          const body = `${TIME_LABEL[k]} pukul ${jam} · ${location.name}`;
          toast(`🕌 ${title} (${jam})`, 'success');
          if (vibration) vibrate([120, 80, 120]);
          void showSystemNotification(title, body);
        }
      }
      if (changed) {
        try {
          localStorage.setItem(FIRED_KEY, JSON.stringify(fired.slice(-40)));
        } catch {
          /* abaikan */
        }
      }
    };

    check();
    const id = setInterval(check, 20000);
    const onVisible = () => document.visibilityState === 'visible' && check();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [prayer, vibration]);
}
