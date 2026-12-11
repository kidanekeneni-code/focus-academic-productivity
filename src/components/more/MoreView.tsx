import React from 'react';
import {
  BookOpen,
  FolderOpen,
  Award,
  TrendingUp,
  MessageSquare,
  Settings,
  Info,
  ArrowLeft,
  ChevronRight,
} from 'lucide-react';
import {
  ChatMessage,
  Course,
  Exam,
  Flashcard,
  MoreSection,
  Note,
  StudySession,
  Task,
  UserPreferences,
} from '../../types/index.ts';
import { NotesSection } from './NotesSection.tsx';
import { CoursesSection } from './CoursesSection.tsx';
import { ExamsSection } from './ExamsSection.tsx';
import { ProgressSection } from './ProgressSection.tsx';
import { StudyChatSection } from './StudyChatSection.tsx';
import { SettingsSection } from './SettingsSection.tsx';
import { AboutSection } from './AboutSection.tsx';

interface MoreViewProps {
  section: MoreSection;
  onSelectSection: (section: MoreSection) => void;
  courses: Course[];
  sessions: StudySession[];
  tasks: Task[];
  notes: Note[];
  exams: Exam[];
  flashcards: Flashcard[];
  preferences: UserPreferences;
  chatMessages: ChatMessage[];
  onSaveNote: (note: Note) => void;
  onDeleteNote: (noteId: string) => void;
  onSaveFlashcard: (card: Flashcard) => void;
  onDeleteFlashcard: (cardId: string) => void;
  onSaveCourse: (course: Course) => void;
  onDeleteCourse: (courseId: string) => void;
  onSaveExam: (exam: Exam) => void;
  onDeleteExam: (examId: string) => void;
  onSendChatMessage: (text: string) => void;
  onClearChat: () => void;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onExportBackup: () => void;
  onImportBackup: (jsonText: string) => { ok: boolean; error?: string };
  onResetSampleData: () => void;
}

export const MoreView: React.FC<MoreViewProps> = ({
  section,
  onSelectSection,
  courses,
  sessions,
  tasks,
  notes,
  exams,
  flashcards,
  preferences,
  chatMessages,
  onSaveNote,
  onDeleteNote,
  onSaveFlashcard,
  onDeleteFlashcard,
  onSaveCourse,
  onDeleteCourse,
  onSaveExam,
  onDeleteExam,
  onSendChatMessage,
  onClearChat,
  onUpdatePreferences,
  onExportBackup,
  onImportBackup,
  onResetSampleData,
}) => {
  if (section !== 'home') {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => onSelectSection('home')}
          className="btn-glass min-h-[42px] px-4 py-2 inline-flex items-center gap-2 text-xs cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to More</span>
        </button>

        {section === 'notes' && (
          <NotesSection
            notes={notes}
            flashcards={flashcards}
            courses={courses}
            onSaveNote={onSaveNote}
            onDeleteNote={onDeleteNote}
            onSaveFlashcard={onSaveFlashcard}
            onDeleteFlashcard={onDeleteFlashcard}
          />
        )}

        {section === 'courses' && (
          <CoursesSection
            courses={courses}
            sessions={sessions}
            tasks={tasks}
            onSaveCourse={onSaveCourse}
            onDeleteCourse={onDeleteCourse}
          />
        )}

        {section === 'exams' && (
          <ExamsSection
            exams={exams}
            flashcards={flashcards}
            courses={courses}
            onSaveExam={onSaveExam}
            onDeleteExam={onDeleteExam}
            onSaveFlashcard={onSaveFlashcard}
          />
        )}

        {section === 'progress' && (
          <ProgressSection
            courses={courses}
            sessions={sessions}
            tasks={tasks}
            preferences={preferences}
          />
        )}

        {section === 'chat' && (
          <StudyChatSection
            messages={chatMessages}
            courses={courses}
            onSendMessage={onSendChatMessage}
            onClearChat={onClearChat}
            onSaveAsNote={onSaveNote}
          />
        )}

        {section === 'settings' && (
          <SettingsSection
            preferences={preferences}
            onUpdatePreferences={onUpdatePreferences}
            onExportBackup={onExportBackup}
            onImportBackup={onImportBackup}
            onResetSampleData={onResetSampleData}
            onOpenAbout={() => onSelectSection('about')}
          />
        )}

        {section === 'about' && <AboutSection />}
      </div>
    );
  }

  const tiles: Array<{
    id: MoreSection;
    title: string;
    subtitle: string;
    badge?: string;
    icon: React.ComponentType<{ className?: string }>;
    accent: string;
  }> = [
    {
      id: 'notes',
      title: 'Notes & Flashcards',
      subtitle: 'Write class summaries and flip review cards',
      badge: `${notes.length} notes · ${flashcards.length} cards`,
      icon: BookOpen,
      accent: '#3B82F6',
    },
    {
      id: 'courses',
      title: 'Courses',
      subtitle: 'Manage subjects and track weekly hour goals',
      badge: `${courses.length} subjects`,
      icon: FolderOpen,
      accent: '#22D3EE',
    },
    {
      id: 'exams',
      title: 'Exams & Review',
      subtitle: 'Test countdowns and cards due today',
      badge: `${exams.length} upcoming`,
      icon: Award,
      accent: '#FF8A3D',
    },
    {
      id: 'progress',
      title: 'Progress & Insights',
      subtitle: 'Weekly study bars, productivity ring & streak',
      icon: TrendingUp,
      accent: '#A855F7',
    },
    {
      id: 'chat',
      title: 'Study Chat',
      subtitle: 'Draft study questions & save prompts to Notes',
      icon: MessageSquare,
      accent: '#60A5FA',
    },
    {
      id: 'settings',
      title: 'Settings',
      subtitle: 'Name, timer defaults, Light/Dark mode & backup',
      icon: Settings,
      accent: '#F59E0B',
    },
    {
      id: 'about',
      title: 'About / App info',
      subtitle: 'Offline PWA details & Android Studio blueprint',
      icon: Info,
      accent: '#94A3B8',
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">More Tools</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Everything else you need for studying—all in one dark glass hub.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {tiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <button
              key={tile.id}
              type="button"
              onClick={() => onSelectSection(tile.id)}
              className="glass-card glass-card-hover p-5 flex items-center justify-between gap-3 text-left cursor-pointer"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div
                  className="w-12 h-12 rounded-2xl glass-tile flex items-center justify-center shrink-0"
                  style={{ color: tile.accent }}
                >
                  <Icon className="w-6 h-6" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base font-bold text-[var(--text-primary)] truncate">{tile.title}</h2>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5 line-clamp-2">{tile.subtitle}</p>
                  {tile.badge && (
                    <span className="inline-block mt-1.5 text-[11px] font-semibold font-mono-num text-[#60A5FA]">
                      {tile.badge}
                    </span>
                  )}
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[var(--text-muted)] shrink-0" aria-hidden="true" />
            </button>
          );
        })}
      </div>
    </div>
  );
};
