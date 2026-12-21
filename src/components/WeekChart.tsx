import { useMemo } from 'react';
import { useWorshipHistory } from '../hooks/useWorship';
import { lastDays } from '../utils/calculations';
import { SHORT_DAYS, fromKey, todayKey } from '../utils/date';
import { cn } from './ui';

/** Grafik batang mini 7 hari terakhir (persentase ibadah harian). */
export function WeekChart({ onSelect }: { onSelect?: (date: string) => void }) {
  const { worship, practices } = useWorshipHistory();
  const today = todayKey();
  const days = useMemo(() => lastDays(worship, practices, today, 7), [worship, practices, today]);

  return (
    <div className="flex h-32 items-end justify-between gap-2">
      {days.map((d) => (
        <button
          key={d.date}
          type="button"
          onClick={() => onSelect?.(d.date)}
          className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5"
          aria-label={`${d.date}: ${d.percent}%`}
        >
          <span className="text-[10.5px] font-bold text-muted opacity-0 transition group-hover:opacity-100">
            {d.percent}%
          </span>
          <span className="flex w-full max-w-[34px] flex-1 items-end overflow-hidden rounded-xl bg-soft">
            <span
              className={cn(
                'w-full rounded-xl transition-[height] duration-700',
                d.date === today ? 'bg-primary' : 'bg-primary/45',
              )}
              style={{ height: `${Math.max(d.percent, 4)}%` }}
            />
          </span>
          <span className={cn('text-[11px] font-semibold', d.date === today ? 'text-primary-ink' : 'text-faint')}>
            {SHORT_DAYS[fromKey(d.date).getDay()]}
          </span>
        </button>
      ))}
    </div>
  );
}
