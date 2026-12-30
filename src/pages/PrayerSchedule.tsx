import { useMemo, useState, type ReactNode } from 'react';
import { BellRing, CalendarPlus, LocateFixed, MapPin, Minus, Plus, RotateCcw, Star, X } from 'lucide-react';
import type { PrayerLocation, TimeKey } from '../types';
import { useAppStore } from '../store/appStore';
import { usePrayerTimes, useNextPrayer } from '../hooks/usePrayerTimes';
import { notificationsSupported, showSystemNotification } from '../hooks/usePrayerReminder';
import { LOCATIONS } from '../data/locations';
import { createDefaultPrayerSettings } from '../data/defaults';
import { DateNavigator } from '../components/DateNavigator';
import { PageHeader } from '../components/PageHeader';
import { Button, Chip, cn } from '../components/ui';
import { toast } from '../store/toastStore';
import {
  DEFAULT_ADJUSTMENTS,
  TIME_KEYS,
  TIME_LABEL,
  WAJIB_KEYS,
  buildIcs,
  computeDayTimes,
  formatCountdown,
  formatTime,
  tzFromDevice,
  tzLabel,
} from '../utils/prayerTimes';
import { addDays, dayName, formatLong, fromKey, todayKey, SHORT_DAYS } from '../utils/date';
import { downloadFile } from '../utils/storage';

const TIME_EMOJI: Record<TimeKey, string> = {
  imsak: '🌌',
  subuh: '🌄',
  terbit: '☀️',
  dzuhur: '🌞',
  ashar: '🌤️',
  maghrib: '🌇',
  isya: '🌙',
};

function Section({ title, icon, children }: { title: string; icon?: ReactNode; children: ReactNode }) {
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="mb-4 flex items-center gap-2 text-[16px] font-extrabold text-ink">
        {icon}
        {title}
      </h2>
      {children}
    </section>
  );
}

const selectCls =
  'h-11 rounded-2xl border border-line bg-card px-3 text-[15px] font-semibold text-ink outline-none focus:border-primary';

export default function PrayerSchedule() {
  const today = todayKey();
  const [date, setDate] = useState(today);
  const { times, location, settings } = usePrayerTimes(date);
  const { next, now } = useNextPrayer();
  const update = useAppStore((s) => s.updatePrayerSettings);
  const [locating, setLocating] = useState(false);
  const [calendarDays, setCalendarDays] = useState(30);
  const tz = location.tz;

  const savedLocations = settings.savedIds
    .map((id) => LOCATIONS.find((l) => l.id === id))
    .filter((l): l is PrayerLocation => !!l);
  const isSaved = settings.savedIds.includes(location.id);

  const week = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(today, i)).map((k) => ({ key: k, t: computeDayTimes(k, location, settings) })),
    [today, location, settings],
  );

  const useGps = () => {
    if (!('geolocation' in navigator)) {
      toast('Perangkat tidak mendukung lokasi GPS', 'danger');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        update({
          locationId: 'gps',
          gps: {
            id: 'gps',
            name: 'Lokasi saya',
            region: `${lat.toFixed(3)}, ${lng.toFixed(3)}`,
            lat,
            lng,
            tz: tzFromDevice(lng),
          },
        });
        setLocating(false);
        toast('Lokasi GPS dipakai untuk jadwal 📍');
      },
      () => {
        setLocating(false);
        toast('Izin lokasi ditolak / tidak tersedia. Pilih kota secara manual.', 'danger');
      },
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 },
    );
  };

  const toggleNotify = async (on: boolean) => {
    if (!on) {
      update({ notify: false });
      return;
    }
    if (notificationsSupported() && Notification.permission === 'default') {
      try {
        await Notification.requestPermission();
      } catch {
        /* abaikan */
      }
    }
    update({ notify: true });
    if (!notificationsSupported() || Notification.permission !== 'granted') {
      toast('Pengingat aktif di dalam aplikasi. Notifikasi sistem tidak diizinkan perangkat.');
    } else {
      toast('Pengingat aktif 🔔');
    }
  };

  const saveCalendar = () => {
    const ics = buildIcs(today, calendarDays, location, settings);
    const slug = location.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    downloadFile(`jadwal-sholat-${slug}-${today}.ics`, ics, 'text/calendar;charset=utf-8');
    toast(`Jadwal ${calendarDays} hari siap ditambahkan ke Kalender 📅`, 'success');
  };

  const adjust = (k: TimeKey, delta: number) =>
    update({ adjustments: { ...settings.adjustments, [k]: Math.max(-30, Math.min(30, settings.adjustments[k] + delta)) } });

  const isToday = date === today;

  return (
    <div className="mx-auto max-w-3xl animate-fade-up">
      <PageHeader eyebrow="Waktu sholat" title="🕐 Jadwal Sholat" />

      <div className="grid gap-5">
        {/* Lokasi */}
        <Section title="Lokasi" icon={<MapPin size={18} className="text-primary" />}>
          <div className="flex flex-wrap gap-2">
            {savedLocations.map((l) => (
              <Chip key={l.id} active={settings.locationId === l.id} onClick={() => update({ locationId: l.id })}>
                {l.name}
              </Chip>
            ))}
            {settings.gps && (
              <Chip active={settings.locationId === 'gps'} onClick={() => update({ locationId: 'gps' })} icon="📍">
                Lokasi saya
              </Chip>
            )}
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
            <select
              aria-label="Pilih kota"
              className={cn(selectCls, 'w-full')}
              value={settings.locationId === 'gps' ? '' : settings.locationId}
              onChange={(e) => e.target.value && update({ locationId: e.target.value })}
            >
              {settings.locationId === 'gps' && <option value="">Pilih kota lain…</option>}
              {LOCATIONS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name} — {l.region}
                </option>
              ))}
            </select>
            <Button variant="soft" icon={<LocateFixed size={18} />} onClick={useGps} disabled={locating}>
              {locating ? 'Mencari lokasi…' : 'Pakai GPS'}
            </Button>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-muted">
            <span>
              {location.region} · {location.lat.toFixed(3)}, {location.lng.toFixed(3)} · {tzLabel(tz)}
            </span>
            {location.id !== 'gps' &&
              (isSaved ? (
                settings.savedIds.length > 1 && (
                  <button
                    type="button"
                    onClick={() => update({ savedIds: settings.savedIds.filter((id) => id !== location.id) })}
                    className="inline-flex items-center gap-1 font-semibold text-muted hover:text-danger"
                  >
                    <X size={14} /> Hapus dari favorit
                  </button>
                )
              ) : (
                <button
                  type="button"
                  onClick={() => update({ savedIds: [...settings.savedIds, location.id] })}
                  className="inline-flex items-center gap-1 font-semibold text-primary"
                >
                  <Star size={14} /> Simpan ke favorit
                </button>
              ))}
          </div>
        </Section>

        {/* Jadwal harian */}
        <section className="card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[17px] font-extrabold text-ink">{isToday ? 'Hari ini' : dayName(date)}</p>
              <p className="text-[13.5px] text-muted">{formatLong(date)}</p>
            </div>
            <DateNavigator date={date} onChange={setDate} allowFuture />
          </div>
          {!isToday && (
            <button type="button" onClick={() => setDate(today)} className="mt-2 text-[12.5px] font-semibold text-primary">
              Kembali ke hari ini
            </button>
          )}

          {isToday && (
            <div className="mt-4 rounded-2xl bg-soft px-4 py-3 text-[14px] text-primary-ink">
              Menuju <b>{TIME_LABEL[next.key]}</b> {next.dateKey !== today && '(besok) '}· {formatCountdown(next.time.getTime() - now.getTime())} lagi
            </div>
          )}

          <ul className="mt-4 grid gap-1.5">
            {TIME_KEYS.map((k) => {
              const minor = k === 'imsak' || k === 'terbit';
              const active = isToday && next.dateKey === today && next.key === k;
              const passed = isToday && times[k] <= now;
              return (
                <li
                  key={k}
                  className={cn(
                    'flex items-center gap-3 rounded-2xl border px-4 py-3 transition',
                    active ? 'border-primary bg-primary text-white shadow-[0_8px_20px_-10px_var(--primary)]' : 'border-transparent',
                    !active && !minor && 'bg-soft-2',
                  )}
                >
                  <span className="text-[20px]" aria-hidden>
                    {TIME_EMOJI[k]}
                  </span>
                  <span
                    className={cn(
                      'flex-1 text-[16px]',
                      minor ? 'font-medium' : 'font-bold',
                      !active && (minor ? 'text-muted' : passed ? 'text-muted' : 'text-ink'),
                    )}
                  >
                    {TIME_LABEL[k]}
                    {active && <span className="ml-2 text-[12px] font-semibold opacity-85">berikutnya</span>}
                  </span>
                  <span
                    className={cn(
                      'text-[18px] font-extrabold tabular-nums',
                      !active && (minor ? 'text-muted' : passed ? 'text-muted' : 'text-ink'),
                    )}
                  >
                    {formatTime(times[k], tz)}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-[12px] leading-relaxed text-faint">
            Metode Kemenag RI (Subuh 20°, Isya 18°, Ashar Syafi'i) dengan ihtiyat ±2 menit. Bisa berbeda 1–2 menit dari
            jadwal masjid setempat — sesuaikan di “Koreksi waktu”.
          </p>
        </section>

        {/* 7 hari */}
        <Section title="7 hari ke depan">
          <div className="overflow-x-auto">
            <table className="w-full text-center text-[13px] tabular-nums sm:text-[14px]">
              <thead>
                <tr className="text-[11.5px] font-bold text-muted">
                  <th className="pb-2 text-left font-bold">Tgl</th>
                  {WAJIB_KEYS.map((k) => (
                    <th key={k} className="pb-2 font-bold">
                      {TIME_LABEL[k]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {week.map(({ key, t }) => {
                  const d = fromKey(key);
                  return (
                    <tr key={key} className={cn('border-t border-line', key === today && 'font-bold text-primary-ink')}>
                      <td className="py-2.5 text-left whitespace-nowrap">
                        {SHORT_DAYS[d.getDay()]} {d.getDate()}
                      </td>
                      {WAJIB_KEYS.map((k) => (
                        <td key={k} className="py-2.5">
                          {formatTime(t[k], tz)}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Section>

        {/* Pengingat */}
        <Section title="Pengingat" icon={<BellRing size={18} className="text-primary" />}>
          <div className="rounded-[20px] border border-line bg-soft p-4">
            <p className="flex items-center gap-2 text-[15px] font-bold text-ink">
              <CalendarPlus size={18} className="text-primary" /> Simpan ke Kalender HP
              <span className="rounded-full bg-primary px-2 py-0.5 text-[10.5px] font-bold text-white">Disarankan</span>
            </p>
            <p className="mt-1 text-[13px] leading-relaxed text-muted">
              Alarm dari aplikasi Kalender tetap berbunyi walaupun Nur Planner ditutup. Ulangi setiap habis periodenya.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <label className="text-[12px] font-semibold text-muted">
                Alarm sebelum waktu
                <select
                  className={cn(selectCls, 'mt-1 w-full')}
                  value={settings.calendarBefore}
                  onChange={(e) => update({ calendarBefore: Number(e.target.value) })}
                >
                  {[0, 5, 10, 15, 30].map((m) => (
                    <option key={m} value={m}>
                      {m === 0 ? 'Tepat waktu' : `${m} menit`}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-[12px] font-semibold text-muted">
                Jangka
                <select
                  className={cn(selectCls, 'mt-1 w-full')}
                  value={calendarDays}
                  onChange={(e) => setCalendarDays(Number(e.target.value))}
                >
                  {[7, 30, 60].map((d) => (
                    <option key={d} value={d}>
                      {d} hari
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <Button block className="mt-3" icon={<CalendarPlus size={18} />} onClick={saveCalendar}>
              Simpan jadwal {calendarDays} hari ke Kalender
            </Button>
            <details className="mt-3 text-[12.5px] leading-relaxed text-muted">
              <summary className="cursor-pointer font-semibold text-primary-ink">Cara menambahkannya</summary>
              <p className="mt-2">
                <b>iPhone:</b> setelah menekan tombol, pilih <i>Tambah Semua</i> lalu pilih kalender tujuan.
              </p>
              <p className="mt-1">
                <b>Android:</b> buka file <i>.ics</i> yang terunduh (dari notifikasi unduhan / aplikasi File), pilih
                Google Calendar, lalu <i>Impor</i>.
              </p>
              <p className="mt-1">Lokasi: {location.name}. Jika pindah kota, simpan ulang untuk lokasi baru.</p>
            </details>
          </div>

          <div className="mt-4 rounded-[20px] border border-line p-4">
            <label className="flex cursor-pointer items-center justify-between gap-3">
              <span>
                <span className="block text-[15px] font-bold text-ink">🔔 Notifikasi saat aplikasi terbuka</span>
                <span className="block text-[12.5px] text-muted">Muncul ketika Nur Planner sedang dibuka / di latar.</span>
              </span>
              <input
                type="checkbox"
                checked={settings.notify}
                onChange={(e) => toggleNotify(e.target.checked)}
                className="h-6 w-6 shrink-0 accent-[var(--primary)]"
              />
            </label>
            {settings.notify && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <select
                  aria-label="Waktu notifikasi"
                  className={selectCls}
                  value={settings.notifyBefore}
                  onChange={(e) => update({ notifyBefore: Number(e.target.value) })}
                >
                  {[0, 5, 10, 15, 30].map((m) => (
                    <option key={m} value={m}>
                      {m === 0 ? 'Tepat waktu' : `${m} menit sebelum`}
                    </option>
                  ))}
                </select>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    const ok = await showSystemNotification('Tes pengingat 🕌', `Pengingat sholat untuk ${location.name}`);
                    toast(ok ? 'Notifikasi tes dikirim' : '🕌 Tes pengingat (notifikasi sistem tidak diizinkan)');
                  }}
                >
                  Tes notifikasi
                </Button>
              </div>
            )}
          </div>
        </Section>

        {/* Koreksi */}
        <section className="card p-5 sm:p-6">
          <details>
            <summary className="cursor-pointer text-[16px] font-extrabold text-ink">⚙️ Koreksi waktu (menit)</summary>
            <p className="mt-2 text-[12.5px] text-muted">
              Samakan dengan jadwal masjid terdekat. Positif = lebih lambat, negatif = lebih awal.
            </p>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {TIME_KEYS.map((k) => (
                <li key={k} className="flex items-center justify-between gap-2 rounded-2xl bg-soft-2 px-3 py-2">
                  <span className="text-[14px] font-semibold text-ink">{TIME_LABEL[k]}</span>
                  <span className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label={`Kurangi koreksi ${TIME_LABEL[k]}`}
                      onClick={() => adjust(k, -1)}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-card text-muted active:scale-90"
                    >
                      <Minus size={15} />
                    </button>
                    <span className="w-10 text-center text-[14px] font-extrabold text-primary-ink tabular-nums">
                      {settings.adjustments[k] > 0 ? '+' : ''}
                      {settings.adjustments[k]}
                    </span>
                    <button
                      type="button"
                      aria-label={`Tambah koreksi ${TIME_LABEL[k]}`}
                      onClick={() => adjust(k, 1)}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-card text-muted active:scale-90"
                    >
                      <Plus size={15} />
                    </button>
                  </span>
                </li>
              ))}
            </ul>
            <label className="mt-3 flex items-center justify-between gap-2 text-[14px] font-semibold text-ink">
              Imsak sebelum Subuh
              <select
                className={selectCls}
                value={settings.imsakOffset}
                onChange={(e) => update({ imsakOffset: Number(e.target.value) })}
              >
                {[5, 10, 15].map((m) => (
                  <option key={m} value={m}>
                    {m} menit
                  </option>
                ))}
              </select>
            </label>
            <Button
              variant="ghost"
              size="sm"
              className="mt-3"
              icon={<RotateCcw size={15} />}
              onClick={() => {
                update({ adjustments: { ...DEFAULT_ADJUSTMENTS }, imsakOffset: createDefaultPrayerSettings().imsakOffset });
                toast('Koreksi dikembalikan ke bawaan');
              }}
            >
              Kembalikan bawaan
            </Button>
          </details>
        </section>
      </div>
    </div>
  );
}
