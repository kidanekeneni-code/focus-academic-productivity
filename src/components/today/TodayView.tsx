import React, { useEffect, useMemo, useState } from 'react';
import {
  Play,
  Pause,
  Check,
  Plus,
  BookOpen,
  FolderOpen,
  Award,
  Calendar,
  TrendingUp,
  MessageSquare,
  ChevronDown,
  Target,
  Flame,
  RotateCcw,
  CheckCircle2,
  Maximize2,
} from 'lucide-react';
import { Course, Exam, MainTab, MoreSection, StudySession, Task, UserPreferences } from '../../types/index.ts';
import {
  addDaysIso,
  calculateDailyStats,
  calculateStreak,
  formatTime12h,
  getLocalTodayIso,
} from '../../utils/rules.ts';
import { getMondayOfWeekIso } from '../../services/storage.ts';
import { formatTimerClock, SharedStudyTimer, TimerPresetMinutes } from '../../hooks/useStudyTimer.ts';

interface TodayViewProps {
  courses: Course[];
  sessions: StudySession[];
  tasks: Task[];
  exams: Exam[];
  preferences: UserPreferences;
  timer: SharedStudyTimer;
  onNavigateTab: (tab: MainTab) => void;
  onOpenMoreSection: (section: MoreSection) => void;
  onToggleTaskStatus: (taskId: string) => void;
  onQuickAddTask: () => void;
}

const WEEK_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const PRESETS: TimerPresetMinutes[] = [15, 25, 45, 60];

function getTimeGreeting(now: Date): string {
  const h = now.getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
}

function formatDayMonthBadge(isoDate: string): { day: string; month: string } {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1));
  return {
    day: String(dt.getUTCDate()).padStart(2, '0'),
    month: dt.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }).toUpperCase(),
  };
}

export const TodayView: React.FC<TodayViewProps> = ({
  courses,
  sessions,
  tasks,
  exams,
  preferences,
  timer,
  onNavigateTab,
  onOpenMoreSection,
  onToggleTaskStatus,
  onQuickAddTask,
}) => {
  const [now, setNow] = useState<Date>(() => new Date());
  const [productivityScope, setProductivityScope] = useState<'today' | 'week'>('today');
  const [weeklyScope, setWeeklyScope] = useState<'week' | 'rolling'>('week');
  const [selectedBarIdx, setSelectedBarIdx] = useState<number | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const todayIso = getLocalTodayIso(now);
  const greeting = getTimeGreeting(now);
  const liveTimeText = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  const formattedFullDate = now.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  const formattedWeekday = now.toLocaleDateString('en-US', { weekday: 'long' });

  const dailyStats = useMemo(
    () => calculateDailyStats(sessions, todayIso, preferences.dailyGoalMinutes),
    [sessions, todayIso, preferences.dailyGoalMinutes]
  );

  const streak = useMemo(() => calculateStreak(sessions, todayIso), [sessions, todayIso]);

  // Productivity stats (real tasks)
  const scopedTasks = useMemo(() => {
    if (productivityScope === 'today') {
      const todayOnly = tasks.filter((t) => t.dueDate <= todayIso);
      return todayOnly.length > 0 ? todayOnly : tasks;
    }
    return tasks;
  }, [productivityScope, tasks, todayIso]);

  const completedTasksCount = scopedTasks.filter((t) => t.status === 'completed').length;
  const totalTasksCount = scopedTasks.length;
  const productivityPercent =
    totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

  const productivityCaption =
    productivityPercent >= 80
      ? 'Great Progress!'
      : productivityPercent >= 50
      ? 'Steady Momentum!'
      : productivityPercent > 0
      ? 'Good Start!'
      : 'Ready to Begin';

  // Weekly activity hours Mon–Sun (real session data)
  const weeklyData = useMemo(() => {
    const mondayIso = getMondayOfWeekIso(todayIso);
    const dates =
      weeklyScope === 'week'
        ? [0, 1, 2, 3, 4, 5, 6].map((offset) => addDaysIso(mondayIso, offset))
        : [-6, -5, -4, -3, -2, -1, 0].map((offset) => addDaysIso(todayIso, offset));

    return dates.map((dateIso, idx) => {
      const secs = sessions
        .filter((s) => s.date === dateIso && (s.status === 'completed' || s.actualDurationSeconds > 0))
        .reduce((sum, s) => sum + (s.actualDurationSeconds || 0), 0);
      const hours = Number((secs / 3600).toFixed(1));
      const [y, m, d] = dateIso.split('-').map(Number);
      const dt = new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1));
      const label =
        weeklyScope === 'week'
          ? WEEK_LABELS[idx]
          : dt.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
      return { dateIso, label, hours, isToday: dateIso === todayIso };
    });
  }, [sessions, todayIso, weeklyScope]);

  const maxWeeklyHours = Math.max(2, ...weeklyData.map((d) => d.hours));
  const peakIdx = useMemo(() => {
    let best = 0;
    weeklyData.forEach((d, idx) => {
      if (d.hours >= weeklyData[best].hours) best = idx;
    });
    return best;
  }, [weeklyData]);
  const activeBarIdx = selectedBarIdx !== null ? selectedBarIdx : peakIdx;

  // Tasks preview (top 4 showcasing Completed, In Progress, and Pending like the reference)
  const previewTasks = useMemo(() => {
    const done = tasks.filter((t) => t.status === 'completed');
    const prog = tasks.filter((t) => t.status === 'in_progress');
    const todo = tasks.filter((t) => t.status === 'todo');
    const chosen: Task[] = [
      ...done.slice(0, 2),
      ...prog.slice(0, 1),
      ...todo.slice(0, 1),
    ];
    const seen = new Set(chosen.map((t) => t.id));
    for (const t of [...prog, ...todo, ...done]) {
      if (chosen.length >= 4) break;
      if (!seen.has(t.id)) {
        chosen.push(t);
        seen.add(t.id);
      }
    }
    return chosen;
  }, [tasks]);

  // Current Focus level (derived honestly from timer & today's activity)
  const overdueCount = tasks.filter((t) => t.status !== 'completed' && t.dueDate < todayIso).length;
  const focusStateLabel =
    timer.status === 'running'
      ? 'In Deep Work'
      : dailyStats.totalMinutes >= 30 || completedTasksCount > 0
      ? 'Focused'
      : 'Ready';
  const distractionLevel =
    timer.status === 'running' ? 'Very Low' : overdueCount > 2 ? 'Medium' : 'Low';

  // Upcoming Events merged from real upcoming sessions, exams, and pending tasks
  const upcomingEvents = useMemo(() => {
    const sessionItems = sessions
      .filter((s) => s.status === 'upcoming' && s.date >= todayIso)
      .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))
      .map((s) => {
        const course = courses.find((c) => c.id === s.courseId);
        return {
          id: `ev_s_${s.id}`,
          date: s.date,
          title: s.title,
          subtitle: `${formatTime12h(s.startTime)} · ${s.plannedDurationMinutes} min · ${course?.code || 'Study'}`,
          dotColor: '#3B82F6',
          onClick: () => onNavigateTab('plan'),
        };
      });

    const examItems = exams
      .filter((e) => e.examDate >= todayIso)
      .sort((a, b) => a.examDate.localeCompare(b.examDate))
      .map((e) => {
        const course = courses.find((c) => c.id === e.courseId);
        return {
          id: `ev_e_${e.id}`,
          date: e.examDate,
          title: e.title,
          subtitle: `Exam · ${course?.name || 'Course'}`,
          dotColor: '#FF8A3D',
          onClick: () => onOpenMoreSection('exams'),
        };
      });

    const taskItems = tasks
      .filter((t) => t.status !== 'completed' && t.dueDate >= todayIso)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      .map((t) => {
        const course = courses.find((c) => c.id === t.courseId);
        return {
          id: `ev_t_${t.id}`,
          date: t.dueDate,
          title: t.title,
          subtitle: `Task due · ${t.estimatedMinutes} min · ${course?.code || 'Task'}`,
          dotColor: '#34D399',
          onClick: () => onNavigateTab('tasks'),
        };
      });

    // Show a balanced mix of next session, next exam, and next task (sorted by date)
    const picked = [
      ...sessionItems.slice(0, 1),
      ...examItems.slice(0, 1),
      ...taskItems.slice(0, 1),
    ];
    const seen = new Set(picked.map((x) => x.id));
    for (const item of [...sessionItems, ...examItems, ...taskItems]) {
      if (picked.length >= 3) break;
      if (!seen.has(item.id)) {
        picked.push(item);
        seen.add(item.id);
      }
    }
    return picked.sort((a, b) => a.date.localeCompare(b.date));
  }, [courses, exams, onNavigateTab, onOpenMoreSection, sessions, tasks, todayIso]);

  // Study Status (real metrics replacing reference "System Status")
  const studyTimePct = dailyStats.goalCompletionPercent;
  const streakPct = Math.min(100, Math.round((streak.currentStreak / 7) * 100));
  const overallStatusPct = Math.round((productivityPercent + studyTimePct + Math.max(streakPct, 20)) / 3);
  const overallStatusLabel = overallStatusPct >= 75 ? 'Optimal' : overallStatusPct >= 45 ? 'On Track' : 'Building';

  // Ring geometry helpers
  const prodRadius = 46;
  const prodCirc = 2 * Math.PI * prodRadius;
  const prodOffset = prodCirc * (1 - productivityPercent / 100);

  const timerRadius = 60;
  const timerCirc = 2 * Math.PI * timerRadius;
  const timerArcPct = timer.status === 'idle' ? 72 : Math.max(6, 100 - timer.progressPercent);
  const timerOffset = timerCirc * (1 - timerArcPct / 100);

  const statusRadius = 40;
  const statusCirc = 2 * Math.PI * statusRadius;
  const statusOffset = statusCirc * (1 - overallStatusPct / 100);

  // Greeting wave sparkline derived from weekly hours (full-width responsive curve)
  const greetingWavePoints = useMemo(() => {
    const pts = weeklyData.map((d, idx) => {
      const x = 18 + idx * 86;
      const normalized = Math.min(1, d.hours / maxWeeklyHours);
      const y = 70 - normalized * 48;
      return { x, y };
    });
    return pts;
  }, [weeklyData, maxWeeklyHours]);

  const greetingWavePath = useMemo(() => {
    if (greetingWavePoints.length === 0) return '';
    return greetingWavePoints.reduce((acc, pt, idx) => {
      if (idx === 0) return `M ${pt.x} ${pt.y}`;
      const prev = greetingWavePoints[idx - 1];
      const cx = (prev.x + pt.x) / 2;
      return `${acc} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
    }, '');
  }, [greetingWavePoints]);

  const shortcuts = [
    { label: 'Notes', icon: BookOpen, onClick: () => onOpenMoreSection('notes') },
    { label: 'Courses', icon: FolderOpen, onClick: () => onOpenMoreSection('courses') },
    { label: 'Exams', icon: Award, onClick: () => onOpenMoreSection('exams') },
    { label: 'Plan', icon: Calendar, onClick: () => onNavigateTab('plan') },
    { label: 'Progress', icon: TrendingUp, onClick: () => onOpenMoreSection('progress') },
    { label: 'Study Chat', icon: MessageSquare, onClick: () => onOpenMoreSection('chat') },
  ];

  return (
    <div className="space-y-4">
      {timer.lastSavedMessage && (
        <div
          role="status"
          className="glass-card px-4 py-3 border-emerald-400/35 flex items-center justify-between gap-3 text-sm"
        >
          <span className="flex items-center gap-2 text-emerald-300 font-semibold">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            {timer.lastSavedMessage}
          </span>
          <button
            type="button"
            onClick={timer.clearLastSavedMessage}
            className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Bento Dashboard Grid (Asymmetric 7/5 Desktop columns matching reference picture, 1-col Mobile) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* 1. GREETING CARD */}
        <section className="lg:col-span-7 glass-card p-5 sm:p-6 flex flex-col justify-between min-h-[210px] relative overflow-hidden">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm sm:text-base font-medium text-[var(--text-secondary)]">
                {greeting},
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] mt-0.5 tracking-tight">
                {preferences.userName}
              </h1>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1.5 max-w-xs">
                Stay focused and make it happen.
              </p>
            </div>
            <span className="font-mono-num text-xs sm:text-sm font-semibold px-3 py-1.5 rounded-xl glass-tile text-[var(--text-primary)] shrink-0">
              {liveTimeText}
            </span>
          </div>

          {/* Glowing Blue Wave Line Chart with Luminous Dots */}
          <div className="mt-4 -mx-1">
            <svg
              viewBox="0 0 560 86"
              preserveAspectRatio="none"
              className="w-full h-[76px] overflow-visible"
              role="img"
              aria-label="Weekly focus momentum wave chart"
            >
              <defs>
                <linearGradient id="greetWaveLine" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#1D4ED8" stopOpacity="0.35" />
                  <stop offset="50%" stopColor="#3B82F6" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#60A5FA" stopOpacity="1" />
                </linearGradient>
                <linearGradient id="greetWaveFill" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
                </linearGradient>
                <filter id="blueGlowFilter" x="-20%" y="-40%" width="140%" height="180%">
                  <feGaussianBlur stdDeviation="3.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              {greetingWavePath && (
                <>
                  <path
                    d={`${greetingWavePath} L 534 82 L 18 82 Z`}
                    fill="url(#greetWaveFill)"
                  />
                  <path
                    d={greetingWavePath}
                    fill="none"
                    stroke="url(#greetWaveLine)"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    filter="url(#blueGlowFilter)"
                  />
                  {greetingWavePoints.map((pt, i) => (
                    <g key={i}>
                      <circle cx={pt.x} cy={pt.y} r="6.5" fill="#60A5FA" opacity="0.24" />
                      <circle cx={pt.x} cy={pt.y} r="3" fill="#93C5FD" />
                    </g>
                  ))}
                </>
              )}
            </svg>
          </div>
        </section>

        {/* 2. DATE & DAILY STUDY GOAL CARD (Real date + study goal, no fake weather) */}
        <section className="lg:col-span-5 glass-card p-5 sm:p-6 flex flex-col justify-between min-h-[210px]">
          <div>
            <p className="text-base sm:text-lg font-bold text-[var(--text-primary)]">{formattedFullDate}</p>
            <p className="text-sm text-[var(--text-secondary)] mt-0.5">{formattedWeekday}</p>
          </div>

          <div className="flex items-center gap-4 my-3">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#3B82F6]/25 to-[#FF8A3D]/25 border border-[#60A5FA]/30 flex items-center justify-center shrink-0">
              <Target className="w-7 h-7 text-[#FF8A3D]" aria-hidden="true" />
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-extrabold font-mono-num text-[var(--text-primary)] leading-none">
                {dailyStats.totalMinutes}
                <span className="text-lg font-semibold text-[var(--text-secondary)] ml-1">m</span>
              </p>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
                Studied today · {dailyStats.goalCompletionPercent}% of goal
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-[var(--text-secondary)] pt-2 border-t border-[var(--border-card)]">
            <span>Goal: {preferences.dailyGoalMinutes}m</span>
            <span className="inline-flex items-center gap-1.5 text-[#FF8A3D]">
              <Flame className="w-4 h-4" aria-hidden="true" />
              {streak.currentStreak}d streak
            </span>
          </div>
        </section>

        {/* 3. PRODUCTIVITY CARD */}
        <section className="lg:col-span-7 glass-card p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[var(--text-primary)]">Productivity</h2>
            <div className="relative">
              <select
                aria-label="Productivity range"
                value={productivityScope}
                onChange={(e) => setProductivityScope(e.target.value as 'today' | 'week')}
                className="appearance-none bg-transparent pr-6 pl-2 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer rounded-lg"
              >
                <option value="today" className="bg-[#0B1626] text-white">Today</option>
                <option value="week" className="bg-[#0B1626] text-white">All Tasks</option>
              </select>
              <ChevronDown
                className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute right-1 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 my-3">
            <div>
              <p className="text-4xl sm:text-5xl font-extrabold font-mono-num text-[var(--text-primary)] tracking-tight">
                {productivityPercent}
                <span className="text-2xl font-bold text-[var(--text-secondary)] ml-0.5">%</span>
              </p>
              <p className="text-sm text-[var(--text-secondary)] mt-1">{productivityCaption}</p>

              <div className="flex items-center gap-6 mt-5">
                <div>
                  <p className="text-[11px] font-medium text-[var(--text-muted)]">Tasks Completed</p>
                  <p className="text-xl font-bold font-mono-num text-[var(--text-primary)] mt-0.5">
                    {completedTasksCount}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-[var(--text-muted)]">Total Tasks</p>
                  <p className="text-xl font-bold font-mono-num text-[var(--text-primary)] mt-0.5">
                    {totalTasksCount}
                  </p>
                </div>
              </div>
            </div>

            {/* Cyan-to-Blue-to-Purple Glowing Ring */}
            <div className="relative w-28 h-28 sm:w-32 sm:h-32 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 116 116" className="w-full h-full -rotate-90" aria-hidden="true">
                <defs>
                  <linearGradient id="prodRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#22D3EE" />
                    <stop offset="52%" stopColor="#3B82F6" />
                    <stop offset="100%" stopColor="#A855F7" />
                  </linearGradient>
                  <filter id="ringSoftGlow" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <circle
                  cx="58"
                  cy="58"
                  r={prodRadius}
                  fill="none"
                  stroke="rgba(148, 179, 224, 0.14)"
                  strokeWidth="10"
                />
                <circle
                  cx="58"
                  cy="58"
                  r={prodRadius}
                  fill="none"
                  stroke="url(#prodRingGrad)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={prodCirc}
                  strokeDashoffset={prodOffset}
                  filter="url(#ringSoftGlow)"
                />
              </svg>
            </div>
          </div>
        </section>

        {/* 4. FOCUS TIMER CARD (Glowing Orange Ring, live interactive controls) */}
        <section className="lg:col-span-5 glass-card-warm p-5 sm:p-6 flex flex-col items-center justify-between">
          <div className="w-full flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[var(--text-primary)]">Focus Timer</h2>
            <button
              type="button"
              onClick={() => onNavigateTab('study')}
              aria-label="Open full Study Timer screen"
              title="Open full timer"
              className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              <Maximize2 className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Glowing Orange Ring */}
          <div className="relative w-36 h-36 my-2 flex items-center justify-center">
            <svg viewBox="0 0 144 144" className="w-full h-full -rotate-90" aria-hidden="true">
              <defs>
                <linearGradient id="orangeRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FDE68A" />
                  <stop offset="45%" stopColor="#FF8A3D" />
                  <stop offset="100%" stopColor="#EA580C" />
                </linearGradient>
                <filter id="orangeGlow" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="3.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <circle
                cx="72"
                cy="72"
                r={timerRadius}
                fill="none"
                stroke="rgba(255, 138, 61, 0.16)"
                strokeWidth="8"
              />
              <circle
                cx="72"
                cy="72"
                r={timerRadius}
                fill="none"
                stroke="url(#orangeRingGrad)"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={timerCirc}
                strokeDashoffset={timerOffset}
                filter="url(#orangeGlow)"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-extrabold font-mono-num text-[var(--text-primary)] tracking-tight">
                {formatTimerClock(timer.remainingSeconds)}
              </span>
              <span className="text-xs font-medium text-[var(--text-secondary)] mt-0.5 max-w-[100px] truncate">
                {timer.status === 'break' ? 'Short Break' : timer.sessionTitle || 'Deep Work'}
              </span>
            </div>
          </div>

          {/* Quick Length Chips */}
          <div className="flex items-center gap-1.5 mb-3">
            {PRESETS.map((mins) => {
              const active = timer.selectedMinutes === mins;
              return (
                <button
                  key={mins}
                  type="button"
                  onClick={() => timer.setPresetMinutes(mins)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                    active
                      ? 'bg-[#FF8A3D]/25 text-[#FFB47A] border border-[#FF8A3D]/50'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-subtle)] border border-transparent'
                  }`}
                >
                  {mins}m
                </button>
              );
            })}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 w-full justify-center">
            {timer.status === 'running' ? (
              <>
                <button
                  type="button"
                  onClick={timer.pause}
                  className="btn-glass min-h-[44px] px-4 py-2 inline-flex items-center gap-1.5 text-sm cursor-pointer"
                >
                  <Pause className="w-4 h-4 text-[#FF8A3D]" aria-hidden="true" />
                  <span>Pause</span>
                </button>
                <button
                  type="button"
                  onClick={timer.finishAndSave}
                  className="btn-blue min-h-[44px] px-4 py-2 inline-flex items-center gap-1.5 text-sm cursor-pointer"
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Finish</span>
                </button>
              </>
            ) : timer.status === 'paused' ? (
              <>
                <button
                  type="button"
                  onClick={timer.start}
                  className="btn-blue min-h-[44px] px-4 py-2 inline-flex items-center gap-1.5 text-sm cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                  <span>Resume</span>
                </button>
                <button
                  type="button"
                  onClick={timer.finishAndSave}
                  className="btn-orange min-h-[44px] px-3.5 py-2 inline-flex items-center gap-1.5 text-sm cursor-pointer"
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Save</span>
                </button>
                <button
                  type="button"
                  onClick={timer.reset}
                  aria-label="Reset timer"
                  className="btn-glass min-h-[44px] w-11 flex items-center justify-center cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={timer.start}
                className="min-h-[44px] px-7 py-2.5 rounded-full bg-[#3B82F6]/20 hover:bg-[#3B82F6]/30 border border-[#60A5FA]/35 text-[var(--text-primary)] font-bold text-sm inline-flex items-center gap-2 shadow-[0_0_20px_rgba(59,130,246,0.22)] cursor-pointer"
              >
                <Play className="w-4 h-4 fill-[#60A5FA] text-[#60A5FA]" aria-hidden="true" />
                <span>Start</span>
              </button>
            )}
          </div>
        </section>

        {/* 5. TASKS CHECKLIST CARD */}
        <section className="lg:col-span-7 glass-card p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-3">
            <button
              type="button"
              onClick={() => onNavigateTab('tasks')}
              className="text-base font-bold text-[var(--text-primary)] hover:text-[#60A5FA] cursor-pointer"
            >
              Tasks
            </button>
            <button
              type="button"
              onClick={onQuickAddTask}
              aria-label="Add a new task"
              className="w-9 h-9 rounded-xl glass-tile flex items-center justify-center text-[var(--text-primary)] hover:text-[#60A5FA] cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-2.5">
            {previewTasks.length === 0 ? (
              <p className="text-sm text-[var(--text-secondary)] py-6 text-center">
                No tasks yet. Tap + to add your first study task.
              </p>
            ) : (
              previewTasks.map((task) => {
                const isDone = task.status === 'completed';
                const isProg = task.status === 'in_progress';
                return (
                  <div
                    key={task.id}
                    className="flex items-center justify-between gap-3 py-2 px-2 rounded-xl hover:bg-[var(--bg-subtle)]"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleTaskStatus(task.id)}
                      className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer min-h-[36px]"
                    >
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border transition-all ${
                          isDone
                            ? 'bg-gradient-to-br from-[#3B82F6] to-[#2563EB] border-[#93C5FD]/50 text-white shadow-[0_0_12px_rgba(46,124,246,0.55)]'
                            : isProg
                            ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]'
                            : 'border-[var(--text-muted)]/60 bg-transparent'
                        }`}
                      >
                        {isDone && <Check className="w-3.5 h-3.5 stroke-[3]" aria-hidden="true" />}
                      </span>
                      <span
                        className={`text-sm font-medium truncate ${
                          isDone ? 'text-[var(--text-secondary)] line-through opacity-80' : 'text-[var(--text-primary)]'
                        }`}
                      >
                        {task.title}
                      </span>
                    </button>

                    <span
                      className={`text-xs font-semibold shrink-0 ${
                        isDone
                          ? 'text-[var(--text-muted)]'
                          : isProg
                          ? 'text-[#F59E0B]'
                          : 'text-[#FF8A3D]/85'
                      }`}
                    >
                      {isDone ? 'Completed' : isProg ? 'In Progress' : 'Pending'}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* 6. CURRENT FOCUS / MOOD CARD (Glowing Wave Curve, real focus level) */}
        <section className="lg:col-span-5 glass-card-warm p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">Current Focus</h2>
            <p className="text-base font-semibold text-[#60A5FA] mt-1">{focusStateLabel}</p>
          </div>

          <div className="my-3">
            <svg viewBox="0 0 360 72" preserveAspectRatio="none" className="w-full h-[68px]" role="img" aria-label="Focus steadiness wave">
              <defs>
                <linearGradient id="moodWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#1D4ED8" stopOpacity="0.4" />
                  <stop offset="45%" stopColor="#38BDF8" stopOpacity="1" />
                  <stop offset="78%" stopColor="#818CF8" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#FF8A3D" stopOpacity="0.88" />
                </linearGradient>
                <filter id="moodGlow" x="-20%" y="-40%" width="140%" height="180%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <path
                d="M 6 40 C 52 34, 74 52, 118 40 C 160 28, 186 16, 228 38 C 268 56, 306 46, 354 18"
                fill="none"
                stroke="url(#moodWaveGrad)"
                strokeWidth="3.4"
                strokeLinecap="round"
                filter="url(#moodGlow)"
              />
            </svg>
          </div>

          <div>
            <p className="text-xs font-medium text-[var(--text-secondary)]">Distractions</p>
            <p
              className={`text-sm font-bold mt-0.5 ${
                distractionLevel === 'Medium' ? 'text-[#F59E0B]' : 'text-emerald-400'
              }`}
            >
              {distractionLevel}
            </p>
          </div>
        </section>

        {/* 7. WEEKLY ACTIVITY CARD (Glowing Blue Bars Mon–Sun with Tooltip) */}
        <section className="lg:col-span-7 glass-card p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-bold text-[var(--text-primary)]">Weekly Activity</h2>
            <div className="relative">
              <select
                aria-label="Weekly activity range"
                value={weeklyScope}
                onChange={(e) => {
                  setWeeklyScope(e.target.value as 'week' | 'rolling');
                  setSelectedBarIdx(null);
                }}
                className="appearance-none bg-transparent pr-6 pl-2 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer rounded-lg"
              >
                <option value="week" className="bg-[#0B1626] text-white">This Week</option>
                <option value="rolling" className="bg-[#0B1626] text-white">Last 7 Days</option>
              </select>
              <ChevronDown
                className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute right-1 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-[156px] pt-8">
            {weeklyData.map((day, idx) => {
              const barPct = Math.max(12, Math.round((day.hours / maxWeeklyHours) * 100));
              const isSelected = idx === activeBarIdx;
              return (
                <button
                  key={day.dateIso}
                  type="button"
                  onClick={() => setSelectedBarIdx(idx)}
                  onMouseEnter={() => setSelectedBarIdx(idx)}
                  aria-label={`${day.label}: ${day.hours} hours studied`}
                  className="flex flex-col items-center gap-2 h-full justify-end relative group cursor-pointer"
                >
                  {isSelected && (
                    <span className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-lg bg-[#162640] border border-[#60A5FA]/40 text-[11px] font-bold font-mono-num text-white whitespace-nowrap shadow-[0_6px_16px_rgba(0,0,0,0.45)] z-10">
                      {day.hours}h
                    </span>
                  )}
                  <div className="w-3 sm:w-3.5 h-[96px] rounded-full bg-[var(--bg-subtle)] flex items-end overflow-visible relative">
                    <div
                      style={{ height: `${barPct}%` }}
                      className={`w-full rounded-full transition-all duration-300 ${
                        isSelected
                          ? 'bg-gradient-to-t from-[#2563EB] via-[#3B82F6] to-[#60A5FA] shadow-[0_0_18px_rgba(59,130,246,0.75)]'
                          : 'bg-gradient-to-t from-[#1D4ED8] to-[#3B82F6] opacity-80 group-hover:opacity-100'
                      }`}
                    />
                  </div>
                  <span
                    className={`text-[11px] font-semibold ${
                      isSelected || day.isToday ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {day.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 8. SHORTCUTS CARD (Real Feature Tiles) */}
        <section className="lg:col-span-5 glass-card-warm p-5 sm:p-6 flex flex-col justify-between">
          <h2 className="text-base font-bold text-[var(--text-primary)] mb-4">Shortcuts</h2>
          <div className="grid grid-cols-3 gap-3">
            {shortcuts.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.onClick}
                  className="glass-tile min-h-[78px] p-2.5 flex flex-col items-center justify-center gap-2 text-center cursor-pointer"
                >
                  <Icon className="w-5 h-5 text-[var(--text-primary)]" aria-hidden="true" />
                  <span className="text-xs font-semibold text-[var(--text-secondary)] leading-tight">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 9. UPCOMING EVENTS CARD */}
        <section className="lg:col-span-7 glass-card p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-bold text-[var(--text-primary)]">Upcoming Events</h2>
            <button
              type="button"
              onClick={() => onNavigateTab('plan')}
              className="text-xs font-semibold text-[#60A5FA] hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>

          <div className="space-y-3">
            {upcomingEvents.length === 0 ? (
              <p className="text-sm text-[var(--text-secondary)] py-6 text-center">
                Your upcoming schedule is open. Add a study session in Plan.
              </p>
            ) : (
              upcomingEvents.map((ev) => {
                const badge = formatDayMonthBadge(ev.date);
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={ev.onClick}
                    className="w-full flex items-center justify-between gap-3 p-2.5 rounded-2xl hover:bg-[var(--bg-subtle)] text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-11 shrink-0 text-center">
                        <p className="text-base font-extrabold font-mono-num text-[var(--text-primary)] leading-none">
                          {badge.day}
                        </p>
                        <p className="text-[10px] font-bold text-[var(--text-muted)] mt-1 tracking-wider">
                          {badge.month}
                        </p>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[var(--text-primary)] truncate">{ev.title}</p>
                        <p className="text-xs text-[var(--text-secondary)] truncate mt-0.5">{ev.subtitle}</p>
                      </div>
                    </div>
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{
                        backgroundColor: ev.dotColor,
                        boxShadow: `0 0 10px ${ev.dotColor}`,
                      }}
                      aria-hidden="true"
                    />
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* 10. STUDY STATUS CARD (Reference "System Status" layout with real student data) */}
        <section className="lg:col-span-5 glass-card p-5 sm:p-6 flex flex-col justify-between">
          <h2 className="text-base font-bold text-[var(--text-primary)]">Study Status</h2>

          <div className="flex items-center justify-center my-3">
            <div className="relative w-24 h-24 flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90" aria-hidden="true">
                <defs>
                  <linearGradient id="statusRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#38BDF8" />
                    <stop offset="100%" stopColor="#2563EB" />
                  </linearGradient>
                </defs>
                <circle
                  cx="50"
                  cy="50"
                  r={statusRadius}
                  fill="none"
                  stroke="rgba(148, 179, 224, 0.14)"
                  strokeWidth="7"
                />
                <circle
                  cx="50"
                  cy="50"
                  r={statusRadius}
                  fill="none"
                  stroke="url(#statusRingGrad)"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={statusCirc}
                  strokeDashoffset={statusOffset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-lg font-extrabold font-mono-num text-[var(--text-primary)] leading-none">
                  {overallStatusPct}%
                </span>
                <span className="text-[11px] font-medium text-[var(--text-secondary)] mt-0.5">
                  {overallStatusLabel}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            {[
              { label: 'Tasks', value: productivityPercent, text: `${productivityPercent}%` },
              { label: 'Study Time', value: studyTimePct, text: `${studyTimePct}%` },
              { label: 'Streak', value: streakPct, text: `${streak.currentStreak}d / 7d` },
            ].map((bar) => (
              <div key={bar.label} className="grid grid-cols-[76px_1fr_58px] items-center gap-2.5 text-xs">
                <span className="font-medium text-[var(--text-secondary)] whitespace-nowrap">{bar.label}</span>
                <div className="h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                  <div
                    style={{ width: `${Math.max(8, bar.value)}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#60A5FA] shadow-[0_0_10px_rgba(59,130,246,0.6)]"
                  />
                </div>
                <span className="font-mono-num font-semibold text-right text-[var(--text-primary)] whitespace-nowrap">
                  {bar.text}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
