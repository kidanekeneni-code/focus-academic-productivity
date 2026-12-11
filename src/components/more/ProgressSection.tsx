import React, { useMemo, useState } from 'react';
import { Flame, Clock, CheckCircle2, Award } from 'lucide-react';
import { Course, StudySession, Task, UserPreferences } from '../../types/index.ts';
import { addDaysIso, calculateStreak, getLocalTodayIso } from '../../utils/rules.ts';
import { getMondayOfWeekIso } from '../../services/storage.ts';

interface ProgressSectionProps {
  courses: Course[];
  sessions: StudySession[];
  tasks: Task[];
  preferences: UserPreferences;
}

const WEEK_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const ProgressSection: React.FC<ProgressSectionProps> = ({
  courses,
  sessions,
  tasks,
  preferences,
}) => {
  const todayIso = getLocalTodayIso();
  const [activeBar, setActiveBar] = useState<number | null>(null);

  const streak = useMemo(() => calculateStreak(sessions, todayIso), [sessions, todayIso]);

  const totalHours = useMemo(() => {
    const secs = sessions.reduce((sum, s) => sum + (s.actualDurationSeconds || 0), 0);
    return Number((secs / 3600).toFixed(1));
  }, [sessions]);

  const completedTasks = tasks.filter((t) => t.status === 'completed').length;
  const productivityPct = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

  const weeklyBars = useMemo(() => {
    const monday = getMondayOfWeekIso(todayIso);
    return WEEK_LABELS.map((label, idx) => {
      const dateIso = addDaysIso(monday, idx);
      const secs = sessions
        .filter((s) => s.date === dateIso && (s.status === 'completed' || s.actualDurationSeconds > 0))
        .reduce((sum, s) => sum + (s.actualDurationSeconds || 0), 0);
      return {
        label,
        dateIso,
        hours: Number((secs / 3600).toFixed(1)),
      };
    });
  }, [sessions, todayIso]);

  const maxHrs = Math.max(2, ...weeklyBars.map((b) => b.hours));
  const peakIdx = weeklyBars.reduce((best, b, i) => (b.hours >= weeklyBars[best].hours ? i : best), 0);
  const selectedIdx = activeBar !== null ? activeBar : peakIdx;

  // Wave points for 7-day trend
  const wavePts = weeklyBars.map((b, i) => ({
    x: 16 + i * 48,
    y: 70 - Math.min(1, b.hours / maxHrs) * 50,
  }));
  const wavePath = wavePts.reduce((acc, pt, i) => {
    if (i === 0) return `M ${pt.x} ${pt.y}`;
    const prev = wavePts[i - 1];
    const cx = (prev.x + pt.x) / 2;
    return `${acc} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
  }, '');

  const prodRadius = 46;
  const prodCirc = 2 * Math.PI * prodRadius;
  const prodOffset = prodCirc * (1 - productivityPct / 100);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--text-primary)]">Progress &amp; Insights</h2>
        <p className="text-sm text-[var(--text-secondary)]">
          Your real study hours, weekly streak, and task completion in one place.
        </p>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="glass-card p-4">
          <Clock className="w-5 h-5 text-[#60A5FA] mb-2" aria-hidden="true" />
          <p className="text-2xl font-extrabold font-mono-num text-[var(--text-primary)]">{totalHours}h</p>
          <p className="text-xs text-[var(--text-secondary)]">Total Study Hours</p>
        </div>
        <div className="glass-card p-4">
          <Flame className="w-5 h-5 text-[#FF8A3D] mb-2" aria-hidden="true" />
          <p className="text-2xl font-extrabold font-mono-num text-[var(--text-primary)]">
            {streak.currentStreak}d
          </p>
          <p className="text-xs text-[var(--text-secondary)]">Current Streak (Best {streak.longestStreak}d)</p>
        </div>
        <div className="glass-card p-4">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 mb-2" aria-hidden="true" />
          <p className="text-2xl font-extrabold font-mono-num text-[var(--text-primary)]">
            {completedTasks}/{tasks.length}
          </p>
          <p className="text-xs text-[var(--text-secondary)]">Tasks Completed</p>
        </div>
        <div className="glass-card p-4">
          <Award className="w-5 h-5 text-[#A855F7] mb-2" aria-hidden="true" />
          <p className="text-2xl font-extrabold font-mono-num text-[var(--text-primary)]">
            {preferences.dailyGoalMinutes}m
          </p>
          <p className="text-xs text-[var(--text-secondary)]">Daily Study Goal</p>
        </div>
      </div>

      {/* Productivity Ring + Weekly Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <section className="lg:col-span-5 glass-card p-5 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">Productivity</h3>
            <p className="text-4xl font-extrabold font-mono-num text-[var(--text-primary)] mt-2">
              {productivityPct}%
            </p>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              {completedTasks} of {tasks.length} tasks finished
            </p>
          </div>
          <svg viewBox="0 0 116 116" className="w-28 h-28 -rotate-90 shrink-0" aria-hidden="true">
            <defs>
              <linearGradient id="insProdGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#22D3EE" />
                <stop offset="50%" stopColor="#3B82F6" />
                <stop offset="100%" stopColor="#A855F7" />
              </linearGradient>
            </defs>
            <circle cx="58" cy="58" r={prodRadius} fill="none" stroke="rgba(148,179,224,0.14)" strokeWidth="10" />
            <circle
              cx="58"
              cy="58"
              r={prodRadius}
              fill="none"
              stroke="url(#insProdGrad)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={prodCirc}
              strokeDashoffset={prodOffset}
            />
          </svg>
        </section>

        <section className="lg:col-span-7 glass-card p-5">
          <h3 className="text-base font-bold text-[var(--text-primary)] mb-4">Weekly Study Hours</h3>
          <div className="grid grid-cols-7 gap-2 items-end h-[146px] pt-7">
            {weeklyBars.map((day, idx) => {
              const barPct = Math.max(12, Math.round((day.hours / maxHrs) * 100));
              const isSelected = idx === selectedIdx;
              return (
                <button
                  key={day.dateIso}
                  type="button"
                  onClick={() => setActiveBar(idx)}
                  onMouseEnter={() => setActiveBar(idx)}
                  className="flex flex-col items-center gap-2 h-full justify-end relative cursor-pointer"
                >
                  {isSelected && (
                    <span className="absolute -top-7 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-lg bg-[#162640] border border-[#60A5FA]/40 text-[11px] font-bold font-mono-num text-white whitespace-nowrap">
                      {day.hours}h
                    </span>
                  )}
                  <div className="w-3.5 h-[88px] rounded-full bg-[var(--bg-subtle)] flex items-end">
                    <div
                      style={{ height: `${barPct}%` }}
                      className={`w-full rounded-full ${
                        isSelected
                          ? 'bg-gradient-to-t from-[#2563EB] to-[#60A5FA] shadow-[0_0_16px_rgba(59,130,246,0.7)]'
                          : 'bg-gradient-to-t from-[#1D4ED8] to-[#3B82F6] opacity-80'
                      }`}
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-[var(--text-secondary)]">{day.label}</span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Study Momentum Wave + Subject Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <section className="lg:col-span-6 glass-card p-5">
          <h3 className="text-base font-bold text-[var(--text-primary)] mb-2">Focus Trend</h3>
          <svg viewBox="0 0 320 84" className="w-full h-[84px]" role="img" aria-label="Study momentum wave">
            <defs>
              <linearGradient id="insWave" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3B82F6" />
                <stop offset="65%" stopColor="#22D3EE" />
                <stop offset="100%" stopColor="#FF8A3D" />
              </linearGradient>
            </defs>
            <path d={wavePath} fill="none" stroke="url(#insWave)" strokeWidth="3" strokeLinecap="round" />
            {wavePts.map((pt, i) => (
              <circle key={i} cx={pt.x} cy={pt.y} r="3.2" fill="#93C5FD" />
            ))}
          </svg>
        </section>

        <section className="lg:col-span-6 glass-card p-5 space-y-3">
          <h3 className="text-base font-bold text-[var(--text-primary)]">Time by Subject</h3>
          <div className="space-y-3">
            {courses.map((course) => {
              const secs = sessions
                .filter((s) => s.courseId === course.id)
                .reduce((sum, s) => sum + (s.actualDurationSeconds || 0), 0);
              const hrs = Number((secs / 3600).toFixed(1));
              const goal = Math.max(1, course.studyGoalHours || 4);
              const pct = Math.min(100, Math.round((hrs / goal) * 100));
              return (
                <div key={course.id} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-[var(--text-primary)]">{course.name}</span>
                    <span className="font-mono-num text-[var(--text-secondary)]">
                      {hrs}h / {goal}h
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                    <div
                      style={{ width: `${Math.max(6, pct)}%`, backgroundColor: course.color }}
                      className="h-full rounded-full"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
