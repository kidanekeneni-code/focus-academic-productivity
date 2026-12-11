/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Award,
  Settings as SettingsIcon,
  Smartphone,
  PlayCircle,
  Plus,
} from 'lucide-react';
import { storageService } from './services/storage.ts';
import {
  Course,
  Exam,
  Flashcard,
  FocusProfile,
  MainTab,
  Note,
  Semester,
  StudySession,
  Task,
  UserPreferences,
} from './types/index.ts';

// Views
import { DashboardView } from './components/dashboard/DashboardView.tsx';
import { FocusTimerView } from './components/timer/FocusTimerView.tsx';
import { SchedulerView } from './components/schedule/SchedulerView.tsx';
import { TasksView } from './components/tasks/TasksView.tsx';
import { NotesView } from './components/notes/NotesView.tsx';
import { InsightsView } from './components/insights/InsightsView.tsx';

// Modals
import { CoursesModal } from './components/courses/CoursesModal.tsx';
import { ExamsModal } from './components/exams/ExamsModal.tsx';
import { SettingsModal } from './components/settings/SettingsModal.tsx';
import { AndroidArchitectureModal } from './components/common/AndroidArchitectureModal.tsx';
import { Navigation } from './components/common/Navigation.tsx';

export default function App() {
  const [currentTab, setCurrentTab] = useState<MainTab>('dashboard');

  // Reactive state synced with local storage repository
  const [courses, setCourses] = useState<Course[]>(storageService.getCourses());
  const [semesters, setSemesters] = useState<Semester[]>(storageService.getSemesters());
  const [sessions, setSessions] = useState<StudySession[]>(storageService.getSessions());
  const [tasks, setTasks] = useState<Task[]>(storageService.getTasks());
  const [notes, setNotes] = useState<Note[]>(storageService.getNotes());
  const [exams, setExams] = useState<Exam[]>(storageService.getExams());
  const [flashcards, setFlashcards] = useState<Flashcard[]>(storageService.getFlashcards());
  const [profiles, setProfiles] = useState<FocusProfile[]>(storageService.getProfiles());
  const [preferences, setPreferences] = useState<UserPreferences>(storageService.getPreferences());

  // Focus Timer Target Session ID
  const [focusTargetSessionId, setFocusTargetSessionId] = useState<string | null>(null);

  // Modals visibility
  const [isCoursesOpen, setIsCoursesOpen] = useState(false);
  const [isExamsOpen, setIsExamsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAndroidArchOpen, setIsAndroidArchOpen] = useState(false);

  // Subscribe to storage changes
  useEffect(() => {
    const unsubscribe = storageService.subscribe(() => {
      setCourses(storageService.getCourses());
      setSemesters(storageService.getSemesters());
      setSessions(storageService.getSessions());
      setTasks(storageService.getTasks());
      setNotes(storageService.getNotes());
      setExams(storageService.getExams());
      setFlashcards(storageService.getFlashcards());
      setProfiles(storageService.getProfiles());
      setPreferences(storageService.getPreferences());
    });
    return () => unsubscribe();
  }, []);

  // Sync theme class to document body
  useEffect(() => {
    if (preferences.theme === 'light') {
      document.documentElement.classList.add('theme-light');
    } else {
      document.documentElement.classList.remove('theme-light');
    }

    if (preferences.reducedMotion) {
      document.documentElement.classList.add('reduced-motion');
    } else {
      document.documentElement.classList.remove('reduced-motion');
    }
  }, [preferences.theme, preferences.reducedMotion]);

  // Handlers for cross-view actions
  const handleStartSession = (sessionId: string) => {
    setFocusTargetSessionId(sessionId);
    setCurrentTab('focus');
  };

  const handleEditSession = (session: StudySession) => {
    setCurrentTab('schedule');
  };

  const handleToggleSessionStatus = (sessionId: string, newStatus: StudySession['status']) => {
    const s = sessions.find((item) => item.id === sessionId);
    if (s) {
      const updated: StudySession = {
        ...s,
        status: newStatus,
        completedAt: newStatus === 'completed' ? new Date().toISOString() : s.completedAt,
      };
      storageService.addOrUpdateSession(updated);
    }
  };

  const handleSaveSession = (session: StudySession) => {
    storageService.addOrUpdateSession(session);
  };

  const handleDeleteSession = (sessionId: string) => {
    storageService.deleteSession(sessionId);
  };

  const handleSaveTask = (task: Task) => {
    storageService.addOrUpdateTask(task);
  };

  const handleDeleteTask = (taskId: string) => {
    storageService.deleteTask(taskId);
  };

  const handleSaveNote = (note: Note) => {
    storageService.addOrUpdateNote(note);
  };

  const handleDeleteNote = (noteId: string) => {
    storageService.deleteNote(noteId);
  };

  const handleSaveFlashcard = (card: Flashcard) => {
    storageService.addOrUpdateFlashcard(card);
  };

  const handleSaveCourse = (course: Course) => {
    storageService.addOrUpdateCourse(course);
  };

  const handleDeleteCourse = (courseId: string) => {
    storageService.deleteCourse(courseId);
  };

  const handleSaveExam = (exam: Exam) => {
    storageService.addOrUpdateExam(exam);
  };

  const handleSavePreferences = (prefs: UserPreferences) => {
    storageService.savePreferences(prefs);
  };

  const handleSaveProfiles = (newProfiles: FocusProfile[]) => {
    storageService.saveProfiles(newProfiles);
  };

  return (
    <div className={`min-h-screen flex flex-col md:flex-row bg-[var(--bg-base)] text-[var(--text-primary)] ${preferences.theme === 'light' ? 'theme-light' : ''} ${preferences.reducedMotion ? 'reduced-motion' : ''}`}>
      {/* Navigation: Desktop Rail and Mobile Bottom Bar */}
      <Navigation
        currentTab={currentTab}
        onSelectTab={(tab) => setCurrentTab(tab)}
        onOpenCourses={() => setIsCoursesOpen(true)}
        onOpenExams={() => setIsExamsOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenAndroidArch={() => setIsAndroidArchOpen(true)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen pb-20 md:pb-8 overflow-x-hidden">
        {/* Mobile Top Bar */}
        <header className="md:hidden sticky top-0 z-30 bg-[#18222A]/90 backdrop-blur-md border-b border-[#253340] px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#8E9CB7] text-[#10161A] flex items-center justify-center font-black text-xs">
              F
            </div>
            <span className="font-bold text-sm text-[#DAE1EE]">Focus</span>
            <span className="text-xs text-[#566680] capitalize">• {currentTab}</span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="View Android Architecture"
              onClick={() => setIsAndroidArchOpen(true)}
              className="p-1.5 rounded-lg text-[#8E9CB7] hover:text-[#DAE1EE]"
              title="Android Architecture"
            >
              <Smartphone className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Open Settings"
              onClick={() => setIsSettingsOpen(true)}
              className="p-1.5 rounded-lg text-[#566680] hover:text-[#DAE1EE]"
              title="Settings"
            >
              <SettingsIcon className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Tab Destination Renderers */}
        <main className="flex-1 w-full">
          {currentTab === 'dashboard' && (
            <DashboardView
              sessions={sessions}
              tasks={tasks}
              courses={courses}
              semesters={semesters}
              dailyGoalMinutes={preferences.dailyGoalMinutes}
              onNavigateTab={(tab) => setCurrentTab(tab)}
              onStartSession={handleStartSession}
              onEditSession={handleEditSession}
              onToggleStatus={handleToggleSessionStatus}
              onOpenNewTask={() => setCurrentTab('tasks')}
              onOpenNewNote={() => setCurrentTab('notes')}
              onOpenScheduleModal={() => setCurrentTab('schedule')}
              onOpenCoursesModal={() => setIsCoursesOpen(true)}
              onOpenExamsModal={() => setIsExamsOpen(true)}
            />
          )}

          {currentTab === 'schedule' && (
            <SchedulerView
              sessions={sessions}
              courses={courses}
              tasks={tasks}
              onStartSession={handleStartSession}
              onSaveSession={handleSaveSession}
              onDeleteSession={handleDeleteSession}
              onScheduleForTask={(t) => {
                // Pre-fill session from task
              }}
            />
          )}

          {currentTab === 'tasks' && (
            <TasksView
              tasks={tasks}
              courses={courses}
              onSaveTask={handleSaveTask}
              onDeleteTask={handleDeleteTask}
            />
          )}

          {currentTab === 'focus' && (
            <FocusTimerView
              initialSessionId={focusTargetSessionId}
              onSessionCompleted={(id) => {
                // Focus session finished
              }}
              reducedMotion={preferences.reducedMotion}
            />
          )}

          {currentTab === 'notes' && (
            <NotesView
              notes={notes}
              flashcards={flashcards}
              courses={courses}
              onSaveNote={handleSaveNote}
              onDeleteNote={handleDeleteNote}
              onSaveFlashcard={handleSaveFlashcard}
            />
          )}

          {currentTab === 'insights' && (
            <InsightsView
              sessions={sessions}
              tasks={tasks}
              courses={courses}
              exams={exams}
              dailyGoalMinutes={preferences.dailyGoalMinutes}
            />
          )}
        </main>
      </div>

      {/* Global Modals */}
      <CoursesModal
        isOpen={isCoursesOpen}
        onClose={() => setIsCoursesOpen(false)}
        courses={courses}
        semesters={semesters}
        onSaveCourse={handleSaveCourse}
        onDeleteCourse={handleDeleteCourse}
      />

      <ExamsModal
        isOpen={isExamsOpen}
        onClose={() => setIsExamsOpen(false)}
        exams={exams}
        courses={courses}
        onSaveExam={handleSaveExam}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        preferences={preferences}
        profiles={profiles}
        onSavePreferences={handleSavePreferences}
        onSaveProfiles={handleSaveProfiles}
      />

      <AndroidArchitectureModal
        isOpen={isAndroidArchOpen}
        onClose={() => setIsAndroidArchOpen(false)}
      />
    </div>
  );
}
