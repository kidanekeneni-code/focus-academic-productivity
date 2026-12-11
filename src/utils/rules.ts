/**
 * Pure calculation and date helpers for Focus
 * Decoupled from UI components for unit testing and timezone safety
 */

import { Priority, StudySession, Task } from '../types/index.ts';

export interface TimeInterval {
  startMs: number;
  endMs?: number; // undefined if currently running
}

/**
 * Returns local calendar date as YYYY-MM-DD without UTC rollover bugs
 */
export function getLocalTodayIso(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parses YYYY-MM-DD strictly in UTC midnight so date arithmetic never shifts across timezones
 */
function parseIsoDateUtc(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1));
}

function formatUtcDateIso(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Adds (or subtracts) whole days from a YYYY-MM-DD date string safely
 */
export function addDaysIso(baseIso: string, deltaDays: number): string {
  const dt = parseIsoDateUtc(baseIso);
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return formatUtcDateIso(dt);
}

/**
 * Returns whole calendar day difference: targetIso - baseIso
 */
export function diffDaysIso(baseIso: string, targetIso: string): number {
  const baseMs = parseIsoDateUtc(baseIso).getTime();
  const targetMs = parseIsoDateUtc(targetIso).getTime();
  return Math.round((targetMs - baseMs) / (1000 * 60 * 60 * 24));
}

/**
 * Friendly human date label relative to today ("Today", "Tomorrow", "Yesterday", "Fri, Dec 14")
 */
export function formatFriendlyDate(isoDate: string, todayIso: string = getLocalTodayIso()): string {
  if (!isoDate) return 'No date';
  const diff = diffDaysIso(todayIso, isoDate);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  const dt = parseIsoDateUtc(isoDate);
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

/**
 * Friendly 12h time display from HH:MM (24h)
 */
export function formatTime12h(time24: string): string {
  const [rawH, rawM] = time24.split(':').map(Number);
  const h = Number.isFinite(rawH) ? rawH : 9;
  const m = Number.isFinite(rawM) ? rawM : 0;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

/**
 * Calculates total elapsed seconds across a sequence of pause/resume intervals.
 * Handles active running interval up to nowMs.
 */
export function calculateElapsedSeconds(intervals: TimeInterval[], nowMs: number = Date.now()): number {
  if (!intervals || intervals.length === 0) return 0;
  let totalMs = 0;
  for (const interval of intervals) {
    if (interval.endMs !== undefined) {
      totalMs += Math.max(0, interval.endMs - interval.startMs);
    } else {
      totalMs += Math.max(0, nowMs - interval.startMs);
    }
  }
  return Math.floor(totalMs / 1000);
}

/**
 * Converts HH:MM string to minutes from midnight
 */
export function timeStringToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

/**
 * Detects if two sessions on the same date overlap in their time windows
 */
export function hasTimeOverlap(
  startA: string,
  durationA: number,
  startB: string,
  durationB: number
): boolean {
  const aStart = timeStringToMinutes(startA);
  const aEnd = aStart + durationA;
  const bStart = timeStringToMinutes(startB);
  const bEnd = bStart + durationB;

  return Math.max(aStart, bStart) < Math.min(aEnd, bEnd);
}

export interface ConflictInfo {
  sessionA: StudySession;
  sessionB: StudySession;
  overlapMinutes: number;
}

/**
 * Scans a list of sessions on a given date and returns any conflicting pairs
 */
export function findScheduleConflicts(sessions: StudySession[]): ConflictInfo[] {
  const conflicts: ConflictInfo[] = [];
  const activeSessions = sessions.filter(
    (s) => s.status !== 'skipped' && s.status !== 'completed'
  );

  for (let i = 0; i < activeSessions.length; i++) {
    for (let j = i + 1; j < activeSessions.length; j++) {
      const a = activeSessions[i];
      const b = activeSessions[j];
      if (a.date === b.date && hasTimeOverlap(a.startTime, a.plannedDurationMinutes, b.startTime, b.plannedDurationMinutes)) {
        const aStart = timeStringToMinutes(a.startTime);
        const aEnd = aStart + a.plannedDurationMinutes;
        const bStart = timeStringToMinutes(b.startTime);
        const bEnd = bStart + b.plannedDurationMinutes;
        const overlap = Math.min(aEnd, bEnd) - Math.max(aStart, bStart);
        conflicts.push({ sessionA: a, sessionB: b, overlapMinutes: overlap });
      }
    }
  }

  return conflicts;
}

/**
 * Priority calculation for tasks based on deadline and effort
 */
export function calculateSuggestedPriority(
  task: Pick<Task, 'dueDate' | 'estimatedMinutes' | 'subtasks'>,
  todayStr: string
): { priority: Priority; reason: string } {
  const diffDays = diffDaysIso(todayStr, task.dueDate);

  const totalSubtasks = task.subtasks?.length || 0;
  const completedSubtasks = task.subtasks?.filter((s) => s.completed).length || 0;
  const remainingRatio = totalSubtasks > 0 ? (totalSubtasks - completedSubtasks) / totalSubtasks : 1;

  if (diffDays < 0) {
    return { priority: 'urgent', reason: 'Past due date' };
  }
  if (diffDays <= 1) {
    return { priority: 'urgent', reason: 'Due soon' };
  }
  if (diffDays <= 3 && task.estimatedMinutes >= 60 && remainingRatio > 0.5) {
    return { priority: 'high', reason: 'Big task due in a few days' };
  }
  if (diffDays <= 5) {
    return { priority: 'medium', reason: 'Due this week' };
  }
  return { priority: 'low', reason: 'Plenty of time' };
}

/**
 * Spaced review interval update (SM-2)
 * quality: 0 (forgot) to 5 (easy)
 */
export function calculateNextSpacedRepetition(
  currentIntervalDays: number,
  currentRepetitions: number,
  currentEaseFactor: number,
  quality: number
): { intervalDays: number; repetitions: number; easeFactor: number } {
  const q = Math.max(0, Math.min(5, quality));

  let repetitions = currentRepetitions;
  let intervalDays = currentIntervalDays;
  let easeFactor = currentEaseFactor;

  if (q >= 3) {
    if (repetitions === 0) {
      intervalDays = 1;
    } else if (repetitions === 1) {
      intervalDays = 6;
    } else {
      intervalDays = Math.round(intervalDays * easeFactor);
    }
    repetitions += 1;
  } else {
    repetitions = 0;
    intervalDays = 1;
  }

  easeFactor = easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  if (easeFactor < 1.3) {
    easeFactor = 1.3;
  }

  return { intervalDays, repetitions, easeFactor: Number(easeFactor.toFixed(2)) };
}

/**
 * Aggregates daily study statistics for a given date string (YYYY-MM-DD)
 */
export function calculateDailyStats(
  sessions: StudySession[],
  targetDate: string,
  dailyGoalMinutes: number
): {
  totalSeconds: number;
  totalMinutes: number;
  completedSessionsCount: number;
  goalCompletionPercent: number;
} {
  const daySessions = sessions.filter((s) => s.date === targetDate);
  const totalSeconds = daySessions.reduce((acc, s) => acc + (s.actualDurationSeconds || 0), 0);
  const totalMinutes = Math.round(totalSeconds / 60);
  const completedSessionsCount = daySessions.filter((s) => s.status === 'completed').length;
  const goalCompletionPercent = dailyGoalMinutes > 0
    ? Math.min(100, Math.round((totalMinutes / dailyGoalMinutes) * 100))
    : 0;

  return {
    totalSeconds,
    totalMinutes,
    completedSessionsCount,
    goalCompletionPercent,
  };
}

/**
 * Calculates current and longest streak of consecutive days with study activity (timezone-safe)
 */
export function calculateStreak(sessions: StudySession[], referenceDateStr: string): {
  currentStreak: number;
  longestStreak: number;
} {
  const activeDates = new Set<string>();
  for (const s of sessions) {
    if (s.actualDurationSeconds >= 60 || s.status === 'completed') {
      activeDates.add(s.date);
    }
  }

  if (activeDates.size === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  let currentStreak = 0;
  let checkIso = referenceDateStr;

  if (!activeDates.has(checkIso)) {
    checkIso = addDaysIso(checkIso, -1);
  }

  while (activeDates.has(checkIso)) {
    currentStreak++;
    checkIso = addDaysIso(checkIso, -1);
  }

  const sortedDates = Array.from(activeDates).sort();
  let longestStreak = 0;
  let tempStreak = 0;
  let prevIso: string | null = null;

  for (const dStr of sortedDates) {
    if (!prevIso) {
      tempStreak = 1;
    } else {
      const diffDays = diffDaysIso(prevIso, dStr);
      if (diffDays === 1) {
        tempStreak++;
      } else {
        tempStreak = 1;
      }
    }
    if (tempStreak > longestStreak) {
      longestStreak = tempStreak;
    }
    prevIso = dStr;
  }

  return { currentStreak, longestStreak: Math.max(longestStreak, currentStreak) };
}
