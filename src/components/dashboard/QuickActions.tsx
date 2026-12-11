import React from 'react';
import { PlayCircle, CheckSquare, StickyNote, CalendarPlus, BarChart3 } from 'lucide-react';
import { MainTab } from '../../types/index.ts';

interface QuickActionsProps {
  onNavigateTab: (tab: MainTab) => void;
  onOpenNewTask: () => void;
  onOpenNewNote: () => void;
  onOpenScheduleModal: () => void;
}

export const QuickActions: React.FC<QuickActionsProps> = ({
  onNavigateTab,
  onOpenNewTask,
  onOpenNewNote,
  onOpenScheduleModal,
}) => {
  return (
    <div className="w-full bg-[#18222A] border border-[#253340] rounded-2xl p-5 shadow-lg">
      <h2 className="text-sm font-bold text-[#DAE1EE] mb-3">Quick Actions</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
        <button
          type="button"
          onClick={() => onNavigateTab('focus')}
          className="flex flex-col items-center justify-center p-3 rounded-xl bg-[#10161A] hover:bg-[#23323E] border border-[#253340] hover:border-[#8E9CB7] text-center transition-all group"
        >
          <div className="w-9 h-9 rounded-lg bg-[#8E9CB7]/15 text-[#8E9CB7] flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
            <PlayCircle className="w-5 h-5" />
          </div>
          <span className="text-xs font-semibold text-[#DAE1EE]">Unscheduled Focus</span>
          <span className="text-[10px] text-[#566680] mt-0.5">Jump in directly</span>
        </button>

        <button
          type="button"
          onClick={onOpenNewTask}
          className="flex flex-col items-center justify-center p-3 rounded-xl bg-[#10161A] hover:bg-[#23323E] border border-[#253340] hover:border-[#8E9CB7] text-center transition-all group"
        >
          <div className="w-9 h-9 rounded-lg bg-[#B4C0D5]/15 text-[#B4C0D5] flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
            <CheckSquare className="w-5 h-5" />
          </div>
          <span className="text-xs font-semibold text-[#DAE1EE]">Add Task</span>
          <span className="text-[10px] text-[#566680] mt-0.5">Assignment & dues</span>
        </button>

        <button
          type="button"
          onClick={onOpenNewNote}
          className="flex flex-col items-center justify-center p-3 rounded-xl bg-[#10161A] hover:bg-[#23323E] border border-[#253340] hover:border-[#8E9CB7] text-center transition-all group"
        >
          <div className="w-9 h-9 rounded-lg bg-[#DAE1EE]/15 text-[#DAE1EE] flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
            <StickyNote className="w-5 h-5" />
          </div>
          <span className="text-xs font-semibold text-[#DAE1EE]">Capture Note</span>
          <span className="text-[10px] text-[#566680] mt-0.5">Quick idea or formula</span>
        </button>

        <button
          type="button"
          onClick={onOpenScheduleModal}
          className="flex flex-col items-center justify-center p-3 rounded-xl bg-[#10161A] hover:bg-[#23323E] border border-[#253340] hover:border-[#8E9CB7] text-center transition-all group"
        >
          <div className="w-9 h-9 rounded-lg bg-[#566680]/20 text-[#8E9CB7] flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
            <CalendarPlus className="w-5 h-5" />
          </div>
          <span className="text-xs font-semibold text-[#DAE1EE]">Plan Session</span>
          <span className="text-[10px] text-[#566680] mt-0.5">Reserve calendar slot</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('insights')}
          className="flex flex-col items-center justify-center p-3 rounded-xl bg-[#10161A] hover:bg-[#23323E] border border-[#253340] hover:border-[#8E9CB7] text-center transition-all group col-span-2 sm:col-span-1"
        >
          <div className="w-9 h-9 rounded-lg bg-emerald-500/15 text-emerald-300 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
            <BarChart3 className="w-5 h-5" />
          </div>
          <span className="text-xs font-semibold text-[#DAE1EE]">View Insights</span>
          <span className="text-[10px] text-[#566680] mt-0.5">Analytics & trends</span>
        </button>
      </div>
    </div>
  );
};
