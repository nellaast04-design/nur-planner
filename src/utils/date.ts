const DAYS = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', "Jum'at", 'Sabtu'];
const MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
export const SHORT_DAYS = ['Ahd', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

const pad = (n: number) => String(n).padStart(2, '0');

/** Kunci tanggal lokal: yyyy-mm-dd */
export function toKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function fromKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export const todayKey = () => toKey(new Date());

export function addDays(key: string, delta: number): string {
  const d = fromKey(key);
  d.setDate(d.getDate() + delta);
  return toKey(d);
}

export function dayName(key: string): string {
  return DAYS[fromKey(key).getDay()];
}

/** "28/11/2026" */
export function formatShort(key: string): string {
  const d = fromKey(key);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

/** "Ahad, 20 Desember 2026" */
export function formatLong(key: string): string {
  const d = fromKey(key);
  return `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** "20 Des 2026" */
export function formatMedium(iso: string): string {
  const d = iso.length === 10 ? fromKey(iso) : new Date(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`;
}

export function monthLabel(year: number, month: number): string {
  return `${MONTHS[month]} ${year}`;
}

/** Tanggal Hijriah via Intl (kalender Umm al-Qura). Null bila tidak didukung. */
export function formatHijri(key: string): string | null {
  try {
    const fmt = new Intl.DateTimeFormat('id-ID-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    const out = fmt.format(fromKey(key)).trim();
    if (!out) return null;
    return /H$/.test(out) ? out : `${out} H`;
  } catch {
    return null;
  }
}

export function isFuture(key: string): boolean {
  return key > todayKey();
}

/** Senin minggu ini (minggu dimulai Senin) */
export function startOfWeek(key: string): string {
  const d = fromKey(key);
  const diff = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - diff);
  return toKey(d);
}

export function greeting(date = new Date()): string {
  const h = date.getHours();
  if (h < 4) return 'Selamat malam';
  if (h < 11) return 'Selamat pagi';
  if (h < 15) return 'Selamat siang';
  if (h < 18) return 'Selamat sore';
  return 'Selamat malam';
}
