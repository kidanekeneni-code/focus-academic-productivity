import React from 'react';
import { Target, Flame, CheckCircle, Clock } from 'lucide-react';

interface TodayProgressCardProps {
  totalMinutes: number;
  goalMinutes: number;
  completedSessions: number;
  completedTasks: number;
  streakDays: number;
}

export const TodayProgressCard: React.FC<TodayProgressCardProps> = ({
  totalMinutes,
  goalMinutes,
  completedSessions,
  completedTasks,
  streakDays,
}) => {
  const percent = goalMinutes > 0 ? Math.min(100, Math.round((totalMinutes / goalMinutes) * 100)) : 0;
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  const timeDisplay = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  const targetDisplay = `${Math.floor(goalMinutes / 60)}h ${goalMinutes % 60 > 0 ? `${goalMinutes % 60}m` : ''}`.trim();

  // SVG Arc Progress
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percent / 100) * circumference;

  return (
    <div className="w-full bg-[#18222A] border border-[#253340] rounded-2xl p-5 shadow-lg">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#566680]/20 border border-[#566680]/40 flex items-center justify-center text-[#8E9CB7]">
            <Target className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#DAE1EE]">Today's Academic Focus</h2>
            <p className="text-xs text-[#566680]">Target: {targetDisplay}</p>
          </div>
        </div>

        {streakDays > 0 && (
          <div className="flex items-center gap-1.5 bg-[#10161A] border border-[#253340] px-3 py-1 rounded-full text-xs font-semibold text-[#8E9CB7]">
            <Flame className="w-3.5 h-3.5 fill-current text-amber-400" />
            <span>{streakDays} Day Streak</span>
          </div>
        )}
      </div>

      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Circular Progress Indicator */}
        <div className="relative flex items-center justify-center">
          <svg className="w-28 h-28 transform -rotate-90">
            <circle
              cx="56"
              cy="56"
              r={radius}
              stroke="rgba(86, 102, 128, 0.25)"
              strokeWidth="8"
              fill="transparent"
            />
            <circle
              cx="56"
              cy="56"
              r={radius}
              stroke="#8E9CB7"
              strokeWidth="8"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-700 ease-out"
            />
          </svg>
          <div className="absolute flex flex-col items-center justify-center text-center">
            <span className="text-2xl font-black text-[#DAE1EE] font-mono">{percent}%</span>
            <span className="text-[10px] text-[#566680] font-semibold uppercase tracking-wider">Goal</span>
          </div>
        </div>

        {/* Numeric Stat Pills */}
        <div className="grid grid-cols-3 gap-3 w-full flex-1">
          <div className="bg-[#10161A] border border-[#253340] rounded-xl p-3 flex flex-col justify-center">
            <div className="flex items-center gap-1.5 text-xs text-[#566680] mb-1 font-medium">
              <Clock className="w-3.5 h-3.5 text-[#8E9CB7]" />
              <span>Focused</span>
            </div>
            <span className="text-lg font-bold text-[#DAE1EE]">{timeDisplay}</span>
          </div>

          <div className="bg-[#10161A] border border-[#253340] rounded-xl p-3 flex flex-col justify-center">
            <div className="flex items-center gap-1.5 text-xs text-[#566680] mb-1 font-medium">
              <CheckCircle className="w-3.5 h-3.5 text-[#8E9CB7]" />
              <span>Sessions</span>
            </div>
            <span className="text-lg font-bold text-[#DAE1EE]">{completedSessions}</span>
          </div>

          <div className="bg-[#10161A] border border-[#253340] rounded-xl p-3 flex flex-col justify-center">
            <div className="flex items-center gap-1.5 text-xs text-[#566680] mb-1 font-medium">
              <Target className="w-3.5 h-3.5 text-[#8E9CB7]" />
              <span>Tasks</span>
            </div>
            <span className="text-lg font-bold text-[#DAE1EE]">{completedTasks}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
