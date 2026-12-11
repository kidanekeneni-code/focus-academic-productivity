/**
 * Core Domain Models for Focus Student Productivity App
 * Modeled after Android Room entities and ViewModels
 */

export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export interface Course {
  id: string;
  code: string;
  name: string;
  color: string;
  icon: string;
  semesterId: string;
  instructor?: string;
  topics: string[];
  studyGoalHours: number;
  archived: boolean;
  createdAt: string;
}

export interface Semester {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  archived: boolean;
}

export type SessionStatus = 'upcoming' | 'in_progress' | 'completed' | 'skipped' | 'rescheduled';

export interface StudySession {
  id: string;
  courseId: string;
  topicId?: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM (24h)
  plannedDurationMinutes: number;
  actualDurationSeconds: number;
  priority: Priority;
  status: SessionStatus;
  sessionGoal: string;
  breakMinutes: number;
  focusProfileId?: string;
  notes?: string;
  completedAt?: string;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export type TaskStatus = 'todo' | 'in_progress' | 'completed';

export interface Task {
  id: string;
  title: string;
  description: string;
  courseId: string;
  dueDate: string; // YYYY-MM-DD or ISO
  priority: Priority;
  status: TaskStatus;
  estimatedMinutes: number;
  actualSeconds: number;
  subtasks: Subtask[];
  tags: string[];
  linkedSessionId?: string;
  createdAt: string;
  completedAt?: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  courseId?: string;
  topic?: string;
  sessionId?: string;
  tags: string[];
  isPinned: boolean;
  folder?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExamTopic {
  id: string;
  name: string;
  confidence: number; // 1 to 5
  reviewed: boolean;
}

export interface Exam {
  id: string;
  courseId: string;
  title: string;
  examDate: string; // YYYY-MM-DD
  topics: ExamTopic[];
  importance: Priority;
  targetGrade?: string;
  notes?: string;
}

export interface Flashcard {
  id: string;
  courseId: string;
  examId?: string;
  question: string;
  answer: string;
  intervalDays: number;
  repetitions: number;
  easeFactor: number; // default 2.5 (SM-2 spaced repetition algorithm)
  nextReviewDate: string; // YYYY-MM-DD
  lastReviewedAt?: string;
}

export interface FocusProfile {
  id: string;
  name: string;
  durationMinutes: number;
  breakMinutes: number;
  mode: 'soft' | 'strict';
  permittedTools: string[];
  restrictedDestinations: string[];
  soundTheme: 'none' | 'rain' | 'white_noise' | 'library' | 'alpha_wave';
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'focus' | 'consistency' | 'organization' | 'mastery';
  progress: number;
  maxProgress: number;
  unlockedAt?: string;
}

export interface UserPreferences {
  theme: 'dark' | 'light';
  reducedMotion: boolean;
  dailyGoalMinutes: number;
  softFocusExitDelaySec: number;
  strictPin: string;
  soundVolume: number;
  activeProfileId: string;
  selectedSemesterId: string;
  strictFocusAllowed: boolean;
}

export type MainTab = 'dashboard' | 'schedule' | 'tasks' | 'focus' | 'notes' | 'insights';
