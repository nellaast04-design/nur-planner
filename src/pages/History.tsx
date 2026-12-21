import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useWorshipHistory } from '../hooks/useWorship';
import { PRAYERS } from '../data/constants';
import { dayLevel, dayStats, pct, prayerStreak, weekAverage, type DayLevel } from '../utils/calculations';
import { SHORT_DAYS, formatLong, fromKey, monthLabel, toKey, todayKey } from '../utils/date';
import { ProgressBar, cn } from '../components/ui';

const LEVEL_STYLE: Record<DayLevel, string> = {
  good: 'bg-success',
  partial: 'bg-warning',
  low: 'bg-danger',
  none: 'bg-transparent',
};

export default function History() {
  const { worship, practices } = useWorshipHistory();
  const today = todayKey();
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return { y: d.getFullYear(), m: d.getMonth() };
  });
  const [selected, setSelected] = useState(today);

  // Grid kalender (minggu dimulai Senin)
  const cells = useMemo(() => {
    const first = new Date(cursor.y, cursor.m, 1);
    const lead = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(cursor.y, cursor.m + 1, 0).getDate();
    const out: (string | null)[] = Array(lead).fill(null);
    for (let i = 1; i <= daysInMonth; i++) out.push(toKey(new Date(cursor.y, cursor.m, i)));
    while (out.length % 7) out.push(null);
    return out;
  }, [cursor]);

  const monthStats = useMemo(() => {
    const keys = cells.filter((k): k is string => !!k && k <= today);
    const percents = keys.map((k) => dayStats(worship[k], practices).percent);
    const fullPrayer = keys.filter((k) => PRAYERS.every((p) => worship[k]?.prayers[p.id])).length;
    return {
      avg: percents.length ? Math.round(percents.reduce((a, b) => a + b, 0) / percents.length) : 0,
      fullPrayer,
      days: keys.length,
    };
  }, [cells, worship, practices, today]);

  const sel = worship[selected];
  const selStats = dayStats(sel, practices);
  const moveMonth = (delta: number) =>
    setCursor(({ y, m }) => {
      const d = new Date(y, m + delta, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });
  const isCurrentMonth = cursor.y === new Date().getFullYear() && cursor.m === new Date().getMonth();

  return (
    <div className="animate-fade-up">
      <div className="mb-5 flex items-center gap-3">
        <Link
          to="/ibadah"
          aria-label="Kembali"
          className="flex h-11 w-11 items-center justify-center rounded-2xl border border-line bg-card text-ink active:scale-90"
        >
          <ArrowLeft size={20} />
        </Link>
        <div>
          <p className="text-[11.5px] font-bold tracking-[0.12em] text-muted uppercase">Shalat &amp; Amalan</p>
          <h1 className="text-[24px] font-extrabold tracking-tight text-ink">📅 Riwayat Ibadah</h1>
        </div>
      </div>

      {/* Statistik */}
      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Rata-rata minggu ini', value: `${weekAverage(worship, practices, today)}%` },
          { label: 'Rata-rata bulan ini', value: `${monthStats.avg}%` },
          { label: '5 waktu lengkap', value: `${monthStats.fullPrayer}/${monthStats.days} hari` },
          { label: 'Streak shalat', value: `${prayerStreak(worship, today)} hari` },
        ].map((s) => (
          <div key={s.label} className="soft-card p-4">
            <p className="text-[12px] font-medium text-muted">{s.label}</p>
            <p className="mt-1 text-[20px] font-extrabold text-primary-ink">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* Kalender */}
        <section className="card p-4 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <button
              type="button"
              aria-label="Bulan sebelumnya"
              onClick={() => moveMonth(-1)}
              className="flex h-10 w-10 items-center justify-center rounded-2xl bg-soft text-ink active:scale-90"
            >
              <ChevronLeft size={20} />
            </button>
            <h2 className="text-[17px] font-extrabold text-ink">{monthLabel(cursor.y, cursor.m)}</h2>
            <button
              type="button"
              aria-label="Bulan berikutnya"
              disabled={isCurrentMonth}
              onClick={() => moveMonth(1)}
              className="flex h-10 w-10 items-center justify-center rounded-2xl bg-soft text-ink active:scale-90 disabled:opacity-30"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11.5px] font-bold text-faint">
            {[1, 2, 3, 4, 5, 6, 0].map((d) => (
              <span key={d} className="py-1">
                {SHORT_DAYS[d]}
              </span>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-1 sm:gap-1.5">
            {cells.map((k, i) => {
              if (!k) return <span key={`e${i}`} />;
              const future = k > today;
              const level = dayLevel(dayStats(worship[k], practices));
              const isSel = k === selected;
              return (
                <button
                  key={k}
                  type="button"
                  disabled={future}
                  onClick={() => setSelected(k)}
                  className={cn(
                    'flex aspect-square flex-col items-center justify-center gap-1 rounded-2xl text-[14px] font-bold transition active:scale-90 disabled:opacity-30',
                    isSel ? 'bg-primary text-white shadow-[0_6px_14px_-6px_var(--primary)]' : 'text-ink hover:bg-soft',
                    k === today && !isSel && 'ring-2 ring-primary/40',
                  )}
                >
                  {fromKey(k).getDate()}
                  <span
                    className={cn(
                      'h-1.5 w-1.5 rounded-full',
                      !future && LEVEL_STYLE[level],
                      isSel && level !== 'none' && 'ring-2 ring-white',
                    )}
                  />
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[12px] text-muted">
            <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-success" /> Sangat baik (≥75%)</span>
            <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-warning" /> Sebagian</span>
            <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-danger" /> Sedikit</span>
          </div>
        </section>

        {/* Detail tanggal */}
        <section className="card animate-fade-up p-5 sm:p-6" key={selected}>
          <p className="text-[12px] font-bold tracking-[0.1em] text-muted uppercase">Detail</p>
          <h2 className="text-[18px] font-extrabold text-ink">{formatLong(selected)}</h2>

          <div className="mt-4 flex items-center gap-3">
            <span className="text-[22px] font-extrabold text-primary-ink">{selStats.percent}%</span>
            <ProgressBar value={selStats.percent} size="md" />
          </div>

          {!selStats.hasData && (
            <p className="mt-4 rounded-2xl bg-soft-2 p-3 text-[13.5px] text-muted">Belum ada catatan ibadah di tanggal ini.</p>
          )}

          <h3 className="mt-5 mb-2 text-[13px] font-bold text-muted">
            Shalat ({selStats.prayerDone}/{selStats.prayerTotal})
          </h3>
          <ul className="flex flex-wrap gap-1.5">
            {PRAYERS.map((p) => {
              const done = !!sel?.prayers[p.id];
              return (
                <li
                  key={p.id}
                  className={cn(
                    'flex items-center gap-1 rounded-full px-3 py-1.5 text-[12.5px] font-semibold',
                    done ? 'bg-primary text-white' : 'bg-soft-2 text-faint',
                  )}
                >
                  {done ? <Check size={13} strokeWidth={3} /> : <X size={13} />}
                  {p.name.replace('Sholat ', '')}
                </li>
              );
            })}
          </ul>

          <h3 className="mt-5 mb-2 text-[13px] font-bold text-muted">
            Amalan ({selStats.practiceDone}/{selStats.practiceTotal})
          </h3>
          <ul className="grid gap-1.5">
            {practices.map((p) => {
              const log = sel?.practices[p.id];
              return (
                <li key={p.id} className="flex items-center justify-between gap-2 text-[14px]">
                  <span className={cn('flex items-center gap-2', log?.completed ? 'font-semibold text-ink' : 'text-faint')}>
                    <span
                      className={cn(
                        'flex h-5 w-5 items-center justify-center rounded-md',
                        log?.completed ? 'bg-primary text-white' : 'border border-line',
                      )}
                    >
                      {log?.completed && <Check size={12} strokeWidth={3} />}
                    </span>
                    {p.name}
                  </span>
                  {p.target ? (
                    <span className="text-[12px] text-muted">
                      {log?.current ?? 0}/{p.target} ({pct(log?.current ?? 0, p.target)}%)
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ul>

          {sel?.notes && (
            <>
              <h3 className="mt-5 mb-2 text-[13px] font-bold text-muted">Catatan</h3>
              <p className="rounded-2xl bg-soft-2 p-3 text-[14px] whitespace-pre-line text-ink">{sel.notes}</p>
            </>
          )}

          <Link
            to={selected === today ? '/ibadah' : `/ibadah?tanggal=${selected}`}
            className="mt-5 flex h-11 items-center justify-center rounded-2xl border border-line bg-soft text-[14px] font-semibold text-primary-ink transition active:scale-[0.97]"
          >
            Buka &amp; ubah catatan
          </Link>
        </section>
      </div>
    </div>
  );
}
