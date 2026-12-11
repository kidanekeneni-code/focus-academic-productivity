import React, { useMemo } from 'react';
import {
  Play,
  Pause,
  Check,
  RotateCcw,
  Coffee,
  Volume2,
  VolumeX,
  CheckCircle2,
  Flame,
  Clock,
} from 'lucide-react';
import { Course, StudySession, UserPreferences } from '../../types/index.ts';
import { calculateDailyStats, calculateStreak, getLocalTodayIso } from '../../utils/rules.ts';
import {
  formatTimerClock,
  SharedStudyTimer,
  SoundTheme,
  TimerPresetMinutes,
} from '../../hooks/useStudyTimer.ts';

interface StudyTimerViewProps {
  courses: Course[];
  sessions: StudySession[];
  preferences: UserPreferences;
  timer: SharedStudyTimer;
}

const LENGTH_OPTIONS: TimerPresetMinutes[] = [15, 25, 45, 60];
const SOUND_OPTIONS: Array<{ id: SoundTheme; label: string }> = [
  { id: 'none', label: 'Quiet' },
  { id: 'rain', label: 'Rain' },
  { id: 'library', label: 'Library' },
  { id: 'white_noise', label: 'Soft Noise' },
  { id: 'alpha_wave', label: 'Calm Tone' },
];

export const StudyTimerView: React.FC<StudyTimerViewProps> = ({
  courses,
  sessions,
  preferences,
  timer,
}) => {
  const todayIso = getLocalTodayIso();
  const activeCourses = courses.filter((c) => !c.archived);
  const currentCourse = courses.find((c) => c.id === timer.selectedCourseId) || activeCourses[0];

  const dailyStats = useMemo(
    () => calculateDailyStats(sessions, todayIso, preferences.dailyGoalMinutes),
    [sessions, todayIso, preferences.dailyGoalMinutes]
  );
  const streak = useMemo(() => calculateStreak(sessions, todayIso), [sessions, todayIso]);

  const radius = 112;
  const circumference = 2 * Math.PI * radius;
  const ringPct = timer.status === 'idle' ? 75 : Math.max(4, 100 - timer.progressPercent);
  const dashOffset = circumference * (1 - ringPct / 100);

  return (
    <div className="space-y-4">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">Focus Timer</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Pick a subject and length, then start a calm deep-work session.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="glass-tile px-3.5 py-2 flex items-center gap-2 text-xs font-semibold">
            <Clock className="w-4 h-4 text-[#60A5FA]" aria-hidden="true" />
            <span className="font-mono-num text-[var(--text-primary)]">{dailyStats.totalMinutes}m</span>
            <span className="text-[var(--text-secondary)]">today</span>
          </div>
          <div className="glass-tile px-3.5 py-2 flex items-center gap-2 text-xs font-semibold">
            <Flame className="w-4 h-4 text-[#FF8A3D]" aria-hidden="true" />
            <span className="font-mono-num text-[var(--text-primary)]">{streak.currentStreak}d</span>
            <span className="text-[var(--text-secondary)]">streak</span>
          </div>
        </div>
      </div>

      {timer.lastSavedMessage && (
        <div
          role="status"
          className="glass-card px-4 py-3.5 border-emerald-400/40 flex flex-wrap items-center justify-between gap-3"
        >
          <span className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
            <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            {timer.lastSavedMessage}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => timer.startBreak(5)}
              className="btn-glass px-3.5 py-1.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Coffee className="w-3.5 h-3.5 text-[#FF8A3D]" aria-hidden="true" />
              Take 5m break
            </button>
            <button
              type="button"
              onClick={timer.clearLastSavedMessage}
              className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-2 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Main Glowing Orange Timer Card (Lightweight 3D depth glow, instant paint) */}
        <section className="lg:col-span-7 glass-card-warm p-6 sm:p-8 flex flex-col items-center justify-center text-center relative overflow-hidden">
          {/* Soft ambient inner orb glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute w-72 h-72 rounded-full blur-3xl opacity-30"
            style={{
              background:
                timer.status === 'break'
                  ? 'radial-gradient(circle, #38BDF8 0%, transparent 70%)'
                  : 'radial-gradient(circle, #FF8A3D 0%, #3B82F6 55%, transparent 75%)',
            }}
          />

          <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center my-2">
            <svg viewBox="0 0 264 264" className="w-full h-full -rotate-90" aria-hidden="true">
              <defs>
                <linearGradient id="bigTimerOrange" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FDE68A" />
                  <stop offset="48%" stopColor="#FF8A3D" />
                  <stop offset="100%" stopColor="#EA580C" />
                </linearGradient>
                <linearGradient id="bigTimerBreak" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#22D3EE" />
                  <stop offset="100%" stopColor="#3B82F6" />
                </linearGradient>
                <filter id="bigRingGlow" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              {/* Subtle glass sphere backdrop */}
              <circle
                cx="132"
                cy="132"
                r="98"
                fill="rgba(7, 16, 31, 0.55)"
                stroke="rgba(148, 179, 224, 0.12)"
                strokeWidth="1.5"
              />
              <circle
                cx="132"
                cy="132"
                r={radius}
                fill="none"
                stroke="rgba(255, 138, 61, 0.14)"
                strokeWidth="12"
              />
              <circle
                cx="132"
                cy="132"
                r={radius}
                fill="none"
                stroke={timer.status === 'break' ? 'url(#bigTimerBreak)' : 'url(#bigTimerOrange)'}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                filter="url(#bigRingGlow)"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center px-6">
              <span className="text-xs font-bold uppercase tracking-widest text-[#FF8A3D]">
                {timer.status === 'break'
                  ? 'Break Time'
                  : currentCourse?.name || 'Focus'}
              </span>
              <span
                data-testid="study-timer-clock"
                className="text-5xl sm:text-6xl font-extrabold font-mono-num text-[var(--text-primary)] tracking-tight my-1"
              >
                {formatTimerClock(timer.remainingSeconds)}
              </span>
              <span className="text-sm font-medium text-[var(--text-secondary)] max-w-[180px] truncate">
                {timer.status === 'break' ? 'Stretch & rest your eyes' : timer.sessionTitle || 'Deep Work'}
              </span>
            </div>
          </div>

          {/* Primary Controls */}
          <div className="relative z-10 flex flex-wrap items-center justify-center gap-3 mt-5 w-full">
            {timer.status === 'running' ? (
              <>
                <button
                  type="button"
                  onClick={timer.pause}
                  className="btn-glass min-h-[50px] px-6 py-3 inline-flex items-center gap-2 text-base cursor-pointer"
                >
                  <Pause className="w-5 h-5 text-[#FF8A3D]" aria-hidden="true" />
                  <span>Pause</span>
                </button>
                <button
                  type="button"
                  onClick={timer.finishAndSave}
                  className="btn-blue min-h-[50px] px-6 py-3 inline-flex items-center gap-2 text-base cursor-pointer"
                >
                  <Check className="w-5 h-5" aria-hidden="true" />
                  <span>Finish &amp; Save</span>
                </button>
              </>
            ) : timer.status === 'paused' ? (
              <>
                <button
                  type="button"
                  onClick={timer.start}
                  className="btn-blue min-h-[50px] px-7 py-3 inline-flex items-center gap-2 text-base cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-current" aria-hidden="true" />
                  <span>Resume</span>
                </button>
                <button
                  type="button"
                  onClick={timer.finishAndSave}
                  className="btn-orange min-h-[50px] px-6 py-3 inline-flex items-center gap-2 text-base cursor-pointer"
                >
                  <Check className="w-5 h-5" aria-hidden="true" />
                  <span>Finish &amp; Save</span>
                </button>
                <button
                  type="button"
                  onClick={timer.reset}
                  className="btn-glass min-h-[50px] px-4 py-3 inline-flex items-center gap-2 text-sm cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </>
            ) : timer.status === 'break' ? (
              <>
                <button
                  type="button"
                  onClick={timer.reset}
                  className="btn-blue min-h-[50px] px-6 py-3 inline-flex items-center gap-2 text-base cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-current" aria-hidden="true" />
                  <span>End Break &amp; Study</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={timer.start}
                  className="btn-orange min-h-[52px] px-9 py-3 inline-flex items-center gap-2.5 text-base cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-current" aria-hidden="true" />
                  <span>Start Session</span>
                </button>
                <button
                  type="button"
                  onClick={() => timer.startBreak(5)}
                  className="btn-glass min-h-[52px] px-5 py-3 inline-flex items-center gap-2 text-sm cursor-pointer"
                >
                  <Coffee className="w-4 h-4 text-[#60A5FA]" aria-hidden="true" />
                  <span>5m Break</span>
                </button>
              </>
            )}
          </div>
        </section>

        {/* Right Controls Panel: Session Setup, Subject, Length, Ambient Sound */}
        <section className="lg:col-span-5 glass-card p-5 sm:p-6 space-y-5">
          {/* Length Picker */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
              Session Length
            </p>
            <div className="grid grid-cols-4 gap-2">
              {LENGTH_OPTIONS.map((mins) => {
                const active = timer.selectedMinutes === mins;
                return (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => timer.setPresetMinutes(mins)}
                    className={`min-h-[48px] rounded-xl font-bold font-mono-num text-sm cursor-pointer border ${
                      active
                        ? 'bg-[#FF8A3D]/20 border-[#FF8A3D] text-[#FFB47A] shadow-[0_0_16px_rgba(255,138,61,0.28)]'
                        : 'glass-tile text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {mins}m
                  </button>
                );
              })}
            </div>
          </div>

          {/* Subject Picker */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
              Subject
            </p>
            <div className="flex flex-wrap gap-2">
              {activeCourses.map((course) => {
                const active = timer.selectedCourseId === course.id;
                return (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => timer.setSelectedCourseId(course.id)}
                    className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 cursor-pointer border ${
                      active
                        ? 'bg-[#3B82F6]/20 border-[#3B82F6] text-[var(--text-primary)] shadow-[0_0_14px_rgba(59,130,246,0.3)]'
                        : 'glass-tile text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: course.color }}
                      aria-hidden="true"
                    />
                    <span>{course.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Session Goal Label */}
          <div>
            <label
              htmlFor="timer-session-label"
              className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2"
            >
              What are you working on?
            </label>
            <input
              id="timer-session-label"
              type="text"
              value={timer.sessionTitle}
              onChange={(e) => timer.setSessionTitle(e.target.value)}
              placeholder="e.g. Deep Work, Chapter 3 practice"
              className="w-full min-h-[46px] px-3.5 py-2.5 glass-input text-sm"
            />
          </div>

          {/* Ambient Study Sound */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Background Sound
              </p>
              {timer.soundTheme === 'none' ? (
                <VolumeX className="w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4 text-[#60A5FA]" aria-hidden="true" />
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {SOUND_OPTIONS.map((opt) => {
                const active = timer.soundTheme === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => timer.setSoundTheme(opt.id)}
                    className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer border ${
                      active
                        ? 'bg-[#3B82F6]/20 border-[#60A5FA] text-[var(--text-primary)]'
                        : 'glass-tile text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
