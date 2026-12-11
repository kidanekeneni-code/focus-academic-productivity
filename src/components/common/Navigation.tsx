import React from 'react';
import {
  Home,
  Timer,
  CheckSquare,
  Calendar,
  LayoutGrid,
  TrendingUp,
  FolderOpen,
  Settings,
  Sun,
  Moon,
  ChevronRight,
} from 'lucide-react';
import { MainTab, MoreSection } from '../../types/index.ts';

interface NavigationProps {
  currentTab: MainTab;
  moreSection: MoreSection;
  userName: string;
  theme: 'dark' | 'light';
  isTimerRunning: boolean;
  onSelectTab: (tab: MainTab) => void;
  onOpenMoreSection: (section: MoreSection) => void;
  onToggleTheme: () => void;
}

const MOBILE_TABS: Array<{ id: MainTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'today', label: 'Today', icon: Home },
  { id: 'study', label: 'Study', icon: Timer },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'plan', label: 'Plan', icon: Calendar },
  { id: 'more', label: 'More', icon: LayoutGrid },
];

export const Navigation: React.FC<NavigationProps> = ({
  currentTab,
  moreSection,
  userName,
  theme,
  isTimerRunning,
  onSelectTab,
  onOpenMoreSection,
  onToggleTheme,
}) => {
  const initial = (userName.trim()[0] || 'K').toUpperCase();

  // Desktop narrow glass icon rail mirrors the attached reference picture
  const isTodayActive = currentTab === 'today';
  const isStudyActive = currentTab === 'study';
  const isTasksActive = currentTab === 'tasks';
  const isPlanActive = currentTab === 'plan';
  const isMoreHomeActive = currentTab === 'more' && (moreSection === 'home' || moreSection === 'notes' || moreSection === 'exams' || moreSection === 'chat' || moreSection === 'about');
  const isProgressActive = currentTab === 'more' && moreSection === 'progress';
  const isCoursesActive = currentTab === 'more' && moreSection === 'courses';
  const isSettingsActive = currentTab === 'more' && moreSection === 'settings';

  const railBtnClass = (active: boolean) =>
    `relative w-12 h-12 rounded-[14px] flex items-center justify-center cursor-pointer transition-all ${
      active
        ? 'bg-gradient-to-br from-[#3B82F6] to-[#2563EB] text-white shadow-[0_0_22px_rgba(46,124,246,0.55)] border border-[#93C5FD]/40'
        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] border border-transparent'
    }`;

  return (
    <>
      {/* Desktop Narrow Left Glass Icon Sidebar */}
      <aside
        aria-label="Primary navigation"
        className="hidden lg:flex fixed left-4 top-4 bottom-4 z-40 w-[82px] glass-card flex-col items-center justify-between py-4 px-2"
      >
        {/* Top Icon Stack */}
        <nav className="flex flex-col items-center gap-2.5 w-full" aria-label="Main sections">
          <button
            type="button"
            onClick={() => onSelectTab('today')}
            aria-label="Today Dashboard"
            aria-current={isTodayActive ? 'page' : undefined}
            title="Today"
            className={railBtnClass(isTodayActive)}
          >
            <Home className="w-5 h-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('study')}
            aria-label="Study Focus Timer"
            aria-current={isStudyActive ? 'page' : undefined}
            title="Study Timer"
            className={railBtnClass(isStudyActive)}
          >
            <Timer className="w-5 h-5" aria-hidden="true" />
            {isTimerRunning && (
              <span
                className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-[#FF8A3D] shadow-[0_0_10px_#FF8A3D]"
                aria-label="Timer running"
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('tasks')}
            aria-label="Tasks"
            aria-current={isTasksActive ? 'page' : undefined}
            title="Tasks"
            className={railBtnClass(isTasksActive)}
          >
            <CheckSquare className="w-5 h-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('plan')}
            aria-label="Plan Schedule"
            aria-current={isPlanActive ? 'page' : undefined}
            title="Plan"
            className={railBtnClass(isPlanActive)}
          >
            <Calendar className="w-5 h-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectTab('more');
              onOpenMoreSection('home');
            }}
            aria-label="More Tools"
            aria-current={isMoreHomeActive ? 'page' : undefined}
            title="More (Notes, Exams, Study Chat)"
            className={railBtnClass(isMoreHomeActive)}
          >
            <LayoutGrid className="w-5 h-5" aria-hidden="true" />
          </button>

          <div className="w-8 h-px bg-[var(--border-card)] my-1" aria-hidden="true" />

          <button
            type="button"
            onClick={() => onOpenMoreSection('progress')}
            aria-label="Progress & Insights"
            aria-current={isProgressActive ? 'page' : undefined}
            title="Progress"
            className={railBtnClass(isProgressActive)}
          >
            <TrendingUp className="w-5 h-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onOpenMoreSection('courses')}
            aria-label="Courses"
            aria-current={isCoursesActive ? 'page' : undefined}
            title="Courses"
            className={railBtnClass(isCoursesActive)}
          >
            <FolderOpen className="w-5 h-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onOpenMoreSection('settings')}
            aria-label="Settings"
            aria-current={isSettingsActive ? 'page' : undefined}
            title="Settings"
            className={railBtnClass(isSettingsActive)}
          >
            <Settings className="w-5 h-5" aria-hidden="true" />
          </button>
        </nav>

        {/* Bottom Theme Toggle + Student Profile Chip matching reference */}
        <div className="flex flex-col items-center gap-3 w-full pt-3 border-t border-[var(--border-card)]">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Light mode' : 'Switch to Dark mode'}
            className="w-full py-2 px-1 rounded-xl flex flex-col items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-5 h-5 text-amber-300" aria-hidden="true" />
            ) : (
              <Moon className="w-5 h-5 text-[#2563EB]" aria-hidden="true" />
            )}
            <span className="text-[11px] font-semibold">{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenMoreSection('settings')}
            aria-label={`Profile settings for ${userName}`}
            className="w-full py-1.5 px-1 rounded-xl flex flex-col items-center gap-1.5 hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#3B82F6] via-[#2563EB] to-[#1E3A8A] border border-[#93C5FD]/40 flex items-center justify-center text-white font-bold text-sm shadow-[0_0_16px_rgba(46,124,246,0.4)]">
              {initial}
            </div>
            <span className="text-[11px] font-semibold text-[var(--text-secondary)] flex items-center gap-0.5 max-w-[70px] truncate">
              <span className="truncate">{userName}</span>
              <ChevronRight className="w-3 h-3 shrink-0" aria-hidden="true" />
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile Compact Top Header */}
      <header className="lg:hidden sticky top-0 z-30 px-4 py-3 bg-[var(--bg-canvas)]/80 backdrop-blur-xl border-b border-[var(--border-card)] flex items-center justify-between">
        <button
          type="button"
          onClick={() => onSelectTab('today')}
          className="flex items-center gap-2.5 cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#2563EB] flex items-center justify-center shadow-[0_0_16px_rgba(46,124,246,0.45)]">
            <img src="/icon.svg" alt="" className="w-6 h-6" />
          </div>
          <span className="text-lg font-extrabold tracking-tight text-[var(--text-primary)]">Focus</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Light mode' : 'Switch to Dark mode'}
            className="min-w-[44px] min-h-[44px] rounded-xl glass-tile flex items-center justify-center text-[var(--text-primary)] cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-5 h-5 text-amber-300" aria-hidden="true" />
            ) : (
              <Moon className="w-5 h-5 text-[#2563EB]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onOpenMoreSection('settings')}
            aria-label={`Open profile settings for ${userName}`}
            className="min-h-[44px] pl-1.5 pr-3 rounded-xl glass-tile flex items-center gap-2 cursor-pointer"
          >
            <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8] flex items-center justify-center text-xs font-bold text-white">
              {initial}
            </span>
            <span className="text-xs font-semibold text-[var(--text-primary)] max-w-[76px] truncate">
              {userName}
            </span>
          </button>
        </div>
      </header>

      {/* Mobile Fixed Bottom Navigation Bar (5 large tap targets) */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] bg-[var(--bg-card-solid)]/92 backdrop-blur-xl border-t border-[var(--border-card)]"
      >
        <div className="grid grid-cols-5 gap-1 max-w-md mx-auto">
          {MOBILE_TABS.map((item) => {
            const Icon = item.icon;
            const active = currentTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  if (item.id === 'more') onOpenMoreSection('home');
                }}
                aria-current={active ? 'page' : undefined}
                className={`relative min-h-[52px] rounded-2xl flex flex-col items-center justify-center gap-1 cursor-pointer ${
                  active
                    ? 'bg-gradient-to-br from-[#3B82F6]/25 to-[#2563EB]/20 text-[#60A5FA] border border-[#3B82F6]/40'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span className="text-[11px] font-semibold leading-none">{item.label}</span>
                {item.id === 'study' && isTimerRunning && (
                  <span
                    className="absolute top-1.5 right-3 w-2 h-2 rounded-full bg-[#FF8A3D] shadow-[0_0_8px_#FF8A3D]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
