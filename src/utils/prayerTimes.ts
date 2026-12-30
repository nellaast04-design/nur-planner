import { CalculationMethod, Coordinates, Madhab, PrayerTimes } from 'adhan';
import type { PrayerLocation, PrayerSettings, TimeKey } from '../types';
import { LOCATIONS, TZ_LABEL, tzFromLongitude } from '../data/locations';
import { addDays, fromKey, toKey } from './date';

export const TIME_KEYS: TimeKey[] = ['imsak', 'subuh', 'terbit', 'dzuhur', 'ashar', 'maghrib', 'isya'];
export const WAJIB_KEYS = ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya'] as const;
export type WajibKey = (typeof WAJIB_KEYS)[number];

export const TIME_LABEL: Record<TimeKey, string> = {
  imsak: 'Imsak',
  subuh: 'Subuh',
  terbit: 'Terbit',
  dzuhur: 'Dzuhur',
  ashar: 'Ashar',
  maghrib: 'Maghrib',
  isya: 'Isya',
};

/** Koreksi bawaan mengikuti kebiasaan ihtiyat jadwal Kemenag (± 2 menit). */
export const DEFAULT_ADJUSTMENTS: Record<TimeKey, number> = {
  imsak: 0,
  subuh: 2,
  terbit: -2,
  dzuhur: 2,
  ashar: 2,
  maghrib: 2,
  isya: 2,
};

export type DayTimes = Record<TimeKey, Date>;

/** Parameter Kemenag RI: Subuh 20°, Isya 18°, Ashar mazhab Syafi'i. */
function kemenagParams() {
  const p = CalculationMethod.Other();
  p.fajrAngle = 20;
  p.ishaAngle = 18;
  p.madhab = Madhab.Shafi;
  return p;
}

const addMin = (d: Date, m: number) => new Date(d.getTime() + m * 60000);

export function computeDayTimes(dateKey: string, location: PrayerLocation, settings: PrayerSettings): DayTimes {
  const t = new PrayerTimes(new Coordinates(location.lat, location.lng), fromKey(dateKey), kemenagParams());
  const a = settings.adjustments;
  const subuh = addMin(t.fajr, a.subuh);
  return {
    imsak: addMin(subuh, -settings.imsakOffset + a.imsak),
    subuh,
    terbit: addMin(t.sunrise, a.terbit),
    dzuhur: addMin(t.dhuhr, a.dzuhur),
    ashar: addMin(t.asr, a.ashar),
    maghrib: addMin(t.maghrib, a.maghrib),
    isya: addMin(t.isha, a.isya),
  };
}

export function resolveLocation(settings: PrayerSettings): PrayerLocation {
  if (settings.locationId === 'gps' && settings.gps) return settings.gps;
  return LOCATIONS.find((l) => l.id === settings.locationId) ?? LOCATIONS[0];
}

/** "15:24" di zona waktu lokasi */
export function formatTime(d: Date, tz: string): string {
  return new Intl.DateTimeFormat('id-ID', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false })
    .format(d)
    .replace('.', ':');
}

/** Zona waktu perangkat bila valid, selain itu perkiraan dari bujur. */
export function tzFromDevice(lng: number): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz) return tz;
  } catch {
    /* abaikan */
  }
  return tzFromLongitude(lng);
}

export const tzLabel = (tz: string) => TZ_LABEL[tz] ?? tz.split('/').pop() ?? tz;

/** "1 jam 20 menit" */
export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 60000));
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return m <= 1 ? 'kurang dari 1 menit' : `${m} menit`;
  return m === 0 ? `${h} jam` : `${h} jam ${m} menit`;
}

export interface NextPrayer {
  key: WajibKey;
  time: Date;
  dateKey: string;
  /** waktu sholat yang sedang berjalan (sudah masuk) */
  current?: WajibKey;
}

export function findNextPrayer(now: Date, location: PrayerLocation, settings: PrayerSettings): NextPrayer {
  const today = toKey(now);
  const times = computeDayTimes(today, location, settings);
  const passed = WAJIB_KEYS.filter((k) => times[k] <= now);
  const current = passed.length ? passed[passed.length - 1] : 'isya';
  const upcoming = WAJIB_KEYS.find((k) => times[k] > now);
  if (upcoming) return { key: upcoming, time: times[upcoming], dateKey: today, current };
  const tomorrow = addDays(today, 1);
  return { key: 'subuh', time: computeDayTimes(tomorrow, location, settings).subuh, dateKey: tomorrow, current };
}

// ===== Kalender (.ics) =====
const icsDate = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const icsEscape = (s: string) => s.replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\n/g, '\\n');

/** Berkas iCalendar berisi jadwal sholat wajib N hari dengan alarm. */
export function buildIcs(
  startKey: string,
  days: number,
  location: PrayerLocation,
  settings: PrayerSettings,
  keys: readonly WajibKey[] = WAJIB_KEYS,
): string {
  const stamp = icsDate(new Date());
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Nur Planner//Jadwal Sholat//ID',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${icsEscape(`Jadwal Sholat · ${location.name}`)}`,
  ];
  for (let i = 0; i < days; i++) {
    const key = addDays(startKey, i);
    const times = computeDayTimes(key, location, settings);
    for (const k of keys) {
      const start = times[k];
      lines.push(
        'BEGIN:VEVENT',
        `UID:${key}-${k}-${location.id}@nur-planner`,
        `DTSTAMP:${stamp}`,
        `DTSTART:${icsDate(start)}`,
        `DTEND:${icsDate(addMin(start, 15))}`,
        `SUMMARY:${icsEscape(`🕌 Sholat ${TIME_LABEL[k]}`)}`,
        `LOCATION:${icsEscape(location.name)}`,
        `DESCRIPTION:${icsEscape(`Waktu ${TIME_LABEL[k]} ${formatTime(start, location.tz)} ${tzLabel(location.tz)} — Nur Planner`)}`,
        'TRANSP:TRANSPARENT',
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        `DESCRIPTION:${icsEscape(`Waktu sholat ${TIME_LABEL[k]}`)}`,
        `TRIGGER:${settings.calendarBefore > 0 ? `-PT${settings.calendarBefore}M` : 'PT0M'}`,
        'END:VALARM',
        'END:VEVENT',
      );
    }
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}
