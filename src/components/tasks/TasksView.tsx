import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Check,
  Pencil,
  Trash2,
  X,
  Clock,
  Calendar,
  Undo2,
} from 'lucide-react';
import { Course, Task, TaskStatus } from '../../types/index.ts';
import { addDaysIso, formatFriendlyDate, getLocalTodayIso } from '../../utils/rules.ts';

interface TasksViewProps {
  tasks: Task[];
  courses: Course[];
  openAddSignal: number;
  onSaveTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onToggleTask: (taskId: string) => void;
  onUpdateTaskStatus: (taskId: string, status: TaskStatus) => void;
  onRestoreTask: (task: Task) => void;
}

type TaskFilter = 'all' | 'todo' | 'in_progress' | 'completed';
const DURATION_CHIPS = [15, 25, 45, 60] as const;

export const TasksView: React.FC<TasksViewProps> = ({
  tasks,
  courses,
  openAddSignal,
  onSaveTask,
  onDeleteTask,
  onToggleTask,
  onUpdateTaskStatus,
  onRestoreTask,
}) => {
  const todayIso = getLocalTodayIso();
  const activeCourses = courses.filter((c) => !c.archived);

  const [filter, setFilter] = useState<TaskFilter>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletedUndo, setDeletedUndo] = useState<Task | null>(null);

  // Simple 4-field form state (all valid defaults)
  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState(activeCourses[0]?.id || courses[0]?.id || 'course_math');
  const [dueDate, setDueDate] = useState(todayIso);
  const [estimatedMinutes, setEstimatedMinutes] = useState<number>(25);
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [formError, setFormError] = useState('');

  const openAddModal = () => {
    setEditingTask(null);
    setTitle('');
    setCourseId(activeCourses[0]?.id || courses[0]?.id || 'course_math');
    setDueDate(todayIso);
    setEstimatedMinutes(25);
    setStatus('todo');
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setTitle(task.title);
    setCourseId(task.courseId);
    setDueDate(task.dueDate || todayIso);
    setEstimatedMinutes(DURATION_CHIPS.includes(task.estimatedMinutes as 15 | 25 | 45 | 60) ? task.estimatedMinutes : 25);
    setStatus(task.status);
    setFormError('');
    setModalOpen(true);
  };

  useEffect(() => {
    if (openAddSignal > 0) {
      openAddModal();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openAddSignal]);

  const filteredTasks = useMemo(() => {
    const list =
      filter === 'all' ? tasks : tasks.filter((t) => t.status === filter);
    const order: Record<TaskStatus, number> = { in_progress: 0, todo: 1, completed: 2 };
    return [...list].sort((a, b) => {
      if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
      return a.dueDate.localeCompare(b.dueDate);
    });
  }, [filter, tasks]);

  const counts = useMemo(
    () => ({
      all: tasks.length,
      todo: tasks.filter((t) => t.status === 'todo').length,
      in_progress: tasks.filter((t) => t.status === 'in_progress').length,
      completed: tasks.filter((t) => t.status === 'completed').length,
    }),
    [tasks]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = title.trim();
    if (!cleaned) {
      setFormError('Please type what you need to do.');
      return;
    }

    const nextTask: Task = editingTask
      ? {
          ...editingTask,
          title: cleaned,
          courseId,
          dueDate: dueDate || todayIso,
          estimatedMinutes,
          status,
          completedAt: status === 'completed' ? editingTask.completedAt || new Date().toISOString() : undefined,
        }
      : {
          id: `task_${Date.now()}`,
          title: cleaned,
          description: '',
          courseId,
          dueDate: dueDate || todayIso,
          priority: dueDate <= todayIso ? 'high' : 'medium',
          status,
          estimatedMinutes,
          actualSeconds: 0,
          subtasks: [],
          tags: [],
          createdAt: todayIso,
          completedAt: status === 'completed' ? new Date().toISOString() : undefined,
        };

    onSaveTask(nextTask);
    setModalOpen(false);
  };

  const handleConfirmDelete = (task: Task) => {
    setDeletedUndo(task);
    setConfirmDeleteId(null);
    onDeleteTask(task.id);
  };

  const handleUndoDelete = () => {
    if (!deletedUndo) return;
    onRestoreTask(deletedUndo);
    setDeletedUndo(null);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">Tasks</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {counts.completed} of {counts.all} completed · tap any circle to tick off
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="btn-blue min-h-[48px] px-5 py-2.5 inline-flex items-center gap-2 text-sm cursor-pointer"
        >
          <Plus className="w-5 h-5" aria-hidden="true" />
          <span>Add Task</span>
        </button>
      </div>

      {/* Undo Toast */}
      {deletedUndo && (
        <div
          role="status"
          className="glass-card px-4 py-3 border-[#FF8A3D]/40 flex items-center justify-between gap-3 text-sm"
        >
          <span className="text-[var(--text-primary)] truncate">
            Deleted <strong>{deletedUndo.title}</strong>
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleUndoDelete}
              className="btn-blue px-3 py-1.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
              Undo
            </button>
            <button
              type="button"
              onClick={() => setDeletedUndo(null)}
              aria-label="Dismiss undo notice"
              className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Simple Filter Bar */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter tasks">
        {(
          [
            { id: 'all', label: `All (${counts.all})` },
            { id: 'todo', label: `Pending (${counts.todo})` },
            { id: 'in_progress', label: `In Progress (${counts.in_progress})` },
            { id: 'completed', label: `Completed (${counts.completed})` },
          ] as const
        ).map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(tab.id)}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer border ${
                active
                  ? 'bg-[#3B82F6]/25 border-[#60A5FA]/60 text-[var(--text-primary)] shadow-[0_0_16px_rgba(46,124,246,0.28)]'
                  : 'glass-tile text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Task Cards List */}
      <div className="space-y-2.5">
        {filteredTasks.length === 0 ? (
          <div className="glass-card p-8 text-center space-y-3">
            <p className="text-base font-bold text-[var(--text-primary)]">No tasks in this view</p>
            <p className="text-sm text-[var(--text-secondary)]">
              Add a task with a subject and study time to keep your day organized.
            </p>
            <button
              type="button"
              onClick={openAddModal}
              className="btn-blue min-h-[46px] px-5 py-2.5 inline-flex items-center gap-2 text-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Add your first task
            </button>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const course = courses.find((c) => c.id === task.courseId);
            const isDone = task.status === 'completed';
            const isProg = task.status === 'in_progress';
            const confirming = confirmDeleteId === task.id;

            return (
              <article
                key={task.id}
                className="glass-card glass-card-hover p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => onToggleTask(task.id)}
                    aria-label={isDone ? `Mark "${task.title}" pending` : `Complete "${task.title}"`}
                    className={`mt-0.5 w-7 h-7 rounded-full flex items-center justify-center shrink-0 border transition-all cursor-pointer ${
                      isDone
                        ? 'bg-gradient-to-br from-[#3B82F6] to-[#2563EB] border-[#93C5FD]/50 text-white shadow-[0_0_14px_rgba(46,124,246,0.55)]'
                        : isProg
                        ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]'
                        : 'border-[var(--text-muted)]/70 hover:border-[#60A5FA]'
                    }`}
                  >
                    {isDone && <Check className="w-4 h-4 stroke-[3]" aria-hidden="true" />}
                  </button>

                  <div className="min-w-0 flex-1">
                    <h3
                      className={`text-base font-bold break-words ${
                        isDone
                          ? 'line-through text-[var(--text-secondary)] opacity-75'
                          : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {task.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-1.5 text-xs text-[var(--text-secondary)]">
                      {course && (
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: course.color }}
                            aria-hidden="true"
                          />
                          {course.name}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#60A5FA]" aria-hidden="true" />
                        {formatFriendlyDate(task.dueDate, todayIso)}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono-num">
                        <Clock className="w-3.5 h-3.5 text-[#FF8A3D]" aria-hidden="true" />
                        {task.estimatedMinutes}m
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Status + Edit/Delete */}
                <div className="flex items-center justify-end gap-2 shrink-0 pl-10 sm:pl-0">
                  <select
                    aria-label={`Status for ${task.title}`}
                    value={task.status}
                    onChange={(e) => onUpdateTaskStatus(task.id, e.target.value as TaskStatus)}
                    className={`min-h-[38px] px-2.5 py-1 rounded-xl text-xs font-bold glass-input cursor-pointer ${
                      isDone
                        ? 'text-[var(--text-secondary)]'
                        : isProg
                        ? 'text-[#F59E0B] border-[#F59E0B]/40'
                        : 'text-[#FF8A3D] border-[#FF8A3D]/35'
                    }`}
                  >
                    <option value="todo" className="bg-[#0B1626] text-white">Pending</option>
                    <option value="in_progress" className="bg-[#0B1626] text-white">In Progress</option>
                    <option value="completed" className="bg-[#0B1626] text-white">Completed</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => openEditModal(task)}
                    aria-label={`Edit "${task.title}"`}
                    className="min-w-[40px] min-h-[40px] rounded-xl glass-tile flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" aria-hidden="true" />
                  </button>

                  {confirming ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleConfirmDelete(task)}
                        className="btn-danger min-h-[40px] px-3 text-xs cursor-pointer"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="btn-glass min-h-[40px] px-2.5 text-xs cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(task.id)}
                      aria-label={`Delete "${task.title}"`}
                      className="min-w-[40px] min-h-[40px] rounded-xl glass-tile flex items-center justify-center text-[var(--text-secondary)] hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Add / Edit Task Modal (4 simple fields, default Today, 15/25/45/60 chips — always valid) */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="task-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
        >
          <div className="w-full max-w-md glass-card p-6 space-y-5 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 id="task-modal-title" className="text-xl font-extrabold text-[var(--text-primary)]">
                {editingTask ? 'Edit Task' : 'New Task'}
              </h2>
              <button
                type="button"
                aria-label="Close task dialog"
                onClick={() => setModalOpen(false)}
                className="w-10 h-10 rounded-xl glass-tile flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* 1. What? */}
              <div>
                <label
                  htmlFor="task-title-input"
                  className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                >
                  What do you need to do?
                </label>
                <input
                  id="task-title-input"
                  type="text"
                  autoFocus
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setFormError('');
                  }}
                  placeholder="e.g. Finish calculus practice set"
                  className="w-full min-h-[48px] px-3.5 py-2.5 glass-input text-sm"
                />
                {formError && <p className="text-xs font-semibold text-rose-400 mt-1.5">{formError}</p>}
              </div>

              {/* 2. Subject */}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                  Subject
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeCourses.map((c) => {
                    const active = courseId === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setCourseId(c.id)}
                        className={`min-h-[42px] px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer border ${
                          active
                            ? 'bg-[#3B82F6]/25 border-[#60A5FA] text-[var(--text-primary)]'
                            : 'glass-tile text-[var(--text-secondary)]'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: c.color }}
                          aria-hidden="true"
                        />
                        {c.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. When (defaults to TODAY) */}
              <div>
                <label
                  htmlFor="task-due-input"
                  className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                >
                  When
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {[
                    { label: 'Today', iso: todayIso },
                    { label: 'Tomorrow', iso: addDaysIso(todayIso, 1) },
                    { label: '+3 Days', iso: addDaysIso(todayIso, 3) },
                  ].map((quick) => (
                    <button
                      key={quick.label}
                      type="button"
                      onClick={() => setDueDate(quick.iso)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border ${
                        dueDate === quick.iso
                          ? 'bg-[#3B82F6]/25 border-[#60A5FA] text-[var(--text-primary)]'
                          : 'glass-tile text-[var(--text-secondary)]'
                      }`}
                    >
                      {quick.label}
                    </button>
                  ))}
                </div>
                <input
                  id="task-due-input"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 py-2 glass-input text-sm"
                />
              </div>

              {/* 4. How long? (15 / 25 / 45 / 60 — all valid chips) */}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                  How long?
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {DURATION_CHIPS.map((mins) => {
                    const active = estimatedMinutes === mins;
                    return (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => setEstimatedMinutes(mins)}
                        className={`min-h-[46px] rounded-xl font-bold font-mono-num text-sm cursor-pointer border ${
                          active
                            ? 'bg-[#FF8A3D]/25 border-[#FF8A3D] text-[#FFB47A]'
                            : 'glass-tile text-[var(--text-secondary)]'
                        }`}
                      >
                        {mins}m
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Status */}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                  Status
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'todo', label: 'Pending' },
                      { id: 'in_progress', label: 'In Progress' },
                      { id: 'completed', label: 'Completed' },
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setStatus(st.id)}
                      className={`min-h-[42px] rounded-xl text-xs font-semibold cursor-pointer border ${
                        status === st.id
                          ? 'bg-[#3B82F6]/25 border-[#60A5FA] text-[var(--text-primary)]'
                          : 'glass-tile text-[var(--text-secondary)]'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-glass min-h-[46px] px-4 py-2 text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-blue min-h-[46px] px-6 py-2 text-sm cursor-pointer"
                >
                  {editingTask ? 'Save Changes' : 'Save Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
