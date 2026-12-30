import { useMemo, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, Settings } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { useWorship, useWorshipHistory } from '../hooks/useWorship';
import { useGoals } from '../hooks/useGoals';
import { PRAYERS, DUA_CATEGORIES } from '../data/constants';
import { LogoMark } from '../components/Logo';
import { WeekChart } from '../components/WeekChart';
import { NextPrayerCard } from '../components/NextPrayerCard';
import { BacaanShortcuts } from '../components/BacaanShortcuts';
import { ProgressBar, cn } from '../components/ui';
import { formatHijri, formatLong, greeting, todayKey } from '../utils/date';
import { weekAverage } from '../utils/calculations';
import { toast } from '../store/toastStore';

function SummaryCard({
  to,
  emoji,
  title,
  value,
  caption,
  progress,
}: {
  to: string;
  emoji: string;
  title: string;
  value: ReactNode;
  caption: string;
  progress?: number;
}) {
  return (
    <Link
      to={to}
      className="soft-card group flex flex-col p-4 transition hover:-translate-y-0.5 hover:shadow-soft active:scale-[0.98] sm:p-5"
    >
      <div className="flex items-center justify-between">
        <span className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-card text-[20px] shadow-sm">{emoji}</span>
        <ChevronRight size={18} className="text-faint transition group-hover:translate-x-0.5" />
      </div>
      <p className="mt-3 text-[13px] font-semibold text-muted">{title}</p>
      <p className="mt-0.5 text-[24px] leading-tight font-extrabold text-ink">{value}</p>
      {progress !== undefined && <ProgressBar value={progress} size="sm" className="mt-2.5" />}
      <p className="mt-2 text-[12px] text-muted">{caption}</p>
    </Link>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const today = todayKey();
  const name = useAppStore((s) => s.settings.name);
  const duas = useAppStore((s) => s.duas);
  const tasbihToday = useAppStore((s) => s.tasbih.log[today] ?? 0);
  const { day, stats, togglePrayer } = useWorship(today);
  const { worship, practices } = useWorshipHistory();
  const { goals, stats: goalStats } = useGoals();

  const hijri = formatHijri(today);
  const favorites = duas.filter((d) => d.favorite);
  const weekAvg = weekAverage(worship, practices, today);
  const activeGoals = goals.filter((g) => g.status !== 'completed').slice(0, 3);

  // Doa pilihan hari ini: bergilir berdasarkan tanggal
  const dailyDua = useMemo(() => {
    const pool = favorites.length ? favorites : duas;
    if (!pool.length) return null;
    const n = Math.floor(new Date(today).getTime() / 86400000);
    return pool[n % pool.length];
  }, [favorites, duas, today]);

  return (
    <div className="animate-fade-up space-y-5">
      {/* Header */}
      <header className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <LogoMark className="lg:hidden" />
          <div>
            <p className="text-[13.5px] font-medium text-muted">
              {greeting()}, {name || 'Sahabat'} 👋
            </p>
            <h1 className="mt-0.5 text-[21px] leading-tight font-extrabold tracking-tight text-ink sm:text-[28px]">
              Hari ini, jangan lupa bersyukur 🤍
            </h1>
          </div>
        </div>
        <Link
          to="/pengaturan"
          aria-label="Pengaturan"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-line bg-card text-muted lg:hidden"
        >
          <Settings size={20} />
        </Link>
      </header>

      <NextPrayerCard />

      {/* Kartu hari ini */}
      <section className="card overflow-hidden">
        <div className="bg-gradient-to-br from-soft to-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[17px] font-extrabold text-ink">{formatLong(today)}</p>
              {hijri && <p className="text-[13px] font-medium text-primary-ink">🌙 {hijri}</p>}
            </div>
            <span className="rounded-full border border-line bg-card px-3.5 py-1.5 text-[13px] font-extrabold text-primary-ink">
              Ibadah {stats.percent}%
            </span>
          </div>

          <p className="mt-5 mb-2.5 text-[12px] font-bold tracking-[0.1em] text-muted uppercase">Shalat hari ini</p>
          <div className="grid grid-cols-5 gap-2">
            {PRAYERS.map((p) => {
              const done = !!day?.prayers[p.id];
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={done}
                  onClick={() => {
                    const next = togglePrayer(today, p.id);
                    if (next && stats.prayerDone + 1 === 5) toast('Masya Allah, 5 waktu lengkap hari ini 🤍', 'success');
                  }}
                  className={cn(
                    'flex flex-col items-center gap-1 rounded-2xl border py-3 text-[12px] font-bold transition active:scale-95',
                    done
                      ? 'border-primary bg-primary text-white shadow-[0_6px_14px_-6px_var(--primary)]'
                      : 'border-line bg-card text-muted',
                  )}
                >
                  <span className="text-[17px]">{done ? '✓' : '○'}</span>
                  {p.name.replace('Sholat ', '')}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bacaan harian */}
      <BacaanShortcuts />

      {/* Ringkasan */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <SummaryCard
          to="/ibadah"
          emoji="🕌"
          title="Shalat Hari Ini"
          value={`${stats.prayerDone} / ${stats.prayerTotal}`}
          progress={(stats.prayerDone / stats.prayerTotal) * 100}
          caption={
            stats.prayerDone === stats.prayerTotal
              ? 'Alhamdulillah, lengkap 🤍'
              : `${stats.prayerDone} dari ${stats.prayerTotal} selesai`
          }
        />
        <SummaryCard
          to="/ibadah"
          emoji="📿"
          title="Amalan Hari Ini"
          value={`${stats.practiceDone} / ${stats.practiceTotal}`}
          progress={stats.practiceTotal ? (stats.practiceDone / stats.practiceTotal) * 100 : 0}
          caption={`${stats.practiceDone} amalan selesai`}
        />
        <SummaryCard
          to="/goals"
          emoji="🏆"
          title="Hajat & Goals"
          value={`${goalStats.completed} / ${goalStats.total}`}
          progress={goalStats.percent}
          caption={`${goalStats.completed} tercapai · ${goalStats.inProgress} proses`}
        />
        <SummaryCard
          to="/doa"
          emoji="❤️"
          title="Doa Favorit"
          value={favorites.length}
          caption={`${duas.length} doa tersimpan`}
        />
      </section>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* Grafik mingguan */}
        <section className="card p-5">
          <div className="mb-4 flex items-start justify-between gap-2">
            <div>
              <h2 className="text-[16px] font-extrabold text-ink">Perjalanan Ibadah</h2>
              <p className="text-[13px] text-muted">
                Rata-rata ibadah minggu ini: <b className="text-primary-ink">{weekAvg}%</b>
              </p>
            </div>
            <Link to="/ibadah/riwayat" className="text-[13px] font-bold text-primary">
              Riwayat
            </Link>
          </div>
          <WeekChart onSelect={(d) => navigate(d === today ? '/ibadah' : `/ibadah?tanggal=${d}`)} />
        </section>

        {/* Tasbih + Goals */}
        <section className="grid content-start gap-4">
          <Link
            to="/tasbih"
            className="flex items-center gap-4 rounded-[24px] bg-primary p-5 text-white shadow-[0_14px_30px_-14px_var(--primary)] transition active:scale-[0.98]"
          >
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white/20 text-[26px]">📿</span>
            <div className="flex-1">
              <p className="text-[13px] font-semibold text-white/80">Tasbih hari ini</p>
              <p className="text-[24px] leading-tight font-extrabold">{tasbihToday} bacaan</p>
            </div>
            <span className="rounded-full bg-white/20 px-3.5 py-2 text-[13px] font-bold">Mulai</span>
          </Link>

          <div className="card p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[16px] font-extrabold text-ink">Hajat yang sedang diikhtiarkan</h2>
              <Link to="/goals" className="text-[13px] font-bold text-primary">
                Semua
              </Link>
            </div>
            {activeGoals.length === 0 ? (
              <p className="rounded-2xl bg-soft-2 p-3 text-[13.5px] text-muted">
                {goals.length ? 'Masya Allah, semua hajat sudah terkabul 🤍' : 'Belum ada goals. Yuk tuliskan hajat dan impianmu 🤍'}
              </p>
            ) : (
              <ul className="grid gap-2.5">
                {activeGoals.map((g) => (
                  <li key={g.id} className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] bg-soft text-[18px]">
                      {g.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14.5px] font-bold text-ink">{g.title}</p>
                      <ProgressBar value={g.progress} size="xs" className="mt-1.5" />
                    </div>
                    <span className="text-[12.5px] font-bold text-primary-ink">{g.progress}%</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      {/* Doa pilihan hari ini */}
      {dailyDua && (
        <section className="soft-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[12px] font-bold tracking-[0.1em] text-muted uppercase">Doa pilihan hari ini</p>
            <span className="rounded-full border border-line bg-card px-2.5 py-1 text-[12px] font-semibold text-primary-ink">
              {DUA_CATEGORIES[dailyDua.category].emoji} {DUA_CATEGORIES[dailyDua.category].label}
            </span>
          </div>
          <h2 className="mt-2 text-[17px] font-extrabold text-ink">{dailyDua.title}</h2>
          <p lang="ar" className="arabic mt-3 rounded-[20px] border border-line bg-card px-4 py-3 text-right text-[24px] text-ink">
            {dailyDua.arabic}
          </p>
          <p className="mt-3 text-[14px] leading-relaxed text-muted">{dailyDua.translation}</p>
          <Link to="/doa" className="mt-3 inline-flex items-center gap-1 text-[13.5px] font-bold text-primary">
            Buka kumpulan doa <ChevronRight size={16} />
          </Link>
        </section>
      )}
    </div>
  );
}
