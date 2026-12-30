import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Bookmark, BookmarkCheck, CheckCircle2, PlayCircle } from 'lucide-react';
import surah from '../data/quran/al-waqiah.json';
import { useAppStore } from '../store/appStore';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { ToggleChip, cn } from '../components/ui';
import { toast } from '../store/toastStore';
import { todayKey } from '../utils/date';

/** Angka Arab-Indic untuk penanda akhir ayat. */
const toArabicDigits = (n: number) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);

export default function AlWaqiah() {
  const navigate = useNavigate();
  const last = useAppStore((s) => s.bacaan.waqiahLast);
  const doneToday = useAppStore((s) => !!s.bacaan.waqiahDone[todayKey()]);
  const doneCount = useAppStore((s) => Object.keys(s.bacaan.waqiahDone).length);
  const setWaqiahLast = useAppStore((s) => s.setWaqiahLast);
  const setWaqiahDone = useAppStore((s) => s.setWaqiahDone);

  const [showArti, setShowArti] = useLocalStorage('nur-planner:waqiah-arti', true);
  const [size, setSize] = useLocalStorage<'s' | 'm' | 'l'>('nur-planner:arab-size', 'm');
  const arabicSize = { s: 'text-[23px]', m: 'text-[27px]', l: 'text-[32px]' }[size];
  const refs = useRef<Record<number, HTMLLIElement | null>>({});

  const scrollTo = (n: number) => refs.current[n]?.scrollIntoView({ behavior: 'smooth', block: 'center' });

  // Buka dengan ?ayat=12 → langsung ke ayat tsb.
  useEffect(() => {
    const m = /ayat=(\d+)/.exec(window.location.hash);
    if (m) setTimeout(() => scrollTo(Number(m[1])), 150);
  }, []);

  const mark = (n: number) => {
    setWaqiahLast(n);
    toast(`Ditandai: terakhir dibaca ayat ${n}`);
  };

  const finish = () => {
    const next = !doneToday;
    setWaqiahDone(todayKey(), next);
    if (next) {
      setWaqiahLast(0);
      toast("Alhamdulillah, Al-Waqi'ah selesai dibaca hari ini ✨", 'success');
    }
  };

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
            Surat {surah.latin}
          </h1>
        </div>
        {doneToday && (
          <span className="shrink-0 rounded-full bg-success-soft px-3 py-1.5 text-[12px] font-bold text-success">✓ Hari ini</span>
        )}
      </div>

      <section className="card overflow-hidden">
        <div className="bg-gradient-to-br from-primary to-primary-strong px-5 py-6 text-center text-white">
          <p className="arabic text-[34px] leading-normal">{surah.name}</p>
          <p className="mt-1 text-[15px] font-bold">
            {surah.latin} · <span className="font-medium opacity-90">{surah.meaning}</span>
          </p>
          <p className="mt-1 text-[12.5px] opacity-85">Surat ke-{surah.number} · {surah.ayat.length} ayat · Makkiyah</p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 p-4">
          <ToggleChip active={showArti} onClick={() => setShowArti(!showArti)}>
            Terjemahan
          </ToggleChip>
          <div className="flex items-center gap-1" role="group" aria-label="Ukuran huruf Arab">
            {(['s', 'm', 'l'] as const).map((k) => (
              <ToggleChip key={k} active={size === k} onClick={() => setSize(k)} aria-label={`Huruf Arab ${k}`}>
                <span className={k === 's' ? 'text-[11px]' : k === 'm' ? 'text-[13px]' : 'text-[15px]'}>A</span>
              </ToggleChip>
            ))}
          </div>
          <span className="ml-auto text-[12px] text-muted">Selesai {doneCount}x</span>
        </div>
        {last > 0 && (
          <button
            type="button"
            onClick={() => scrollTo(last)}
            className="flex w-full items-center gap-2 border-t border-line bg-soft px-4 py-3 text-left text-[14px] font-bold text-primary-ink"
          >
            <PlayCircle size={18} /> Lanjutkan dari ayat {last}
          </button>
        )}
      </section>

      <p className="arabic mt-6 text-center text-[26px] text-ink">{surah.bismillah}</p>

      <ol className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-3">
        {surah.ayat.map((a) => {
          const isLast = a.n === last;
          return (
            <li
              key={a.n}
              id={`ayat-${a.n}`}
              ref={(el) => {
                refs.current[a.n] = el;
              }}
              data-testid="ayat"
              className={cn('card scroll-mt-24 p-4 sm:p-5', isLast && 'border-primary ring-2 ring-primary/20')}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-8 min-w-8 items-center justify-center rounded-full bg-soft px-2 text-[13px] font-extrabold text-primary-ink">
                  {a.n}
                </span>
                <button
                  type="button"
                  onClick={() => mark(a.n)}
                  aria-label={`Tandai terakhir dibaca ayat ${a.n}`}
                  className={cn(
                    'flex h-9 items-center gap-1 rounded-full px-3 text-[12px] font-semibold transition active:scale-95',
                    isLast ? 'bg-primary text-white' : 'text-muted hover:bg-soft',
                  )}
                >
                  {isLast ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
                  {isLast && 'Terakhir'}
                </button>
              </div>
              <p className={cn('arabic mt-3 text-ink', arabicSize)}>
                {a.ar} <span className="text-primary-ink">﴿{toArabicDigits(a.n)}﴾</span>
              </p>
              {showArti && (
                <p className="mt-2 text-[14px] leading-relaxed text-muted">
                  <span className="font-semibold text-ink">{a.n}.</span> {a.id}
                </p>
              )}
            </li>
          );
        })}
      </ol>

      <button
        type="button"
        onClick={finish}
        className={cn(
          'mt-5 flex h-13 w-full items-center justify-center gap-2 rounded-2xl text-[15px] font-bold transition active:scale-[0.98]',
          doneToday ? 'bg-success-soft text-success' : 'bg-primary text-white shadow-[0_8px_20px_-10px_var(--primary)]',
        )}
      >
        <CheckCircle2 size={19} /> {doneToday ? 'Sudah selesai hari ini (ketuk untuk batal)' : 'Tandai selesai dibaca hari ini'}
      </button>

      <p className="mt-6 px-1 text-[11.5px] leading-relaxed text-faint">
        Teks Arab &amp; terjemahan: Al-Qur&apos;an dan Terjemahannya, Kementerian Agama RI (quran.kemenag.go.id), melalui
        dataset terbuka rioastamal/quran-json.
      </p>
    </div>
  );
}
