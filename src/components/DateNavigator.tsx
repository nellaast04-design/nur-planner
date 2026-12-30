import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { addDays, formatShort, todayKey } from '../utils/date';

interface DateNavigatorProps {
  date: string;
  onChange: (date: string) => void;
  /** izinkan memilih tanggal setelah hari ini */
  allowFuture?: boolean;
}

/** Navigasi tanggal "<  28/11/2026  >" bergaya referensi. */
export function DateNavigator({ date, onChange, allowFuture }: DateNavigatorProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const today = todayKey();
  const atToday = !allowFuture && date >= today;

  return (
    <div className="flex items-center gap-1 rounded-[20px] border border-line bg-soft p-1.5">
      <button
        type="button"
        aria-label="Hari sebelumnya"
        onClick={() => onChange(addDays(date, -1))}
        className="flex h-10 w-10 items-center justify-center rounded-2xl text-ink transition hover:bg-card active:scale-90"
      >
        <ChevronLeft size={20} strokeWidth={2.6} />
      </button>
      <label className="relative">
        <span className="flex h-10 cursor-pointer items-center rounded-2xl bg-primary px-4 text-[15px] font-extrabold text-white shadow-[0_6px_14px_-6px_var(--primary)] sm:px-5 sm:text-[16px]">
          {formatShort(date)}
        </span>
        <input
          ref={inputRef}
          type="date"
          aria-label="Pilih tanggal"
          max={allowFuture ? undefined : today}
          value={date}
          onChange={(e) => e.target.value && onChange(!allowFuture && e.target.value > today ? today : e.target.value)}
          onClick={() => inputRef.current?.showPicker?.()}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
      </label>
      <button
        type="button"
        aria-label="Hari berikutnya"
        disabled={atToday}
        onClick={() => onChange(addDays(date, 1))}
        className="flex h-10 w-10 items-center justify-center rounded-2xl text-ink transition hover:bg-card active:scale-90 disabled:opacity-30"
      >
        <ChevronRight size={20} strokeWidth={2.6} />
      </button>
    </div>
  );
}
