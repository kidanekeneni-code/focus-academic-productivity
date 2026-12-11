import React, { useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  PieChart,
  Calendar as CalendarIcon,
  CheckCircle,
  Clock,
  Flame,
  Award,
  Sparkles,
  Layers,
  ChevronRight,
  Filter,
} from 'lucide-react';
import { Course, Exam, StudySession, Task } from '../../types/index.ts';
import { calculateStreak } from '../../utils/rules.ts';

interface InsightsViewProps {
  sessions: StudySession[];
  tasks: Task[];
  courses: Course[];
  exams: Exam[];
  dailyGoalMinutes: number;
}

export const InsightsView: React.FC<InsightsViewProps> = ({
  sessions,
  tasks,
  courses,
  exams,
  dailyGoalMinutes,
}) => {
  const [selectedCourseFilter, setSelectedCourseFilter] = useState<string>('all');
  const [chartType, setChartType] = useState<'donut' | 'bar'>('donut');
  const [inspectedHeatmapDate, setInspectedHeatmapDate] = useState<string | null>('2026-10-26');

  const todayIso = new Date().toISOString().split('T')[0];
  const streak = calculateStreak(sessions, todayIso);

  // Filter sessions by course
  const filteredSessions = sessions.filter((s) => {
    if (selectedCourseFilter !== 'all' && s.courseId !== selectedCourseFilter) return false;
    return true;
  });

  // --- A. Daily Focus Chart for the last 7 days ---
  const last7Days: { dateStr: string; dayLabel: string; minutes: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' });
    const daySec = filteredSessions
      .filter((s) => s.date === dateStr)
      .reduce((acc, s) => acc + (s.actualDurationSeconds || 0), 0);
    last7Days.push({ dateStr, dayLabel, minutes: Math.round(daySec / 60) });
  }

  const maxDailyMinutes = Math.max(120, ...last7Days.map((d) => d.minutes));

  // --- C. Course Distribution ---
  const courseTimeMap: { [courseId: string]: number } = {};
  sessions.forEach((s) => {
    const sec = s.actualDurationSeconds || 0;
    courseTimeMap[s.courseId] = (courseTimeMap[s.courseId] || 0) + sec;
  });

  const totalAllSeconds = Object.values(courseTimeMap).reduce((a, b) => a + b, 0);
  const courseDistribution = courses.map((c) => {
    const sec = courseTimeMap[c.id] || 0;
    const min = Math.round(sec / 60);
    const pct = totalAllSeconds > 0 ? Math.round((sec / totalAllSeconds) * 100) : 0;
    return {
      course: c,
      minutes: min,
      percentage: pct,
    };
  }).filter((item) => item.minutes > 0 || !item.course.archived);

  // --- D. Heatmap Data (Last 28 days) ---
  const heatmapDays: { dateStr: string; minutes: number; sessionCount: number }[] = [];
  for (let i = 27; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const daySessions = sessions.filter((s) => s.date === dateStr);
    const totalSec = daySessions.reduce((acc, s) => acc + (s.actualDurationSeconds || 0), 0);
    heatmapDays.push({
      dateStr,
      minutes: Math.round(totalSec / 60),
      sessionCount: daySessions.length,
    });
  }

  const inspectedDayData = heatmapDays.find((h) => h.dateStr === inspectedHeatmapDate);
  const inspectedDaySessions = sessions.filter((s) => s.date === inspectedHeatmapDate);

  // --- E. Planned vs Actual ---
  const completedOrPastSessions = sessions.filter((s) => s.status === 'completed' || s.actualDurationSeconds > 0);
  const totalPlannedMinutes = completedOrPastSessions.reduce((acc, s) => acc + (s.plannedDurationMinutes || 0), 0);
  const totalActualMinutes = Math.round(
    completedOrPastSessions.reduce((acc, s) => acc + (s.actualDurationSeconds || 0), 0) / 60
  );
  const completionRate = totalPlannedMinutes > 0 ? Math.round((totalActualMinutes / totalPlannedMinutes) * 100) : 0;

  // --- F. Task Completion Breakdown ---
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'completed').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'in_progress').length;
  const overdueTasks = tasks.filter((t) => t.status !== 'completed' && t.dueDate < todayIso).length;
  const todoTasks = totalTasks - completedTasks - inProgressTasks;

  // --- H. Session Duration Histogram Bands ---
  const durationBands = {
    '15-30m': sessions.filter((s) => s.plannedDurationMinutes <= 30).length,
    '31-45m': sessions.filter((s) => s.plannedDurationMinutes > 30 && s.plannedDurationMinutes <= 45).length,
    '46-60m': sessions.filter((s) => s.plannedDurationMinutes > 45 && s.plannedDurationMinutes <= 60).length,
    '60m+': sessions.filter((s) => s.plannedDurationMinutes > 60).length,
  };

  // --- J. Rule-Based Personal Observations ---
  const personalInsights: string[] = [];
  if (streak.currentStreak >= 3) {
    personalInsights.push(`Outstanding consistency: you have recorded deep study sessions for ${streak.currentStreak} consecutive days.`);
  }
  if (courseDistribution.length > 0) {
    const topCourse = [...courseDistribution].sort((a, b) => b.minutes - a.minutes)[0];
    if (topCourse) {
      personalInsights.push(
        `${topCourse.course.name} is your highest-focus subject this term with ${topCourse.minutes} minutes (${topCourse.percentage}% of all study time).`
      );
    }
  }
  if (totalActualMinutes >= totalPlannedMinutes * 0.9) {
    personalInsights.push('High schedule adherence: You execute over 90% of planned study intervals to completion.');
  } else {
    personalInsights.push('Recommendation: Consider scheduling shorter 30-minute intervals to reduce fatigue and increase completion rates.');
  }

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-4 md:py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#18222A] border border-[#253340] rounded-2xl p-4 md:p-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <BarChart3 className="w-4 h-4 text-[#8E9CB7]" />
            <h1 className="text-xl md:text-2xl font-bold text-[#DAE1EE]">Academic Insights & Analytics</h1>
          </div>
          <p className="text-xs text-[#B4C0D5]">
            Verifiable learning metrics computed directly from stored study sessions.
          </p>
        </div>

        {/* Course Filter */}
        <div className="flex items-center gap-2 bg-[#10161A] border border-[#253340] rounded-xl px-3 py-1.5 text-xs">
          <Filter className="w-3.5 h-3.5 text-[#566680]" />
          <select
            aria-label="Filter Analytics Course"
            value={selectedCourseFilter}
            onChange={(e) => setSelectedCourseFilter(e.target.value)}
            className="bg-transparent text-[#DAE1EE] focus:outline-none"
          >
            <option value="all" className="bg-[#10161A]">All Courses</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id} className="bg-[#10161A]">
                {c.code || c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-[#18222A] border border-[#253340] rounded-2xl p-4">
          <div className="flex items-center gap-1.5 text-xs text-[#566680] mb-1 font-medium">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <span>Study Streak</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black text-[#DAE1EE]">{streak.currentStreak}</span>
            <span className="text-xs text-[#566680]">days (best: {streak.longestStreak})</span>
          </div>
        </div>

        <div className="bg-[#18222A] border border-[#253340] rounded-2xl p-4">
          <div className="flex items-center gap-1.5 text-xs text-[#566680] mb-1 font-medium">
            <Clock className="w-3.5 h-3.5 text-[#8E9CB7]" />
            <span>Total Recorded Focus</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black text-[#DAE1EE]">{Math.floor(totalActualMinutes / 60)}h</span>
            <span className="text-xs text-[#566680]">{totalActualMinutes % 60}m</span>
          </div>
        </div>

        <div className="bg-[#18222A] border border-[#253340] rounded-2xl p-4">
          <div className="flex items-center gap-1.5 text-xs text-[#566680] mb-1 font-medium">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
            <span>Plan Adherence</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black text-[#DAE1EE]">{completionRate}%</span>
            <span className="text-xs text-[#566680]">planned ratio</span>
          </div>
        </div>

        <div className="bg-[#18222A] border border-[#253340] rounded-2xl p-4">
          <div className="flex items-center gap-1.5 text-xs text-[#566680] mb-1 font-medium">
            <Award className="w-3.5 h-3.5 text-[#B4C0D5]" />
            <span>Task Velocity</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black text-[#DAE1EE]">{completedTasks}</span>
            <span className="text-xs text-[#566680]">of {totalTasks} tasks</span>
          </div>
        </div>
      </div>

      {/* Grid: A. Daily Focus Bar Chart & B. Weekly Trend */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Daily Focus Bar Chart */}
        <div className="bg-[#18222A] border border-[#253340] rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-[#DAE1EE]">A. Daily Focus Time (Last 7 Days)</h2>
              <span className="text-xs text-[#566680]">Bars scaled to daily study output</span>
            </div>
            <span className="text-xs font-mono text-[#8E9CB7]">Target: {dailyGoalMinutes}m</span>
          </div>

          <div className="h-44 flex items-end justify-between gap-2 pt-6 pb-2 px-2 border-b border-[#253340]">
            {last7Days.map((d) => {
              const heightPct = Math.min(100, Math.round((d.minutes / maxDailyMinutes) * 100));
              const isToday = d.dateStr === todayIso;

              return (
                <div key={d.dateStr} className="flex-1 flex flex-col items-center gap-1 group relative">
                  {/* Tooltip */}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 bg-[#10161A] border border-[#253340] text-[10px] text-[#DAE1EE] rounded px-1.5 py-0.5 whitespace-nowrap pointer-events-none z-10 shadow">
                    {d.minutes}m ({d.dateStr})
                  </div>

                  <div
                    className={`w-full rounded-t-lg transition-all duration-500 ${
                      isToday ? 'bg-[#8E9CB7]' : 'bg-[#566680] hover:bg-[#B4C0D5]'
                    }`}
                    style={{ height: `${Math.max(6, heightPct)}%` }}
                  />
                  <span className={`text-[10px] font-semibold ${isToday ? 'text-[#8E9CB7]' : 'text-[#566680]'}`}>
                    {d.dayLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* C. Course Distribution */}
        <div className="bg-[#18222A] border border-[#253340] rounded-2xl p-5 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-bold text-[#DAE1EE]">C. Course Focus Distribution</h2>
                <span className="text-xs text-[#566680]">Proportion of study across courses</span>
              </div>
              <button
                type="button"
                onClick={() => setChartType(chartType === 'donut' ? 'bar' : 'donut')}
                className="text-xs text-[#8E9CB7] hover:text-[#DAE1EE] border border-[#253340] px-2 py-1 rounded-lg"
              >
                Switch to {chartType === 'donut' ? 'Bar Chart' : 'Donut Chart'}
              </button>
            </div>

            {chartType === 'donut' ? (
              <div className="space-y-3">
                {courseDistribution.map((item) => (
                  <div key={item.course.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: item.course.color }}
                        />
                        <span className="font-semibold text-[#DAE1EE]">
                          {item.course.code || item.course.name}
                        </span>
                      </div>
                      <span className="text-[#B4C0D5] font-mono">
                        {item.minutes}m ({item.percentage}%)
                      </span>
                    </div>
                    {/* Progress track */}
                    <div className="w-full h-2 rounded-full bg-[#10161A] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${item.percentage}%`,
                          backgroundColor: item.course.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-2 pt-2">
                {courseDistribution.map((item) => (
                  <div key={item.course.id} className="flex items-center gap-3 text-xs">
                    <span className="w-24 truncate font-semibold text-[#DAE1EE]">
                      {item.course.code || item.course.name}
                    </span>
                    <div className="flex-1 bg-[#10161A] h-5 rounded-lg overflow-hidden flex items-center px-2">
                      <div
                        className="h-3 rounded"
                        style={{
                          width: `${Math.max(10, item.percentage)}%`,
                          backgroundColor: item.course.color,
                        }}
                      />
                    </div>
                    <span className="text-[#566680] font-mono w-12 text-right">{item.minutes}m</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* D. Study Activity Heatmap Matrix */}
      <div className="bg-[#18222A] border border-[#253340] rounded-2xl p-5 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-bold text-[#DAE1EE]">D. Study Activity Heatmap (Last 4 Weeks)</h2>
            <span className="text-xs text-[#566680]">Click any date cell to inspect sessions</span>
          </div>
          {/* Intensity Legend */}
          <div className="flex items-center gap-1.5 text-[10px] text-[#566680]">
            <span>Less</span>
            <div className="w-2.5 h-2.5 rounded bg-[#10161A] border border-[#253340]" />
            <div className="w-2.5 h-2.5 rounded bg-[#566680]/40" />
            <div className="w-2.5 h-2.5 rounded bg-[#8E9CB7]/70" />
            <div className="w-2.5 h-2.5 rounded bg-[#DAE1EE]" />
            <span>More</span>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 max-w-md mx-auto mb-4">
          {heatmapDays.map((h) => {
            let bgClass = 'bg-[#10161A] border-[#253340]';
            if (h.minutes > 90) bgClass = 'bg-[#DAE1EE] text-[#10161A] font-bold';
            else if (h.minutes > 45) bgClass = 'bg-[#8E9CB7] text-[#10161A]';
            else if (h.minutes > 0) bgClass = 'bg-[#566680]/60 text-[#DAE1EE]';

            const isSelected = h.dateStr === inspectedHeatmapDate;

            return (
              <button
                key={h.dateStr}
                type="button"
                aria-label={`Inspect ${h.dateStr}`}
                onClick={() => setInspectedHeatmapDate(h.dateStr)}
                className={`aspect-square rounded-lg border text-[10px] flex items-center justify-center transition-all ${bgClass} ${
                  isSelected ? 'ring-2 ring-white scale-110' : 'hover:scale-105'
                }`}
                title={`${h.dateStr}: ${h.minutes} mins (${h.sessionCount} sessions)`}
              >
                {h.dateStr.slice(8)}
              </button>
            );
          })}
        </div>

        {/* Clicked Date Inspection Details */}
        {inspectedHeatmapDate && inspectedDayData && (
          <div className="bg-[#10161A] border border-[#253340] rounded-xl p-3 text-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <span className="font-bold text-[#DAE1EE] block">
                Activity on {inspectedHeatmapDate}: {inspectedDayData.minutes} Focus Minutes
              </span>
              <span className="text-[#566680]">
                {inspectedDaySessions.length} sessions logged for this day.
              </span>
            </div>

            {inspectedDaySessions.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {inspectedDaySessions.map((s) => (
                  <span
                    key={s.id}
                    className="px-2 py-1 rounded bg-[#18222A] border border-[#253340] text-[11px] text-[#B4C0D5]"
                  >
                    {s.title} ({Math.round(s.actualDurationSeconds / 60)}m)
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Grid: E. Planned vs Actual & F. Task Status Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Planned vs Actual */}
        <div className="bg-[#18222A] border border-[#253340] rounded-2xl p-5 shadow-lg">
          <h2 className="text-sm font-bold text-[#DAE1EE] mb-1">E. Planned vs Actual Study Time</h2>
          <span className="text-xs text-[#566680] block mb-4">
            Comparison of allocated timetable slots versus completed focus duration
          </span>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="bg-[#10161A] border border-[#253340] rounded-xl p-3">
              <span className="text-[10px] font-bold text-[#566680] uppercase tracking-wider block mb-1">
                Planned Allocated
              </span>
              <span className="text-xl font-bold text-[#B4C0D5]">{totalPlannedMinutes} mins</span>
            </div>
            <div className="bg-[#10161A] border border-[#253340] rounded-xl p-3">
              <span className="text-[10px] font-bold text-[#566680] uppercase tracking-wider block mb-1">
                Actual Focused
              </span>
              <span className="text-xl font-bold text-[#8E9CB7]">{totalActualMinutes} mins</span>
            </div>
          </div>

          <div className="w-full bg-[#10161A] h-3 rounded-full overflow-hidden flex">
            <div
              className="bg-[#8E9CB7] h-full"
              style={{ width: `${Math.min(100, completionRate)}%` }}
            />
          </div>
          <span className="text-[11px] text-[#566680] mt-1.5 block">
            {completionRate}% of planned study time achieved without distraction.
          </span>
        </div>

        {/* F. Task Completion Breakdown */}
        <div className="bg-[#18222A] border border-[#253340] rounded-2xl p-5 shadow-lg">
          <h2 className="text-sm font-bold text-[#DAE1EE] mb-1">F. Academic Task Pipeline</h2>
          <span className="text-xs text-[#566680] block mb-4">
            Workload distribution across assignment states
          </span>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-emerald-400 font-semibold">Completed</span>
              <span className="font-mono text-[#DAE1EE]">{completedTasks}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-amber-400 font-semibold">In Progress</span>
              <span className="font-mono text-[#DAE1EE]">{inProgressTasks}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#8E9CB7] font-semibold">To Do</span>
              <span className="font-mono text-[#DAE1EE]">{todoTasks}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-red-400 font-semibold">Overdue</span>
              <span className="font-mono text-[#DAE1EE]">{overdueTasks}</span>
            </div>
          </div>
        </div>
      </div>

      {/* J. Rule-Based Personal Observations Banner */}
      <div className="bg-[#18222A] border border-[#8E9CB7]/30 rounded-2xl p-5 shadow-lg">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-4 h-4 text-[#8E9CB7]" />
          <h2 className="text-sm font-bold text-[#DAE1EE]">J. Learning Habit Observations</h2>
        </div>
        <div className="space-y-2 text-xs text-[#B4C0D5] leading-relaxed">
          {personalInsights.map((insight, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <ChevronRight className="w-3.5 h-3.5 text-[#8E9CB7] shrink-0 mt-0.5" />
              <span>{insight}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
