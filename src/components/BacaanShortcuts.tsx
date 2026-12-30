import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { DZIKIR } from '../data/dzikir';
import { todayKey } from '../utils/date';
import type { DzikirTime } from '../types';

const total = (t: DzikirTime) => DZIKIR.filter((d) => d.time === 'both' || d.time === t);

/** Dua kartu pintas: Dzikir Pagi & Petang dan Surat Al-Waqi'ah, dengan status hari ini. */
export function BacaanShortcuts({ className }: { className?: string }) {
  const day = useAppStore((s) => s.bacaan.dzikir[todayKey()]);
  const waqiahDone = useAppStore((s) => !!s.bacaan.waqiahDone[todayKey()]);
  const waqiahLast = useAppStore((s) => s.bacaan.waqiahLast);

  const doneOf = (t: DzikirTime) => total(t).filter((d) => (day?.[t]?.[d.id] ?? 0) >= d.count).length;
  const pagi = doneOf('pagi');
  const petang = doneOf('petang');
  const pagiAll = pagi === total('pagi').length;
  const petangAll = petang === total('petang').length;

  return (
    <div className={`grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 ${className ?? ''}`}>
      <Link to="/dzikir" className="soft-card flex items-center gap-3 p-4 transition active:scale-[0.98]">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-card text-[24px]">🌤️</span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-bold text-ink">Dzikir Pagi &amp; Petang</span>
          <span className="block truncate text-[12.5px] text-muted">
            Pagi {pagiAll ? '✓' : `${pagi}/${total('pagi').length}`} · Petang{' '}
            {petangAll ? '✓' : `${petang}/${total('petang').length}`}
          </span>
        </span>
        <ChevronRight size={18} className="shrink-0 text-muted" />
      </Link>
      <Link to="/al-waqiah" className="soft-card flex items-center gap-3 p-4 transition active:scale-[0.98]">
        <span className="arabic flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-card text-[17px] leading-none text-primary-ink">
          الواقعة
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-bold text-ink">Surat Al-Waqi&apos;ah</span>
          <span className="block truncate text-[12.5px] text-muted">
            {waqiahDone ? '✓ Sudah dibaca hari ini' : waqiahLast > 0 ? `Lanjut ayat ${waqiahLast} dari 96` : '96 ayat · terjemahan Kemenag'}
          </span>
        </span>
        <ChevronRight size={18} className="shrink-0 text-muted" />
      </Link>
    </div>
  );
}
