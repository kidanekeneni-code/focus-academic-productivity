import React, { useState } from 'react';
import { Plus, Pencil, Trash2, X, BookOpen } from 'lucide-react';
import { Course, StudySession, Task } from '../../types/index.ts';
import { SUBJECT_COLORS } from '../../services/storage.ts';
import { getLocalTodayIso } from '../../utils/rules.ts';

interface CoursesSectionProps {
  courses: Course[];
  sessions: StudySession[];
  tasks: Task[];
  onSaveCourse: (course: Course) => void;
  onDeleteCourse: (courseId: string) => void;
}

export const CoursesSection: React.FC<CoursesSectionProps> = ({
  courses,
  sessions,
  tasks,
  onSaveCourse,
  onDeleteCourse,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Course | null>(null);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [instructor, setInstructor] = useState('');
  const [color, setColor] = useState(SUBJECT_COLORS[0].hex);
  const [goalHours, setGoalHours] = useState(4);
  const [error, setError] = useState('');

  const openAdd = () => {
    setEditing(null);
    setName('');
    setCode('');
    setInstructor('');
    setColor(SUBJECT_COLORS[0].hex);
    setGoalHours(4);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (course: Course) => {
    setEditing(course);
    setName(course.name);
    setCode(course.code);
    setInstructor(course.instructor || '');
    setColor(course.color);
    setGoalHours(course.studyGoalHours || 4);
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a course name.');
      return;
    }
    const next: Course = editing
      ? {
          ...editing,
          name: name.trim(),
          code: code.trim() || name.trim().slice(0, 4).toUpperCase(),
          instructor: instructor.trim(),
          color,
          studyGoalHours: goalHours,
        }
      : {
          id: `course_${Date.now()}`,
          name: name.trim(),
          code: code.trim() || name.trim().slice(0, 4).toUpperCase(),
          instructor: instructor.trim(),
          color,
          icon: 'book',
          semesterId: 'sem_current',
          topics: [],
          studyGoalHours: goalHours,
          archived: false,
          createdAt: getLocalTodayIso(),
        };

    onSaveCourse(next);
    setModalOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-[var(--text-primary)]">Courses</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Track weekly study hours and task completion for every subject.
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="btn-blue min-h-[46px] px-4 py-2 inline-flex items-center gap-2 text-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Course</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {courses.map((course) => {
          const courseSeconds = sessions
            .filter((s) => s.courseId === course.id)
            .reduce((sum, s) => sum + (s.actualDurationSeconds || 0), 0);
          const hoursLogged = Number((courseSeconds / 3600).toFixed(1));
          const goal = Math.max(1, course.studyGoalHours || 4);
          const pct = Math.min(100, Math.round((hoursLogged / goal) * 100));

          const courseTasks = tasks.filter((t) => t.courseId === course.id);
          const doneTasks = courseTasks.filter((t) => t.status === 'completed').length;

          const r = 24;
          const circ = 2 * Math.PI * r;
          const offset = circ * (1 - pct / 100);

          return (
            <article key={course.id} className="glass-card glass-card-hover p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
                    <svg viewBox="0 0 60 60" className="w-full h-full -rotate-90" aria-hidden="true">
                      <circle cx="30" cy="30" r={r} fill="none" stroke="rgba(148,179,224,0.16)" strokeWidth="5" />
                      <circle
                        cx="30"
                        cy="30"
                        r={r}
                        fill="none"
                        stroke={course.color}
                        strokeWidth="5"
                        strokeLinecap="round"
                        strokeDasharray={circ}
                        strokeDashoffset={offset}
                      />
                    </svg>
                    <span className="absolute text-xs font-extrabold font-mono-num text-[var(--text-primary)]">
                      {pct}%
                    </span>
                  </div>

                  <div className="min-w-0">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      {course.code}
                    </span>
                    <h3 className="text-lg font-extrabold text-[var(--text-primary)] truncate">
                      {course.name}
                    </h3>
                    {course.instructor && (
                      <p className="text-xs text-[var(--text-secondary)] truncate">{course.instructor}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(course)}
                    aria-label={`Edit ${course.name}`}
                    className="w-9 h-9 rounded-xl glass-tile flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" aria-hidden="true" />
                  </button>
                  {courses.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeleteCourse(course.id)}
                      aria-label={`Delete ${course.name}`}
                      className="w-9 h-9 rounded-xl glass-tile flex items-center justify-center text-[var(--text-secondary)] hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              {/* Glowing Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--text-secondary)]">Study progress</span>
                  <span className="font-mono-num font-bold text-[var(--text-primary)]">
                    {hoursLogged}h / {goal}h goal
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                  <div
                    style={{
                      width: `${Math.max(6, pct)}%`,
                      background: `linear-gradient(90deg, #2563EB, ${course.color})`,
                    }}
                    className="h-full rounded-full shadow-[0_0_12px_rgba(59,130,246,0.5)]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-[var(--text-secondary)] pt-2 border-t border-[var(--border-card)]">
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-[#60A5FA]" aria-hidden="true" />
                  {doneTasks}/{courseTasks.length} tasks done
                </span>
                {course.grade && (
                  <span className="font-mono-num font-bold text-[var(--text-primary)]">
                    Grade: {course.grade}
                  </span>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Add/Edit Course Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="course-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
        >
          <div className="w-full max-w-md glass-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 id="course-modal-title" className="text-xl font-extrabold text-[var(--text-primary)]">
                {editing ? 'Edit Course' : 'Add Course'}
              </h3>
              <button
                type="button"
                aria-label="Close course dialog"
                onClick={() => setModalOpen(false)}
                className="w-10 h-10 rounded-xl glass-tile flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="course-name" className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                  Subject Name
                </label>
                <input
                  id="course-name"
                  type="text"
                  autoFocus
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setError('');
                  }}
                  placeholder="e.g. Physics"
                  className="w-full min-h-[46px] px-3.5 py-2 glass-input text-sm"
                />
                {error && <p className="text-xs font-semibold text-rose-400 mt-1">{error}</p>}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="course-code" className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                    Code
                  </label>
                  <input
                    id="course-code"
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="PHYS 101"
                    className="w-full min-h-[46px] px-3.5 py-2 glass-input text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="course-goal" className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                    Weekly Goal (hrs)
                  </label>
                  <select
                    id="course-goal"
                    value={goalHours}
                    onChange={(e) => setGoalHours(Number(e.target.value))}
                    className="w-full min-h-[46px] px-3.5 py-2 glass-input text-sm"
                  >
                    {[2, 3, 4, 5, 6, 8, 10].map((h) => (
                      <option key={h} value={h} className="bg-[#0B1626] text-white">
                        {h} hours / week
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="course-teacher" className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                  Teacher / Instructor (optional)
                </label>
                <input
                  id="course-teacher"
                  type="text"
                  value={instructor}
                  onChange={(e) => setInstructor(e.target.value)}
                  placeholder="e.g. Dr. Abebe"
                  className="w-full min-h-[46px] px-3.5 py-2 glass-input text-sm"
                />
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                  Color Accent
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUBJECT_COLORS.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setColor(c.hex)}
                      aria-label={c.name}
                      className={`w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer border-2 ${
                        color === c.hex ? 'border-white scale-105' : 'border-transparent opacity-75'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-glass min-h-[44px] px-4 text-sm cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="btn-blue min-h-[44px] px-5 text-sm cursor-pointer">
                  {editing ? 'Save Changes' : 'Add Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
