import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Plus,
  Coffee,
  Volume2,
  VolumeX,
  StickyNote,
  CheckCircle2,
  Shield,
  Layers,
  ChevronDown,
} from 'lucide-react';
import { OrbCanvas3D } from './OrbCanvas3D.tsx';
import { FocusLockOverlay } from './FocusLockOverlay.tsx';
import { Course, FocusProfile, Note, StudySession } from '../../types/index.ts';
import { storageService } from '../../services/storage.ts';
import { soundEngine } from '../../utils/soundEngine.ts';

interface FocusTimerViewProps {
  initialSessionId?: string | null;
  onSessionCompleted?: (sessionId: string) => void;
  reducedMotion: boolean;
}

export const FocusTimerView: React.FC<FocusTimerViewProps> = ({
  initialSessionId,
  onSessionCompleted,
  reducedMotion,
}) => {
  const [courses, setCourses] = useState<Course[]>(storageService.getCourses());
  const [profiles, setProfiles] = useState<FocusProfile[]>(storageService.getProfiles());
  const prefs = storageService.getPreferences();

  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    courses[0]?.id || ''
  );
  const [selectedTopic, setSelectedTopic] = useState<string>('');
  const [sessionTitle, setSessionTitle] = useState<string>('Deep Study Session');
  const [sessionGoal, setSessionGoal] = useState<string>('Master core conceptual derivations and practice sets');

  // Active Profile & Duration
  const [selectedProfileId, setSelectedProfileId] = useState<string>(
    prefs.activeProfileId || profiles[0]?.id || 'fp-deep-work'
  );
  const activeProfile = profiles.find((p) => p.id === selectedProfileId) || profiles[0];

  // Timer State
  const [durationMinutes, setDurationMinutes] = useState<number>(activeProfile?.durationMinutes || 45);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(durationMinutes * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isOnBreak, setIsOnBreak] = useState<boolean>(false);
  const [breakTotalMinutes, setBreakTotalMinutes] = useState<number>(activeProfile?.breakMinutes || 5);
  const [breakRemainingSeconds, setBreakRemainingSeconds] = useState<number>(breakTotalMinutes * 60);

  // Sound & Volume
  const [soundTheme, setSoundTheme] = useState<string>(activeProfile?.soundTheme || 'rain');
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(prefs.soundVolume || 0.5);

  // Focus Lock
  const [lockMode, setLockMode] = useState<'soft' | 'strict'>('soft');
  const [isLockOverlayOpen, setIsLockOverlayOpen] = useState<boolean>(false);

  // In-session Quick Note Modal
  const [isNoteModalOpen, setIsNoteModalOpen] = useState<boolean>(false);
  const [quickNoteTitle, setQuickNoteTitle] = useState<string>('');
  const [quickNoteContent, setQuickNoteContent] = useState<string>('');
  const [noteSavedFeedback, setNoteSavedFeedback] = useState<boolean>(false);

  // Session Summary Modal
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState<boolean>(false);
  const [lastCompletedStats, setLastCompletedStats] = useState<{
    title: string;
    courseName: string;
    durationMinutes: number;
  } | null>(null);

  // Timestamp references to avoid timer drift across tab switches
  const targetEndTimestampRef = useRef<number | null>(null);
  const elapsedStudySecondsRef = useRef<number>(0);
  const currentSessionIdRef = useRef<string | null>(initialSessionId || null);

  const currentCourse = courses.find((c) => c.id === selectedCourseId) || courses[0];

  // Load session if initialSessionId provided
  useEffect(() => {
    if (initialSessionId) {
      const allSessions = storageService.getSessions();
      const s = allSessions.find((item) => item.id === initialSessionId);
      if (s) {
        currentSessionIdRef.current = s.id;
        setSelectedCourseId(s.courseId);
        setSessionTitle(s.title);
        setSessionGoal(s.sessionGoal || 'Focus intently');
        if (s.topicId) setSelectedTopic(s.topicId);
        setDurationMinutes(s.plannedDurationMinutes || 45);
        setRemainingSeconds(s.plannedDurationMinutes * 60);
        if (s.focusProfileId) setSelectedProfileId(s.focusProfileId);
      }
    }
  }, [initialSessionId]);

  // Sync profile settings when profile changes
  const handleProfileChange = (profileId: string) => {
    setSelectedProfileId(profileId);
    const p = profiles.find((item) => item.id === profileId);
    if (p && !isRunning) {
      setDurationMinutes(p.durationMinutes);
      setRemainingSeconds(p.durationMinutes * 60);
      setBreakTotalMinutes(p.breakMinutes);
      setBreakRemainingSeconds(p.breakMinutes * 60);
      setLockMode(p.mode);
      setSoundTheme(p.soundTheme);
    }
  };

  // Sound Engine synchronization
  useEffect(() => {
    if (isRunning && !isPaused && !isOnBreak && !isMuted) {
      soundEngine.playAmbient(soundTheme, volume);
    } else {
      soundEngine.stopAmbient();
    }
    return () => {
      soundEngine.stopAmbient();
    };
  }, [isRunning, isPaused, isOnBreak, isMuted, soundTheme, volume]);

  const handleFinishSession = useCallback((manual: boolean = false) => {
    soundEngine.stopAmbient();
    soundEngine.playCompletionChime();

    const actualSec = Math.max(
      60,
      durationMinutes * 60 - remainingSeconds + elapsedStudySecondsRef.current
    );
    const completedMinutes = Math.round(actualSec / 60);

    const newOrUpdatedSession: StudySession = {
      id: currentSessionIdRef.current || `s-${Date.now()}`,
      courseId: selectedCourseId,
      topicId: selectedTopic || undefined,
      title: sessionTitle,
      date: new Date().toISOString().split('T')[0],
      startTime: new Date().toTimeString().slice(0, 5),
      plannedDurationMinutes: durationMinutes,
      actualDurationSeconds: actualSec,
      priority: 'high',
      status: 'completed',
      sessionGoal,
      breakMinutes: breakTotalMinutes,
      focusProfileId: selectedProfileId,
      completedAt: new Date().toISOString(),
    };

    storageService.addOrUpdateSession(newOrUpdatedSession);

    // Update achievements
    const achs = storageService.getAchievements();
    const updatedAchs = achs.map((a) => {
      if (a.id === 'ach-1' && !a.unlockedAt) {
        return { ...a, progress: 1, unlockedAt: new Date().toISOString() };
      }
      return a;
    });
    storageService.saveAchievements(updatedAchs);

    setLastCompletedStats({
      title: sessionTitle,
      courseName: currentCourse ? currentCourse.name : 'General Focus',
      durationMinutes: completedMinutes,
    });
    setIsSummaryModalOpen(true);

    setIsRunning(false);
    setIsPaused(false);
    setIsOnBreak(false);
    elapsedStudySecondsRef.current = 0;
    targetEndTimestampRef.current = null;

    if (onSessionCompleted) {
      onSessionCompleted(newOrUpdatedSession.id);
    }
  }, [
    durationMinutes,
    remainingSeconds,
    selectedCourseId,
    selectedTopic,
    sessionTitle,
    sessionGoal,
    breakTotalMinutes,
    selectedProfileId,
    currentCourse,
    onSessionCompleted,
  ]);

  // Main interval loop
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isRunning && !isPaused) {
      if (!targetEndTimestampRef.current) {
        const remaining = isOnBreak ? breakRemainingSeconds : remainingSeconds;
        targetEndTimestampRef.current = Date.now() + remaining * 1000;
      }

      interval = setInterval(() => {
        const now = Date.now();
        const diffMs = (targetEndTimestampRef.current || now) - now;
        const diffSec = Math.max(0, Math.round(diffMs / 1000));

        if (isOnBreak) {
          setBreakRemainingSeconds(diffSec);
          if (diffSec <= 0) {
            // Break finished!
            soundEngine.playCompletionChime();
            setIsOnBreak(false);
            setRemainingSeconds(durationMinutes * 60);
            targetEndTimestampRef.current = null;
          }
        } else {
          setRemainingSeconds(diffSec);
          if (diffSec <= 0) {
            handleFinishSession(false);
          }
        }
      }, 500);
    } else {
      targetEndTimestampRef.current = null;
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, isPaused, isOnBreak, durationMinutes, breakRemainingSeconds, remainingSeconds, handleFinishSession]);

  const handleStartResume = () => {
    setIsRunning(true);
    setIsPaused(false);
    targetEndTimestampRef.current = Date.now() + (isOnBreak ? breakRemainingSeconds : remainingSeconds) * 1000;
  };

  const handlePause = () => {
    setIsPaused(true);
    soundEngine.stopAmbient();
    targetEndTimestampRef.current = null;
  };

  const handleReset = () => {
    setIsRunning(false);
    setIsPaused(false);
    setIsOnBreak(false);
    setRemainingSeconds(durationMinutes * 60);
    setBreakRemainingSeconds(breakTotalMinutes * 60);
    targetEndTimestampRef.current = null;
    elapsedStudySecondsRef.current = 0;
    soundEngine.stopAmbient();
  };

  const handleExtend = (extraMinutes: number) => {
    const additionalSec = extraMinutes * 60;
    setDurationMinutes((prev) => prev + extraMinutes);
    setRemainingSeconds((prev) => prev + additionalSec);
    if (targetEndTimestampRef.current) {
      targetEndTimestampRef.current += additionalSec * 1000;
    }
  };

  const handleStartBreak = (minutes: number) => {
    setIsOnBreak(true);
    setBreakTotalMinutes(minutes);
    setBreakRemainingSeconds(minutes * 60);
    targetEndTimestampRef.current = Date.now() + minutes * 60 * 1000;
    soundEngine.stopAmbient();
  };

  const handleSaveQuickNote = () => {
    if (!quickNoteTitle.trim() && !quickNoteContent.trim()) return;

    const newNote: Note = {
      id: `n-${Date.now()}`,
      title: quickNoteTitle.trim() || 'Session Insight',
      content: quickNoteContent.trim(),
      courseId: selectedCourseId,
      topic: selectedTopic || undefined,
      sessionId: currentSessionIdRef.current || undefined,
      tags: ['Study Session', 'Quick Note'],
      isPinned: false,
      folder: 'Session Notes',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    storageService.addOrUpdateNote(newNote);
    setQuickNoteTitle('');
    setQuickNoteContent('');
    setNoteSavedFeedback(true);
    setTimeout(() => {
      setNoteSavedFeedback(false);
      setIsNoteModalOpen(false);
    }, 1000);
  };

  // Formatting remaining time
  const currentDisplaySeconds = isOnBreak ? breakRemainingSeconds : remainingSeconds;
  const mins = Math.floor(currentDisplaySeconds / 60);
  const secs = currentDisplaySeconds % 60;
  const timeFormatted = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

  const totalSec = (isOnBreak ? breakTotalMinutes : durationMinutes) * 60;
  const progressRatio = totalSec > 0 ? (totalSec - currentDisplaySeconds) / totalSec : 0;

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-4 md:py-8 flex flex-col items-center pb-24 md:pb-8">
      {/* Session Header Card */}
      <div className="w-full max-w-lg bg-[#18222A] border border-[#253340] rounded-2xl p-4 mb-3 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 max-w-[260px] truncate">
            <span
              className="w-3.5 h-3.5 rounded-full inline-block shadow-sm shrink-0"
              style={{ backgroundColor: currentCourse?.color || '#8E9CB7' }}
            />
            <select
              aria-label="Select Course"
              value={selectedCourseId}
              disabled={isRunning}
              onChange={(e) => {
                setSelectedCourseId(e.target.value);
                const c = courses.find((item) => item.id === e.target.value);
                if (c && c.topics.length > 0) setSelectedTopic(c.topics[0]);
              }}
              className="bg-transparent text-sm font-semibold text-[#DAE1EE] focus:outline-none cursor-pointer border-b border-transparent hover:border-[#566680] truncate"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id} className="bg-[#18222A] text-[#DAE1EE]">
                  {c.code ? `${c.code}: ` : ''}{c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Profile Selector */}
          <div className="flex items-center gap-1.5 bg-[#10161A] border border-[#253340] rounded-lg px-2.5 py-1 text-xs">
            <Layers className="w-3.5 h-3.5 text-[#8E9CB7]" />
            <select
              aria-label="Select Focus Profile"
              value={selectedProfileId}
              disabled={isRunning}
              onChange={(e) => handleProfileChange(e.target.value)}
              className="bg-transparent text-[#B4C0D5] focus:outline-none cursor-pointer"
            >
              {profiles.map((p) => (
                <option key={p.id} value={p.id} className="bg-[#10161A] text-[#DAE1EE]">
                  {p.name} ({p.durationMinutes}m)
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Topic and Session Goal */}
        <div className="space-y-2">
          {currentCourse?.topics && currentCourse.topics.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#566680] font-medium">Topic:</span>
              <select
                aria-label="Select Topic"
                value={selectedTopic}
                disabled={isRunning}
                onChange={(e) => setSelectedTopic(e.target.value)}
                className="text-xs text-[#B4C0D5] bg-[#10161A] border border-[#253340] rounded-md px-2 py-0.5 focus:outline-none"
              >
                <option value="">(General Study)</option>
                {currentCourse.topics.map((t) => (
                  <option key={t} value={t} className="bg-[#10161A]">
                    {t}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="bg-[#10161A]/80 border border-[#253340]/60 rounded-xl px-3 py-2 flex items-start gap-2">
            <span className="text-xs text-[#8E9CB7] font-semibold uppercase tracking-wider shrink-0 mt-0.5">
              Goal:
            </span>
            <input
              type="text"
              value={sessionGoal}
              disabled={isRunning}
              onChange={(e) => setSessionGoal(e.target.value)}
              placeholder="What specific outcome will define this session?"
              className="w-full text-xs text-[#DAE1EE] bg-transparent focus:outline-none placeholder-[#566680]"
            />
          </div>
        </div>
      </div>

      {/* Signature 3D Translucent Glass Orb & Visual Timer */}
      <div className="relative w-full max-w-sm flex flex-col items-center justify-center my-2">
        <OrbCanvas3D
          isRunning={isRunning}
          isPaused={isPaused}
          isOnBreak={isOnBreak}
          progress={progressRatio}
          reducedMotion={reducedMotion}
        />

        {/* Center Big Display Typography */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
          <span className="text-xs font-semibold tracking-widest uppercase mb-1 text-[#8E9CB7]">
            {isOnBreak ? 'Restorative Break' : isPaused ? 'Paused' : isRunning ? 'Deep Focus' : 'Ready'}
          </span>
          <h1 className="text-6xl md:text-7xl font-extrabold tracking-tight text-[#DAE1EE] font-mono drop-shadow-md">
            {timeFormatted}
          </h1>
          <span className="text-xs text-[#B4C0D5] mt-1 font-medium">
            {isOnBreak ? `${breakTotalMinutes}m break` : `${durationMinutes}m target`}
          </span>
        </div>
      </div>

      {/* Main Interactive Controls */}
      <div className="w-full max-w-md flex flex-col items-center gap-4 mt-2">
        {/* Play / Pause / Complete row */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-label="Reset Timer"
            onClick={handleReset}
            className="w-12 h-12 rounded-full bg-[#18222A] hover:bg-[#23323E] border border-[#253340] text-[#B4C0D5] flex items-center justify-center transition-transform active:scale-95"
            title="Reset timer"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          {!isRunning || isPaused ? (
            <button
              type="button"
              aria-label="Start Study Session"
              onClick={handleStartResume}
              className="h-16 px-8 rounded-full bg-[#8E9CB7] hover:bg-[#B4C0D5] text-[#10161A] font-bold text-lg shadow-xl shadow-[#8E9CB7]/20 flex items-center gap-3 transition-all hover:scale-105 active:scale-95"
            >
              <Play className="w-6 h-6 fill-current" />
              <span>{isPaused ? 'Resume Focus' : 'Start Focus'}</span>
            </button>
          ) : (
            <button
              type="button"
              aria-label="Pause Study Session"
              onClick={handlePause}
              className="h-16 px-8 rounded-full bg-[#566680] hover:bg-[#8E9CB7] text-[#DAE1EE] font-bold text-lg border border-[#384A5C] flex items-center gap-3 transition-all hover:scale-105 active:scale-95"
            >
              <Pause className="w-6 h-6 fill-current" />
              <span>Pause</span>
            </button>
          )}

          <button
            type="button"
            aria-label="Finish Session"
            onClick={() => handleFinishSession(true)}
            className="w-12 h-12 rounded-full bg-[#18222A] hover:bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 flex items-center justify-center transition-transform active:scale-95"
            title="Complete & Log Session"
          >
            <CheckCircle2 className="w-5 h-5" />
          </button>
        </div>

        {/* Secondary Actions: Quick Notes, Extend, Breaks */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => handleExtend(5)}
            className="px-3 py-1.5 rounded-lg bg-[#18222A] hover:bg-[#23323E] border border-[#253340] text-[#B4C0D5] flex items-center gap-1 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> +5 min
          </button>
          <button
            type="button"
            onClick={() => handleExtend(10)}
            className="px-3 py-1.5 rounded-lg bg-[#18222A] hover:bg-[#23323E] border border-[#253340] text-[#B4C0D5] flex items-center gap-1 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> +10 min
          </button>

          <button
            type="button"
            onClick={() => handleStartBreak(5)}
            className={`px-3 py-1.5 rounded-lg border flex items-center gap-1.5 transition-colors ${
              isOnBreak
                ? 'bg-[#8E9CB7] text-[#10161A] border-[#DAE1EE]'
                : 'bg-[#18222A] hover:bg-[#23323E] border-[#253340] text-[#B4C0D5]'
            }`}
          >
            <Coffee className="w-3.5 h-3.5" /> 5m Break
          </button>

          <button
            type="button"
            onClick={() => setIsNoteModalOpen(true)}
            className="px-3 py-1.5 rounded-lg bg-[#18222A] hover:bg-[#23323E] border border-[#253340] text-[#DAE1EE] flex items-center gap-1.5 transition-colors"
          >
            <StickyNote className="w-3.5 h-3.5 text-[#8E9CB7]" /> Quick Note
          </button>
        </div>

        {/* Ambient Sound & Distraction Lock Bar */}
        <div className="w-full bg-[#18222A]/90 border border-[#253340] rounded-2xl p-3.5 mt-2 mb-8 md:mb-0 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-[#B4C0D5]">
          {/* Sound Controls */}
          <div className="flex items-center gap-2 w-full md:w-auto">
            <button
              type="button"
              aria-label={isMuted ? 'Unmute Ambient Sound' : 'Mute Ambient Sound'}
              onClick={() => setIsMuted(!isMuted)}
              className="p-1.5 rounded-lg bg-[#10161A] text-[#8E9CB7] hover:text-[#DAE1EE]"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <select
              aria-label="Ambient Sound"
              value={soundTheme}
              onChange={(e) => setSoundTheme(e.target.value)}
              className="bg-[#10161A] border border-[#253340] rounded-lg px-2 py-1 text-xs text-[#DAE1EE] focus:outline-none"
            >
              <option value="none">Mute (Silent)</option>
              <option value="rain">Gentle Rain</option>
              <option value="white_noise">Warm White Noise</option>
              <option value="library">Library Ambiance</option>
              <option value="alpha_wave">Binaural Alpha (10Hz)</option>
            </select>
            <input
              type="range"
              aria-label="Sound Volume"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                setVolume(v);
                setIsMuted(false);
                soundEngine.setVolume(v);
              }}
              className="w-20 accent-[#8E9CB7]"
            />
          </div>

          {/* Distraction Mode Indicator */}
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#8E9CB7]" />
            <span className="text-[#566680] font-medium">Distraction Mode:</span>
            <button
              type="button"
              onClick={() => {
                const nextMode = lockMode === 'soft' ? 'strict' : 'soft';
                setLockMode(nextMode);
              }}
              className="px-2.5 py-1 rounded-lg bg-[#10161A] border border-[#253340] text-[#DAE1EE] font-medium hover:border-[#8E9CB7] transition-colors"
            >
              {lockMode === 'soft' ? 'Soft Focus' : 'Strict Focus'}
            </button>
            <button
              type="button"
              onClick={() => setIsLockOverlayOpen(true)}
              className="text-[#566680] hover:text-[#8E9CB7] underline underline-offset-2 ml-1"
            >
              Test Exit
            </button>
          </div>
        </div>
      </div>

      {/* Quick Note Modal */}
      {isNoteModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="note-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#10161A]/80 backdrop-blur-sm"
        >
          <div className="w-full max-w-lg bg-[#18222A] border border-[#253340] rounded-2xl p-5 shadow-2xl text-[#DAE1EE]">
            <div className="flex items-center justify-between mb-3">
              <h3 id="note-modal-title" className="text-base font-bold text-[#DAE1EE] flex items-center gap-2">
                <StickyNote className="w-4 h-4 text-[#8E9CB7]" />
                Capture Study Thought
              </h3>
              <button
                type="button"
                onClick={() => setIsNoteModalOpen(false)}
                className="text-xs text-[#566680] hover:text-[#DAE1EE]"
              >
                Cancel
              </button>
            </div>

            <p className="text-xs text-[#B4C0D5] mb-3">
              This note will automatically link to{' '}
              <span className="font-semibold text-[#8E9CB7]">{currentCourse?.name}</span> and the current session.
            </p>

            <input
              type="text"
              placeholder="Note Title or Key Concept..."
              value={quickNoteTitle}
              onChange={(e) => setQuickNoteTitle(e.target.value)}
              className="w-full bg-[#10161A] border border-[#253340] rounded-xl px-3.5 py-2 text-sm text-[#DAE1EE] mb-3 focus:outline-none focus:border-[#8E9CB7]"
            />

            <textarea
              rows={4}
              placeholder="Formulas, questions, proofs, or key insights..."
              value={quickNoteContent}
              onChange={(e) => setQuickNoteContent(e.target.value)}
              className="w-full bg-[#10161A] border border-[#253340] rounded-xl p-3 text-sm text-[#DAE1EE] mb-4 focus:outline-none focus:border-[#8E9CB7] resize-none"
            />

            <div className="flex items-center justify-between">
              {noteSavedFeedback ? (
                <span className="text-xs text-emerald-400 font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Note saved to knowledge base!
                </span>
              ) : (
                <span className="text-xs text-[#566680]">Stored offline in local database</span>
              )}

              <button
                type="button"
                onClick={handleSaveQuickNote}
                className="px-4 py-2 rounded-xl bg-[#8E9CB7] hover:bg-[#B4C0D5] text-[#10161A] font-semibold text-xs transition-colors"
              >
                Save Note
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Session Summary Modal */}
      {isSummaryModalOpen && lastCompletedStats && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="summary-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#10161A]/85 backdrop-blur-md"
        >
          <div className="w-full max-w-md bg-[#18222A] border border-[#253340] rounded-2xl p-6 shadow-2xl text-center">
            <div className="w-14 h-14 rounded-full bg-emerald-950/50 border border-emerald-500/40 text-emerald-300 mx-auto flex items-center justify-center mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <h3 id="summary-modal-title" className="text-2xl font-bold text-[#DAE1EE] mb-1">
              Session Completed!
            </h3>
            <p className="text-sm text-[#B4C0D5] mb-6">
              Excellent focus. Your study time has been logged to your academic records and analytics.
            </p>

            <div className="grid grid-cols-2 gap-3 mb-6 text-left">
              <div className="bg-[#10161A] border border-[#253340] rounded-xl p-3">
                <span className="text-[10px] text-[#566680] uppercase tracking-wider font-bold block mb-1">
                  Recorded Focus
                </span>
                <span className="text-xl font-bold text-[#8E9CB7]">
                  {lastCompletedStats.durationMinutes} mins
                </span>
              </div>
              <div className="bg-[#10161A] border border-[#253340] rounded-xl p-3">
                <span className="text-[10px] text-[#566680] uppercase tracking-wider font-bold block mb-1">
                  Course
                </span>
                <span className="text-xs font-semibold text-[#DAE1EE] truncate block">
                  {lastCompletedStats.courseName}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsSummaryModalOpen(false);
                  handleStartBreak(5);
                }}
                className="flex-1 py-3 px-4 rounded-xl bg-[#566680] hover:bg-[#8E9CB7] text-[#DAE1EE] font-semibold text-sm transition-colors flex items-center justify-center gap-2"
              >
                <Coffee className="w-4 h-4" />
                Take 5m Break
              </button>
              <button
                type="button"
                onClick={() => setIsSummaryModalOpen(false)}
                className="flex-1 py-3 px-4 rounded-xl bg-[#8E9CB7] hover:bg-[#B4C0D5] text-[#10161A] font-bold text-sm transition-colors"
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Focus Lock Overlay */}
      <FocusLockOverlay
        mode={lockMode}
        isOpen={isLockOverlayOpen}
        onConfirmExit={() => {
          setIsLockOverlayOpen(false);
          handleFinishSession(true);
        }}
        onCancelExit={() => setIsLockOverlayOpen(false)}
        exitDelaySec={prefs.softFocusExitDelaySec || 5}
        strictPin={prefs.strictPin || '1234'}
      />
    </div>
  );
};
