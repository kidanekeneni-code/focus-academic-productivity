import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { calculateElapsedSeconds, getLocalTodayIso, TimeInterval } from '../utils/rules.ts';
import { soundEngine } from '../utils/soundEngine.ts';
import { Course, StudySession } from '../types/index.ts';

export type SoundTheme = 'none' | 'rain' | 'white_noise' | 'library' | 'alpha_wave';
export type TimerPresetMinutes = 15 | 25 | 45 | 60;

export interface SharedStudyTimer {
  selectedMinutes: TimerPresetMinutes;
  setPresetMinutes: (mins: TimerPresetMinutes) => void;
  selectedCourseId: string;
  setSelectedCourseId: (courseId: string) => void;
  sessionTitle: string;
  setSessionTitle: (title: string) => void;
  activeSessionId: string | null;
  status: 'idle' | 'running' | 'paused' | 'break';
  remainingSeconds: number;
  elapsedSeconds: number;
  totalSeconds: number;
  progressPercent: number;
  soundTheme: SoundTheme;
  setSoundTheme: (theme: SoundTheme) => void;
  lastSavedMessage: string | null;
  clearLastSavedMessage: () => void;
  start: () => void;
  pause: () => void;
  reset: () => void;
  finishAndSave: () => number;
  startBreak: (minutes?: number) => void;
  loadPlannedSession: (session: StudySession) => void;
}

interface UseStudyTimerParams {
  courses: Course[];
  defaultMinutes: TimerPresetMinutes;
  soundVolume: number;
  onSaveSession: (session: StudySession) => void;
}

export function useStudyTimer({
  courses,
  defaultMinutes,
  soundVolume,
  onSaveSession,
}: UseStudyTimerParams): SharedStudyTimer {
  const [selectedMinutes, setSelectedMinutes] = useState<TimerPresetMinutes>(defaultMinutes);
  const [selectedCourseId, setSelectedCourseId] = useState<string>(courses[0]?.id || 'course_math');
  const [sessionTitle, setSessionTitle] = useState<string>('Deep Work');
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'running' | 'paused' | 'break'>('idle');
  const [intervals, setIntervals] = useState<TimeInterval[]>([]);
  const [breakDurationSeconds, setBreakDurationSeconds] = useState<number>(300);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [soundTheme, setSoundThemeState] = useState<SoundTheme>('none');
  const [lastSavedMessage, setLastSavedMessage] = useState<string | null>(null);

  const onSaveRef = useRef(onSaveSession);
  onSaveRef.current = onSaveSession;

  // Sync valid course selection if courses list changes
  useEffect(() => {
    if (courses.length > 0 && !courses.some((c) => c.id === selectedCourseId)) {
      setSelectedCourseId(courses[0].id);
    }
  }, [courses, selectedCourseId]);

  // Sync default minutes when idle
  useEffect(() => {
    if (status === 'idle') {
      setSelectedMinutes(defaultMinutes);
    }
  }, [defaultMinutes, status]);

  // Tick every 500ms while running or in break so countdown stays crisp & drift-free
  useEffect(() => {
    if (status !== 'running' && status !== 'break') return;
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 500);
    return () => window.clearInterval(id);
  }, [status]);

  // Stop audio on unmount
  useEffect(() => {
    return () => {
      soundEngine.stopAmbient();
    };
  }, []);

  const totalSeconds = status === 'break' ? breakDurationSeconds : selectedMinutes * 60;
  const elapsedSeconds = useMemo(
    () => (status === 'idle' ? 0 : calculateElapsedSeconds(intervals, nowMs)),
    [intervals, nowMs, status]
  );
  const remainingSeconds = Math.max(0, totalSeconds - elapsedSeconds);
  const progressPercent =
    totalSeconds > 0 ? Math.min(100, Math.round((elapsedSeconds / totalSeconds) * 100)) : 0;

  const setSoundTheme = useCallback(
    (theme: SoundTheme) => {
      setSoundThemeState(theme);
      if (status === 'running') {
        soundEngine.playAmbient(theme, soundVolume);
      } else if (theme === 'none') {
        soundEngine.stopAmbient();
      }
    },
    [soundVolume, status]
  );

  const setPresetMinutes = useCallback((mins: TimerPresetMinutes) => {
    soundEngine.stopAmbient();
    setStatus('idle');
    setIntervals([]);
    setActiveSessionId(null);
    setSelectedMinutes(mins);
  }, []);

  const start = useCallback(() => {
    const t = Date.now();
    setNowMs(t);
    setLastSavedMessage(null);
    if (status === 'idle' || status === 'break') {
      setIntervals([{ startMs: t }]);
    } else if (status === 'paused') {
      setIntervals((prev) => [...prev, { startMs: t }]);
    }
    setStatus('running');
    if (soundTheme !== 'none') {
      soundEngine.playAmbient(soundTheme, soundVolume);
    }
  }, [soundTheme, soundVolume, status]);

  const pause = useCallback(() => {
    const t = Date.now();
    setNowMs(t);
    setIntervals((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      if (last.endMs !== undefined) return prev;
      return [...prev.slice(0, -1), { ...last, endMs: t }];
    });
    setStatus('paused');
    soundEngine.stopAmbient();
  }, []);

  const reset = useCallback(() => {
    soundEngine.stopAmbient();
    setStatus('idle');
    setIntervals([]);
    setActiveSessionId(null);
    setNowMs(Date.now());
  }, []);

  const finishAndSave = useCallback(() => {
    const t = Date.now();
    const closedIntervals = intervals.map((iv) => (iv.endMs === undefined ? { ...iv, endMs: t } : iv));
    const finalElapsed = calculateElapsedSeconds(closedIntervals, t);
    // Log at least 1 minute when student explicitly finishes an active session so progress visibly updates
    const savedSeconds = finalElapsed >= 60 ? finalElapsed : Math.max(60, finalElapsed);
    const savedMinutes = Math.max(1, Math.round(savedSeconds / 60));

    soundEngine.stopAmbient();
    soundEngine.playCompletionChime();

    const now = new Date();
    const startTimeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const course = courses.find((c) => c.id === selectedCourseId) || courses[0];

    const record: StudySession = {
      id: activeSessionId || `sess_${Date.now()}`,
      courseId: course?.id || selectedCourseId,
      title: sessionTitle.trim() || `${course?.name || 'Focus'} Deep Work`,
      date: getLocalTodayIso(now),
      startTime: startTimeStr,
      plannedDurationMinutes: selectedMinutes,
      actualDurationSeconds: savedSeconds,
      priority: 'medium',
      status: 'completed',
      sessionGoal: 'Focused study session',
      breakMinutes: 5,
      completedAt: now.toISOString(),
    };

    onSaveRef.current(record);
    setStatus('idle');
    setIntervals([]);
    setActiveSessionId(null);
    setSessionTitle('Deep Work');
    setLastSavedMessage(`Saved ${savedMinutes} min to ${course?.name || 'your study log'}!`);
    return savedMinutes;
  }, [activeSessionId, courses, intervals, selectedCourseId, selectedMinutes, sessionTitle]);

  // Auto-complete when countdown reaches 0
  useEffect(() => {
    if (status === 'running' && remainingSeconds === 0 && totalSeconds > 0) {
      finishAndSave();
    } else if (status === 'break' && remainingSeconds === 0) {
      soundEngine.playCompletionChime();
      setStatus('idle');
      setIntervals([]);
      setLastSavedMessage('Break complete — ready for your next focus block!');
    }
  }, [finishAndSave, remainingSeconds, status, totalSeconds]);

  const startBreak = useCallback((minutes: number = 5) => {
    soundEngine.stopAmbient();
    const t = Date.now();
    setNowMs(t);
    setBreakDurationSeconds(minutes * 60);
    setIntervals([{ startMs: t }]);
    setStatus('break');
    setLastSavedMessage(null);
  }, []);

  const loadPlannedSession = useCallback((session: StudySession) => {
    soundEngine.stopAmbient();
    const validPreset: TimerPresetMinutes =
      session.plannedDurationMinutes <= 18
        ? 15
        : session.plannedDurationMinutes <= 35
        ? 25
        : session.plannedDurationMinutes <= 52
        ? 45
        : 60;
    setSelectedMinutes(validPreset);
    setSelectedCourseId(session.courseId);
    setSessionTitle(session.title);
    setActiveSessionId(session.id);
    setStatus('idle');
    setIntervals([]);
    setLastSavedMessage(null);
  }, []);

  const clearLastSavedMessage = useCallback(() => setLastSavedMessage(null), []);

  return {
    selectedMinutes,
    setPresetMinutes,
    selectedCourseId,
    setSelectedCourseId,
    sessionTitle,
    setSessionTitle,
    activeSessionId,
    status,
    remainingSeconds,
    elapsedSeconds,
    totalSeconds,
    progressPercent,
    soundTheme,
    setSoundTheme,
    lastSavedMessage,
    clearLastSavedMessage,
    start,
    pause,
    reset,
    finishAndSave,
    startBreak,
    loadPlannedSession,
  };
}

export function formatTimerClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
