import type { DailyWorship, PrayerId } from '../types';
import { usePrayerTimes } from '../hooks/usePrayerTimes';
import { formatTime } from '../utils/prayerTimes';
import { PRAYERS } from '../data/constants';
import { Checkbox, cn } from './ui';

interface PrayerTrackerProps {
  date: string;
  day: DailyWorship | undefined;
  onToggle: (id: PrayerId) => void;
}

export function PrayerTracker({ date, day, onToggle }: PrayerTrackerProps) {
  const { times, location } = usePrayerTimes(date);
  return (
    <ul className="grid gap-1">
      {PRAYERS.map((p) => {
        const done = !!day?.prayers[p.id];
        return (
          <li key={p.id}>
            <div
              role="presentation"
              onClick={() => onToggle(p.id)}
              className="flex cursor-pointer items-center gap-4 rounded-2xl px-1 py-2.5 transition hover:bg-soft-2"
            >
              <Checkbox checked={done} onChange={() => onToggle(p.id)} label={p.name} />
              <span className={cn('flex-1 text-[17px] font-bold transition-colors', done ? 'text-ink' : 'text-ink/80')}>
                {p.name}
              </span>
              <span className="text-[13px] font-semibold text-muted tabular-nums" title={p.time}>
                {formatTime(times[p.id], location.tz)}
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
