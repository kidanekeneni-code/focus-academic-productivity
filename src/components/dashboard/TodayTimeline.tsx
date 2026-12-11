import React from 'react';
import { Clock, CheckCircle2, AlertCircle, FastForward, Play, MoreVertical } from 'lucide-react';
import { Course, StudySession } from '../../types/index.ts';

interface TodayTimelineProps {
  sessions: StudySession[];
  courses: Course[];
  onStartSession: (sessionId: string) => void;
  onEditSession: (session: StudySession) => void;
  onToggleStatus: (sessionId: string, newStatus: StudySession['status']) => void;
}

export const TodayTimeline: React.FC<TodayTimelineProps> = ({
  sessions,
  courses,
  onStartSession,
  onEditSession,
  onToggleStatus,
}) => {
  const getCourse = (courseId: string) => courses.find((c) => c.id === courseId);

  const statusConfig = {
    completed: {
      label: 'Completed',
      badge: 'bg-emerald-950/40 text-emerald-300 border-emerald-500/30',
      icon: CheckCircle2,
    },
    in_progress: {
      label: 'In Progress',
      badge: 'bg-amber-950/40 text-amber-300 border-amber-500/30',
      icon: Play,
    },
    upcoming: {
      label: 'Upcoming',
      badge: 'bg-[#10161A] text-[#8E9CB7] border-[#253340]',
      icon: Clock,
    },
    skipped: {
      label: 'Skipped',
      badge: 'bg-red-950/40 text-red-400 border-red-500/30',
      icon: AlertCircle,
    },
    rescheduled: {
      label: 'Rescheduled',
      badge: 'bg-[#566680]/20 text-[#B4C0D5] border-[#566680]/40',
      icon: FastForward,
    },
  };

  if (sessions.length === 0) {
    return (
      <div className="w-full bg-[#18222A] border border-[#253340] rounded-2xl p-6 text-center shadow-lg">
        <Clock className="w-8 h-8 text-[#566680] mx-auto mb-2" />
        <h3 className="text-sm font-bold text-[#DAE1EE]">No Sessions Scheduled For Today</h3>
        <p className="text-xs text-[#566680] mt-1">
          Use the scheduler or quick actions below to plan focused study blocks.
        </p>
      </div>
    );
  }

  // Sort sessions chronologically by startTime
  const sortedSessions = [...sessions].sort((a, b) => a.startTime.localeCompare(b.startTime));

  return (
    <div className="w-full bg-[#18222A] border border-[#253340] rounded-2xl p-5 shadow-lg">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#8E9CB7]" />
          <h2 className="text-sm font-bold text-[#DAE1EE]">Today's Study Timeline</h2>
        </div>
        <span className="text-xs text-[#566680] font-medium">{sortedSessions.length} total blocks</span>
      </div>

      <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-[#253340]">
        {sortedSessions.map((session) => {
          const course = getCourse(session.courseId);
          const config = statusConfig[session.status] || statusConfig.upcoming;
          const StatusIcon = config.icon;

          return (
            <div key={session.id} className="relative group">
              {/* Timeline Dot Indicator */}
              <div
                className="absolute -left-6 top-1.5 w-3 h-3 rounded-full border-2 border-[#18222A] z-10"
                style={{ backgroundColor: course?.color || '#8E9CB7' }}
              />

              <div className="bg-[#10161A] border border-[#253340] hover:border-[#384A5C] rounded-xl p-3.5 transition-all">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono font-bold text-[#8E9CB7]">
                        {session.startTime}
                      </span>
                      <span className="text-xs text-[#566680] font-medium">
                        ({session.plannedDurationMinutes}m)
                      </span>
                      <span
                        className="px-2 py-0.5 rounded text-[10px] font-bold"
                        style={{
                          backgroundColor: `${course?.color || '#8E9CB7'}20`,
                          color: course?.color || '#DAE1EE',
                        }}
                      >
                        {course?.code || course?.name || 'General'}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-semibold border flex items-center gap-1 ${config.badge}`}>
                        <StatusIcon className="w-2.5 h-2.5" />
                        {config.label}
                      </span>
                    </div>

                    <h3 className="text-sm font-semibold text-[#DAE1EE]">{session.title}</h3>
                    {session.sessionGoal && (
                      <p className="text-xs text-[#566680] mt-0.5 line-clamp-1 italic">
                        {session.sessionGoal}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5 self-end sm:self-center">
                    {session.status !== 'completed' && (
                      <button
                        type="button"
                        onClick={() => onStartSession(session.id)}
                        className="px-3 py-1 rounded-lg bg-[#8E9CB7] hover:bg-[#B4C0D5] text-[#10161A] text-xs font-bold flex items-center gap-1 transition-colors"
                      >
                        <Play className="w-3 h-3 fill-current" />
                        Start
                      </button>
                    )}

                    <select
                      aria-label="Change Session Status"
                      value={session.status}
                      onChange={(e) => onToggleStatus(session.id, e.target.value as StudySession['status'])}
                      className="bg-[#18222A] border border-[#253340] text-[#B4C0D5] text-xs rounded-lg px-2 py-1 focus:outline-none"
                    >
                      <option value="upcoming">Upcoming</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                      <option value="skipped">Skipped</option>
                      <option value="rescheduled">Rescheduled</option>
                    </select>

                    <button
                      type="button"
                      aria-label="Edit Session"
                      onClick={() => onEditSession(session)}
                      className="p-1 rounded-lg text-[#566680] hover:text-[#DAE1EE] hover:bg-[#18222A]"
                    >
                      <MoreVertical className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
