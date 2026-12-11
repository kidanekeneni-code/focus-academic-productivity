import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  BookOpen,
  Award,
  SlidersHorizontal,
  Plus,
  Flame,
  Check,
} from 'lucide-react';
import { TodayProgressCard } from './TodayProgressCard.tsx';
import { NextSessionCard } from './NextSessionCard.tsx';
import { TodayTimeline } from './TodayTimeline.tsx';
import { QuickActions } from './QuickActions.tsx';
import { Course, MainTab, StudySession, Task, Semester } from '../../types/index.ts';
import { calculateDailyStats, calculateStreak } from '../../utils/rules.ts';

interface DashboardViewProps {
  sessions: StudySession[];
  tasks: Task[];
  courses: Course[];
  semesters: Semester[];
  dailyGoalMinutes: number;
  onNavigateTab: (tab: MainTab) => void;
  onStartSession: (sessionId: string) => void;
  onEditSession: (session: StudySession) => void;
  onToggleStatus: (sessionId: string, newStatus: StudySession['status']) => void;
  onOpenNewTask: () => void;
  onOpenNewNote: () => void;
  onOpenScheduleModal: () => void;
  onOpenCoursesModal: () => void;
  onOpenExamsModal: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  sessions,
  tasks,
  courses,
  semesters,
  dailyGoalMinutes,
  onNavigateTab,
  onStartSession,
  onEditSession,
  onToggleStatus,
  onOpenNewTask,
  onOpenNewNote,
  onOpenScheduleModal,
  onOpenCoursesModal,
  onOpenExamsModal,
}) => {
  const todayIso = new Date().toISOString().split('T')[0];
  const currentSemester = semesters.find((s) => s.isCurrent) || semesters[0];

  // Calculate stats using pure decoupled rule functions
  const dailyStats = calculateDailyStats(sessions, todayIso, dailyGoalMinutes);
  const streak = calculateStreak(sessions, todayIso);

  const todaySessions = sessions.filter((s) => s.date === todayIso);
  const completedTasksToday = tasks.filter(
    (t) => t.status === 'completed' && t.completedAt?.startsWith(todayIso)
  ).length;

  // Next upcoming session
  const nextSession =
    todaySessions.find((s) => s.status === 'upcoming' || s.status === 'in_progress') || null;
  const nextCourse = nextSession ? courses.find((c) => c.id === nextSession.courseId) || null : null;

  // Widget visibility customization state
  const [showProgress, setShowProgress] = useState(true);
  const [showNextUp, setShowNextUp] = useState(true);
  const [showTimeline, setShowTimeline] = useState(true);
  const [showCustomize, setShowCustomize] = useState(false);

  // Friendly contextual academic greeting
  const hour = new Date().getHours();
  const greeting =
    hour < 12
      ? 'Good morning, scholar'
      : hour < 17
      ? 'Good afternoon, scholar'
      : 'Good evening, scholar';

  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-4 md:py-6 space-y-5">
      {/* Editorial Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-[#18222A]/70 border border-[#253340] rounded-2xl p-4 md:p-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs text-[#8E9CB7] font-semibold tracking-wide uppercase">
              {formattedDate}
            </span>
            <span className="text-[#566680]">•</span>
            <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#10161A] text-[#B4C0D5] border border-[#253340]">
              {currentSemester?.name || 'Academic Term'}
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-[#DAE1EE] tracking-tight">
            {greeting}
          </h1>
        </div>

        {/* Quick Semester & Course Status Chips */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenCoursesModal}
            className="px-3 py-1.5 rounded-xl bg-[#10161A] hover:bg-[#23323E] border border-[#253340] text-xs font-semibold text-[#DAE1EE] flex items-center gap-1.5 transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#8E9CB7]" />
            <span>{courses.filter((c) => !c.archived).length} Courses</span>
          </button>

          <button
            type="button"
            onClick={onOpenExamsModal}
            className="px-3 py-1.5 rounded-xl bg-[#10161A] hover:bg-[#23323E] border border-[#253340] text-xs font-semibold text-[#DAE1EE] flex items-center gap-1.5 transition-colors"
          >
            <Award className="w-3.5 h-3.5 text-amber-400" />
            <span>Exams & Spaced Repetition</span>
          </button>

          <button
            type="button"
            aria-label="Customize Dashboard Layout"
            onClick={() => setShowCustomize(!showCustomize)}
            className="p-2 rounded-xl bg-[#10161A] hover:bg-[#23323E] border border-[#253340] text-[#B4C0D5] hover:text-[#DAE1EE] transition-colors"
            title="Customize Widgets"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Customization Bar if toggled */}
      {showCustomize && (
        <div className="bg-[#10161A] border border-[#253340] rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#B4C0D5]">
          <span className="font-semibold text-[#DAE1EE]">Dashboard Layout Personalization:</span>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={showProgress}
                onChange={(e) => setShowProgress(e.target.checked)}
                className="accent-[#8E9CB7]"
              />
              Today's Goal
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={showNextUp}
                onChange={(e) => setShowNextUp(e.target.checked)}
                className="accent-[#8E9CB7]"
              />
              Next Up
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={showTimeline}
                onChange={(e) => setShowTimeline(e.target.checked)}
                className="accent-[#8E9CB7]"
              />
              Schedule Timeline
            </label>
          </div>
        </div>
      )}

      {/* Today's Goal Progress */}
      {showProgress && (
        <TodayProgressCard
          totalMinutes={dailyStats.totalMinutes}
          goalMinutes={dailyGoalMinutes}
          completedSessions={dailyStats.completedSessionsCount}
          completedTasks={completedTasksToday}
          streakDays={streak.currentStreak}
        />
      )}

      {/* Next Up Session */}
      {showNextUp && (
        <NextSessionCard
          session={nextSession}
          course={nextCourse}
          onStartSession={onStartSession}
          onEditSession={onEditSession}
          onScheduleNew={onOpenScheduleModal}
        />
      )}

      {/* Quick Action Matrix */}
      <QuickActions
        onNavigateTab={onNavigateTab}
        onOpenNewTask={onOpenNewTask}
        onOpenNewNote={onOpenNewNote}
        onOpenScheduleModal={onOpenScheduleModal}
      />

      {/* Today's Schedule Timeline */}
      {showTimeline && (
        <TodayTimeline
          sessions={todaySessions}
          courses={courses}
          onStartSession={onStartSession}
          onEditSession={onEditSession}
          onToggleStatus={onToggleStatus}
        />
      )}
    </div>
  );
};
