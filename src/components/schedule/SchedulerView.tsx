import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  Plus,
  Clock,
  AlertTriangle,
  Sparkles,
  Filter,
  ChevronLeft,
  ChevronRight,
  Play,
  Edit2,
  Trash2,
  CheckCircle,
} from 'lucide-react';
import { Course, Priority, StudySession, Task } from '../../types/index.ts';
import { findScheduleConflicts } from '../../utils/rules.ts';

interface SchedulerViewProps {
  sessions: StudySession[];
  courses: Course[];
  tasks: Task[];
  onStartSession: (sessionId: string) => void;
  onSaveSession: (session: StudySession) => void;
  onDeleteSession: (sessionId: string) => void;
  onScheduleForTask: (task: Task) => void;
}

export const SchedulerView: React.FC<SchedulerViewProps> = ({
  sessions,
  courses,
  tasks,
  onStartSession,
  onSaveSession,
  onDeleteSession,
  onScheduleForTask,
}) => {
  const [viewMode, setViewMode] = useState<'day' | 'week' | 'month'>('week');
  const [selectedDate, setSelectedDate] = useState<string>('2026-10-26');
  const [selectedCourseFilter, setSelectedCourseFilter] = useState<string>('all');
  const [selectedPriorityFilter, setSelectedPriorityFilter] = useState<string>('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingSession, setEditingSession] = useState<StudySession | null>(null);

  // Form fields
  const [formTitle, setFormTitle] = useState('');
  const [formCourseId, setFormCourseId] = useState(courses[0]?.id || '');
  const [formTopic, setFormTopic] = useState('');
  const [formDate, setFormDate] = useState(selectedDate);
  const [formStartTime, setFormStartTime] = useState('10:00');
  const [formDuration, setFormDuration] = useState(45);
  const [formPriority, setFormPriority] = useState<Priority>('medium');
  const [formGoal, setFormGoal] = useState('');
  const [formBreak, setFormBreak] = useState(10);
  const [formNotes, setFormNotes] = useState('');

  // Conflict detection
  const conflicts = findScheduleConflicts(sessions);

  // Filter sessions
  const filteredSessions = sessions.filter((s) => {
    if (selectedCourseFilter !== 'all' && s.courseId !== selectedCourseFilter) return false;
    if (selectedPriorityFilter !== 'all' && s.priority !== selectedPriorityFilter) return false;
    if (viewMode === 'day' && s.date !== selectedDate) return false;
    return true;
  });

  const openCreateModal = (dateStr?: string) => {
    setEditingSession(null);
    setFormTitle('');
    setFormCourseId(courses[0]?.id || '');
    setFormTopic('');
    setFormDate(dateStr || selectedDate);
    setFormStartTime('14:00');
    setFormDuration(45);
    setFormPriority('medium');
    setFormGoal('');
    setFormBreak(10);
    setFormNotes('');
    setIsModalOpen(true);
  };

  const openEditModal = (session: StudySession) => {
    setEditingSession(session);
    setFormTitle(session.title);
    setFormCourseId(session.courseId);
    setFormTopic(session.topicId || '');
    setFormDate(session.date);
    setFormStartTime(session.startTime);
    setFormDuration(session.plannedDurationMinutes);
    setFormPriority(session.priority);
    setFormGoal(session.sessionGoal || '');
    setFormBreak(session.breakMinutes || 10);
    setFormNotes(session.notes || '');
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formCourseId) return;

    const sessionToSave: StudySession = {
      id: editingSession ? editingSession.id : `s-${Date.now()}`,
      courseId: formCourseId,
      topicId: formTopic || undefined,
      title: formTitle.trim(),
      date: formDate,
      startTime: formStartTime,
      plannedDurationMinutes: Number(formDuration),
      actualDurationSeconds: editingSession ? editingSession.actualDurationSeconds : 0,
      priority: formPriority,
      status: editingSession ? editingSession.status : 'upcoming',
      sessionGoal: formGoal.trim(),
      breakMinutes: Number(formBreak),
      notes: formNotes.trim(),
    };

    onSaveSession(sessionToSave);
    setIsModalOpen(false);
  };

  // Urgent pending tasks needing scheduling
  const urgentUnscheduledTasks = tasks.filter(
    (t) => t.status !== 'completed' && t.priority === 'urgent' && !t.linkedSessionId
  );

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-4 md:py-6 space-y-5">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#18222A] border border-[#253340] rounded-2xl p-4 md:p-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <CalendarIcon className="w-4 h-4 text-[#8E9CB7]" />
            <h1 className="text-xl md:text-2xl font-bold text-[#DAE1EE]">Study Schedule</h1>
          </div>
          <p className="text-xs text-[#B4C0D5]">
            Adaptive timetable with conflict detection and priority-aligned sessions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* View mode toggle */}
          <div className="flex items-center bg-[#10161A] border border-[#253340] rounded-xl p-1 text-xs">
            <button
              type="button"
              onClick={() => setViewMode('day')}
              className={`px-3 py-1 rounded-lg font-medium transition-colors ${
                viewMode === 'day' ? 'bg-[#8E9CB7] text-[#10161A] font-bold' : 'text-[#B4C0D5] hover:text-[#DAE1EE]'
              }`}
            >
              Day
            </button>
            <button
              type="button"
              onClick={() => setViewMode('week')}
              className={`px-3 py-1 rounded-lg font-medium transition-colors ${
                viewMode === 'week' ? 'bg-[#8E9CB7] text-[#10161A] font-bold' : 'text-[#B4C0D5] hover:text-[#DAE1EE]'
              }`}
            >
              Week
            </button>
            <button
              type="button"
              onClick={() => setViewMode('month')}
              className={`px-3 py-1 rounded-lg font-medium transition-colors ${
                viewMode === 'month' ? 'bg-[#8E9CB7] text-[#10161A] font-bold' : 'text-[#B4C0D5] hover:text-[#DAE1EE]'
              }`}
            >
              Month
            </button>
          </div>

          <button
            type="button"
            onClick={() => openCreateModal()}
            className="px-4 py-2 rounded-xl bg-[#8E9CB7] hover:bg-[#B4C0D5] text-[#10161A] font-bold text-xs shadow-md transition-transform active:scale-95 flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Plan Session
          </button>
        </div>
      </div>

      {/* Conflict Alert Banner if any */}
      {conflicts.length > 0 && (
        <div className="bg-red-950/30 border border-red-500/40 rounded-2xl p-4 flex items-start gap-3 text-xs text-red-200">
          <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-bold block text-sm mb-0.5">
              Scheduling Conflict Detected ({conflicts.length})
            </span>
            <p className="text-red-300/90 leading-relaxed">
              &quot;{conflicts[0].sessionA.title}&quot; overlaps with &quot;{conflicts[0].sessionB.title}&quot; on{' '}
              {conflicts[0].sessionA.date} by {conflicts[0].overlapMinutes} minutes. Please adjust times to prevent cognitive fatigue.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openEditModal(conflicts[0].sessionB)}
            className="px-3 py-1.5 bg-red-900/60 hover:bg-red-800 border border-red-400/40 rounded-lg text-white font-medium shrink-0 transition-colors"
          >
            Adjust Time
          </button>
        </div>
      )}

      {/* Adaptive Suggestions Banner */}
      {urgentUnscheduledTasks.length > 0 && (
        <div className="bg-[#18222A] border border-[#8E9CB7]/30 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#8E9CB7]/20 flex items-center justify-center text-[#8E9CB7] shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-[#DAE1EE] block">
                Adaptive Recommendation: {urgentUnscheduledTasks[0].title}
              </span>
              <span className="text-[#B4C0D5]">
                Due on {urgentUnscheduledTasks[0].dueDate} ({urgentUnscheduledTasks[0].estimatedMinutes}m work). Suggested slot: Tomorrow 10:00 AM.
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const task = urgentUnscheduledTasks[0];
              setFormTitle(`Study: ${task.title}`);
              setFormCourseId(task.courseId);
              setFormDate(selectedDate);
              setFormStartTime('14:00');
              setFormDuration(task.estimatedMinutes);
              setFormPriority('urgent');
              setFormGoal(`Complete ${task.title} before deadline`);
              setIsModalOpen(true);
            }}
            className="px-3 py-1.5 rounded-lg bg-[#566680] hover:bg-[#8E9CB7] text-[#DAE1EE] font-semibold transition-colors shrink-0"
          >
            Accept Suggestion
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#18222A]/80 border border-[#253340] rounded-xl p-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-[#566680]">
            <Filter className="w-3.5 h-3.5" />
            <span>Filter:</span>
          </div>

          <select
            aria-label="Filter Course"
            value={selectedCourseFilter}
            onChange={(e) => setSelectedCourseFilter(e.target.value)}
            className="bg-[#10161A] border border-[#253340] text-[#DAE1EE] rounded-lg px-2.5 py-1 focus:outline-none"
          >
            <option value="all">All Courses</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code || c.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter Priority"
            value={selectedPriorityFilter}
            onChange={(e) => setSelectedPriorityFilter(e.target.value)}
            className="bg-[#10161A] border border-[#253340] text-[#DAE1EE] rounded-lg px-2.5 py-1 focus:outline-none"
          >
            <option value="all">All Priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        {/* Date Selector Navigation */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Previous Date"
            onClick={() => {
              const d = new Date(selectedDate);
              d.setDate(d.getDate() - (viewMode === 'day' ? 1 : 7));
              setSelectedDate(d.toISOString().split('T')[0]);
            }}
            className="p-1 rounded-lg bg-[#10161A] text-[#B4C0D5] hover:text-[#DAE1EE]"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="font-semibold text-[#DAE1EE] font-mono">{selectedDate}</span>
          <button
            type="button"
            aria-label="Next Date"
            onClick={() => {
              const d = new Date(selectedDate);
              d.setDate(d.getDate() + (viewMode === 'day' ? 1 : 7));
              setSelectedDate(d.toISOString().split('T')[0]);
            }}
            className="p-1 rounded-lg bg-[#10161A] text-[#B4C0D5] hover:text-[#DAE1EE]"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Sessions Grid */}
      <div className="space-y-3">
        {filteredSessions.length === 0 ? (
          <div className="bg-[#18222A] border border-[#253340] rounded-2xl p-8 text-center">
            <CalendarIcon className="w-10 h-10 text-[#566680] mx-auto mb-2" />
            <h3 className="text-sm font-bold text-[#DAE1EE]">No Sessions Found</h3>
            <p className="text-xs text-[#566680] mt-1 mb-4">
              There are no scheduled sessions matching your filters.
            </p>
            <button
              type="button"
              onClick={() => openCreateModal()}
              className="px-4 py-2 bg-[#8E9CB7] hover:bg-[#B4C0D5] text-[#10161A] font-bold text-xs rounded-xl"
            >
              Add New Session
            </button>
          </div>
        ) : (
          filteredSessions.map((session) => {
            const course = courses.find((c) => c.id === session.courseId);
            return (
              <div
                key={session.id}
                className="bg-[#18222A] border border-[#253340] hover:border-[#384A5C] rounded-2xl p-4 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <div
                    className="w-2.5 h-12 rounded-full shrink-0"
                    style={{ backgroundColor: course?.color || '#8E9CB7' }}
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-xs font-mono font-bold text-[#8E9CB7]">
                        {session.date} • {session.startTime}
                      </span>
                      <span className="text-xs text-[#566680]">({session.plannedDurationMinutes}m)</span>
                      <span
                        className="px-2 py-0.5 rounded text-[10px] font-bold"
                        style={{
                          backgroundColor: `${course?.color || '#8E9CB7'}20`,
                          color: course?.color || '#DAE1EE',
                        }}
                      >
                        {course?.code || course?.name}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] uppercase font-semibold bg-[#10161A] text-[#B4C0D5] border border-[#253340]">
                        {session.priority}
                      </span>
                      {session.status === 'completed' && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-950/50 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                          <CheckCircle className="w-2.5 h-2.5" /> Completed
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-[#DAE1EE]">{session.title}</h3>
                    {session.sessionGoal && (
                      <p className="text-xs text-[#B4C0D5] mt-0.5 italic">{session.sessionGoal}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end md:self-center">
                  {session.status !== 'completed' && (
                    <button
                      type="button"
                      onClick={() => onStartSession(session.id)}
                      className="px-3.5 py-1.5 rounded-xl bg-[#8E9CB7] hover:bg-[#B4C0D5] text-[#10161A] font-bold text-xs flex items-center gap-1.5 transition-colors"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      Start
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label="Edit Session"
                    onClick={() => openEditModal(session)}
                    className="p-2 rounded-xl bg-[#10161A] hover:bg-[#23323E] border border-[#253340] text-[#B4C0D5] hover:text-[#DAE1EE]"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete Session"
                    onClick={() => onDeleteSession(session.id)}
                    className="p-2 rounded-xl bg-[#10161A] hover:bg-red-950/40 border border-[#253340] text-[#566680] hover:text-red-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="session-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#10161A]/85 backdrop-blur-sm overflow-y-auto"
        >
          <div className="w-full max-w-lg bg-[#18222A] border border-[#253340] rounded-2xl p-6 shadow-2xl my-8">
            <h2 id="session-modal-title" className="text-lg font-bold text-[#DAE1EE] mb-4">
              {editingSession ? 'Edit Study Session' : 'Schedule Study Session'}
            </h2>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#B4C0D5] mb-1">Session Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Chapter 4 Pipelining Problem Set"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full bg-[#10161A] border border-[#253340] rounded-xl px-3 py-2 text-sm text-[#DAE1EE] focus:outline-none focus:border-[#8E9CB7]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#B4C0D5] mb-1">Course</label>
                  <select
                    value={formCourseId}
                    onChange={(e) => setFormCourseId(e.target.value)}
                    className="w-full bg-[#10161A] border border-[#253340] rounded-xl px-3 py-2 text-sm text-[#DAE1EE] focus:outline-none"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code || c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#B4C0D5] mb-1">Priority</label>
                  <select
                    value={formPriority}
                    onChange={(e) => setFormPriority(e.target.value as Priority)}
                    className="w-full bg-[#10161A] border border-[#253340] rounded-xl px-3 py-2 text-sm text-[#DAE1EE] focus:outline-none"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#B4C0D5] mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full bg-[#10161A] border border-[#253340] rounded-xl px-3 py-2 text-sm text-[#DAE1EE] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#B4C0D5] mb-1">Start Time</label>
                  <input
                    type="time"
                    required
                    value={formStartTime}
                    onChange={(e) => setFormStartTime(e.target.value)}
                    className="w-full bg-[#10161A] border border-[#253340] rounded-xl px-3 py-2 text-sm text-[#DAE1EE] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#B4C0D5] mb-1">Duration (m)</label>
                  <input
                    type="number"
                    min={15}
                    max={240}
                    step={5}
                    value={formDuration}
                    onChange={(e) => setFormDuration(Number(e.target.value))}
                    className="w-full bg-[#10161A] border border-[#253340] rounded-xl px-3 py-2 text-sm text-[#DAE1EE] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#B4C0D5] mb-1">Specific Goal</label>
                <input
                  type="text"
                  placeholder="What will you have derived or completed?"
                  value={formGoal}
                  onChange={(e) => setFormGoal(e.target.value)}
                  className="w-full bg-[#10161A] border border-[#253340] rounded-xl px-3 py-2 text-sm text-[#DAE1EE] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs text-[#566680] hover:text-[#DAE1EE]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#8E9CB7] hover:bg-[#B4C0D5] text-[#10161A] font-bold text-xs"
                >
                  {editingSession ? 'Update Session' : 'Save to Timetable'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
