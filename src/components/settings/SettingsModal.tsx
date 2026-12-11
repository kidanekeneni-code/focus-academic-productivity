import React, { useState } from 'react';
import {
  Settings,
  Moon,
  Sun,
  Shield,
  Download,
  Upload,
  RotateCcw,
  X,
  CheckCircle,
  Eye,
  Sliders,
  Layers,
} from 'lucide-react';
import { FocusProfile, UserPreferences } from '../../types/index.ts';
import { storageService } from '../../services/storage.ts';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  preferences: UserPreferences;
  profiles: FocusProfile[];
  onSavePreferences: (prefs: UserPreferences) => void;
  onSaveProfiles: (profiles: FocusProfile[]) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  preferences,
  profiles,
  onSavePreferences,
  onSaveProfiles,
}) => {
  const [localPrefs, setLocalPrefs] = useState<UserPreferences>({ ...preferences });
  const [backupJson, setBackupJson] = useState<string>('');
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [copiedStatus, setCopiedStatus] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleToggleTheme = () => {
    const nextTheme: 'dark' | 'light' = localPrefs.theme === 'dark' ? 'light' : 'dark';
    const updated: UserPreferences = { ...localPrefs, theme: nextTheme };
    setLocalPrefs(updated);
    onSavePreferences(updated);
  };

  const handleToggleReducedMotion = () => {
    const updated = { ...localPrefs, reducedMotion: !localPrefs.reducedMotion };
    setLocalPrefs(updated);
    onSavePreferences(updated);
  };

  const handleExport = () => {
    const jsonStr = storageService.exportDataJSON();
    setBackupJson(jsonStr);

    // Download file
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `focus_academic_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setCopiedStatus(true);
    setTimeout(() => setCopiedStatus(false), 2000);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const success = storageService.importDataJSON(text);
      if (success) {
        setImportStatus('Backup successfully restored!');
        setTimeout(() => {
          setImportStatus(null);
          onClose();
        }, 1200);
      } else {
        setImportStatus('Failed to parse backup JSON. Please verify file format.');
      }
    };
    reader.readAsText(file);
  };

  const handleResetToDefaults = () => {
    if (window.confirm('Reset local database to initial academic seed records?')) {
      storageService.resetToDefaults();
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#10161A]/85 backdrop-blur-sm overflow-y-auto"
    >
      <div className="w-full max-w-xl bg-[#18222A] border border-[#253340] rounded-2xl p-6 shadow-2xl my-8 text-[#DAE1EE]">
        <div className="flex items-center justify-between pb-3 border-b border-[#253340] mb-5">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-[#8E9CB7]" />
            <h2 id="settings-modal-title" className="text-lg font-bold">
              Settings & Preferences
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close Settings"
            onClick={onClose}
            className="p-1 rounded-lg text-[#566680] hover:text-[#DAE1EE]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6 max-h-[460px] overflow-y-auto pr-1">
          {/* Theme & Display Section */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#8E9CB7]">
              Appearance & Accessibility
            </h3>

            <div className="bg-[#10161A] border border-[#253340] rounded-xl p-3.5 flex items-center justify-between">
              <div>
                <span className="text-sm font-semibold text-[#DAE1EE] block">Color Theme</span>
                <span className="text-xs text-[#566680]">
                  Currently using {localPrefs.theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleToggleTheme}
                className="px-3.5 py-1.5 rounded-xl bg-[#18222A] border border-[#253340] text-xs font-semibold text-[#DAE1EE] flex items-center gap-2 hover:border-[#8E9CB7]"
              >
                {localPrefs.theme === 'dark' ? (
                  <>
                    <Sun className="w-4 h-4 text-amber-300" /> Switch to Light
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 text-[#8E9CB7]" /> Switch to Dark
                  </>
                )}
              </button>
            </div>

            <div className="bg-[#10161A] border border-[#253340] rounded-xl p-3.5 flex items-center justify-between">
              <div>
                <span className="text-sm font-semibold text-[#DAE1EE] block">Reduced Motion Mode</span>
                <span className="text-xs text-[#566680]">
                  Replaces rotating 3D animations with calm, static geometry
                </span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={localPrefs.reducedMotion}
                  onChange={handleToggleReducedMotion}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-[#253340] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-[#DAE1EE] after:border-[#10161A] after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#8E9CB7]" />
              </label>
            </div>
          </div>

          {/* Academic Goals */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#8E9CB7]">
              Academic Study Goals
            </h3>

            <div className="bg-[#10161A] border border-[#253340] rounded-xl p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#DAE1EE]">Daily Study Target</span>
                <span className="font-mono text-[#8E9CB7] font-bold">
                  {Math.floor(localPrefs.dailyGoalMinutes / 60)}h{' '}
                  {localPrefs.dailyGoalMinutes % 60 > 0 ? `${localPrefs.dailyGoalMinutes % 60}m` : ''} ({localPrefs.dailyGoalMinutes} mins)
                </span>
              </div>
              <input
                type="range"
                min={30}
                max={360}
                step={15}
                value={localPrefs.dailyGoalMinutes}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  const updated = { ...localPrefs, dailyGoalMinutes: val };
                  setLocalPrefs(updated);
                  onSavePreferences(updated);
                }}
                className="w-full accent-[#8E9CB7]"
              />
            </div>
          </div>

          {/* Distraction Lock Controls */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#8E9CB7]">
              Distraction Lock & Emergency Exit
            </h3>

            <div className="bg-[#10161A] border border-[#253340] rounded-xl p-3.5 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-semibold text-[#DAE1EE] block">Soft Focus Exit Delay</span>
                  <span className="text-[#566680]">Intentional countdown before leaving session</span>
                </div>
                <select
                  aria-label="Soft Focus Exit Delay"
                  value={localPrefs.softFocusExitDelaySec}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    const updated = { ...localPrefs, softFocusExitDelaySec: val };
                    setLocalPrefs(updated);
                    onSavePreferences(updated);
                  }}
                  className="bg-[#18222A] border border-[#253340] text-[#DAE1EE] rounded-lg px-2.5 py-1 focus:outline-none"
                >
                  <option value={3}>3 seconds</option>
                  <option value={5}>5 seconds</option>
                  <option value={10}>10 seconds</option>
                </select>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#253340]/60">
                <div>
                  <span className="font-semibold text-[#DAE1EE] block">Strict Focus PIN</span>
                  <span className="text-[#566680]">Emergency override code for strict study lock</span>
                </div>
                <input
                  type="password"
                  maxLength={6}
                  value={localPrefs.strictPin}
                  onChange={(e) => {
                    const updated = { ...localPrefs, strictPin: e.target.value };
                    setLocalPrefs(updated);
                    onSavePreferences(updated);
                  }}
                  className="w-20 bg-[#18222A] border border-[#253340] text-center font-mono py-1 rounded-lg text-[#DAE1EE] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Data Backup & Restore */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#8E9CB7]">
              Data Backup & Portability
            </h3>

            <div className="bg-[#10161A] border border-[#253340] rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-sm font-semibold text-[#DAE1EE] block">Local Academic Database</span>
                <span className="text-xs text-[#566680]">
                  Full offline JSON backup of courses, sessions, tasks, notes, and exams
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExport}
                  className="px-3 py-1.5 rounded-xl bg-[#18222A] hover:bg-[#23323E] border border-[#253340] text-xs font-semibold text-[#DAE1EE] flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5 text-[#8E9CB7]" />
                  {copiedStatus ? 'Saved!' : 'Export JSON'}
                </button>

                <label className="px-3 py-1.5 rounded-xl bg-[#18222A] hover:bg-[#23323E] border border-[#253340] text-xs font-semibold text-[#DAE1EE] flex items-center gap-1.5 cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#8E9CB7]" />
                  <span>Import JSON</span>
                  <input type="file" accept=".json" onChange={handleImport} className="hidden" />
                </label>
              </div>
            </div>

            {importStatus && (
              <p className="text-xs text-emerald-400 font-medium">{importStatus}</p>
            )}

            <div className="pt-2">
              <button
                type="button"
                onClick={handleResetToDefaults}
                className="text-xs text-red-400/80 hover:text-red-300 flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset all data to initial seed templates
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
