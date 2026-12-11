import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateElapsedSeconds,
  timeStringToMinutes,
  hasTimeOverlap,
  findScheduleConflicts,
  calculateSuggestedPriority,
  calculateNextSpacedRepetition,
  calculateDailyStats,
  calculateStreak,
} from './rules.ts';
import { StudySession, Task } from '../types/index.ts';

test('calculateElapsedSeconds accurately sums finished and active intervals', () => {
  const intervals = [
    { startMs: 1000, endMs: 61000 }, // 60s
    { startMs: 70000, endMs: 100000 }, // 30s
  ];
  assert.equal(calculateElapsedSeconds(intervals), 90);

  // Active running interval
  const activeIntervals = [
    { startMs: 1000, endMs: 31000 }, // 30s
    { startMs: 50000 }, // running until 75000 -> 25s
  ];
  assert.equal(calculateElapsedSeconds(activeIntervals, 75000), 55);
});

test('timeStringToMinutes converts 24h string properly', () => {
  assert.equal(timeStringToMinutes('00:00'), 0);
  assert.equal(timeStringToMinutes('09:30'), 570);
  assert.equal(timeStringToMinutes('14:45'), 885);
  assert.equal(timeStringToMinutes('23:59'), 1439);
});

test('hasTimeOverlap detects true collisions and false non-collisions', () => {
  // A: 09:00 - 10:00 (60 min)
  // B: 09:30 - 10:30 (60 min) -> overlap
  assert.equal(hasTimeOverlap('09:00', 60, '09:30', 60), true);

  // A: 09:00 - 10:00 (60 min)
  // B: 10:00 - 11:00 (60 min) -> back-to-back, no overlap
  assert.equal(hasTimeOverlap('09:00', 60, '10:00', 60), false);

  // A: 14:00 - 15:00
  // B: 11:00 - 12:00 -> no overlap
  assert.equal(hasTimeOverlap('14:00', 60, '11:00', 60), false);
});

test('findScheduleConflicts detects overlapping sessions on the same date', () => {
  const mockSessions: StudySession[] = [
    {
      id: 's1',
      courseId: 'c1',
      title: 'Math Calculus',
      date: '2026-10-27',
      startTime: '10:00',
      plannedDurationMinutes: 60,
      actualDurationSeconds: 0,
      priority: 'high',
      status: 'upcoming',
      sessionGoal: 'Finish Chapter 4',
      breakMinutes: 10,
    },
    {
      id: 's2',
      courseId: 'c2',
      title: 'Physics Mechanics',
      date: '2026-10-27',
      startTime: '10:30',
      plannedDurationMinutes: 60,
      actualDurationSeconds: 0,
      priority: 'medium',
      status: 'upcoming',
      sessionGoal: 'Lab report',
      breakMinutes: 10,
    },
    {
      id: 's3',
      courseId: 'c1',
      title: 'Evening Review',
      date: '2026-10-27',
      startTime: '16:00',
      plannedDurationMinutes: 45,
      actualDurationSeconds: 0,
      priority: 'low',
      status: 'upcoming',
      sessionGoal: 'Quick review',
      breakMinutes: 5,
    },
  ];

  const conflicts = findScheduleConflicts(mockSessions);
  assert.equal(conflicts.length, 1);
  assert.equal(conflicts[0].sessionA.id, 's1');
  assert.equal(conflicts[0].sessionB.id, 's2');
  assert.equal(conflicts[0].overlapMinutes, 30);
});

test('calculateSuggestedPriority scores tasks appropriately by deadline and effort', () => {
  const overdueTask: Pick<Task, 'dueDate' | 'estimatedMinutes' | 'subtasks'> = {
    dueDate: '2026-10-25',
    estimatedMinutes: 60,
    subtasks: [],
  };
  assert.equal(calculateSuggestedPriority(overdueTask, '2026-10-26').priority, 'urgent');

  const nearDueHeavyTask: Pick<Task, 'dueDate' | 'estimatedMinutes' | 'subtasks'> = {
    dueDate: '2026-10-28', // 2 days away
    estimatedMinutes: 90,
    subtasks: [
      { id: '1', title: 'Part 1', completed: false },
      { id: '2', title: 'Part 2', completed: false },
    ],
  };
  assert.equal(calculateSuggestedPriority(nearDueHeavyTask, '2026-10-26').priority, 'high');

  const distantTask: Pick<Task, 'dueDate' | 'estimatedMinutes' | 'subtasks'> = {
    dueDate: '2026-11-20',
    estimatedMinutes: 30,
    subtasks: [],
  };
  assert.equal(calculateSuggestedPriority(distantTask, '2026-10-26').priority, 'low');
});

test('calculateNextSpacedRepetition follows SM-2 rules', () => {
  // First correct review
  const firstRev = calculateNextSpacedRepetition(0, 0, 2.5, 4);
  assert.equal(firstRev.repetitions, 1);
  assert.equal(firstRev.intervalDays, 1);

  // Second correct review
  const secondRev = calculateNextSpacedRepetition(1, 1, firstRev.easeFactor, 5);
  assert.equal(secondRev.repetitions, 2);
  assert.equal(secondRev.intervalDays, 6);

  // Third correct review with EF multiplier
  const thirdRev = calculateNextSpacedRepetition(6, 2, secondRev.easeFactor, 4);
  assert.equal(thirdRev.repetitions, 3);
  assert.ok(thirdRev.intervalDays >= 12);

  // Failure resets repetitions and interval to 1
  const failedRev = calculateNextSpacedRepetition(thirdRev.intervalDays, 3, thirdRev.easeFactor, 1);
  assert.equal(failedRev.repetitions, 0);
  assert.equal(failedRev.intervalDays, 1);
});

test('calculateDailyStats aggregates seconds and calculates completion percentage', () => {
  const sessions: StudySession[] = [
    {
      id: '1',
      courseId: 'c1',
      title: 'Session 1',
      date: '2026-10-26',
      startTime: '09:00',
      plannedDurationMinutes: 60,
      actualDurationSeconds: 3600, // 60 min
      priority: 'high',
      status: 'completed',
      sessionGoal: 'Goal',
      breakMinutes: 5,
    },
    {
      id: '2',
      courseId: 'c1',
      title: 'Session 2',
      date: '2026-10-26',
      startTime: '14:00',
      plannedDurationMinutes: 30,
      actualDurationSeconds: 1800, // 30 min
      priority: 'medium',
      status: 'completed',
      sessionGoal: 'Goal',
      breakMinutes: 5,
    },
    {
      id: '3',
      courseId: 'c2',
      title: 'Other Day',
      date: '2026-10-27',
      startTime: '10:00',
      plannedDurationMinutes: 45,
      actualDurationSeconds: 2700,
      priority: 'low',
      status: 'completed',
      sessionGoal: 'Goal',
      breakMinutes: 5,
    },
  ];

  const stats = calculateDailyStats(sessions, '2026-10-26', 120);
  assert.equal(stats.totalMinutes, 90);
  assert.equal(stats.completedSessionsCount, 2);
  assert.equal(stats.goalCompletionPercent, 75); // 90 / 120 = 75%
});

test('calculateStreak computes active consecutive study streaks', () => {
  const sessions: StudySession[] = [
    {
      id: 's1',
      courseId: 'c1',
      title: 'Study 1',
      date: '2026-10-24',
      startTime: '10:00',
      plannedDurationMinutes: 45,
      actualDurationSeconds: 2700,
      priority: 'high',
      status: 'completed',
      sessionGoal: 'Goal',
      breakMinutes: 5,
    },
    {
      id: 's2',
      courseId: 'c1',
      title: 'Study 2',
      date: '2026-10-25',
      startTime: '10:00',
      plannedDurationMinutes: 45,
      actualDurationSeconds: 2700,
      priority: 'high',
      status: 'completed',
      sessionGoal: 'Goal',
      breakMinutes: 5,
    },
    {
      id: 's3',
      courseId: 'c1',
      title: 'Study 3',
      date: '2026-10-26',
      startTime: '10:00',
      plannedDurationMinutes: 45,
      actualDurationSeconds: 2700,
      priority: 'high',
      status: 'completed',
      sessionGoal: 'Goal',
      breakMinutes: 5,
    },
  ];

  const streak = calculateStreak(sessions, '2026-10-26');
  assert.equal(streak.currentStreak, 3);
  assert.equal(streak.longestStreak, 3);
});
