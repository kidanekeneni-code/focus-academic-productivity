/**
 * Safe, versioned localStorage persistence for Focus (v4)
 * - Dark navy/blue/orange palette by default, personalized for Keneni
 * - All seed dates are computed relative to TODAY so nothing starts overdue
 * - Safe JSON parsing never crashes on corrupted data
 * - Carries over custom user tasks/notes from previous focus_v2/v3 keys if present
 */

import {
  Course,
  Semester,
  StudySession,
  Task,
  Note,
  Exam,
  Flashcard,
  FocusProfile,
  UserPreferences,
  ChatMessage,
} from '../types/index.ts';
import { addDaysIso, getLocalTodayIso } from '../utils/rules.ts';

export const STORAGE_VERSION = 'v4';

export const STORAGE_KEYS = {
  COURSES: 'focus_v4_courses',
  SEMESTERS: 'focus_v4_semesters',
  SESSIONS: 'focus_v4_sessions',
  TASKS: 'focus_v4_tasks',
  NOTES: 'focus_v4_notes',
  EXAMS: 'focus_v4_exams',
  FLASHCARDS: 'focus_v4_flashcards',
  PROFILES: 'focus_v4_profiles',
  PREFERENCES: 'focus_v4_preferences',
  CHAT_MESSAGES: 'focus_v4_chat_messages',
};

export const SUBJECT_COLORS = [
  { name: 'Electric Blue', hex: '#3B82F6', text: '#FFFFFF' },
  { name: 'Warm Orange', hex: '#FF8A3D', text: '#FFFFFF' },
  { name: 'Cyan Glow', hex: '#22D3EE', text: '#050A14' },
  { name: 'Violet', hex: '#8B5CF6', text: '#FFFFFF' },
  { name: 'Emerald', hex: '#10B981', text: '#FFFFFF' },
  { name: 'Amber Gold', hex: '#F59E0B', text: '#050A14' },
];

export const DEFAULT_PREFERENCES: UserPreferences = {
  userName: 'Keneni',
  theme: 'dark',
  reducedMotion: false,
  dailyGoalMinutes: 120,
  defaultTimerMinutes: 25,
  notificationsEnabled: true,
  breakRemindersEnabled: true,
  studyReminderTime: '18:00',
  softFocusExitDelaySec: 3,
  strictPin: '1234',
  soundVolume: 0.45,
  activeProfileId: 'prof_25',
  selectedSemesterId: 'sem_current',
  strictFocusAllowed: false,
};

export const DEFAULT_PROFILES: FocusProfile[] = [
  {
    id: 'prof_15',
    name: 'Quick Warm-Up',
    durationMinutes: 15,
    breakMinutes: 5,
    mode: 'soft',
    permittedTools: ['Notes'],
    restrictedDestinations: [],
    soundTheme: 'none',
  },
  {
    id: 'prof_25',
    name: 'Deep Work',
    durationMinutes: 25,
    breakMinutes: 5,
    mode: 'soft',
    permittedTools: ['Notes', 'Flashcards'],
    restrictedDestinations: [],
    soundTheme: 'rain',
  },
  {
    id: 'prof_45',
    name: 'Long Session',
    durationMinutes: 45,
    breakMinutes: 10,
    mode: 'soft',
    permittedTools: ['Notes', 'Flashcards'],
    restrictedDestinations: [],
    soundTheme: 'library',
  },
  {
    id: 'prof_60',
    name: 'Exam Sprint',
    durationMinutes: 60,
    breakMinutes: 10,
    mode: 'soft',
    permittedTools: ['Notes', 'Flashcards'],
    restrictedDestinations: [],
    soundTheme: 'alpha_wave',
  },
];

export interface FocusStoreState {
  courses: Course[];
  semesters: Semester[];
  sessions: StudySession[];
  tasks: Task[];
  notes: Note[];
  exams: Exam[];
  flashcards: Flashcard[];
  profiles: FocusProfile[];
  preferences: UserPreferences;
  chatMessages: ChatMessage[];
}

/**
 * Returns the Monday ISO date (YYYY-MM-DD) for the week containing baseIso
 */
export function getMondayOfWeekIso(baseIso: string): string {
  const [y, m, d] = baseIso.split('-').map(Number);
  const dt = new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1));
  const day = dt.getUTCDay(); // 0=Sun..6=Sat
  const diffToMonday = day === 0 ? -6 : 1 - day;
  return addDaysIso(baseIso, diffToMonday);
}

export function buildFreshSeedData(todayIso: string = getLocalTodayIso()): FocusStoreState {
  const yesterday = addDaysIso(todayIso, -1);
  const twoDaysAgo = addDaysIso(todayIso, -2);
  const threeDaysAgo = addDaysIso(todayIso, -3);
  const fourDaysAgo = addDaysIso(todayIso, -4);
  const tomorrow = addDaysIso(todayIso, 1);
  const in2Days = addDaysIso(todayIso, 2);
  const in3Days = addDaysIso(todayIso, 3);
  const in4Days = addDaysIso(todayIso, 4);
  const in8Days = addDaysIso(todayIso, 8);
  const in14Days = addDaysIso(todayIso, 14);

  const mondayIso = getMondayOfWeekIso(todayIso);
  const weekDays = [0, 1, 2, 3, 4, 5, 6].map((offset) => addDaysIso(mondayIso, offset));

  const semesters: Semester[] = [
    {
      id: 'sem_current',
      name: 'Current Term',
      startDate: addDaysIso(todayIso, -30),
      endDate: addDaysIso(todayIso, 90),
      isCurrent: true,
      archived: false,
    },
  ];

  const courses: Course[] = [
    {
      id: 'course_math',
      code: 'MATH 101',
      name: 'Mathematics',
      color: '#3B82F6',
      icon: 'calculator',
      semesterId: 'sem_current',
      instructor: 'Dr. Dawit Bekele',
      credits: 4,
      grade: 'A-',
      topics: ['Derivatives', 'Integrals', 'Matrices', 'Series'],
      studyGoalHours: 6,
      archived: false,
      createdAt: fourDaysAgo,
    },
    {
      id: 'course_bio',
      code: 'BIO 202',
      name: 'Biology',
      color: '#FF8A3D',
      icon: 'leaf',
      semesterId: 'sem_current',
      instructor: 'Prof. Selamawit Tadesse',
      credits: 4,
      grade: 'A',
      topics: ['Cell Division', 'Genetics', 'Photosynthesis', 'Enzymes'],
      studyGoalHours: 5,
      archived: false,
      createdAt: fourDaysAgo,
    },
    {
      id: 'course_cs',
      code: 'CS 104',
      name: 'Computer Science',
      color: '#22D3EE',
      icon: 'code',
      semesterId: 'sem_current',
      instructor: 'Mr. Yonatan Girma',
      credits: 3,
      grade: 'A',
      topics: ['Arrays & Lists', 'Recursion', 'Sorting', 'Trees'],
      studyGoalHours: 6,
      archived: false,
      createdAt: fourDaysAgo,
    },
    {
      id: 'course_hist',
      code: 'HIST 110',
      name: 'History',
      color: '#8B5CF6',
      icon: 'book',
      semesterId: 'sem_current',
      instructor: 'Dr. Hanna Mekonnen',
      credits: 3,
      grade: 'B+',
      topics: ['Ancient Trade Routes', 'Modern Ethiopia', 'Primary Sources'],
      studyGoalHours: 4,
      archived: false,
      createdAt: fourDaysAgo,
    },
  ];

  // Build completed sessions across earlier days of this week up to today so the Mon-Sun chart looks rich & real
  const weeklyTemplates: Array<{ minutes: number; courseId: string; title: string; startTime: string }> = [
    { minutes: 95, courseId: 'course_math', title: 'Calculus Derivatives Set', startTime: '09:00' },
    { minutes: 65, courseId: 'course_bio', title: 'Cell Division Diagrams', startTime: '14:00' },
    { minutes: 85, courseId: 'course_cs', title: 'Recursion Practice Lab', startTime: '10:30' },
    { minutes: 105, courseId: 'course_hist', title: 'Primary Source Reading', startTime: '15:00' },
    { minutes: 135, courseId: 'course_math', title: 'Integration Practice', startTime: '09:30' },
    { minutes: 155, courseId: 'course_cs', title: 'Sorting Algorithms Sprint', startTime: '11:00' },
    { minutes: 80, courseId: 'course_bio', title: 'Weekly Concept Review', startTime: '13:00' },
  ];

  const sessions: StudySession[] = [];

  weekDays.forEach((dayIso, idx) => {
    const tpl = weeklyTemplates[idx];
    if (dayIso < todayIso) {
      sessions.push({
        id: `sess_week_${idx}`,
        courseId: tpl.courseId,
        title: tpl.title,
        date: dayIso,
        startTime: tpl.startTime,
        plannedDurationMinutes: tpl.minutes,
        actualDurationSeconds: tpl.minutes * 60,
        priority: idx >= 4 ? 'high' : 'medium',
        status: 'completed',
        sessionGoal: `Complete ${tpl.title.toLowerCase()}`,
        breakMinutes: 5,
        completedAt: `${dayIso}T${tpl.startTime}:00`,
      });
    } else if (dayIso === todayIso) {
      // One completed session earlier today so today's stats & streak start active and encouraging
      sessions.push({
        id: 'sess_today_done',
        courseId: 'course_math',
        title: 'Morning Calculus Deep Work',
        date: todayIso,
        startTime: '09:00',
        plannedDurationMinutes: 75,
        actualDurationSeconds: 75 * 60,
        priority: 'high',
        status: 'completed',
        sessionGoal: 'Finish derivative practice problems',
        breakMinutes: 5,
        completedAt: `${todayIso}T10:15:00`,
      });
    }
  });

  // Ensure at least a 3-day streak even if today happens to be Monday
  if (!sessions.some((s) => s.date === yesterday)) {
    sessions.push({
      id: 'sess_streak_yest',
      courseId: 'course_cs',
      title: 'Recursion Practice',
      date: yesterday,
      startTime: '16:00',
      plannedDurationMinutes: 60,
      actualDurationSeconds: 3600,
      priority: 'high',
      status: 'completed',
      sessionGoal: 'Solve 4 recursion exercises',
      breakMinutes: 10,
      completedAt: `${yesterday}T17:00:00`,
    });
  }
  if (!sessions.some((s) => s.date === twoDaysAgo)) {
    sessions.push({
      id: 'sess_streak_2ago',
      courseId: 'course_bio',
      title: 'Cell Cycle Notes',
      date: twoDaysAgo,
      startTime: '15:00',
      plannedDurationMinutes: 45,
      actualDurationSeconds: 2700,
      priority: 'medium',
      status: 'completed',
      sessionGoal: 'Review mitosis stages',
      breakMinutes: 5,
      completedAt: `${twoDaysAgo}T15:45:00`,
    });
  }

  // Upcoming planned study sessions
  sessions.push(
    {
      id: 'sess_today_next',
      courseId: 'course_bio',
      title: 'Biology Lab Review',
      date: todayIso,
      startTime: '16:00',
      plannedDurationMinutes: 25,
      actualDurationSeconds: 0,
      priority: 'high',
      status: 'upcoming',
      sessionGoal: 'Review microscope slides and key terms',
      breakMinutes: 5,
    },
    {
      id: 'sess_tomorrow_1',
      courseId: 'course_cs',
      title: 'Sorting Algorithms Lab',
      date: tomorrow,
      startTime: '10:00',
      plannedDurationMinutes: 45,
      actualDurationSeconds: 0,
      priority: 'high',
      status: 'upcoming',
      sessionGoal: 'Trace merge sort step by step',
      breakMinutes: 10,
    },
    {
      id: 'sess_day2_1',
      courseId: 'course_hist',
      title: 'History Essay Outline',
      date: in2Days,
      startTime: '14:00',
      plannedDurationMinutes: 45,
      actualDurationSeconds: 0,
      priority: 'medium',
      status: 'upcoming',
      sessionGoal: 'Select 3 primary source quotes',
      breakMinutes: 5,
    }
  );

  // Tasks covering Completed, In Progress, and Pending (todo)
  const tasks: Task[] = [
    {
      id: 'task_done_1',
      title: 'Review Calculus Chapter 3 Formulas',
      description: 'Chain rule and product rule summary sheet.',
      courseId: 'course_math',
      dueDate: todayIso,
      priority: 'medium',
      status: 'completed',
      estimatedMinutes: 25,
      actualSeconds: 1500,
      subtasks: [],
      tags: ['Review'],
      createdAt: yesterday,
      completedAt: `${todayIso}T09:30:00`,
    },
    {
      id: 'task_done_2',
      title: 'Summarize Mitosis Phases (PMAT)',
      description: 'Clean bullet notes for biology quiz.',
      courseId: 'course_bio',
      dueDate: todayIso,
      priority: 'medium',
      status: 'completed',
      estimatedMinutes: 15,
      actualSeconds: 900,
      subtasks: [],
      tags: ['Notes'],
      createdAt: yesterday,
      completedAt: `${todayIso}T10:15:00`,
    },
    {
      id: 'task_done_3',
      title: 'Upload Sorting Complexity Table',
      description: 'Compare merge sort and insertion sort.',
      courseId: 'course_cs',
      dueDate: todayIso,
      priority: 'high',
      status: 'completed',
      estimatedMinutes: 25,
      actualSeconds: 1500,
      subtasks: [],
      tags: ['Lab'],
      createdAt: twoDaysAgo,
      completedAt: `${todayIso}T11:00:00`,
    },
    {
      id: 'task_prog_1',
      title: 'Solve 5 Derivative Practice Problems',
      description: 'Chapter 3 exercises 1 through 5.',
      courseId: 'course_math',
      dueDate: todayIso,
      priority: 'high',
      status: 'in_progress',
      estimatedMinutes: 25,
      actualSeconds: 600,
      subtasks: [],
      tags: ['Homework'],
      createdAt: yesterday,
    },
    {
      id: 'task_todo_1',
      title: 'Label Cell Cycle Diagram for Lab',
      description: 'Bring sheet to afternoon biology session.',
      courseId: 'course_bio',
      dueDate: todayIso,
      priority: 'medium',
      status: 'todo',
      estimatedMinutes: 15,
      actualSeconds: 0,
      subtasks: [],
      tags: ['Lab'],
      createdAt: todayIso,
    },
    {
      id: 'task_todo_2',
      title: 'Pick Essay Topic for History Seminar',
      description: 'Choose one primary source to focus on.',
      courseId: 'course_hist',
      dueDate: in3Days,
      priority: 'low',
      status: 'todo',
      estimatedMinutes: 45,
      actualSeconds: 0,
      subtasks: [],
      tags: ['Reading'],
      createdAt: todayIso,
    },
  ];

  const notes: Note[] = [
    {
      id: 'note_1',
      title: 'Chain Rule Quick Steps',
      content:
        '1. Spot the outer function and the inner function.\n2. Differentiate the outer function while keeping the inner part untouched.\n3. Multiply by the derivative of the inner function.\n\nExample: d/dx (3x + 1)^4 = 4(3x + 1)^3 * 3 = 12(3x + 1)^3.',
      courseId: 'course_math',
      topic: 'Derivatives',
      tags: ['Formulas'],
      isPinned: true,
      createdAt: yesterday,
      updatedAt: todayIso,
    },
    {
      id: 'note_2',
      title: 'Stages of Mitosis (PMAT)',
      content:
        'Prophase: Chromosomes condense and become visible.\nMetaphase: Chromosomes line up in the middle.\nAnaphase: Sister chromatids pull apart to opposite sides.\nTelophase: Two new nuclei form around the chromosomes.',
      courseId: 'course_bio',
      topic: 'Cell Division',
      tags: ['Exam Prep'],
      isPinned: true,
      createdAt: twoDaysAgo,
      updatedAt: yesterday,
    },
    {
      id: 'note_3',
      title: 'Merge Sort Key Idea',
      content:
        'Divide the array into two halves recursively until each piece has 1 item, then merge sorted halves back together in linear time O(n). Total speed is always O(n log n).',
      courseId: 'course_cs',
      topic: 'Sorting',
      tags: ['Algorithms'],
      isPinned: false,
      createdAt: threeDaysAgo,
      updatedAt: yesterday,
    },
  ];

  const exams: Exam[] = [
    {
      id: 'exam_2',
      courseId: 'course_bio',
      title: 'Biology Lab Quiz',
      examDate: in4Days,
      importance: 'high',
      targetGrade: 'A',
      notes: 'Short quiz on microscope slides and cell cycle stages.',
      topics: [
        { id: 'et_5', name: 'Mitosis Phases (PMAT)', confidence: 4, reviewed: true },
        { id: 'et_6', name: 'Enzyme Reaction Curves', confidence: 3, reviewed: false },
      ],
    },
    {
      id: 'exam_1',
      courseId: 'course_math',
      title: 'Mathematics Midterm',
      examDate: in8Days,
      importance: 'urgent',
      targetGrade: 'A',
      notes: 'Covers chapters 1 through 4. Bring a non-graphing calculator.',
      topics: [
        { id: 'et_1', name: 'Limits & Continuity', confidence: 4, reviewed: true },
        { id: 'et_2', name: 'Chain & Product Rules', confidence: 3, reviewed: true },
        { id: 'et_3', name: 'Related Rates', confidence: 2, reviewed: false },
        { id: 'et_4', name: 'Basic Integrals', confidence: 2, reviewed: false },
      ],
    },
    {
      id: 'exam_3',
      courseId: 'course_cs',
      title: 'Computer Science Practical',
      examDate: in14Days,
      importance: 'medium',
      targetGrade: 'A',
      notes: 'Write clean functions and trace loop complexity.',
      topics: [
        { id: 'et_7', name: 'Recursion Base Cases', confidence: 4, reviewed: true },
        { id: 'et_8', name: 'Merge Sort Tracing', confidence: 3, reviewed: false },
      ],
    },
  ];

  const flashcards: Flashcard[] = [
    {
      id: 'fc_1',
      courseId: 'course_bio',
      examId: 'exam_2',
      question: 'What does PMAT stand for in cell division?',
      answer: 'Prophase, Metaphase, Anaphase, Telophase.',
      intervalDays: 1,
      repetitions: 1,
      easeFactor: 2.5,
      nextReviewDate: todayIso,
    },
    {
      id: 'fc_2',
      courseId: 'course_math',
      examId: 'exam_1',
      question: 'What is the derivative of sin(x)?',
      answer: 'cos(x)',
      intervalDays: 2,
      repetitions: 1,
      easeFactor: 2.5,
      nextReviewDate: todayIso,
    },
    {
      id: 'fc_3',
      courseId: 'course_cs',
      examId: 'exam_3',
      question: 'What is the worst-case speed of Merge Sort?',
      answer: 'O(n log n) — it always splits the list in half and merges in linear time.',
      intervalDays: 3,
      repetitions: 1,
      easeFactor: 2.5,
      nextReviewDate: tomorrow,
    },
  ];

  const chatMessages: ChatMessage[] = [
    {
      id: 'chat_welcome',
      role: 'system',
      text: 'Welcome to Study Chat. Live AI replies require a connected Gemini API key and active quota, which is not enabled in this offline-first mode. You can still type and save study questions here to revisit later—Focus will never fake an AI answer.',
      createdAt: `${todayIso}T09:00:00`,
    },
  ];

  return {
    courses,
    semesters,
    sessions,
    tasks,
    notes,
    exams,
    flashcards,
    profiles: DEFAULT_PROFILES,
    preferences: DEFAULT_PREFERENCES,
    chatMessages,
  };
}

function safeParseJson<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (parsed === null || parsed === undefined) return fallback;
    if (Array.isArray(fallback) && !Array.isArray(parsed)) return fallback;
    return parsed as T;
  } catch {
    return fallback;
  }
}

export function saveToStorage<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function alignTaskSubjectLabels(tasks: Task[], courses: Course[]): Task[] {
  const bioCourse = courses.find((c) => c.id === 'course_bio' || c.name.toLowerCase().includes('bio') || c.code.toLowerCase().includes('bio'));
  const histCourse = courses.find((c) => c.id === 'course_hist' || c.name.toLowerCase().includes('hist') || c.code.toLowerCase().includes('hist'));
  const csCourse = courses.find((c) => c.id === 'course_cs' || c.name.toLowerCase().includes('computer') || c.code.toLowerCase().startsWith('cs'));
  const mathCourse = courses.find((c) => c.id === 'course_math' || c.name.toLowerCase().includes('math') || c.code.toLowerCase().includes('math'));

  return tasks.map((task) => {
    const text = `${task.title} ${task.description || ''}`.toLowerCase();
    let correctedCourseId = task.courseId;

    if (bioCourse && (text.includes('cell') || text.includes('mitosis') || text.includes('bio') || text.includes('photosynthesis'))) {
      correctedCourseId = bioCourse.id;
    } else if (histCourse && (text.includes('history') || text.includes('essay topic') || text.includes('primary source') || text.includes('seminar'))) {
      correctedCourseId = histCourse.id;
    } else if (csCourse && (text.includes('sorting') || text.includes('recursion') || text.includes('algorithm') || text.includes('complexity'))) {
      correctedCourseId = csCourse.id;
    } else if (mathCourse && (text.includes('calculus') || text.includes('derivative') || text.includes('integral'))) {
      correctedCourseId = mathCourse.id;
    }

    return correctedCourseId !== task.courseId ? { ...task, courseId: correctedCourseId } : task;
  });
}

export function loadInitialState(): FocusStoreState {
  const seed = buildFreshSeedData();
  const hasV4 = Boolean(localStorage.getItem(STORAGE_KEYS.COURSES));

  if (!hasV4) {
    // Carry over any custom user-created tasks/notes from v3 if they exist
    const prevTasks = safeParseJson<Task[]>(localStorage.getItem('focus_v3_tasks'));
    const prevNotes = safeParseJson<Note[]>(localStorage.getItem('focus_v3_notes'));
    const todayIso = getLocalTodayIso();

    const mergedTasks = [...seed.tasks];
    if (Array.isArray(prevTasks)) {
      const oldSeedIds = new Set(['task_1', 'task_2', 'task_3', 'task_4', 'task_5']);
      for (const t of prevTasks) {
        if (t && typeof t.id === 'string' && !oldSeedIds.has(t.id) && typeof t.title === 'string') {
          mergedTasks.unshift({
            ...t,
            courseId: seed.courses.some((c) => c.id === t.courseId) ? t.courseId : seed.courses[0].id,
            dueDate: t.dueDate && t.dueDate >= todayIso ? t.dueDate : todayIso,
            estimatedMinutes: [15, 25, 45, 60].includes(t.estimatedMinutes) ? t.estimatedMinutes : 25,
          });
        }
      }
    }

    const mergedNotes = [...seed.notes];
    if (Array.isArray(prevNotes)) {
      const oldSeedNoteIds = new Set(['note_1', 'note_2']);
      for (const n of prevNotes) {
        if (n && typeof n.id === 'string' && !oldSeedNoteIds.has(n.id) && typeof n.title === 'string') {
          mergedNotes.unshift(n);
        }
      }
    }

    const initial: FocusStoreState = {
      ...seed,
      tasks: alignTaskSubjectLabels(mergedTasks, seed.courses),
      notes: mergedNotes,
    };

    saveAllState(initial);
    return initial;
  }

  const loadedCourses = loadFromStorage(STORAGE_KEYS.COURSES, seed.courses);
  const loadedTasks = loadFromStorage(STORAGE_KEYS.TASKS, seed.tasks);

  return {
    courses: loadedCourses,
    semesters: loadFromStorage(STORAGE_KEYS.SEMESTERS, seed.semesters),
    sessions: loadFromStorage(STORAGE_KEYS.SESSIONS, seed.sessions),
    tasks: alignTaskSubjectLabels(loadedTasks, loadedCourses),
    notes: loadFromStorage(STORAGE_KEYS.NOTES, seed.notes),
    exams: loadFromStorage(STORAGE_KEYS.EXAMS, seed.exams),
    flashcards: loadFromStorage(STORAGE_KEYS.FLASHCARDS, seed.flashcards),
    profiles: loadFromStorage(STORAGE_KEYS.PROFILES, seed.profiles),
    preferences: {
      ...DEFAULT_PREFERENCES,
      ...loadFromStorage(STORAGE_KEYS.PREFERENCES, DEFAULT_PREFERENCES),
    },
    chatMessages: loadFromStorage(STORAGE_KEYS.CHAT_MESSAGES, seed.chatMessages),
  };
}

export function saveAllState(state: FocusStoreState): void {
  saveToStorage(STORAGE_KEYS.COURSES, state.courses);
  saveToStorage(STORAGE_KEYS.SEMESTERS, state.semesters);
  saveToStorage(STORAGE_KEYS.SESSIONS, state.sessions);
  saveToStorage(STORAGE_KEYS.TASKS, state.tasks);
  saveToStorage(STORAGE_KEYS.NOTES, state.notes);
  saveToStorage(STORAGE_KEYS.EXAMS, state.exams);
  saveToStorage(STORAGE_KEYS.FLASHCARDS, state.flashcards);
  saveToStorage(STORAGE_KEYS.PROFILES, state.profiles);
  saveToStorage(STORAGE_KEYS.PREFERENCES, state.preferences);
  saveToStorage(STORAGE_KEYS.CHAT_MESSAGES, state.chatMessages);
}

export function exportAllDataAsJson(): string {
  const state = loadInitialState();
  return JSON.stringify(
    {
      version: STORAGE_VERSION,
      exportedAt: new Date().toISOString(),
      data: state,
    },
    null,
    2
  );
}

export function importAllDataFromJson(jsonStr: string): { ok: boolean; error?: string; state?: FocusStoreState } {
  try {
    const parsed = JSON.parse(jsonStr);
    const payload = parsed?.data ?? parsed;
    if (!payload || !Array.isArray(payload.courses) || !Array.isArray(payload.tasks)) {
      return { ok: false, error: 'That file does not look like a Focus backup.' };
    }
    const seed = buildFreshSeedData();
    const nextState: FocusStoreState = {
      courses: Array.isArray(payload.courses) ? payload.courses : seed.courses,
      semesters: Array.isArray(payload.semesters) ? payload.semesters : seed.semesters,
      sessions: Array.isArray(payload.sessions) ? payload.sessions : seed.sessions,
      tasks: Array.isArray(payload.tasks) ? payload.tasks : seed.tasks,
      notes: Array.isArray(payload.notes) ? payload.notes : seed.notes,
      exams: Array.isArray(payload.exams) ? payload.exams : seed.exams,
      flashcards: Array.isArray(payload.flashcards) ? payload.flashcards : seed.flashcards,
      profiles: Array.isArray(payload.profiles) ? payload.profiles : seed.profiles,
      preferences: { ...DEFAULT_PREFERENCES, ...(payload.preferences || {}) },
      chatMessages: Array.isArray(payload.chatMessages) ? payload.chatMessages : seed.chatMessages,
    };
    saveAllState(nextState);
    return { ok: true, state: nextState };
  } catch {
    return { ok: false, error: 'Could not read that backup file. Please choose a valid .json file.' };
  }
}

export function resetAllDataToFreshSeed(): FocusStoreState {
  const fresh = buildFreshSeedData();
  saveAllState(fresh);
  return fresh;
}
