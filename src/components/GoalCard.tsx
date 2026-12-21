import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';
import type { Goal } from '../types';
import { GOAL_CATEGORIES } from '../data/constants';
import { formatMedium } from '../utils/date';
import { Checkbox, ProgressBar, cn } from './ui';

interface GoalCardProps {
  goal: Goal;
  onToggle: (goal: Goal) => void;
  onOpen: (goal: Goal) => void;
  sortable: boolean;
}

export function GoalCard({ goal, onToggle, onOpen, sortable }: GoalCardProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: goal.id,
    disabled: !sortable,
  });
  const done = goal.status === 'completed';
  const cat = GOAL_CATEGORIES[goal.category];

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        'soft-card relative flex items-center gap-2 py-3.5 pr-3.5 pl-1.5 transition-shadow sm:gap-3 sm:py-4',
        isDragging && 'z-10 shadow-xl ring-2 ring-primary/30',
      )}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={`Geser untuk mengubah urutan ${goal.title}`}
        disabled={!sortable}
        className={cn(
          'flex h-10 w-7 shrink-0 touch-none items-center justify-center rounded-lg text-faint',
          sortable ? 'cursor-grab active:cursor-grabbing hover:text-muted' : 'opacity-30',
        )}
      >
        <GripVertical size={20} />
      </button>

      <Checkbox
        checked={done}
        onChange={() => onToggle(goal)}
        label={done ? `Tandai ${goal.title} belum terkabul` : `Tandai ${goal.title} terkabul`}
        size="lg"
      />

      <button type="button" onClick={() => onOpen(goal)} className="min-w-0 flex-1 py-1 pl-1 text-left">
        <p
          className={cn(
            'truncate text-[16.5px] font-bold transition-colors sm:text-[17.5px]',
            done ? 'text-faint line-through decoration-2' : 'text-ink',
          )}
        >
          {goal.title}
        </p>
        {goal.status === 'progress' ? (
          <div className="mt-1.5 flex items-center gap-2">
            <ProgressBar value={goal.progress} size="xs" tone="warning" className="max-w-[140px]" />
            <span className="text-[12px] font-semibold text-warning">{goal.progress}%</span>
          </div>
        ) : (
          <p className="mt-0.5 truncate text-[12.5px] text-muted">
            {done && goal.completedAt
              ? `Alhamdulillah 🤍 · ${formatMedium(goal.completedAt)}`
              : `${cat.emoji} ${cat.label}${goal.targetDate ? ` · target ${formatMedium(goal.targetDate)}` : ''}`}
          </p>
        )}
      </button>

      <button
        type="button"
        onClick={() => onOpen(goal)}
        aria-label={`Detail ${goal.title}`}
        className="flex h-11 w-12 shrink-0 items-center justify-center rounded-[14px] border border-line bg-card text-[20px] shadow-sm transition active:scale-90"
      >
        {goal.emoji || '🤲'}
      </button>
    </li>
  );
}
