import React, { useCallback, useEffect, useState } from 'react';
import {
  ChatMessage,
  Course,
  Exam,
  Flashcard,
  MainTab,
  MoreSection,
  Note,
  StudySession,
  Task,
  TaskStatus,
  UserPreferences,
} from './types/index.ts';
import {
  exportAllDataAsJson,
  FocusStoreState,
  importAllDataFromJson,
  loadInitialState,
  resetAllDataToFreshSeed,
  saveAllState,
} from './services/storage.ts';
import { useStudyTimer } from './hooks/useStudyTimer.ts';
import { Navigation } from './components/common/Navigation.tsx';
import { OfflineIndicator } from './components/common/PWAComponents.tsx';
import { TodayView } from './components/today/TodayView.tsx';
import { StudyTimerView } from './components/study/StudyTimerView.tsx';
import { TasksView } from './components/tasks/TasksView.tsx';
import { PlanView } from './components/plan/PlanView.tsx';
import { MoreView } from './components/more/MoreView.tsx';

export default function App() {
  const [store, setStore] = useState<FocusStoreState>(() => loadInitialState());
  const [currentTab, setCurrentTab] = useState<MainTab>('today');
  const [moreSection, setMoreSection] = useState<MoreSection>('home');
  const [openAddTaskSignal, setOpenAddTaskSignal] = useState<number>(0);

  // Persist every change automatically to device localStorage
  useEffect(() => {
    saveAllState(store);
  }, [store]);

  // Apply Dark (default) or Light theme class + theme-color meta tag
  useEffect(() => {
    const root = document.documentElement;
    if (store.preferences.theme === 'light') {
      root.classList.remove('dark');
      root.classList.add('theme-light');
    } else {
      root.classList.remove('theme-light');
      root.classList.add('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        store.preferences.theme === 'light' ? '#EDF3FB' : '#07101F'
      );
    }
  }, [store.preferences.theme]);

  const handleSaveSession = useCallback((session: StudySession) => {
    setStore((prev) => {
      const exists = prev.sessions.some((s) => s.id === session.id);
      return {
        ...prev,
        sessions: exists
          ? prev.sessions.map((s) => (s.id === session.id ? session : s))
          : [session, ...prev.sessions],
      };
    });
  }, []);

  const handleDeleteSession = useCallback((sessionId: string) => {
    setStore((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((s) => s.id !== sessionId),
    }));
  }, []);

  const timer = useStudyTimer({
    courses: store.courses,
    defaultMinutes: store.preferences.defaultTimerMinutes,
    soundVolume: store.preferences.soundVolume,
    onSaveSession: handleSaveSession,
  });

  // Navigation helpers
  const handleSelectTab = useCallback((tab: MainTab) => {
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenMoreSection = useCallback((section: MoreSection) => {
    setCurrentTab('more');
    setMoreSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleTheme = useCallback(() => {
    setStore((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        theme: prev.preferences.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  }, []);

  // Tasks CRUD
  const handleSaveTask = useCallback((task: Task) => {
    setStore((prev) => {
      const exists = prev.tasks.some((t) => t.id === task.id);
      return {
        ...prev,
        tasks: exists
          ? prev.tasks.map((t) => (t.id === task.id ? task : t))
          : [task, ...prev.tasks],
      };
    });
  }, []);

  const handleDeleteTask = useCallback((taskId: string) => {
    setStore((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
  }, []);

  const handleRestoreTask = useCallback((task: Task) => {
    setStore((prev) => ({
      ...prev,
      tasks: prev.tasks.some((t) => t.id === task.id) ? prev.tasks : [task, ...prev.tasks],
    }));
  }, []);

  const handleToggleTask = useCallback((taskId: string) => {
    setStore((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => {
        if (t.id !== taskId) return t;
        const nextStatus: TaskStatus = t.status === 'completed' ? 'todo' : 'completed';
        return {
          ...t,
          status: nextStatus,
          completedAt: nextStatus === 'completed' ? new Date().toISOString() : undefined,
        };
      }),
    }));
  }, []);

  const handleUpdateTaskStatus = useCallback((taskId: string, status: TaskStatus) => {
    setStore((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status,
              completedAt: status === 'completed' ? new Date().toISOString() : undefined,
            }
          : t
      ),
    }));
  }, []);

  const handleQuickAddTask = useCallback(() => {
    setCurrentTab('tasks');
    setOpenAddTaskSignal((n) => n + 1);
  }, []);

  // Start a planned session directly in the Study timer
  const handleStartPlannedSession = useCallback(
    (session: StudySession) => {
      timer.loadPlannedSession(session);
      setCurrentTab('study');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [timer]
  );

  // Notes & Flashcards
  const handleSaveNote = useCallback((note: Note) => {
    setStore((prev) => {
      const exists = prev.notes.some((n) => n.id === note.id);
      return {
        ...prev,
        notes: exists
          ? prev.notes.map((n) => (n.id === note.id ? note : n))
          : [note, ...prev.notes],
      };
    });
  }, []);

  const handleDeleteNote = useCallback((noteId: string) => {
    setStore((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== noteId),
    }));
  }, []);

  const handleSaveFlashcard = useCallback((card: Flashcard) => {
    setStore((prev) => {
      const exists = prev.flashcards.some((c) => c.id === card.id);
      return {
        ...prev,
        flashcards: exists
          ? prev.flashcards.map((c) => (c.id === card.id ? card : c))
          : [card, ...prev.flashcards],
      };
    });
  }, []);

  const handleDeleteFlashcard = useCallback((cardId: string) => {
    setStore((prev) => ({
      ...prev,
      flashcards: prev.flashcards.filter((c) => c.id !== cardId),
    }));
  }, []);

  // Courses
  const handleSaveCourse = useCallback((course: Course) => {
    setStore((prev) => {
      const exists = prev.courses.some((c) => c.id === course.id);
      return {
        ...prev,
        courses: exists
          ? prev.courses.map((c) => (c.id === course.id ? course : c))
          : [...prev.courses, course],
      };
    });
  }, []);

  const handleDeleteCourse = useCallback((courseId: string) => {
    setStore((prev) => ({
      ...prev,
      courses: prev.courses.filter((c) => c.id !== courseId),
    }));
  }, []);

  // Exams
  const handleSaveExam = useCallback((exam: Exam) => {
    setStore((prev) => {
      const exists = prev.exams.some((e) => e.id === exam.id);
      return {
        ...prev,
        exams: exists
          ? prev.exams.map((e) => (e.id === exam.id ? exam : e))
          : [...prev.exams, exam],
      };
    });
  }, []);

  const handleDeleteExam = useCallback((examId: string) => {
    setStore((prev) => ({
      ...prev,
      exams: prev.exams.filter((e) => e.id !== examId),
    }));
  }, []);

  // Study Chat (honest local history — never fabricates AI answers)
  const handleSendChatMessage = useCallback((userText: string) => {
    const nowIso = new Date().toISOString();
    const userMsg: ChatMessage = {
      id: `chat_u_${Date.now()}`,
      role: 'user',
      text: userText,
      createdAt: nowIso,
    };
    const noticeMsg: ChatMessage = {
      id: `chat_s_${Date.now() + 1}`,
      role: 'system',
      text: 'Saved your study question locally. Live Gemini AI replies are currently disabled because no server API key / active quota is configured in this offline-first app. Tap "Save question to Notes" above if you want to keep it in your Notes.',
      createdAt: nowIso,
    };
    setStore((prev) => ({
      ...prev,
      chatMessages: [...prev.chatMessages, userMsg, noticeMsg],
    }));
  }, []);

  const handleClearChat = useCallback(() => {
    setStore((prev) => ({
      ...prev,
      chatMessages: [
        {
          id: `chat_reset_${Date.now()}`,
          role: 'system',
          text: 'Chat history cleared. Type any study question below to save it on your device.',
          createdAt: new Date().toISOString(),
        },
      ],
    }));
  }, []);

  // Preferences & Backup
  const handleUpdatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setStore((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...patch },
    }));
  }, []);

  const handleExportBackup = useCallback(() => {
    const json = exportAllDataAsJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `focus-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  const handleImportBackup = useCallback((jsonText: string) => {
    const res = importAllDataFromJson(jsonText);
    if (res.ok && res.state) {
      setStore(res.state);
    }
    return { ok: res.ok, error: res.error };
  }, []);

  const handleResetSampleData = useCallback(() => {
    const fresh = resetAllDataToFreshSeed();
    setStore(fresh);
  }, []);

  return (
    <div className="min-h-screen focus-backdrop text-[var(--text-primary)] flex flex-col">
      <OfflineIndicator />

      <Navigation
        currentTab={currentTab}
        moreSection={moreSection}
        userName={store.preferences.userName}
        theme={store.preferences.theme}
        isTimerRunning={timer.status === 'running'}
        onSelectTab={handleSelectTab}
        onOpenMoreSection={handleOpenMoreSection}
        onToggleTheme={handleToggleTheme}
      />

      <main className="flex-1 lg:pl-[114px] pb-24 lg:pb-8 pt-4 lg:pt-6 px-3.5 sm:px-6">
        <div className="max-w-[1060px] mx-auto w-full">
          {currentTab === 'today' && (
            <TodayView
              courses={store.courses}
              sessions={store.sessions}
              tasks={store.tasks}
              exams={store.exams}
              preferences={store.preferences}
              timer={timer}
              onNavigateTab={handleSelectTab}
              onOpenMoreSection={handleOpenMoreSection}
              onToggleTaskStatus={handleToggleTask}
              onQuickAddTask={handleQuickAddTask}
            />
          )}

          {currentTab === 'study' && (
            <StudyTimerView
              courses={store.courses}
              sessions={store.sessions}
              preferences={store.preferences}
              timer={timer}
            />
          )}

          {currentTab === 'tasks' && (
            <TasksView
              tasks={store.tasks}
              courses={store.courses}
              openAddSignal={openAddTaskSignal}
              onSaveTask={handleSaveTask}
              onDeleteTask={handleDeleteTask}
              onToggleTask={handleToggleTask}
              onUpdateTaskStatus={handleUpdateTaskStatus}
              onRestoreTask={handleRestoreTask}
            />
          )}

          {currentTab === 'plan' && (
            <PlanView
              sessions={store.sessions}
              courses={store.courses}
              onSaveSession={handleSaveSession}
              onDeleteSession={handleDeleteSession}
              onStartSession={handleStartPlannedSession}
            />
          )}

          {currentTab === 'more' && (
            <MoreView
              section={moreSection}
              onSelectSection={setMoreSection}
              courses={store.courses}
              sessions={store.sessions}
              tasks={store.tasks}
              notes={store.notes}
              exams={store.exams}
              flashcards={store.flashcards}
              preferences={store.preferences}
              chatMessages={store.chatMessages}
              onSaveNote={handleSaveNote}
              onDeleteNote={handleDeleteNote}
              onSaveFlashcard={handleSaveFlashcard}
              onDeleteFlashcard={handleDeleteFlashcard}
              onSaveCourse={handleSaveCourse}
              onDeleteCourse={handleDeleteCourse}
              onSaveExam={handleSaveExam}
              onDeleteExam={handleDeleteExam}
              onSendChatMessage={handleSendChatMessage}
              onClearChat={handleClearChat}
              onUpdatePreferences={handleUpdatePreferences}
              onExportBackup={handleExportBackup}
              onImportBackup={handleImportBackup}
              onResetSampleData={handleResetSampleData}
            />
          )}
        </div>
      </main>
    </div>
  );
}
