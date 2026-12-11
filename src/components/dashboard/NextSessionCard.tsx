import React from 'react';
import { Play, Clock, Edit2, Calendar, BookOpen, AlertCircle } from 'lucide-react';
import { Course, StudySession } from '../../types/index.ts';

interface NextSessionCardProps {
  session: StudySession | null;
  course: Course | null;
  onStartSession: (sessionId: string) => void;
  onEditSession: (session: StudySession) => void;
  onScheduleNew: () => void;
}

export const NextSessionCard: React.FC<NextSessionCardProps> = ({
  session,
  course,
  onStartSession,
  onEditSession,
  onScheduleNew,
}) => {
  if (!session) {
    return (
      <div className="w-full bg-[#18222A] border border-[#253340] rounded-2xl p-5 shadow-lg flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#8E9CB7] mb-1 block">
            Next Up
          </span>
          <h3 className="text-base font-bold text-[#DAE1EE]">All Scheduled Sessions Completed!</h3>
          <p className="text-xs text-[#B4C0D5] mt-0.5">
            You are fully caught up on today's study plan. Feel free to rest or launch an unscheduled focus block.
          </p>
        </div>
        <button
          type="button"
          onClick={onScheduleNew}
          className="px-4 py-2.5 rounded-xl bg-[#566680] hover:bg-[#8E9CB7] text-[#DAE1EE] font-semibold text-xs transition-colors shrink-0 flex items-center gap-2"
        >
          <Calendar className="w-4 h-4" /> Schedule Session
        </button>
      </div>
    );
  }

  const priorityColors = {
    low: 'text-[#8E9CB7] border-[#566680]/40 bg-[#566680]/10',
    medium: 'text-[#B4C0D5] border-[#8E9CB7]/40 bg-[#8E9CB7]/10',
    high: 'text-amber-300 border-amber-400/40 bg-amber-400/10',
    urgent: 'text-red-300 border-red-400/40 bg-red-400/10',
  };

  return (
    <div className="w-full bg-[#18222A] border border-[#253340] rounded-2xl p-5 shadow-lg relative overflow-hidden">
      {/* Course Color Left Accent Indicator */}
      <div
        className="absolute left-0 top-0 bottom-0 w-1.5"
        style={{ backgroundColor: course?.color || '#8E9CB7' }}
      />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="pl-1">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span
              className="px-2.5 py-0.5 rounded-md text-[11px] font-bold"
              style={{
                backgroundColor: `${course?.color || '#8E9CB7'}25`,
                color: course?.color || '#DAE1EE',
                border: `1px solid ${course?.color || '#8E9CB7'}50`,
              }}
            >
              {course?.code || 'ACADEMIC'}
            </span>

            <span className={`px-2 py-0.5 rounded-md text-[10px] uppercase font-semibold border ${priorityColors[session.priority]}`}>
              {session.priority} Priority
            </span>

            {session.topicId && (
              <span className="text-xs text-[#566680] flex items-center gap-1">
                <BookOpen className="w-3 h-3 text-[#8E9CB7]" />
                {session.topicId}
              </span>
            )}
          </div>

          <h3 className="text-lg font-bold text-[#DAE1EE] leading-tight mb-1">
            {session.title}
          </h3>

          <div className="flex items-center gap-4 text-xs text-[#B4C0D5]">
            <span className="flex items-center gap-1 font-medium text-[#8E9CB7]">
              <Clock className="w-3.5 h-3.5" /> Starts at {session.startTime}
            </span>
            <span>Duration: {session.plannedDurationMinutes} mins</span>
          </div>

          {session.sessionGoal && (
            <p className="text-xs text-[#566680] mt-2 italic flex items-center gap-1">
              <span className="text-[#8E9CB7] not-italic font-medium">Goal:</span> {session.sessionGoal}
            </p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 shrink-0 self-end md:self-center">
          <button
            type="button"
            aria-label="Edit Scheduled Session"
            onClick={() => onEditSession(session)}
            className="p-2.5 rounded-xl bg-[#10161A] hover:bg-[#23323E] border border-[#253340] text-[#B4C0D5] hover:text-[#DAE1EE] transition-colors"
            title="Edit details"
          >
            <Edit2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onStartSession(session.id)}
            className="px-5 py-2.5 rounded-xl bg-[#8E9CB7] hover:bg-[#B4C0D5] text-[#10161A] font-bold text-sm shadow-md shadow-[#8E9CB7]/20 flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
          >
            <Play className="w-4 h-4 fill-current" />
            Start Session
          </button>
        </div>
      </div>
    </div>
  );
};
