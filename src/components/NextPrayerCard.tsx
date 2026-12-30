import { Link } from 'react-router-dom';
import { ChevronRight, MapPin } from 'lucide-react';
import { useNextPrayer, usePrayerTimes } from '../hooks/usePrayerTimes';
import { TIME_LABEL, WAJIB_KEYS, formatCountdown, formatTime, tzLabel } from '../utils/prayerTimes';
import { todayKey } from '../utils/date';
import { cn } from './ui';

/** Kartu sholat berikutnya + hitung mundur + 5 waktu hari ini. */
export function NextPrayerCard() {
  const { next, now } = useNextPrayer();
  const { times, location } = usePrayerTimes(todayKey());
  const tz = location.tz;

  return (
    <Link
      to="/jadwal"
      className="block overflow-hidden rounded-[24px] bg-primary text-white shadow-[0_16px_34px_-16px_var(--primary)] transition active:scale-[0.99]"
    >
      <div className="relative p-5 sm:p-6">
        {/* ornamen lembut */}
        <svg aria-hidden viewBox="0 0 200 200" className="pointer-events-none absolute -top-10 -right-8 h-44 w-44 text-white/10">
          <path d="M120 30a70 70 0 1 0 42 126A58 58 0 1 1 120 30z" fill="currentColor" />
        </svg>

        <div className="relative flex items-center justify-between gap-2">
          <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5 text-[12.5px] font-semibold">
            <MapPin size={14} className="shrink-0" />
            <span className="truncate">{location.name}</span>
          </span>
          <span className="flex shrink-0 items-center gap-0.5 text-[12.5px] font-semibold text-white/85">
            Jadwal <ChevronRight size={16} />
          </span>
        </div>

        <p className="relative mt-4 text-[13px] font-semibold text-white/80">
          Sholat berikutnya{next.dateKey !== todayKey() ? ' (besok)' : ''}
        </p>
        <div className="relative flex items-end justify-between gap-3">
          <p className="text-[30px] leading-tight font-extrabold tracking-tight sm:text-[34px]">{TIME_LABEL[next.key]}</p>
          <p className="text-[30px] leading-tight font-extrabold tabular-nums sm:text-[34px]">
            {formatTime(next.time, tz)}
            <span className="ml-1 text-[13px] font-semibold text-white/75">{tzLabel(tz)}</span>
          </p>
        </div>
        <p className="relative mt-0.5 text-[14px] font-medium text-white/90">
          {formatCountdown(next.time.getTime() - now.getTime())} lagi
        </p>
      </div>

      <div className="grid grid-cols-5 gap-1 bg-black/10 px-3 py-3 sm:px-5">
        {WAJIB_KEYS.map((k) => {
          const active = next.dateKey === todayKey() && next.key === k;
          return (
            <div
              key={k}
              className={cn('rounded-2xl py-2 text-center transition', active ? 'bg-white text-primary-strong' : 'text-white/90')}
            >
              <p className={cn('text-[11.5px] font-semibold', active ? 'opacity-90' : 'opacity-75')}>{TIME_LABEL[k]}</p>
              <p className="text-[14.5px] font-extrabold tabular-nums">{formatTime(times[k], tz)}</p>
            </div>
          );
        })}
      </div>
    </Link>
  );
}
