import { useMemo, useState } from 'react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { restrictToVertical } from '../utils/dnd';
import { GripVertical, Plus } from 'lucide-react';
import type { Goal, GoalStatus } from '../types';
import { useGoals } from '../hooks/useGoals';
import { GoalCard } from '../components/GoalCard';
import { GoalForm } from '../components/GoalForm';
import { GoalDetail } from '../components/GoalDetail';
import { Button, ConfirmDialog, EmptyState, ProgressBar, Segmented } from '../components/ui';
import { toast } from '../store/toastStore';
import type { GoalInput } from '../store/appStore';

type Filter = 'all' | GoalStatus;

export default function Goals() {
  const { goals, stats, addGoal, updateGoal, setGoalStatus, deleteGoal, moveGoal } = useGoals();
  const [filter, setFilter] = useState<Filter>('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Goal | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Goal | null>(null);

  const detail = goals.find((g) => g.id === detailId) ?? null;
  const visible = useMemo(() => (filter === 'all' ? goals : goals.filter((g) => g.status === filter)), [goals, filter]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) moveGoal(String(active.id), String(over.id));
  };

  const changeStatus = (goal: Goal, status: GoalStatus) => {
    if (goal.status === status) return;
    setGoalStatus(goal.id, status);
    if (status === 'completed') toast('Alhamdulillah, goal berhasil diselesaikan! 🤍', 'success');
    else toast(`Status diubah ke "${status === 'progress' ? 'Dalam Proses' : 'Belum'}"`);
  };

  const toggle = (goal: Goal) => changeStatus(goal, goal.status === 'completed' ? 'pending' : 'completed');

  const submit = (input: GoalInput) => {
    if (editing) {
      updateGoal(editing.id, input);
      toast('Goal berhasil diperbarui 🤍');
    } else {
      addGoal(input);
      toast('Goal berhasil ditambahkan 🤍');
    }
    setFormOpen(false);
    setEditing(null);
  };

  return (
    <div className="animate-fade-up">
      <section className="card p-4 sm:p-6">
        {/* Header ala referensi */}
        <div className="flex items-center justify-between gap-2 rounded-[24px] border border-line bg-soft px-3.5 py-4 sm:px-6 sm:py-5">
          <h1 className="flex items-center gap-2.5 min-w-0 text-[14px] font-extrabold tracking-[0.08em] whitespace-nowrap text-primary-ink min-[400px]:text-[17px] sm:text-[22px] sm:tracking-[0.16em]">
            <span className="text-[24px] tracking-normal sm:text-[30px]">🏆</span>
            GOALS &amp; HAJAT
          </h1>
          <span className="shrink-0 rounded-full border border-line bg-card px-3 py-2 text-[12.5px] font-extrabold text-primary-ink shadow-sm sm:px-5 sm:text-[15px]">
            {stats.completed}/{stats.total} Terkabul
          </span>
        </div>

        <ProgressBar value={stats.percent} size="md" className="mt-5" label="Progress goals terkabul" />
        <div className="mt-2 flex justify-between text-[12.5px] text-muted">
          <span>{stats.inProgress} dalam proses</span>
          <span className="font-semibold text-primary-ink">{stats.percent}% terkabul</span>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-1 text-[13.5px] text-muted">
            Geser <GripVertical size={15} className="text-faint" /> untuk ubah urutan · centang untuk tandai terkabul
          </p>
          <Button
            icon={<Plus size={18} />}
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            Tambah Goal
          </Button>
        </div>

        <Segmented<Filter>
          className="mt-4"
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: 'Semua' },
            { value: 'pending', label: 'Belum' },
            { value: 'progress', label: 'Proses' },
            { value: 'completed', label: 'Terkabul' },
          ]}
        />

        <div className="mt-4">
          {goals.length === 0 ? (
            <EmptyState
              emoji="🤲"
              title={'Belum ada goals.\nYuk tuliskan hajat dan impianmu 🤍'}
              action={
                <Button icon={<Plus size={18} />} onClick={() => setFormOpen(true)}>
                  Tambah Goal
                </Button>
              }
            />
          ) : visible.length === 0 ? (
            <EmptyState emoji="🌱" title="Belum ada goal dengan status ini." />
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={onDragEnd}
              modifiers={[restrictToVertical]}
            >
              <SortableContext items={visible.map((g) => g.id)} strategy={verticalListSortingStrategy}>
                <ul className="grid grid-cols-[minmax(0,1fr)] gap-3">
                  {visible.map((g) => (
                    <GoalCard
                      key={g.id}
                      goal={g}
                      sortable={filter === 'all'}
                      onToggle={toggle}
                      onOpen={(goal) => setDetailId(goal.id)}
                    />
                  ))}
                </ul>
              </SortableContext>
            </DndContext>
          )}
        </div>
      </section>

      <GoalForm
        open={formOpen}
        initial={editing}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSubmit={submit}
      />

      <GoalDetail
        goal={detail}
        onClose={() => setDetailId(null)}
        onStatus={changeStatus}
        onProgress={(goal, p) => {
          const next = Math.min(100, Math.max(0, p));
          updateGoal(goal.id, { progress: next });
          if (next >= 100 && goal.status !== 'completed') toast('Alhamdulillah, goal berhasil diselesaikan! 🤍', 'success');
        }}
        onEdit={(goal) => {
          setDetailId(null);
          setEditing(goal);
          setFormOpen(true);
        }}
        onDelete={(goal) => {
          setDetailId(null);
          setDeleting(goal);
        }}
      />

      <ConfirmDialog
        open={!!deleting}
        title="Hapus goal?"
        message={`"${deleting?.title}" akan dihapus permanen.`}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) deleteGoal(deleting.id);
          toast('Goal dihapus');
        }}
      />
    </div>
  );
}
