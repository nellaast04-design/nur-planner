import { Minus, Pencil, Plus, Trash2 } from 'lucide-react';
import type { Goal, GoalStatus } from '../types';
import { GOAL_CATEGORIES, GOAL_STATUS } from '../data/constants';
import { formatMedium } from '../utils/date';
import { Button, IconButton, Modal, Pill, ProgressBar, Segmented } from './ui';

interface GoalDetailProps {
  goal: Goal | null;
  onClose: () => void;
  onStatus: (goal: Goal, status: GoalStatus) => void;
  onProgress: (goal: Goal, progress: number) => void;
  onEdit: (goal: Goal) => void;
  onDelete: (goal: Goal) => void;
}

export function GoalDetail({ goal, onClose, onStatus, onProgress, onEdit, onDelete }: GoalDetailProps) {
  if (!goal) return null;
  const cat = GOAL_CATEGORIES[goal.category];
  const done = goal.status === 'completed';

  return (
    <Modal
      open={!!goal}
      onClose={onClose}
      title="Detail Hajat"
      footer={
        <div className="flex gap-2">
          <Button variant="danger" icon={<Trash2 size={16} />} onClick={() => onDelete(goal)}>
            Hapus
          </Button>
          <Button variant="soft" block icon={<Pencil size={16} />} onClick={() => onEdit(goal)}>
            Edit Goal
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        <div className="flex items-center gap-4 rounded-[20px] border border-line bg-soft p-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-card text-[28px] shadow-sm">
            {goal.emoji}
          </span>
          <div className="min-w-0">
            <p className={`text-[18px] font-extrabold ${done ? 'text-muted line-through' : 'text-ink'}`}>{goal.title}</p>
            <div className="mt-1 flex flex-wrap gap-1.5">
              <Pill tone="white">
                {cat.emoji} {cat.label}
              </Pill>
              <Pill tone={GOAL_STATUS[goal.status].tone === 'muted' ? 'muted' : GOAL_STATUS[goal.status].tone}>
                {GOAL_STATUS[goal.status].label}
              </Pill>
            </div>
          </div>
        </div>

        {done && (
          <div className="animate-fade-up rounded-[20px] bg-success-soft px-4 py-3 text-center">
            <p className="text-[16px] font-bold text-success">Alhamdulillah 🤍</p>
            {goal.completedAt && (
              <p className="text-[13px] text-success/80">Terkabul pada {formatMedium(goal.completedAt)}</p>
            )}
          </div>
        )}

        <div>
          <p className="label">Ubah status</p>
          <Segmented<GoalStatus>
            value={goal.status}
            onChange={(s) => onStatus(goal, s)}
            options={(Object.keys(GOAL_STATUS) as GoalStatus[]).map((s) => ({ value: s, label: GOAL_STATUS[s].label }))}
          />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="label mb-0">Progress</p>
            <span className="text-[15px] font-extrabold text-primary-ink">{goal.progress}%</span>
          </div>
          <div className="flex items-center gap-3">
            <IconButton label="Kurangi progress" size="sm" onClick={() => onProgress(goal, goal.progress - 10)}>
              <Minus size={16} />
            </IconButton>
            <ProgressBar value={goal.progress} size="md" tone={done ? 'success' : 'primary'} />
            <IconButton label="Tambah progress" size="sm" onClick={() => onProgress(goal, goal.progress + 10)}>
              <Plus size={16} />
            </IconButton>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-3 text-[13px]">
          <div className="rounded-2xl border border-line p-3">
            <dt className="text-muted">Dibuat</dt>
            <dd className="font-semibold text-ink">{formatMedium(goal.createdAt)}</dd>
          </div>
          <div className="rounded-2xl border border-line p-3">
            <dt className="text-muted">Target</dt>
            <dd className="font-semibold text-ink">{goal.targetDate ? formatMedium(goal.targetDate) : '—'}</dd>
          </div>
        </dl>

        {goal.notes && (
          <div>
            <p className="label">Catatan</p>
            <p className="rounded-2xl bg-soft-2 p-3 text-[14px] leading-relaxed whitespace-pre-line text-ink">
              {goal.notes}
            </p>
          </div>
        )}
      </div>
    </Modal>
  );
}
