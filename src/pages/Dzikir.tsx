import { useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, RotateCcw, Sun, Sunset } from 'lucide-react';
import { DZIKIR } from '../data/dzikir';
import { useAppStore } from '../store/appStore';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { ProgressBar, Segmented, ToggleChip, cn } from '../components/ui';
import { toast } from '../store/toastStore';
import { todayKey } from '../utils/date';
import { vibrate } from '../utils/storage';
import type { DzikirTime } from '../types';

const EMPTY: Record<string, number> = {};
const DZIKIR_PRACTICE_ID = 'pr-dzikir';

/** Pagi sampai jam 14:59, setelah itu petang. */
const defaultTime = (): DzikirTime => (new Date().getHours() < 15 ? 'pagi' : 'petang');

const dzikirFor = (time: DzikirTime) => DZIKIR.filter((d) => d.time === 'both' || d.time === time);

export default function Dzikir() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const time: DzikirTime = params.get('waktu') === 'petang' ? 'petang' : params.get('waktu') === 'pagi' ? 'pagi' : defaultTime();
  const setTime = (t: DzikirTime) => setParams({ waktu: t }, { replace: true });

  const date = todayKey();
  const counts = useAppStore((s) => s.bacaan.dzikir[date]?.[time]) ?? EMPTY;
  const other = useAppStore((s) => s.bacaan.dzikir[date]?.[time === 'pagi' ? 'petang' : 'pagi']) ?? EMPTY;
  const setDzikirCount = useAppStore((s) => s.setDzikirCount);
  const resetDzikir = useAppStore((s) => s.resetDzikir);
  const vibration = useAppStore((s) => s.settings.vibration);

  const [showLatin, setShowLatin] = useLocalStorage('nur-planner:dzikir-latin', true);
  const [showArti, setShowArti] = useLocalStorage('nur-planner:dzikir-arti', true);
  const [size, setSize] = useLocalStorage<'s' | 'm' | 'l'>('nur-planner:arab-size', 'm');

  const items = useMemo(() => dzikirFor(time), [time]);
  const done = items.filter((d) => (counts[d.id] ?? 0) >= d.count).length;
  const percent = (done / items.length) * 100;

  const tap = (id: string, count: number) => {
    const current = counts[id] ?? 0;
    if (current >= count) return;
    const next = current + 1;
    setDzikirCount(date, time, id, next);
    if (vibration) vibrate(next >= count ? 35 : 12);
    if (next < count) return;

    const nowDone = done + 1;
    if (nowDone < items.length) return;
    toast(`Alhamdulillah, dzikir ${time} selesai ✨`, 'success');
    // Jika pagi & petang sama-sama selesai, tandai amalan "Dzikir Pagi & Petang" hari ini.
    const otherItems = dzikirFor(time === 'pagi' ? 'petang' : 'pagi');
    const otherDone = otherItems.every((d) => (other[d.id] ?? 0) >= d.count);
    const state = useAppStore.getState();
    const practice = state.practices.find((p) => p.id === DZIKIR_PRACTICE_ID);
    if (otherDone && practice && !state.worship[date]?.practices[DZIKIR_PRACTICE_ID]?.completed) {
      state.togglePractice(date, DZIKIR_PRACTICE_ID);
      toast('Amalan "Dzikir Pagi & Petang" ditandai selesai', 'success');
    }
  };

  const arabicSize = { s: 'text-[21px]', m: 'text-[25px]', l: 'text-[30px]' }[size];

  return (
    <div className="mx-auto max-w-2xl animate-fade-up">
      <div className="mb-5 flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Kembali"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-line bg-card text-ink active:scale-90"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-[11.5px] font-bold tracking-[0.12em] text-muted uppercase">Bacaan Harian</p>
          <h1 className="truncate text-[22px] font-extrabold tracking-tight text-ink sm:text-[24px]">
            Dzikir Pagi &amp; Petang
          </h1>
        </div>
      </div>

      <section className="card sticky top-2 z-10 p-4">
        <Segmented
          value={time}
          onChange={setTime}
          options={[
            { value: 'pagi', label: '☀️ Pagi' },
            { value: 'petang', label: '🌇 Petang' },
          ]}
        />
        <div className="mt-3 flex items-center gap-3">
          <ProgressBar value={percent} size="sm" tone={done === items.length ? 'success' : 'primary'} className="flex-1" label={`Progres dzikir ${time}`} />
          <span className="shrink-0 text-[13px] font-bold text-primary-ink">
            {done}/{items.length}
          </span>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <ToggleChip active={showLatin} onClick={() => setShowLatin(!showLatin)}>
            Latin
          </ToggleChip>
          <ToggleChip active={showArti} onClick={() => setShowArti(!showArti)}>
            Terjemahan
          </ToggleChip>
          <div className="ml-auto flex items-center gap-1" role="group" aria-label="Ukuran huruf Arab">
            {(['s', 'm', 'l'] as const).map((k) => (
              <ToggleChip key={k} active={size === k} onClick={() => setSize(k)} aria-label={`Huruf Arab ${k}`}>
                <span className={k === 's' ? 'text-[11px]' : k === 'm' ? 'text-[13px]' : 'text-[15px]'}>A</span>
              </ToggleChip>
            ))}
          </div>
        </div>
      </section>

      <p className="mt-4 px-1 text-[12.5px] leading-relaxed text-muted">
        {time === 'pagi' ? <Sun size={14} className="mr-1 inline" /> : <Sunset size={14} className="mr-1 inline" />}
        {time === 'pagi'
          ? 'Dibaca setelah Subuh hingga sebelum Dzuhur (utamanya sebelum matahari terbit).'
          : 'Dibaca setelah Ashar hingga malam (utamanya sebelum Maghrib).'}{' '}
        Ketuk tombol hitung setiap selesai membaca.
      </p>

      <ol className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-3">
        {items.map((d, i) => {
          const c = counts[d.id] ?? 0;
          const complete = c >= d.count;
          return (
            <li
              key={d.id}
              data-testid="dzikir-item"
              className={cn('card p-4 transition sm:p-5', complete && 'border-success/50 bg-success-soft/40')}
            >
              <div className="flex items-start gap-3">
                <span
                  className={cn(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[13px] font-extrabold',
                    complete ? 'bg-success text-white' : 'bg-soft text-primary-ink',
                  )}
                >
                  {complete ? <Check size={16} strokeWidth={3} /> : i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-[15px] leading-snug font-bold text-ink">{d.title}</h2>
                  <p className="text-[12px] text-muted">Dibaca {d.count}x</p>
                </div>
              </div>

              <p className={cn('arabic mt-4 text-ink', arabicSize)}>{d.arabic}</p>
              {showLatin && <p className="mt-3 text-[13.5px] leading-relaxed text-primary-ink italic">{d.latin}</p>}
              {showArti && <p className="mt-2 text-[13.5px] leading-relaxed text-muted">“{d.translation}”</p>}
              <p className="mt-3 text-[11.5px] font-semibold text-faint">📖 {d.source}</p>

              <div className="mt-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => tap(d.id, d.count)}
                  disabled={complete}
                  aria-label={`Hitung ${d.title}`}
                  className={cn(
                    'flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl text-[15px] font-bold transition active:scale-[0.98]',
                    complete
                      ? 'bg-success-soft text-success'
                      : 'bg-primary text-white shadow-[0_6px_16px_-8px_var(--primary)]',
                  )}
                >
                  {complete ? (
                    <>
                      <Check size={18} strokeWidth={3} /> Selesai
                    </>
                  ) : (
                    <>
                      {d.count > 1 ? `Hitung ${c}/${d.count}` : 'Tandai sudah dibaca'}
                    </>
                  )}
                </button>
                {c > 0 && (
                  <button
                    type="button"
                    onClick={() => setDzikirCount(date, time, d.id, c - 1)}
                    aria-label={`Kurangi hitungan ${d.title}`}
                    className="flex h-12 w-12 items-center justify-center rounded-2xl border border-line bg-card text-muted active:scale-95"
                  >
                    <RotateCcw size={17} />
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => {
            resetDzikir(date, time);
            toast(`Hitungan dzikir ${time} direset`);
          }}
          className="h-11 flex-1 rounded-2xl border border-line bg-card text-[14px] font-semibold text-muted active:scale-[0.98]"
        >
          Reset hitungan {time}
        </button>
        <Link
          to="/al-waqiah"
          className="flex h-11 flex-1 items-center justify-center rounded-2xl bg-soft text-[14px] font-bold text-primary-ink active:scale-[0.98]"
        >
          📖 Lanjut baca Al-Waqi&apos;ah
        </Link>
      </div>

      <p className="mt-6 px-1 text-[11.5px] leading-relaxed text-faint">
        Sumber teks Arab: Hisnul Muslim (Sa&apos;id bin Ali Al-Qahthani) melalui dataset terbuka Morning-And-Evening-Adhkar-DB.
        Terjemahan ayat Al-Qur&apos;an: Kemenag RI. Latin &amp; terjemahan dzikir lainnya adalah bantuan baca — cocokkan dengan
        buku dzikir atau guru yang Anda percaya.
      </p>
    </div>
  );
}

