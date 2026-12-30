import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CalendarDays, Flame, Plus } from 'lucide-react';
import type { Practice } from '../types';
import { useWorship, useWorshipHistory } from '../hooks/useWorship';
import { DateNavigator } from '../components/DateNavigator';
import { PrayerTracker } from '../components/PrayerTracker';
import { PracticeCard } from '../components/PracticeCard';
import { PracticeForm } from '../components/PracticeForm';
import { WeekChart } from '../components/WeekChart';
import { Button, ConfirmDialog, EmptyState, ProgressBar } from '../components/ui';
import { toast } from '../store/toastStore';
import { dayName, formatHijri, formatShort, todayKey } from '../utils/date';
import { prayerStreak, weekAverage } from '../utils/calculations';
import type { PracticeInput } from '../store/appStore';

export default function Worship() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const today = todayKey();
  const raw = params.get('tanggal');
  const date = raw && /^\d{4}-\d{2}-\d{2}$/.test(raw) && raw <= today ? raw : today;

  const { day, practices, stats, togglePrayer, togglePractice, setPracticeCount, setDayNotes, addPractice, updatePractice, deletePractice } =
    useWorship(date);
  const { worship } = useWorshipHistory();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Practice | null>(null);
  const [deleting, setDeleting] = useState<Practice | null>(null);

  const setDate = (d: string) => setParams(d === today ? {} : { tanggal: d }, { replace: true });
  const hijri = formatHijri(date);
  const recordedDays = Object.keys(worship).length;

  const submitPractice = (input: PracticeInput) => {
    if (editing) {
      updatePractice(editing.id, input);
      toast('Amalan diperbarui.');
    } else {
      addPractice(input);
      toast('Amalan berhasil ditambahkan 🤍');
    }
    setFormOpen(false);
    setEditing(null);
  };

  return (
    <div className="grid animate-fade-up grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section className="card p-5 sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <h1 className="flex items-center gap-2 text-[20px] font-extrabold tracking-tight whitespace-nowrap text-ink sm:text-[26px]">
            <span className="text-[26px]">🕌</span> Shalat &amp; Amalan
          </h1>
          <Link
            to="/ibadah/riwayat"
            className="flex shrink-0 items-center gap-1.5 rounded-[18px] border border-line bg-soft px-3.5 py-2.5 text-[14px] font-bold text-ink transition hover:brightness-[0.98] active:scale-95"
          >
            <span className="text-[17px]">📅</span> Riwayat
          </Link>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[17px] font-extrabold text-ink">{dayName(date)}</p>
            <p className="text-[15px] text-muted">{formatShort(date)}</p>
            {hijri && <p className="text-[12px] text-faint">{hijri}</p>}
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <DateNavigator date={date} onChange={setDate} />
            {date !== today && (
              <button type="button" onClick={() => setDate(today)} className="text-[12.5px] font-semibold text-primary">
                Kembali ke hari ini
              </button>
            )}
          </div>
        </div>

        <div className="mt-6 flex items-center gap-4">
          <span className="w-14 text-[20px] font-extrabold text-ink">{stats.percent}%</span>
          <ProgressBar value={stats.percent} size="lg" label="Progress ibadah hari ini" />
        </div>

        {/* Shalat wajib */}
        <div className="mt-6">
          <div className="mb-1 flex items-center justify-between">
            <h2 className="text-[13px] font-bold tracking-[0.1em] text-muted uppercase">Shalat Wajib</h2>
            <Link to="/jadwal" className="ml-auto mr-3 text-[12.5px] font-semibold text-primary">
              🕐 Jadwal
            </Link>
            <span className="text-[13px] font-semibold text-primary-ink">
              {stats.prayerDone}/{stats.prayerTotal}
            </span>
          </div>
          <PrayerTracker
            date={date}
            day={day}
            onToggle={(id) => {
              const done = togglePrayer(date, id);
              if (done && stats.prayerDone + 1 === stats.prayerTotal) toast('Masya Allah, 5 waktu lengkap hari ini 🤍', 'success');
            }}
          />
        </div>

        {/* Amalan tambahan */}
        <div className="mt-6 border-t border-line pt-5">
          <div className="mb-1 flex items-center justify-between gap-3">
            <h2 className="text-[13px] font-bold tracking-[0.1em] text-muted uppercase">Amalan Sunnah</h2>
            <span className="text-[13px] font-semibold text-primary-ink">
              {stats.practiceDone}/{stats.practiceTotal}
            </span>
          </div>
          {practices.length === 0 ? (
            <EmptyState emoji="📿" title="Belum ada amalan custom." description="Tambahkan amalan sunnah sesuai kemampuan." />
          ) : (
            <ul className="grid grid-cols-[minmax(0,1fr)] gap-1">
              {practices.map((p) => (
                <PracticeCard
                  key={p.id}
                  practice={p}
                  log={day?.practices[p.id]}
                  onToggle={() => {
                    if (togglePractice(date, p.id)) toast('Amalan berhasil dicatat.');
                  }}
                  onCount={(v) => {
                    const wasDone = !!day?.practices[p.id]?.completed;
                    if (setPracticeCount(date, p.id, v) && !wasDone) toast(`Target ${p.name} tercapai 🤍`, 'success');
                  }}
                  onEdit={() => {
                    setEditing(p);
                    setFormOpen(true);
                  }}
                  onDelete={() => setDeleting(p)}
                />
              ))}
            </ul>
          )}
          <Button
            variant="soft"
            block
            className="mt-3"
            icon={<Plus size={18} />}
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            Tambah Amalan
          </Button>
        </div>

        {/* Catatan harian */}
        <div className="mt-6 border-t border-line pt-5">
          <label htmlFor="day-notes" className="mb-2 block text-[13px] font-bold tracking-[0.1em] text-muted uppercase">
            Catatan Hari Ini
          </label>
          <textarea
            id="day-notes"
            rows={3}
            className="input resize-none"
            placeholder="Apa yang kamu syukuri hari ini? ✍️"
            value={day?.notes ?? ''}
            onChange={(e) => setDayNotes(date, e.target.value)}
          />
        </div>
      </section>

      {/* Panel samping */}
      <aside className="grid content-start gap-5">
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[15px] font-extrabold text-ink">7 Hari Terakhir</h2>
            <span className="rounded-full bg-soft px-2.5 py-1 text-[12px] font-bold text-primary-ink">
              Minggu ini {weekAverage(worship, practices, today)}%
            </span>
          </div>
          <WeekChart onSelect={setDate} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="soft-card p-4">
            <Flame className="text-warning" size={20} />
            <p className="mt-2 text-[22px] font-extrabold text-ink">{prayerStreak(worship, today)}</p>
            <p className="text-[12px] text-muted">hari 5 waktu beruntun</p>
          </div>
          <button type="button" onClick={() => navigate('/ibadah/riwayat')} className="soft-card p-4 text-left">
            <CalendarDays className="text-primary" size={20} />
            <p className="mt-2 text-[22px] font-extrabold text-ink">{recordedDays}</p>
            <p className="text-[12px] text-muted">hari tercatat</p>
          </button>
        </div>
      </aside>

      <PracticeForm
        open={formOpen}
        initial={editing}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSubmit={submitPractice}
      />
      <ConfirmDialog
        open={!!deleting}
        title="Hapus amalan?"
        message={`"${deleting?.name}" akan dihapus dari daftar amalan harian.`}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) deletePractice(deleting.id);
          toast('Amalan dihapus');
        }}
      />
    </div>
  );
}
