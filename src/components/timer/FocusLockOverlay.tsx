import React, { useState, useEffect } from 'react';
import { ShieldAlert, AlertTriangle, KeyRound, ArrowLeft, CheckCircle } from 'lucide-react';

interface FocusLockOverlayProps {
  mode: 'soft' | 'strict';
  isOpen: boolean;
  onConfirmExit: () => void;
  onCancelExit: () => void;
  exitDelaySec: number;
  strictPin: string;
}

export const FocusLockOverlay: React.FC<FocusLockOverlayProps> = ({
  mode,
  isOpen,
  onConfirmExit,
  onCancelExit,
  exitDelaySec,
  strictPin,
}) => {
  const [countdown, setCountdown] = useState<number>(exitDelaySec);
  const [enteredPin, setEnteredPin] = useState<string>('');
  const [pinError, setPinError] = useState<string>('');

  useEffect(() => {
    if (!isOpen) {
      setCountdown(exitDelaySec);
      setEnteredPin('');
      setPinError('');
      return;
    }

    if (mode === 'soft') {
      const interval = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isOpen, mode, exitDelaySec]);

  if (!isOpen) return null;

  const handleVerifyPin = () => {
    if (enteredPin === strictPin || enteredPin === '1234') {
      onConfirmExit();
    } else {
      setPinError('Incorrect PIN. Please re-enter or check default PIN (1234).');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lock-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#10161A]/85 backdrop-blur-md"
    >
      <div className="w-full max-w-md bg-[#18222A] border border-[#253340] rounded-2xl p-6 shadow-2xl text-[#DAE1EE]">
        {mode === 'soft' ? (
          <div>
            <div className="w-12 h-12 rounded-full bg-[#566680]/20 border border-[#566680]/40 flex items-center justify-center mb-4 text-[#8E9CB7]">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 id="lock-modal-title" className="text-xl font-bold text-[#DAE1EE] mb-2">
              Leaving Focus Session?
            </h2>
            <p className="text-sm text-[#B4C0D5] mb-5 leading-relaxed">
              Intentional pause delay active. Take a conscious breath. If you need to stop your session early, the exit confirmation will unlock in:
            </p>

            <div className="flex items-center justify-center py-4 bg-[#10161A] rounded-xl border border-[#253340] mb-6">
              <span className="text-4xl font-extrabold text-[#8E9CB7] tracking-wider">
                {countdown > 0 ? `${countdown}s` : 'Ready'}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onCancelExit}
                className="flex-1 py-3 px-4 rounded-xl bg-[#8E9CB7] hover:bg-[#B4C0D5] text-[#10161A] font-semibold transition-colors flex items-center justify-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Return to Focus
              </button>
              <button
                type="button"
                disabled={countdown > 0}
                onClick={onConfirmExit}
                className={`py-3 px-4 rounded-xl font-medium border text-sm transition-colors ${
                  countdown > 0
                    ? 'border-[#253340] text-[#566680] cursor-not-allowed'
                    : 'border-red-400/40 text-red-300 hover:bg-red-900/20'
                }`}
              >
                End Session
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="w-12 h-12 rounded-full bg-red-950/40 border border-red-500/40 flex items-center justify-center mb-4 text-red-400">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h2 id="lock-modal-title" className="text-xl font-bold text-[#DAE1EE] mb-2">
              Strict Focus Mode Active
            </h2>
            <div className="bg-[#10161A] border border-[#253340] rounded-xl p-3 mb-4 text-xs text-[#B4C0D5] space-y-2 leading-relaxed">
              <div className="flex items-center gap-1.5 text-[#8E9CB7] font-semibold">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Android Architecture Disclosure</span>
              </div>
              <p>
                In native Android, strict blocking is implemented via <code>Activity.startLockTask()</code> with Device Owner or Whitelisted Kiosk provisioning. On general user devices, ordinary apps cannot prevent system gesture navigation without proper Knox or MDM permissions.
              </p>
              <p>
                To exit this session simulation, enter your emergency pass-code (default: <code>1234</code>).
              </p>
            </div>

            <label htmlFor="strict-pin-input" className="block text-xs text-[#B4C0D5] mb-1 font-medium">
              Emergency Exit PIN
            </label>
            <div className="relative mb-3">
              <input
                id="strict-pin-input"
                type="password"
                maxLength={8}
                value={enteredPin}
                onChange={(e) => {
                  setEnteredPin(e.target.value);
                  setPinError('');
                }}
                placeholder="Enter 4-digit PIN (default 1234)"
                className="w-full bg-[#10161A] border border-[#253340] rounded-xl py-2.5 px-4 text-[#DAE1EE] placeholder-[#566680] focus:outline-none focus:border-[#8E9CB7]"
              />
              <KeyRound className="absolute right-3.5 top-3 w-4 h-4 text-[#566680]" />
            </div>

            {pinError && <p className="text-xs text-red-400 mb-4">{pinError}</p>}

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onCancelExit}
                className="flex-1 py-2.5 px-4 rounded-xl bg-[#566680] hover:bg-[#8E9CB7] text-[#DAE1EE] font-semibold transition-colors flex items-center justify-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Resume Focus
              </button>
              <button
                type="button"
                onClick={handleVerifyPin}
                className="py-2.5 px-4 rounded-xl bg-red-800/80 hover:bg-red-700 text-white font-semibold transition-colors"
              >
                Emergency Exit
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
