import { useRef, useState, type ReactNode } from 'react';
import { Download, KeyRound, Moon, RotateCcw, Sun, SunMoon, Trash2, Upload } from 'lucide-react';
import { useAccess } from '../hooks/useAccess';
import type { Accent, ThemeMode } from '../types';
import { useShallow } from 'zustand/react/shallow';
import { getAppData, useAppStore } from '../store/appStore';
import { toast } from '../store/toastStore';
import { exportJson, parseImport } from '../utils/storage';
import { Logo } from '../components/Logo';
import { PageHeader } from '../components/PageHeader';
import { Button, ConfirmDialog, cn } from '../components/ui';
import { TAGLINE } from '../data/constants';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="mb-4 text-[13px] font-bold tracking-[0.1em] text-muted uppercase">{title}</h2>
      {children}
    </section>
  );
}

const ACCENTS: { value: Accent; label: string; color: string }[] = [
  { value: 'blue', label: 'Biru Langit', color: '#3699E5' },
  { value: 'teal', label: 'Hijau Teduh', color: '#2FA59A' },
  { value: 'lavender', label: 'Ungu Lembut', color: '#8B7BD8' },
];

const MODES: { value: ThemeMode; label: string; icon: ReactNode }[] = [
  { value: 'light', label: 'Terang', icon: <Sun size={18} /> },
  { value: 'dark', label: 'Gelap', icon: <Moon size={18} /> },
  { value: 'system', label: 'Ikuti sistem', icon: <SunMoon size={18} /> },
];

export default function Settings() {
  const access = useAccess();
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const replaceAll = useAppStore((s) => s.replaceAll);
  const resetAll = useAppStore((s) => s.resetAll);
  const counts = useAppStore(
    useShallow((s) => ({ goals: s.goals.length, duas: s.duas.length, days: Object.keys(s.worship).length })),
  );
  const fileRef = useRef<HTMLInputElement>(null);
  const [confirm, setConfirm] = useState<'empty' | 'demo' | null>(null);
  const [name, setName] = useState(settings.name);

  const onImport = async (file: File) => {
    try {
      const data = parseImport(await file.text());
      replaceAll(data);
      setName(data.settings.name);
      toast('Data berhasil dipulihkan 🤍', 'success');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Gagal import data', 'danger');
    }
  };

  return (
    <div className="mx-auto max-w-2xl animate-fade-up">
      <PageHeader eyebrow="Pengaturan" title="⚙️ Pengaturan" />

      <div className="grid gap-5">
        <Section title="Profil">
          <label htmlFor="name" className="label">
            Nama pengguna
          </label>
          <div className="flex gap-2">
            <input
              id="name"
              className="input"
              placeholder="Nama panggilanmu"
              value={name}
              maxLength={40}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
              onBlur={() => {
                if (name.trim() !== settings.name) {
                  updateSettings({ name: name.trim() });
                  toast('Nama disimpan 🤍');
                }
              }}
            />
          </div>
          <p className="mt-1.5 text-[12px] text-faint">Dipakai untuk sapaan di Beranda.</p>
        </Section>

        <Section title="Tampilan">
          <p className="label">Mode</p>
          <div className="grid grid-cols-3 gap-2">
            {MODES.map((m) => (
              <button
                key={m.value}
                type="button"
                onClick={() => updateSettings({ mode: m.value })}
                className={cn(
                  'flex flex-col items-center gap-1.5 rounded-2xl border py-3 text-[13px] font-semibold transition',
                  settings.mode === m.value ? 'border-primary bg-soft text-primary-ink' : 'border-line text-muted',
                )}
              >
                {m.icon}
                {m.label}
              </button>
            ))}
          </div>

          <p className="label mt-5">Tema warna</p>
          <div className="grid grid-cols-3 gap-2">
            {ACCENTS.map((a) => (
              <button
                key={a.value}
                type="button"
                onClick={() => updateSettings({ accent: a.value })}
                className={cn(
                  'flex flex-col items-center gap-2 rounded-2xl border py-3 text-[13px] font-semibold transition',
                  settings.accent === a.value ? 'border-primary bg-soft text-primary-ink' : 'border-line text-muted',
                )}
              >
                <span className="h-7 w-7 rounded-full ring-4 ring-white/60" style={{ background: a.color }} />
                {a.label}
              </button>
            ))}
          </div>

          <label htmlFor="lang" className="label mt-5">
            Bahasa
          </label>
          <select id="lang" className="input" value={settings.language} onChange={() => undefined}>
            <option value="id">Bahasa Indonesia</option>
            <option disabled>English (segera hadir)</option>
          </select>

          <label className="mt-5 flex cursor-pointer items-center justify-between rounded-2xl bg-soft-2 px-4 py-3">
            <span className="text-[14px] font-semibold text-ink">📳 Getar saat tasbih</span>
            <input
              type="checkbox"
              checked={settings.vibration}
              onChange={(e) => updateSettings({ vibration: e.target.checked })}
              className="h-5 w-5 accent-[var(--primary)]"
            />
          </label>
        </Section>

        {access.state === 'active' && (
          <Section title="Akses & Perangkat">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-success-soft text-success">
                <KeyRound size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-bold text-ink">Nur Planner aktif ✓</p>
                <p className="truncate text-[13px] text-muted">
                  {[access.nama, access.email].filter(Boolean).join(' · ') || 'Kode aktivasi terpasang'}
                </p>
                <p className="mt-1 text-[13px] text-muted">
                  Perangkat terpakai: <b className="text-ink">{access.terpakai}</b> dari {access.batas}
                </p>
              </div>
            </div>
            <a
              href="./aktivasi/"
              className="mt-4 flex h-11 items-center justify-center rounded-2xl border border-line bg-soft text-[14px] font-semibold text-primary-ink"
            >
              Kelola perangkat / ganti HP
            </a>
          </Section>
        )}

        <Section title="Data">
          <p className="mb-4 text-[13.5px] leading-relaxed text-muted">
            Semua data tersimpan di browser perangkat ini ({counts.goals} goals, {counts.duas} doa, {counts.days} hari
            tercatat). Lakukan export secara berkala sebagai cadangan.
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            <Button
              variant="soft"
              icon={<Download size={18} />}
              onClick={() => {
                exportJson(getAppData());
                toast('Data berhasil di-export.');
              }}
            >
              Export Data
            </Button>
            <Button variant="soft" icon={<Upload size={18} />} onClick={() => fileRef.current?.click()}>
              Import Data
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onImport(f);
                e.target.value = '';
              }}
            />
          </div>
          <div className="mt-4 grid gap-2 border-t border-line pt-4 sm:grid-cols-2">
            <Button variant="outline" icon={<RotateCcw size={17} />} onClick={() => setConfirm('demo')}>
              Muat Data Contoh
            </Button>
            <Button variant="danger" icon={<Trash2 size={17} />} onClick={() => setConfirm('empty')}>
              Reset Data
            </Button>
          </div>
        </Section>

        <section className="soft-card flex flex-col items-center gap-3 p-6 text-center">
          <Logo />
          <p className="max-w-sm text-[13.5px] leading-relaxed text-muted italic">“{TAGLINE}”</p>
          <p className="text-[11.5px] text-faint">Versi 1.0 · Data lokal, tanpa akun</p>
        </section>
      </div>

      <ConfirmDialog
        open={!!confirm}
        title={confirm === 'empty' ? 'Reset semua data?' : 'Muat data contoh?'}
        message={
          confirm === 'empty'
            ? 'Goals, riwayat ibadah, amalan custom, doa tambahan & tasbih akan dihapus. Doa default akan dikembalikan. Tindakan ini tidak bisa dibatalkan — export data dulu jika perlu.'
            : 'Data saat ini akan diganti dengan data contoh (goals, riwayat 3 minggu, doa default).'
        }
        confirmLabel={confirm === 'empty' ? 'Ya, reset' : 'Muat contoh'}
        tone={confirm === 'empty' ? 'danger' : 'primary'}
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          resetAll(confirm === 'demo');
          toast(confirm === 'empty' ? 'Data telah direset.' : 'Data contoh dimuat 🤍');
        }}
      />
    </div>
  );
}
