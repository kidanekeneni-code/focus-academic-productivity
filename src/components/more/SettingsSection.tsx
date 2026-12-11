import React, { useRef, useState } from 'react';
import {
  Sun,
  Moon,
  Download,
  Upload,
  RotateCcw,
  Bell,
  Info,
  CheckCircle2,
  ChevronRight,
} from 'lucide-react';
import { UserPreferences } from '../../types/index.ts';
import { PWAInstallButton } from '../common/PWAComponents.tsx';
import { TimerPresetMinutes } from '../../hooks/useStudyTimer.ts';

interface SettingsSectionProps {
  preferences: UserPreferences;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onExportBackup: () => void;
  onImportBackup: (jsonText: string) => { ok: boolean; error?: string };
  onResetSampleData: () => void;
  onOpenAbout: () => void;
}

const TIMER_DEFAULTS: TimerPresetMinutes[] = [15, 25, 45, 60];
const DAILY_GOALS = [60, 90, 120, 180];

export const SettingsSection: React.FC<SettingsSectionProps> = ({
  preferences,
  onUpdatePreferences,
  onExportBackup,
  onImportBackup,
  onResetSampleData,
  onOpenAbout,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = onImportBackup(String(reader.result || ''));
      setStatusMsg(result.ok ? 'Backup restored successfully!' : result.error || 'Import failed.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--text-primary)]">Settings</h2>
        <p className="text-sm text-[var(--text-secondary)]">
          Personalize Focus, choose your timer length, and back up your study data.
        </p>
      </div>

      {statusMsg && (
        <div role="status" className="glass-card px-4 py-3 border-emerald-400/40 flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-emerald-300 font-semibold">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            {statusMsg}
          </span>
          <button type="button" onClick={() => setStatusMsg(null)} className="text-xs text-[var(--text-secondary)] cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* Profile & Theme */}
      <section className="glass-card p-5 space-y-5">
        <h3 className="text-base font-bold text-[var(--text-primary)]">Profile &amp; Appearance</h3>

        <div>
          <label
            htmlFor="student-name-input"
            className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
          >
            Your Name
          </label>
          <input
            id="student-name-input"
            type="text"
            value={preferences.userName}
            onChange={(e) => onUpdatePreferences({ userName: e.target.value || 'Student' })}
            placeholder="Keneni"
            className="w-full max-w-sm min-h-[46px] px-3.5 py-2 glass-input text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-card)]">
          <div>
            <p className="text-sm font-bold text-[var(--text-primary)]">Color Theme</p>
            <p className="text-xs text-[var(--text-secondary)]">
              Dark navy glass is default; switch to Light anytime.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onUpdatePreferences({ theme: 'dark' })}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer border ${
                preferences.theme === 'dark'
                  ? 'bg-[#3B82F6]/25 border-[#60A5FA] text-[var(--text-primary)]'
                  : 'glass-tile text-[var(--text-secondary)]'
              }`}
            >
              <Moon className="w-4 h-4" aria-hidden="true" />
              Dark
            </button>
            <button
              type="button"
              onClick={() => onUpdatePreferences({ theme: 'light' })}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer border ${
                preferences.theme === 'light'
                  ? 'bg-[#3B82F6]/25 border-[#60A5FA] text-[var(--text-primary)]'
                  : 'glass-tile text-[var(--text-secondary)]'
              }`}
            >
              <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
              Light
            </button>
          </div>
        </div>
      </section>

      {/* Timer & Daily Goal */}
      <section className="glass-card p-5 space-y-5">
        <h3 className="text-base font-bold text-[var(--text-primary)]">Timer &amp; Study Goals</h3>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">
            Default Focus Timer Length
          </p>
          <div className="grid grid-cols-4 gap-2 max-w-md">
            {TIMER_DEFAULTS.map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => onUpdatePreferences({ defaultTimerMinutes: mins })}
                className={`min-h-[46px] rounded-xl font-bold font-mono-num text-sm cursor-pointer border ${
                  preferences.defaultTimerMinutes === mins
                    ? 'bg-[#FF8A3D]/25 border-[#FF8A3D] text-[#FFB47A]'
                    : 'glass-tile text-[var(--text-secondary)]'
                }`}
              >
                {mins}m
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">
            Daily Study Goal
          </p>
          <div className="grid grid-cols-4 gap-2 max-w-md">
            {DAILY_GOALS.map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => onUpdatePreferences({ dailyGoalMinutes: mins })}
                className={`min-h-[46px] rounded-xl font-bold font-mono-num text-sm cursor-pointer border ${
                  preferences.dailyGoalMinutes === mins
                    ? 'bg-[#3B82F6]/25 border-[#60A5FA] text-[var(--text-primary)]'
                    : 'glass-tile text-[var(--text-secondary)]'
                }`}
              >
                {mins}m
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Simple Notifications */}
      <section className="glass-card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-[#60A5FA]" aria-hidden="true" />
          <h3 className="text-base font-bold text-[var(--text-primary)]">Reminders</h3>
        </div>

        <label className="flex items-center justify-between gap-3 cursor-pointer">
          <div>
            <p className="text-sm font-semibold text-[var(--text-primary)]">Daily study reminder</p>
            <p className="text-xs text-[var(--text-secondary)]">Keep your streak active each day</p>
          </div>
          <input
            type="checkbox"
            checked={preferences.notificationsEnabled}
            onChange={(e) => onUpdatePreferences({ notificationsEnabled: e.target.checked })}
            className="w-5 h-5 accent-[#3B82F6] cursor-pointer"
          />
        </label>

        <label className="flex items-center justify-between gap-3 cursor-pointer pt-2 border-t border-[var(--border-card)]">
          <div>
            <p className="text-sm font-semibold text-[var(--text-primary)]">Break chime after timer finishes</p>
            <p className="text-xs text-[var(--text-secondary)]">Play a soft chime when a session completes</p>
          </div>
          <input
            type="checkbox"
            checked={preferences.breakRemindersEnabled}
            onChange={(e) => onUpdatePreferences({ breakRemindersEnabled: e.target.checked })}
            className="w-5 h-5 accent-[#3B82F6] cursor-pointer"
          />
        </label>

        <div className="flex items-center justify-between gap-3 pt-2 border-t border-[var(--border-card)]">
          <label htmlFor="reminder-time" className="text-sm font-semibold text-[var(--text-primary)]">
            Preferred study reminder time
          </label>
          <input
            id="reminder-time"
            type="time"
            value={preferences.studyReminderTime}
            onChange={(e) => onUpdatePreferences({ studyReminderTime: e.target.value })}
            className="min-h-[42px] px-3 py-1.5 glass-input text-sm"
          />
        </div>
      </section>

      {/* Install App & Device Backup */}
      <section className="glass-card p-5 space-y-4">
        <h3 className="text-base font-bold text-[var(--text-primary)]">Install &amp; Device Data</h3>
        <p className="text-xs text-[var(--text-secondary)]">
          Everything saves automatically on this device and works offline.
        </p>

        <PWAInstallButton />

        <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-[var(--border-card)]">
          <button
            type="button"
            onClick={() => {
              onExportBackup();
              setStatusMsg('Backup JSON file downloaded.');
            }}
            className="btn-glass min-h-[44px] px-4 py-2 inline-flex items-center gap-2 text-xs cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#60A5FA]" aria-hidden="true" />
            Export Backup
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn-glass min-h-[44px] px-4 py-2 inline-flex items-center gap-2 text-xs cursor-pointer"
          >
            <Upload className="w-4 h-4 text-[#FF8A3D]" aria-hidden="true" />
            Restore Backup
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />

          {confirmReset ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetSampleData();
                  setConfirmReset(false);
                  setStatusMsg('Sample data reset to fresh dates relative to today.');
                }}
                className="btn-danger min-h-[44px] px-3.5 text-xs cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="btn-glass min-h-[44px] px-3 text-xs cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="btn-glass min-h-[44px] px-4 py-2 inline-flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reset Sample Data
            </button>
          )}
        </div>
      </section>

      {/* About / App info link (moved here from old main menu) */}
      <button
        type="button"
        onClick={onOpenAbout}
        className="w-full glass-card glass-card-hover p-4 flex items-center justify-between gap-3 text-left cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl glass-tile flex items-center justify-center text-[#60A5FA]">
            <Info className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-bold text-[var(--text-primary)]">About / App info</p>
            <p className="text-xs text-[var(--text-secondary)]">
              App details, offline PWA info, and Android Studio source blueprint
            </p>
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-[var(--text-muted)] shrink-0" aria-hidden="true" />
      </button>
    </div>
  );
};
