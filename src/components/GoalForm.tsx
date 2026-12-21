import { useEffect, useState, type FormEvent } from 'react';
import type { Goal, GoalCategory, GoalStatus } from '../types';
import { GOAL_CATEGORIES, GOAL_EMOJIS, GOAL_STATUS } from '../data/constants';
import type { GoalInput } from '../store/appStore';
import { Button, Field, Modal, Segmented, cn } from './ui';

interface GoalFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (input: GoalInput) => void;
  initial?: Goal | null;
}

const blank: GoalInput = { title: '', category: 'spiritual', emoji: '🤲', status: 'pending', progress: 0 };

export function GoalForm({ open, onClose, onSubmit, initial }: GoalFormProps) {
  const [form, setForm] = useState<GoalInput>(blank);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setForm(
      initial
        ? {
            title: initial.title,
            category: initial.category,
            emoji: initial.emoji,
            status: initial.status,
            progress: initial.progress,
            targetDate: initial.targetDate,
            notes: initial.notes,
          }
        : blank,
    );
  }, [open, initial]);

  const set = <K extends keyof GoalInput>(k: K, v: GoalInput[K]) => setForm((f) => ({ ...f, [k]: v }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Nama goal wajib diisi.');
      return;
    }
    onSubmit({
      ...form,
      title: form.title.trim(),
      notes: form.notes?.trim() || undefined,
      targetDate: form.targetDate || undefined,
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Edit Goals / Hajat' : 'Tambah Goals / Hajat'}
      subtitle="Tuliskan impianmu, lalu iringi dengan doa & ikhtiar 🤍"
      footer={
        <Button type="submit" form="goal-form" block size="lg">
          {initial ? 'Simpan Perubahan' : 'Tambah Goal'}
        </Button>
      }
    >
      <form id="goal-form" onSubmit={submit} className="space-y-5 pt-1">
        <Field label="Nama goal" htmlFor="goal-title">
          <input
            id="goal-title"
            className={cn('input', error && 'border-danger')}
            placeholder="Contoh: Umroh bersama orang tua"
            value={form.title}
            onChange={(e) => {
              set('title', e.target.value);
              setError('');
            }}
            autoFocus
          />
          {error && <p className="mt-1.5 text-[12.5px] font-medium text-danger">{error}</p>}
        </Field>

        <Field label="Icon / emoji">
          <div className="grid grid-cols-8 gap-1.5">
            {GOAL_EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => set('emoji', em)}
                aria-label={`Pilih ${em}`}
                className={cn(
                  'flex aspect-square items-center justify-center rounded-xl border text-[20px] transition active:scale-90',
                  form.emoji === em ? 'border-primary bg-soft ring-2 ring-primary/25' : 'border-line bg-card',
                )}
              >
                {em}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Kategori">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(Object.keys(GOAL_CATEGORIES) as GoalCategory[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => set('category', c)}
                className={cn(
                  'flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-[13px] font-semibold transition',
                  form.category === c ? 'border-primary bg-soft text-primary-ink' : 'border-line bg-card text-muted',
                )}
              >
                <span>{GOAL_CATEGORIES[c].emoji}</span>
                {GOAL_CATEGORIES[c].label}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Status">
          <Segmented<GoalStatus>
            value={form.status}
            onChange={(v) =>
              setForm((f) => ({
                ...f,
                status: v,
                progress: v === 'completed' ? 100 : v === 'pending' ? 0 : f.progress > 0 && f.progress < 100 ? f.progress : 25,
              }))
            }
            options={(Object.keys(GOAL_STATUS) as GoalStatus[]).map((s) => ({ value: s, label: GOAL_STATUS[s].label }))}
          />
        </Field>

        {form.status === 'progress' && (
          <Field label={`Progress: ${form.progress}%`}>
            <input
              type="range"
              min={0}
              max={99}
              step={5}
              value={form.progress}
              onChange={(e) => set('progress', Number(e.target.value))}
              className="w-full accent-[var(--primary)]"
            />
          </Field>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Target tanggal" hint="(opsional)" htmlFor="goal-date">
            <input
              id="goal-date"
              type="date"
              className="input"
              value={form.targetDate ?? ''}
              onChange={(e) => set('targetDate', e.target.value)}
            />
          </Field>
        </div>

        <Field label="Catatan" hint="(opsional)" htmlFor="goal-notes">
          <textarea
            id="goal-notes"
            rows={3}
            className="input resize-none"
            placeholder="Langkah ikhtiar, doa khusus, atau niat…"
            value={form.notes ?? ''}
            onChange={(e) => set('notes', e.target.value)}
          />
        </Field>
      </form>
    </Modal>
  );
}
