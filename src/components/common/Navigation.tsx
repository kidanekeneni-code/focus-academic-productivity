import React from 'react';
import {
  Home,
  Calendar,
  CheckSquare,
  PlayCircle,
  StickyNote,
  BarChart3,
  BookOpen,
  Award,
  Settings,
  Smartphone,
} from 'lucide-react';
import { MainTab } from '../../types/index.ts';

interface NavigationProps {
  currentTab: MainTab;
  onSelectTab: (tab: MainTab) => void;
  onOpenCourses: () => void;
  onOpenExams: () => void;
  onOpenSettings: () => void;
  onOpenAndroidArch: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({
  currentTab,
  onSelectTab,
  onOpenCourses,
  onOpenExams,
  onOpenSettings,
  onOpenAndroidArch,
}) => {
  const navItems = [
    { id: 'dashboard' as MainTab, label: 'Home', icon: Home },
    { id: 'schedule' as MainTab, label: 'Schedule', icon: Calendar },
    { id: 'tasks' as MainTab, label: 'Tasks', icon: CheckSquare },
    { id: 'focus' as MainTab, label: 'Focus', icon: PlayCircle, isSpecial: true },
    { id: 'notes' as MainTab, label: 'Notes', icon: StickyNote },
    { id: 'insights' as MainTab, label: 'Insights', icon: BarChart3 },
  ];

  return (
    <>
      {/* Desktop / Tablet Adaptive Sidebar Navigation Rail */}
      <aside className="hidden md:flex flex-col justify-between w-64 bg-[#18222A] border-r border-[#253340] p-4 shrink-0 h-screen sticky top-0 z-30">
        <div>
          {/* Logo & Identity */}
          <div className="flex items-center gap-3 px-2 py-3 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#DAE1EE] via-[#8E9CB7] to-[#566680] p-0.5 shadow-lg shadow-[#8E9CB7]/20 flex items-center justify-center">
              <div className="w-full h-full bg-[#10161A] rounded-[14px] flex items-center justify-center">
                <PlayCircle className="w-5 h-5 text-[#8E9CB7]" />
              </div>
            </div>
            <div>
              <h1 className="text-base font-extrabold text-[#DAE1EE] tracking-tight">Focus</h1>
              <span className="text-[10px] text-[#566680] font-semibold uppercase tracking-wider block">
                Academic Companion
              </span>
            </div>
          </div>

          {/* Primary Nav Destinations */}
          <nav className="space-y-1.5" aria-label="Main Navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;

              if (item.isSpecial) {
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl font-bold text-sm transition-all shadow-md my-2 ${
                      isActive
                        ? 'bg-[#8E9CB7] text-[#10161A] shadow-[#8E9CB7]/30 scale-[1.02]'
                        : 'bg-[#10161A] text-[#DAE1EE] hover:bg-[#23323E] border border-[#8E9CB7]/30'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${isActive ? 'text-[#10161A]' : 'text-[#8E9CB7]'}`} />
                    <span>Focus Timer</span>
                    <span className="ml-auto text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-white/20">
                      3D
                    </span>
                  </button>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-semibold text-xs transition-colors ${
                    isActive
                      ? 'bg-[#23323E] text-[#DAE1EE] border border-[#384A5C]'
                      : 'text-[#B4C0D5] hover:text-[#DAE1EE] hover:bg-[#10161A]'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#8E9CB7]' : 'text-[#566680]'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Secondary Contextual Modules & Settings */}
        <div className="pt-4 border-t border-[#253340] space-y-1">
          <button
            type="button"
            onClick={onOpenCourses}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#B4C0D5] hover:text-[#DAE1EE] hover:bg-[#10161A] transition-colors"
          >
            <BookOpen className="w-4 h-4 text-[#566680]" />
            <span>Courses</span>
          </button>

          <button
            type="button"
            onClick={onOpenExams}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#B4C0D5] hover:text-[#DAE1EE] hover:bg-[#10161A] transition-colors"
          >
            <Award className="w-4 h-4 text-amber-400/80" />
            <span>Exams & Spaced Rep</span>
          </button>

          <button
            type="button"
            onClick={onOpenAndroidArch}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#8E9CB7] hover:text-[#DAE1EE] hover:bg-[#10161A] transition-colors"
          >
            <Smartphone className="w-4 h-4 text-[#8E9CB7]" />
            <span>Android Architecture</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#B4C0D5] hover:text-[#DAE1EE] hover:bg-[#10161A] transition-colors"
          >
            <Settings className="w-4 h-4 text-[#566680]" />
            <span>Preferences</span>
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Navigation Bar"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#18222A]/95 backdrop-blur-md border-t border-[#253340] px-2 py-1.5 flex items-center justify-around"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;

          if (item.isSpecial) {
            return (
              <button
                key={item.id}
                type="button"
                aria-label="Open 3D Focus Timer"
                onClick={() => onSelectTab(item.id)}
                className="relative -top-4 w-12 h-12 rounded-full bg-[#8E9CB7] text-[#10161A] shadow-lg shadow-[#8E9CB7]/30 flex items-center justify-center border-2 border-[#18222A] active:scale-95 transition-transform"
              >
                <Icon className="w-6 h-6 fill-current" />
              </button>
            );
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-lg text-[10px] font-semibold transition-colors ${
                isActive ? 'text-[#8E9CB7]' : 'text-[#566680] hover:text-[#B4C0D5]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
