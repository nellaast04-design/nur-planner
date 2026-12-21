import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, X } from 'lucide-react';
import { useTasbih } from '../hooks/useTasbih';
import { useAppStore } from '../store/appStore';
import { DZIKIR_PRESETS, TASBIH_TARGETS } from '../data/constants';
import { TasbihCounter } from '../components/TasbihCounter';
import { Chip } from '../components/ui';
import { toast } from '../store/toastStore';
import { todayKey } from '../utils/date';

export default function Tasbih() {
  const navigate = useNavigate();
  const { tasbih, setTasbih } = useTasbih();
  const dua = useAppStore((s) => s.duas.find((d) => d.id === tasbih.duaId));
  const vibration = useAppStore((s) => s.settings.vibration);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const [custom, setCustom] = useState('');
  const todayTotal = tasbih.log[todayKey()] ?? 0;

  const choosePreset = (label: string, target: number) =>
    setTasbih({ label, target, count: 0, duaId: undefined });

  return (
    <div className="mx-auto max-w-2xl animate-fade-up">
      <div className="mb-5 flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Kembali"
          className="flex h-11 w-11 items-center justify-center rounded-2xl border border-line bg-card text-ink active:scale-90"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1">
          <p className="text-[11.5px] font-bold tracking-[0.12em] text-muted uppercase">Dzikir</p>
          <h1 className="text-[24px] font-extrabold tracking-tight text-ink">📿 Tasbih Digital</h1>
        </div>
        <div className="rounded-2xl border border-line bg-soft px-3 py-2 text-right">
          <p className="text-[11px] text-muted">Hari ini</p>
          <p className="text-[16px] font-extrabold text-primary-ink">{todayTotal}</p>
        </div>
      </div>

      <section className="card px-4 py-6 sm:px-8 sm:py-8">
        {dua ? (
          <div className="mb-5 flex items-center justify-between gap-2 rounded-2xl border border-line bg-soft px-4 py-2.5">
            <p className="min-w-0 truncate text-[13.5px] font-semibold text-primary-ink">
              🤲 Menghitung doa: {dua.title} <span className="font-normal text-muted">(total {dua.readCount}x)</span>
            </p>
            <button
              type="button"
              aria-label="Lepas doa"
              onClick={() => choosePreset('Subhanallah', 33)}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-card text-muted"
            >
              <X size={14} />
            </button>
          </div>
        ) : (
          <div className="no-scrollbar -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 sm:-mx-8 sm:px-8">
            {DZIKIR_PRESETS.map((p) => (
              <Chip key={p.label} active={tasbih.label === p.label} onClick={() => choosePreset(p.label, p.target)}>
                {p.label}
              </Chip>
            ))}
          </div>
        )}

        <TasbihCounter
          arabic={dua && dua.arabic.length < 90 ? dua.arabic : undefined}
          onComplete={() => toast('Alhamdulillah, target tercapai 🤍', 'success')}
        />

        <div className="mt-8 border-t border-line pt-5">
          <p className="mb-2 text-[13px] font-bold text-muted">Target</p>
          <div className="flex flex-wrap items-center gap-2">
            {TASBIH_TARGETS.map((t) => (
              <Chip key={t} active={tasbih.target === t} onClick={() => setTasbih({ target: t })}>
                {t}
              </Chip>
            ))}
            <form
              className="flex items-center gap-1.5"
              onSubmit={(e) => {
                e.preventDefault();
                const n = Math.round(Number(custom));
                if (n > 0) {
                  setTasbih({ target: n });
                  setCustom('');
                  toast(`Target diatur ke ${n}`);
                }
              }}
            >
              <input
                type="number"
                min={1}
                inputMode="numeric"
                value={custom}
                onChange={(e) => setCustom(e.target.value)}
                placeholder="Custom"
                aria-label="Target custom"
                className="h-10 w-24 rounded-full border border-line bg-card px-4 text-[13.5px] text-ink outline-none focus:border-primary"
              />
              {custom && (
                <button type="submit" className="h-10 rounded-full bg-primary px-4 text-[13px] font-bold text-white">
                  Atur
                </button>
              )}
            </form>
          </div>
          <label className="mt-4 flex cursor-pointer items-center justify-between rounded-2xl bg-soft-2 px-4 py-3">
            <span className="text-[14px] font-semibold text-ink">📳 Getar setiap tap</span>
            <input
              type="checkbox"
              checked={vibration}
              onChange={(e) => updateSettings({ vibration: e.target.checked })}
              className="h-5 w-5 accent-[var(--primary)]"
            />
          </label>
          <p className="mt-3 text-center text-[12px] text-faint">Tips: di laptop, tekan Spasi untuk menghitung.</p>
        </div>
      </section>
    </div>
  );
}
