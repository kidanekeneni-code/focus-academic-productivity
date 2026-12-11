/**
 * Pure calculation logic for Focus app
 * Decoupled from UI components for unit testing and reliability
 */

import { Priority, StudySession, Task } from '../types/index.ts';

export interface TimeInterval {
  startMs: number;
  endMs?: number; // undefined if currently running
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
 * Intelligent priority calculation for tasks
 * Evaluates deadline proximity, estimated duration, and subtask completion
 */
export function calculateSuggestedPriority(
  task: Pick<Task, 'dueDate' | 'estimatedMinutes' | 'subtasks'>,
  todayStr: string
): { priority: Priority; reason: string } {
  const today = new Date(todayStr).getTime();
  const due = new Date(task.dueDate).getTime();
  const diffDays = Math.ceil((due - today) / (1000 * 60 * 60 * 24));

  const totalSubtasks = task.subtasks?.length || 0;
  const completedSubtasks = task.subtasks?.filter((s) => s.completed).length || 0;
  const remainingRatio = totalSubtasks > 0 ? (totalSubtasks - completedSubtasks) / totalSubtasks : 1;

  if (diffDays < 0) {
    return { priority: 'urgent', reason: 'Task is overdue' };
  }
  if (diffDays <= 1) {
    return { priority: 'urgent', reason: 'Due within 24 hours' };
  }
  if (diffDays <= 3 && task.estimatedMinutes >= 60 && remainingRatio > 0.5) {
    return { priority: 'high', reason: 'Due in <=3 days with over 1h remaining' };
  }
  if (diffDays <= 5) {
    return { priority: 'medium', reason: 'Due within 5 days' };
  }
  return { priority: 'low', reason: 'Ample time remaining before deadline' };
}

/**
 * SuperMemo SM-2 Spaced Repetition Algorithm
 * quality: 0 (blackout) to 5 (perfect recall)
 */
export function calculateNextSpacedRepetition(
  currentIntervalDays: number,
  currentRepetitions: number,
  currentEaseFactor: number,
  quality: number // 0-5
): { intervalDays: number; repetitions: number; easeFactor: number } {
  // Clamp quality between 0 and 5
  const q = Math.max(0, Math.min(5, quality));

  let repetitions = currentRepetitions;
  let intervalDays = currentIntervalDays;
  let easeFactor = currentEaseFactor;

  if (q >= 3) {
    // Correct response
    if (repetitions === 0) {
      intervalDays = 1;
    } else if (repetitions === 1) {
      intervalDays = 6;
    } else {
      intervalDays = Math.round(intervalDays * easeFactor);
    }
    repetitions += 1;
  } else {
    // Incorrect response, reset repetitions
    repetitions = 0;
    intervalDays = 1;
  }

  // Update ease factor: EF' = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
  easeFactor = easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  if (easeFactor < 1.3) {
    easeFactor = 1.3; // minimum boundary in SM-2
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
 * Calculates current streak of consecutive days with at least 1 completed session or study activity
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

  // Check current streak stepping back from reference date
  let currentStreak = 0;
  const ref = new Date(referenceDateStr);

  // If today has activity, start from today, else if yesterday has activity start from yesterday
  const checkDate = new Date(ref);
  const todayIso = checkDate.toISOString().split('T')[0];

  if (!activeDates.has(todayIso)) {
    // Check if yesterday was active
    checkDate.setDate(checkDate.getDate() - 1);
  }

  while (true) {
    const iso = checkDate.toISOString().split('T')[0];
    if (activeDates.has(iso)) {
      currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  // Longest streak
  const sortedDates = Array.from(activeDates).sort();
  let longestStreak = 0;
  let tempStreak = 0;
  let prevDate: Date | null = null;

  for (const dStr of sortedDates) {
    const curr = new Date(dStr);
    if (!prevDate) {
      tempStreak = 1;
    } else {
      const diffMs = curr.getTime() - prevDate.getTime();
      const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        tempStreak++;
      } else {
        tempStreak = 1;
      }
    }
    if (tempStreak > longestStreak) {
      longestStreak = tempStreak;
    }
    prevDate = curr;
  }

  return { currentStreak, longestStreak: Math.max(longestStreak, currentStreak) };
}
