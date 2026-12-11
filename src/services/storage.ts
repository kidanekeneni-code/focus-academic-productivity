/**
 * Local Persistence Service & Repository Pattern
 * Manages Room-equivalent database operations with localStorage fallback,
 * seed data generation, reactive listener dispatch, and JSON backup/restore.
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
  Achievement,
  UserPreferences,
} from '../types/index.ts';

const STORAGE_KEYS = {
  COURSES: 'focus_app_courses',
  SEMESTERS: 'focus_app_semesters',
  SESSIONS: 'focus_app_sessions',
  TASKS: 'focus_app_tasks',
  NOTES: 'focus_app_notes',
  EXAMS: 'focus_app_exams',
  FLASHCARDS: 'focus_app_flashcards',
  PROFILES: 'focus_app_profiles',
  ACHIEVEMENTS: 'focus_app_achievements',
  PREFERENCES: 'focus_app_preferences',
  INITIALIZED: 'focus_app_initialized_v2',
};

// Seed Data
const DEFAULT_SEMESTERS: Semester[] = [
  {
    id: 'sem-fall-2026',
    name: 'Fall 2026',
    startDate: '2026-09-01',
    endDate: '2026-12-20',
    isCurrent: true,
    archived: false,
  },
  {
    id: 'sem-spring-2027',
    name: 'Spring 2027',
    startDate: '2027-01-15',
    endDate: '2027-05-25',
    isCurrent: false,
    archived: false,
  },
];

const DEFAULT_COURSES: Course[] = [
  {
    id: 'c-cs301',
    code: 'CS 301',
    name: 'Computer Systems Architecture',
    color: '#8E9CB7', // Periwinkle Blossom
    icon: 'Cpu',
    semesterId: 'sem-fall-2026',
    instructor: 'Dr. Aris Thorne',
    topics: ['Pipelining & Hazards', 'Cache Memory Hierarchies', 'Virtual Memory', 'RISC-V ISA'],
    studyGoalHours: 12,
    archived: false,
    createdAt: '2026-09-02T08:00:00Z',
  },
  {
    id: 'c-math215',
    code: 'MATH 215',
    name: 'Calculus & Linear Algebra',
    color: '#B4C0D5', // Movie Magic
    icon: 'Sigma',
    semesterId: 'sem-fall-2026',
    instructor: 'Prof. Elena Vance',
    topics: ['Eigenvalues & Eigenvectors', 'Vector Spaces', 'Multiple Integrals', 'Green\'s Theorem'],
    studyGoalHours: 15,
    archived: false,
    createdAt: '2026-09-02T08:00:00Z',
  },
  {
    id: 'c-psyc240',
    code: 'PSYC 240',
    name: 'Cognitive Science & Memory',
    color: '#566680', // Dana
    icon: 'Brain',
    semesterId: 'sem-fall-2026',
    instructor: 'Dr. Marcus Sterling',
    topics: ['Working Memory Architecture', 'Long-Term Potentiation', 'Spaced Retrieval Effect', 'Attention Bias'],
    studyGoalHours: 8,
    archived: false,
    createdAt: '2026-09-02T08:00:00Z',
  },
  {
    id: 'c-cs210',
    code: 'CS 210',
    name: 'Algorithms & Complexity',
    color: '#DAE1EE', // Timid Blue
    icon: 'Network',
    semesterId: 'sem-fall-2026',
    instructor: 'Prof. David Krum',
    topics: ['Dynamic Programming', 'Graph Shortest Paths', 'Divide and Conquer', 'NP-Completeness'],
    studyGoalHours: 14,
    archived: false,
    createdAt: '2026-09-02T08:00:00Z',
  },
];

const TODAY_ISO = '2026-10-26';

const DEFAULT_SESSIONS: StudySession[] = [
  {
    id: 's-today-1',
    courseId: 'c-cs301',
    topicId: 'Pipelining & Hazards',
    title: 'Pipeline Hazards & Forwarding Practice',
    date: TODAY_ISO,
    startTime: '09:00',
    plannedDurationMinutes: 50,
    actualDurationSeconds: 3000, // 50m completed
    priority: 'high',
    status: 'completed',
    sessionGoal: 'Derive clock cycles for RAW dependencies with forwarding paths',
    breakMinutes: 10,
    focusProfileId: 'fp-deep-work',
    notes: 'Forwarding resolves EX-to-EX and MEM-to-EX hazards without stalls.',
    completedAt: '2026-10-26T09:50:00Z',
  },
  {
    id: 's-today-2',
    courseId: 'c-math215',
    topicId: 'Eigenvalues & Eigenvectors',
    title: 'Diagonalization & Spectral Theorem Proofs',
    date: TODAY_ISO,
    startTime: '11:00',
    plannedDurationMinutes: 45,
    actualDurationSeconds: 2700, // 45m completed
    priority: 'urgent',
    status: 'completed',
    sessionGoal: 'Verify orthogonal eigenvectors for symmetric real matrices',
    breakMinutes: 10,
    focusProfileId: 'fp-exam-revision',
    completedAt: '2026-10-26T11:45:00Z',
  },
  {
    id: 's-today-3',
    courseId: 'c-cs210',
    topicId: 'Dynamic Programming',
    title: 'Knapsack & Interval Scheduling Subproblems',
    date: TODAY_ISO,
    startTime: '15:30',
    plannedDurationMinutes: 45,
    actualDurationSeconds: 0,
    priority: 'high',
    status: 'upcoming',
    sessionGoal: 'Formulate recurrence equations and bottom-up DP table',
    breakMinutes: 10,
    focusProfileId: 'fp-programming',
  },
  {
    id: 's-today-4',
    courseId: 'c-psyc240',
    topicId: 'Working Memory Architecture',
    title: 'Baddeley & Hitch Multicomponent Review',
    date: TODAY_ISO,
    startTime: '17:30',
    plannedDurationMinutes: 30,
    actualDurationSeconds: 0,
    priority: 'medium',
    status: 'upcoming',
    sessionGoal: 'Phonological loop vs visuospatial sketchpad experiments',
    breakMinutes: 5,
    focusProfileId: 'fp-reading',
  },
  // Yesterday's sessions for trend data
  {
    id: 's-yesterday-1',
    courseId: 'c-cs301',
    title: 'Cache Line Placement & Miss Rates',
    date: '2026-10-25',
    startTime: '10:00',
    plannedDurationMinutes: 60,
    actualDurationSeconds: 3600,
    priority: 'high',
    status: 'completed',
    sessionGoal: 'Compare direct mapped vs 4-way set associative caches',
    breakMinutes: 10,
    completedAt: '2026-10-25T11:00:00Z',
  },
  {
    id: 's-yesterday-2',
    courseId: 'c-cs210',
    title: 'Dijkstra and A* Graph Search',
    date: '2026-10-25',
    startTime: '14:00',
    plannedDurationMinutes: 45,
    actualDurationSeconds: 2700,
    priority: 'medium',
    status: 'completed',
    sessionGoal: 'Implement binary min-heap priority queue optimizations',
    breakMinutes: 5,
    completedAt: '2026-10-25T14:45:00Z',
  },
  {
    id: 's-past-3',
    courseId: 'c-math215',
    title: 'Double Integrals in Polar Coordinates',
    date: '2026-10-24',
    startTime: '13:00',
    plannedDurationMinutes: 60,
    actualDurationSeconds: 3600,
    priority: 'high',
    status: 'completed',
    sessionGoal: 'Jacobian determinant substitutions',
    breakMinutes: 10,
    completedAt: '2026-10-24T14:00:00Z',
  },
  {
    id: 's-past-4',
    courseId: 'c-psyc240',
    title: 'Spaced Retrieval Flashcard Drill',
    date: '2026-10-23',
    startTime: '16:00',
    plannedDurationMinutes: 40,
    actualDurationSeconds: 2400,
    priority: 'low',
    status: 'completed',
    sessionGoal: 'Testing effect vs passive rereading review',
    breakMinutes: 5,
    completedAt: '2026-10-23T16:40:00Z',
  },
];

const DEFAULT_TASKS: Task[] = [
  {
    id: 't-1',
    title: 'CS 301 Pipelining Problem Set 4',
    description: 'Calculate CPI, stall cycles, and bypass logic for 5-stage MIPS pipeline with branch prediction.',
    courseId: 'c-cs301',
    dueDate: '2026-10-27',
    priority: 'urgent',
    status: 'in_progress',
    estimatedMinutes: 90,
    actualSeconds: 3000,
    subtasks: [
      { id: 'st-1', title: 'Question 1: Data Hazard Forwarding Diagram', completed: true },
      { id: 'st-2', title: 'Question 2: Branch Penalty with Delayed Branching', completed: true },
      { id: 'st-3', title: 'Question 3: Structural Hazard in Register File', completed: false },
      { id: 'st-4', title: 'Question 4: Final CPI calculation & synthesis', completed: false },
    ],
    tags: ['Homework', 'Hardware', 'Pipelining'],
    createdAt: '2026-10-24T10:00:00Z',
  },
  {
    id: 't-2',
    title: 'Linear Algebra Midterm Prep: Eigenvalues',
    description: 'Solve characteristic polynomial problems and prove matrix diagonalization criteria.',
    courseId: 'c-math215',
    dueDate: '2026-10-29',
    priority: 'high',
    status: 'todo',
    estimatedMinutes: 120,
    actualSeconds: 0,
    subtasks: [
      { id: 'st-21', title: 'Section 5.1 exercises 1-15 odd', completed: false },
      { id: 'st-22', title: 'Gram-Schmidt orthogonalization process practice', completed: false },
      { id: 'st-23', title: '2024 Past Midterm Paper review', completed: false },
    ],
    tags: ['Exam Prep', 'Midterm', 'Proofs'],
    createdAt: '2026-10-24T12:00:00Z',
  },
  {
    id: 't-3',
    title: 'Cognitive Science Essay: Working Memory Limits',
    description: '1,500-word critique of Cowan vs Miller chunking capacity models.',
    courseId: 'c-psyc240',
    dueDate: '2026-11-02',
    priority: 'medium',
    status: 'todo',
    estimatedMinutes: 180,
    actualSeconds: 0,
    subtasks: [
      { id: 'st-31', title: 'Annotate 4 peer-reviewed citations', completed: true },
      { id: 'st-32', title: 'Draft thesis and argument outline', completed: false },
      { id: 'st-33', title: 'Write introductory context and methodology', completed: false },
    ],
    tags: ['Essay', 'Writing', 'Citations'],
    createdAt: '2026-10-22T14:00:00Z',
  },
  {
    id: 't-4',
    title: 'Dynamic Programming Practice: 0/1 Knapsack',
    description: 'Implement memoized recursive and bottom-up DP solutions with space optimization.',
    courseId: 'c-cs210',
    dueDate: '2026-10-26',
    priority: 'urgent',
    status: 'todo',
    estimatedMinutes: 60,
    actualSeconds: 0,
    subtasks: [
      { id: 'st-41', title: 'Write recursive state transitions', completed: false },
      { id: 'st-42', title: 'Optimize space from O(N*W) to O(W)', completed: false },
    ],
    tags: ['Coding', 'Algorithms', 'DP'],
    createdAt: '2026-10-25T09:00:00Z',
  },
  {
    id: 't-5',
    title: 'Read Architecture Chapter 6: Memory Hierarchy',
    description: 'Read pages 340-395 on multilevel cache misses and victim buffers.',
    courseId: 'c-cs301',
    dueDate: '2026-10-25',
    priority: 'high',
    status: 'completed',
    estimatedMinutes: 60,
    actualSeconds: 3600,
    subtasks: [
      { id: 'st-51', title: 'Summarize write-through vs write-back policies', completed: true },
      { id: 'st-52', title: 'Highlight cache miss taxonomy (3 Cs)', completed: true },
    ],
    tags: ['Reading', 'Textbook'],
    createdAt: '2026-10-21T09:00:00Z',
    completedAt: '2026-10-25T11:00:00Z',
  },
];

const DEFAULT_NOTES: Note[] = [
  {
    id: 'n-1',
    title: 'RISC-V 5-Stage Pipeline Hazard Formulas',
    content: `## Hazard Resolution Principles

1. **RAW (Read After Write)**:
   - Hazard occurs when instruction depends on result not yet written to register file.
   - Forwarding paths from EX/MEM and MEM/WB stages reduce stalls from 2 cycles to 0 for ALU-to-ALU ops.
   - Load-use hazard requires minimum 1 bubble stall even with forwarding.

2. **Branch Penalties**:
   - Resolved in ID stage: 1 cycle penalty.
   - Static prediction: assume branch not taken.
   - Branch target address computation: \`PC + (immediate << 1)\`.`,
    courseId: 'c-cs301',
    topic: 'Pipelining & Hazards',
    tags: ['Pipeline', 'Formulas', 'Architecture'],
    isPinned: true,
    folder: 'Summaries',
    createdAt: '2026-10-26T09:55:00Z',
    updatedAt: '2026-10-26T09:55:00Z',
  },
  {
    id: 'n-2',
    title: 'Spectral Theorem & Symmetric Matrices Cheat Sheet',
    content: `## Spectral Theorem for Real Symmetric Matrices

Every real symmetric matrix $A = A^T$:
- Has exclusively real eigenvalues $\\lambda_i \\in \\mathbb{R}$.
- Has mutually orthogonal eigenvectors corresponding to distinct eigenvalues.
- Can be orthogonally diagonalized: $A = Q \\Lambda Q^T$, where $Q$ is orthogonal ($Q^{-1} = Q^T$) and $\\Lambda$ is diagonal.

Key trick for midterm: Verify that columns of $Q$ have unit Euclidean norm!`,
    courseId: 'c-math215',
    topic: 'Eigenvalues & Eigenvectors',
    tags: ['Midterm', 'Theorems', 'Proofs'],
    isPinned: true,
    folder: 'Formulas',
    createdAt: '2026-10-26T11:50:00Z',
    updatedAt: '2026-10-26T11:50:00Z',
  },
  {
    id: 'n-3',
    title: 'Study Inbox: Unsorted Questions for Office Hours',
    content: `Questions to ask Prof. Thorne on Wednesday:
- Why do non-inclusive caches perform better for multi-socket servers?
- Is MESI cache coherence protocol tested on Midterm 2?
- Example of structural hazard in split instruction/data L1 caches.`,
    tags: ['Inbox', 'Office Hours', 'Questions'],
    isPinned: false,
    folder: 'Study Inbox',
    createdAt: '2026-10-25T15:00:00Z',
    updatedAt: '2026-10-25T15:00:00Z',
  },
];

const DEFAULT_EXAMS: Exam[] = [
  {
    id: 'ex-1',
    courseId: 'c-math215',
    title: 'Linear Algebra Midterm Exam',
    examDate: '2026-10-29',
    importance: 'urgent',
    targetGrade: 'A',
    notes: 'Covers Chapters 1-5. Formula sheet not permitted. Focus heavily on vector spaces and diagonalization proofs.',
    topics: [
      { id: 'et-1', name: 'Characteristic Polynomial & Roots', confidence: 4, reviewed: true },
      { id: 'et-2', name: 'Diagonalization & Basis of Eigenvectors', confidence: 5, reviewed: true },
      { id: 'et-3', name: 'Gram-Schmidt Orthogonalization', confidence: 3, reviewed: false },
      { id: 'et-4', name: 'Inner Product Spaces & Projections', confidence: 2, reviewed: false },
    ],
  },
  {
    id: 'ex-2',
    courseId: 'c-cs301',
    title: 'Computer Architecture Midterm 1',
    examDate: '2026-11-06',
    importance: 'high',
    targetGrade: 'A-',
    notes: 'Calculator allowed. 90 minutes. Review past exams from 2023-2025.',
    topics: [
      { id: 'et-5', name: 'Performance Metrics: CPI & Execution Time', confidence: 5, reviewed: true },
      { id: 'et-6', name: 'MIPS / RISC-V Single-Cycle Datapath', confidence: 4, reviewed: true },
      { id: 'et-7', name: '5-Stage Pipelining & Data Hazards', confidence: 4, reviewed: true },
      { id: 'et-8', name: 'Control Hazards & Branch Prediction', confidence: 3, reviewed: false },
      { id: 'et-9', name: 'Cache Memory Mapping (Direct & Set-Assoc)', confidence: 2, reviewed: false },
    ],
  },
];

const DEFAULT_FLASHCARDS: Flashcard[] = [
  {
    id: 'fc-1',
    courseId: 'c-cs301',
    examId: 'ex-2',
    question: 'What is the classic structural hazard in a 5-stage pipeline without Harvard architecture?',
    answer: 'Simultaneous memory access conflict when the IF stage fetches an instruction while the MEM stage reads or writes data from a unified single-port memory.',
    intervalDays: 3,
    repetitions: 2,
    easeFactor: 2.5,
    nextReviewDate: TODAY_ISO,
  },
  {
    id: 'fc-2',
    courseId: 'c-math215',
    examId: 'ex-1',
    question: 'What condition guarantees that an n x n real matrix A is diagonalizable?',
    answer: 'A has n linearly independent eigenvectors, or equivalently the sum of the geometric multiplicities of all eigenvalues equals n.',
    intervalDays: 1,
    repetitions: 1,
    easeFactor: 2.6,
    nextReviewDate: TODAY_ISO,
  },
  {
    id: 'fc-3',
    courseId: 'c-psyc240',
    question: 'What is the Testing Effect (retrieval practice)?',
    answer: 'The empirical finding that actively retrieving information from memory produces superior long-term retention compared to passively rereading the same material.',
    intervalDays: 6,
    repetitions: 3,
    easeFactor: 2.7,
    nextReviewDate: '2026-10-30',
  },
];

const DEFAULT_PROFILES: FocusProfile[] = [
  {
    id: 'fp-deep-work',
    name: 'Deep Work',
    durationMinutes: 50,
    breakMinutes: 10,
    mode: 'strict',
    permittedTools: ['IDE / Terminal', 'Course Textbook PDF', 'Calculator'],
    restrictedDestinations: ['Social Media', 'Video Streaming', 'Messaging'],
    soundTheme: 'rain',
  },
  {
    id: 'fp-exam-revision',
    name: 'Exam Revision',
    durationMinutes: 45,
    breakMinutes: 10,
    mode: 'soft',
    permittedTools: ['Flashcards', 'Practice Exams', 'Formula Sheet'],
    restrictedDestinations: ['Video Platforms', 'Gaming'],
    soundTheme: 'library',
  },
  {
    id: 'fp-programming',
    name: 'Programming',
    durationMinutes: 45,
    breakMinutes: 10,
    mode: 'soft',
    permittedTools: ['VS Code', 'GitHub', 'Documentation / Stack Overflow'],
    restrictedDestinations: ['Social Feeds'],
    soundTheme: 'alpha_wave',
  },
  {
    id: 'fp-reading',
    name: 'Reading & Synthesis',
    durationMinutes: 30,
    breakMinutes: 5,
    mode: 'soft',
    permittedTools: ['PDF Reader', 'Note Taker'],
    restrictedDestinations: ['All notifications'],
    soundTheme: 'white_noise',
  },
];

const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'ach-1',
    title: 'First Focus Milestone',
    description: 'Complete your first focused study session',
    icon: 'Sparkles',
    category: 'focus',
    progress: 1,
    maxProgress: 1,
    unlockedAt: '2026-10-23T16:40:00Z',
  },
  {
    id: 'ach-2',
    title: '3-Day Momentum',
    description: 'Record active study sessions across 3 consecutive days',
    icon: 'Flame',
    category: 'consistency',
    progress: 3,
    maxProgress: 3,
    unlockedAt: '2026-10-26T11:45:00Z',
  },
  {
    id: 'ach-3',
    title: 'Daily Goal Champion',
    description: 'Reach 100% of your daily study target (120 minutes)',
    icon: 'Trophy',
    category: 'focus',
    progress: 95,
    maxProgress: 120,
  },
  {
    id: 'ach-4',
    title: 'Task Finisher',
    description: 'Complete 5 academic tasks before their due date',
    icon: 'CheckCircle2',
    category: 'organization',
    progress: 3,
    maxProgress: 5,
  },
  {
    id: 'ach-5',
    title: 'Exam Strategist',
    description: 'Review all core topics for an upcoming exam',
    icon: 'GraduationCap',
    category: 'mastery',
    progress: 2,
    maxProgress: 4,
  },
];

const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'dark',
  reducedMotion: false,
  dailyGoalMinutes: 120,
  softFocusExitDelaySec: 5,
  strictPin: '1234',
  soundVolume: 0.5,
  activeProfileId: 'fp-deep-work',
  selectedSemesterId: 'sem-fall-2026',
  strictFocusAllowed: false,
};

type Listener = () => void;

class StorageService {
  private listeners: Set<Listener> = new Set();

  constructor() {
    this.ensureInitialized();
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    this.listeners.forEach((fn) => fn());
  }

  private ensureInitialized(): void {
    try {
      if (!localStorage.getItem(STORAGE_KEYS.INITIALIZED)) {
        this.saveCourses(DEFAULT_COURSES);
        this.saveSemesters(DEFAULT_SEMESTERS);
        this.saveSessions(DEFAULT_SESSIONS);
        this.saveTasks(DEFAULT_TASKS);
        this.saveNotes(DEFAULT_NOTES);
        this.saveExams(DEFAULT_EXAMS);
        this.saveFlashcards(DEFAULT_FLASHCARDS);
        this.saveProfiles(DEFAULT_PROFILES);
        this.saveAchievements(DEFAULT_ACHIEVEMENTS);
        this.savePreferences(DEFAULT_PREFERENCES);
        localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
      }
    } catch {
      // In-memory or storage disabled fallback
    }
  }

  // --- Courses ---
  public getCourses(): Course[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.COURSES);
      return data ? JSON.parse(data) : DEFAULT_COURSES;
    } catch {
      return DEFAULT_COURSES;
    }
  }

  public saveCourses(courses: Course[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(courses));
      this.notify();
    } catch {
      // Storage error
    }
  }

  public addOrUpdateCourse(course: Course): void {
    const list = this.getCourses();
    const idx = list.findIndex((c) => c.id === course.id);
    if (idx >= 0) {
      list[idx] = course;
    } else {
      list.push(course);
    }
    this.saveCourses(list);
  }

  public deleteCourse(id: string): void {
    const list = this.getCourses().filter((c) => c.id !== id);
    this.saveCourses(list);
  }

  // --- Semesters ---
  public getSemesters(): Semester[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SEMESTERS);
      return data ? JSON.parse(data) : DEFAULT_SEMESTERS;
    } catch {
      return DEFAULT_SEMESTERS;
    }
  }

  public saveSemesters(semesters: Semester[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.SEMESTERS, JSON.stringify(semesters));
      this.notify();
    } catch {
      //
    }
  }

  // --- Study Sessions ---
  public getSessions(): StudySession[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SESSIONS);
      return data ? JSON.parse(data) : DEFAULT_SESSIONS;
    } catch {
      return DEFAULT_SESSIONS;
    }
  }

  public saveSessions(sessions: StudySession[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions));
      this.notify();
    } catch {
      //
    }
  }

  public addOrUpdateSession(session: StudySession): void {
    const list = this.getSessions();
    const idx = list.findIndex((s) => s.id === session.id);
    if (idx >= 0) {
      list[idx] = session;
    } else {
      list.push(session);
    }
    this.saveSessions(list);
  }

  public deleteSession(id: string): void {
    const list = this.getSessions().filter((s) => s.id !== id);
    this.saveSessions(list);
  }

  // --- Tasks ---
  public getTasks(): Task[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.TASKS);
      return data ? JSON.parse(data) : DEFAULT_TASKS;
    } catch {
      return DEFAULT_TASKS;
    }
  }

  public saveTasks(tasks: Task[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
      this.notify();
    } catch {
      //
    }
  }

  public addOrUpdateTask(task: Task): void {
    const list = this.getTasks();
    const idx = list.findIndex((t) => t.id === task.id);
    if (idx >= 0) {
      list[idx] = task;
    } else {
      list.unshift(task);
    }
    this.saveTasks(list);
  }

  public deleteTask(id: string): void {
    const list = this.getTasks().filter((t) => t.id !== id);
    this.saveTasks(list);
  }

  // --- Notes ---
  public getNotes(): Note[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.NOTES);
      return data ? JSON.parse(data) : DEFAULT_NOTES;
    } catch {
      return DEFAULT_NOTES;
    }
  }

  public saveNotes(notes: Note[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(notes));
      this.notify();
    } catch {
      //
    }
  }

  public addOrUpdateNote(note: Note): void {
    const list = this.getNotes();
    const idx = list.findIndex((n) => n.id === note.id);
    if (idx >= 0) {
      list[idx] = note;
    } else {
      list.unshift(note);
    }
    this.saveNotes(list);
  }

  public deleteNote(id: string): void {
    const list = this.getNotes().filter((n) => n.id !== id);
    this.saveNotes(list);
  }

  // --- Exams ---
  public getExams(): Exam[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.EXAMS);
      return data ? JSON.parse(data) : DEFAULT_EXAMS;
    } catch {
      return DEFAULT_EXAMS;
    }
  }

  public saveExams(exams: Exam[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.EXAMS, JSON.stringify(exams));
      this.notify();
    } catch {
      //
    }
  }

  public addOrUpdateExam(exam: Exam): void {
    const list = this.getExams();
    const idx = list.findIndex((e) => e.id === exam.id);
    if (idx >= 0) {
      list[idx] = exam;
    } else {
      list.push(exam);
    }
    this.saveExams(list);
  }

  // --- Flashcards ---
  public getFlashcards(): Flashcard[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.FLASHCARDS);
      return data ? JSON.parse(data) : DEFAULT_FLASHCARDS;
    } catch {
      return DEFAULT_FLASHCARDS;
    }
  }

  public saveFlashcards(cards: Flashcard[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.FLASHCARDS, JSON.stringify(cards));
      this.notify();
    } catch {
      //
    }
  }

  public addOrUpdateFlashcard(card: Flashcard): void {
    const list = this.getFlashcards();
    const idx = list.findIndex((c) => c.id === card.id);
    if (idx >= 0) {
      list[idx] = card;
    } else {
      list.push(card);
    }
    this.saveFlashcards(list);
  }

  // --- Profiles ---
  public getProfiles(): FocusProfile[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PROFILES);
      return data ? JSON.parse(data) : DEFAULT_PROFILES;
    } catch {
      return DEFAULT_PROFILES;
    }
  }

  public saveProfiles(profiles: FocusProfile[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(profiles));
      this.notify();
    } catch {
      //
    }
  }

  // --- Achievements ---
  public getAchievements(): Achievement[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ACHIEVEMENTS);
      return data ? JSON.parse(data) : DEFAULT_ACHIEVEMENTS;
    } catch {
      return DEFAULT_ACHIEVEMENTS;
    }
  }

  public saveAchievements(achievements: Achievement[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.ACHIEVEMENTS, JSON.stringify(achievements));
      this.notify();
    } catch {
      //
    }
  }

  // --- User Preferences ---
  public getPreferences(): UserPreferences {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PREFERENCES);
      return data ? { ...DEFAULT_PREFERENCES, ...JSON.parse(data) } : DEFAULT_PREFERENCES;
    } catch {
      return DEFAULT_PREFERENCES;
    }
  }

  public savePreferences(prefs: UserPreferences): void {
    try {
      localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(prefs));
      this.notify();
    } catch {
      //
    }
  }

  // --- Backup & Restore ---
  public exportDataJSON(): string {
    const backup = {
      version: 2,
      exportedAt: new Date().toISOString(),
      courses: this.getCourses(),
      semesters: this.getSemesters(),
      sessions: this.getSessions(),
      tasks: this.getTasks(),
      notes: this.getNotes(),
      exams: this.getExams(),
      flashcards: this.getFlashcards(),
      profiles: this.getProfiles(),
      achievements: this.getAchievements(),
      preferences: this.getPreferences(),
    };
    return JSON.stringify(backup, null, 2);
  }

  public importDataJSON(jsonStr: string): boolean {
    try {
      const data = JSON.parse(jsonStr);
      if (data.courses) this.saveCourses(data.courses);
      if (data.semesters) this.saveSemesters(data.semesters);
      if (data.sessions) this.saveSessions(data.sessions);
      if (data.tasks) this.saveTasks(data.tasks);
      if (data.notes) this.saveNotes(data.notes);
      if (data.exams) this.saveExams(data.exams);
      if (data.flashcards) this.saveFlashcards(data.flashcards);
      if (data.profiles) this.saveProfiles(data.profiles);
      if (data.achievements) this.saveAchievements(data.achievements);
      if (data.preferences) this.savePreferences(data.preferences);
      this.notify();
      return true;
    } catch {
      return false;
    }
  }

  public resetToDefaults(): void {
    localStorage.removeItem(STORAGE_KEYS.INITIALIZED);
    this.ensureInitialized();
    this.notify();
  }
}

export const storageService = new StorageService();
