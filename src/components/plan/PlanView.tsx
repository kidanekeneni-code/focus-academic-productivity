import React, { useMemo, useState } from 'react';
import {
  Plus,
  Play,
  Pencil,
  Trash2,
  X,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Calendar as CalendarIcon,
} from 'lucide-react';
import { Course, StudySession } from '../../types/index.ts';
import {
  addDaysIso,
  findScheduleConflicts,
  formatFriendlyDate,
  formatTime12h,
  getLocalTodayIso,
} from '../../utils/rules.ts';

interface PlanViewProps {
  sessions: StudySession[];
  courses: Course[];
  onSaveSession: (session: StudySession) => void;
  onDeleteSession: (sessionId: string) => void;
  onStartSession: (session: StudySession) => void;
}

const LENGTH_CHIPS = [15, 25, 45, 60] as const;

export const PlanView: React.FC<PlanViewProps> = ({
  sessions,
  courses,
  onSaveSession,
  onDeleteSession,
  onStartSession,
}) => {
  const todayIso = getLocalTodayIso();
  const activeCourses = courses.filter((c) => !c.archived);

  // Build 7-day strip starting today
  const upcomingDays = useMemo(
    () => [0, 1, 2, 3, 4, 5, 6].map((offset) => addDaysIso(todayIso, offset)),
    [todayIso]
  );

  const [selectedDay, setSelectedDay] = useState<string>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<StudySession | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState(activeCourses[0]?.id || courses[0]?.id || 'course_math');
  const [date, setDate] = useState(todayIso);
  const [startTime, setStartTime] = useState('16:00');
  const [duration, setDuration] = useState<number>(25);
  const [goal, setGoal] = useState('');
  const [error, setError] = useState('');

  const openAdd = (defaultDate?: string) => {
    setEditing(null);
    setTitle('');
    setCourseId(activeCourses[0]?.id || courses[0]?.id || 'course_math');
    setDate(defaultDate && defaultDate !== 'all' ? defaultDate : todayIso);
    setStartTime('16:00');
    setDuration(25);
    setGoal('');
    setError('');
    setModalOpen(true);
  };

  const openEdit = (session: StudySession) => {
    setEditing(session);
    setTitle(session.title);
    setCourseId(session.courseId);
    setDate(session.date);
    setStartTime(session.startTime);
    setDuration(session.plannedDurationMinutes);
    setGoal(session.sessionGoal || '');
    setError('');
    setModalOpen(true);
  };

  const visibleSessions = useMemo(() => {
    const filtered =
      selectedDay === 'all'
        ? sessions.filter((s) => s.date >= todayIso)
        : sessions.filter((s) => s.date === selectedDay);

    return [...filtered].sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return a.startTime.localeCompare(b.startTime);
    });
  }, [selectedDay, sessions, todayIso]);

  const conflicts = useMemo(() => findScheduleConflicts(sessions), [sessions]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = title.trim();
    if (!cleaned) {
      setError('Please enter a name for this study session.');
      return;
    }

    const record: StudySession = editing
      ? {
          ...editing,
          title: cleaned,
          courseId,
          date: date || todayIso,
          startTime: startTime || '16:00',
          plannedDurationMinutes: duration,
          sessionGoal: goal.trim(),
        }
      : {
          id: `sess_${Date.now()}`,
          title: cleaned,
          courseId,
          date: date || todayIso,
          startTime: startTime || '16:00',
          plannedDurationMinutes: duration,
          actualDurationSeconds: 0,
          priority: 'medium',
          status: 'upcoming',
          sessionGoal: goal.trim() || 'Focused study session',
          breakMinutes: 5,
        };

    onSaveSession(record);
    setModalOpen(false);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">Study Plan</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Schedule your upcoming study blocks and jump straight into the timer.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openAdd(selectedDay)}
          className="btn-blue min-h-[48px] px-5 py-2.5 inline-flex items-center gap-2 text-sm cursor-pointer"
        >
          <Plus className="w-5 h-5" aria-hidden="true" />
          <span>Add Session</span>
        </button>
      </div>

      {/* Overlap Notice */}
      {conflicts.length > 0 && (
        <div
          role="alert"
          className="glass-card px-4 py-3.5 border-[#FF8A3D]/45 flex items-start gap-3 text-sm"
        >
          <AlertTriangle className="w-5 h-5 text-[#FF8A3D] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-bold text-[var(--text-primary)]">Two study sessions overlap</p>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              &ldquo;{conflicts[0].sessionA.title}&rdquo; and &ldquo;{conflicts[0].sessionB.title}&rdquo; overlap by{' '}
              {conflicts[0].overlapMinutes} min on {formatFriendlyDate(conflicts[0].sessionA.date, todayIso)}.
            </p>
          </div>
        </div>
      )}

      {/* 7-Day Selector Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedDay('all')}
          className={`min-h-[46px] px-4 py-2 rounded-xl text-xs font-bold shrink-0 cursor-pointer border ${
            selectedDay === 'all'
              ? 'bg-[#3B82F6]/25 border-[#60A5FA] text-[var(--text-primary)]'
              : 'glass-tile text-[var(--text-secondary)]'
          }`}
        >
          All Upcoming
        </button>
        {upcomingDays.map((dayIso) => {
          const active = selectedDay === dayIso;
          const [y, m, d] = dayIso.split('-').map(Number);
          const dt = new Date(Date.UTC(y, m - 1, d));
          const wk = dt.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
          const count = sessions.filter((s) => s.date === dayIso).length;
          return (
            <button
              key={dayIso}
              type="button"
              onClick={() => setSelectedDay(dayIso)}
              className={`min-h-[54px] min-w-[66px] px-3 py-1.5 rounded-xl flex flex-col items-center justify-center shrink-0 cursor-pointer border ${
                active
                  ? 'bg-[#3B82F6]/25 border-[#60A5FA] text-[var(--text-primary)] shadow-[0_0_16px_rgba(46,124,246,0.3)]'
                  : 'glass-tile text-[var(--text-secondary)]'
              }`}
            >
              <span className="text-[11px] font-semibold">
                {dayIso === todayIso ? 'Today' : wk}
              </span>
              <span className="text-sm font-extrabold font-mono-num text-[var(--text-primary)]">
                {d}
              </span>
              {count > 0 && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF8A3D] mt-0.5" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      {/* Sessions List */}
      <div className="space-y-3">
        {visibleSessions.length === 0 ? (
          <div className="glass-card p-8 text-center space-y-3">
            <CalendarIcon className="w-8 h-8 text-[#60A5FA] mx-auto" aria-hidden="true" />
            <p className="text-base font-bold text-[var(--text-primary)]">No study sessions planned here</p>
            <p className="text-sm text-[var(--text-secondary)]">
              Add a focused study block for today or later this week.
            </p>
            <button
              type="button"
              onClick={() => openAdd(selectedDay)}
              className="btn-blue min-h-[46px] px-5 py-2.5 inline-flex items-center gap-2 text-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Add Session
            </button>
          </div>
        ) : (
          visibleSessions.map((session) => {
            const course = courses.find((c) => c.id === session.courseId);
            const isCompleted = session.status === 'completed';
            const confirming = confirmDeleteId === session.id;
            return (
              <article
                key={session.id}
                className="glass-card glass-card-hover p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div
                    className="w-1.5 self-stretch rounded-full shrink-0"
                    style={{ backgroundColor: course?.color || '#3B82F6' }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-[var(--text-primary)]">{session.title}</h3>
                      {isCompleted && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Done
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)] mt-1">
                      <span className="font-semibold text-[var(--text-primary)]">
                        {course?.name || 'Study'}
                      </span>
                      <span>{formatFriendlyDate(session.date, todayIso)}</span>
                      <span className="inline-flex items-center gap-1 font-mono-num">
                        <Clock className="w-3.5 h-3.5 text-[#60A5FA]" aria-hidden="true" />
                        {formatTime12h(session.startTime)} · {session.plannedDurationMinutes}m
                      </span>
                    </div>
                    {session.sessionGoal && (
                      <p className="text-xs text-[var(--text-muted)] mt-1.5">{session.sessionGoal}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 shrink-0">
                  {!isCompleted && (
                    <button
                      type="button"
                      onClick={() => onStartSession(session)}
                      className="btn-orange min-h-[42px] px-4 py-2 inline-flex items-center gap-1.5 text-xs cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      Start
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openEdit(session)}
                    aria-label={`Edit "${session.title}"`}
                    className="min-w-[40px] min-h-[40px] rounded-xl glass-tile flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" aria-hidden="true" />
                  </button>
                  {confirming ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmDeleteId(null);
                          onDeleteSession(session.id);
                        }}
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
                      onClick={() => setConfirmDeleteId(session.id)}
                      aria-label={`Delete "${session.title}"`}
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

      {/* Add / Edit Session Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="plan-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
        >
          <div className="w-full max-w-md glass-card p-6 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 id="plan-modal-title" className="text-xl font-extrabold text-[var(--text-primary)]">
                {editing ? 'Edit Study Session' : 'Plan Study Session'}
              </h2>
              <button
                type="button"
                aria-label="Close session dialog"
                onClick={() => setModalOpen(false)}
                className="w-10 h-10 rounded-xl glass-tile flex items-center justify-center text-[var(--text-secondary)] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="plan-title"
                  className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                >
                  Session Title
                </label>
                <input
                  id="plan-title"
                  type="text"
                  autoFocus
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setError('');
                  }}
                  placeholder="e.g. Biology Lab Review"
                  className="w-full min-h-[46px] px-3.5 py-2 glass-input text-sm"
                />
                {error && <p className="text-xs font-semibold text-rose-400 mt-1">{error}</p>}
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                  Subject
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeCourses.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCourseId(c.id)}
                      className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer border ${
                        courseId === c.id
                          ? 'bg-[#3B82F6]/25 border-[#60A5FA] text-[var(--text-primary)]'
                          : 'glass-tile text-[var(--text-secondary)]'
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="plan-date"
                    className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                  >
                    Date
                  </label>
                  <input
                    id="plan-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full min-h-[46px] px-3 py-2 glass-input text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="plan-time"
                    className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                  >
                    Start Time
                  </label>
                  <input
                    id="plan-time"
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full min-h-[46px] px-3 py-2 glass-input text-sm"
                  />
                </div>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                  Length
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {LENGTH_CHIPS.map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setDuration(mins)}
                      className={`min-h-[44px] rounded-xl font-bold font-mono-num text-sm cursor-pointer border ${
                        duration === mins
                          ? 'bg-[#FF8A3D]/25 border-[#FF8A3D] text-[#FFB47A]'
                          : 'glass-tile text-[var(--text-secondary)]'
                      }`}
                    >
                      {mins}m
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="plan-goal"
                  className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
                >
                  Short Goal (optional)
                </label>
                <input
                  id="plan-goal"
                  type="text"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  placeholder="What do you want to finish?"
                  className="w-full min-h-[46px] px-3.5 py-2 glass-input text-sm"
                />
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
                  {editing ? 'Save Changes' : 'Save Session'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
