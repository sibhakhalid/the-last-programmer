import { AlertOctagon, Compass, RotateCcw } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';

interface MissionFailedModalProps {
  open: boolean;
  missionLabel?: string;
  attemptsUsed: number;
  maxAttempts: number;
  lastError?: string;
  onRetry: () => void;
  onReturnToExploration: () => void;
}

export function MissionFailedModal({
  open,
  missionLabel,
  attemptsUsed,
  maxAttempts,
  lastError,
  onRetry,
  onReturnToExploration,
}: MissionFailedModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mission-failed-title"
      data-hud-control="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040507]/92 p-4 overflow-y-auto"
    >
      <div className="w-full max-w-md border border-[#9E3535] bg-[#0B0D12] p-6 sm:p-7 shadow-2xl">
        <div className="flex items-start gap-3 border-b border-[#2A1A1C] pb-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#9E3535] bg-[#1F0D0F]">
            <AlertOctagon className="h-5 w-5 text-[#F27D7D]" aria-hidden="true" />
          </div>
          <div>
            <p className="font-mono-tech text-[11px] tracking-[0.16em] text-[#F27D7D] uppercase">
              Security Lockout · {attemptsUsed}/{maxAttempts} Strikes
            </p>
            <h2
              id="mission-failed-title"
              className="mt-1 font-display text-2xl font-bold tracking-wide text-[#F4F6F9]"
            >
              Mission Failed
            </h2>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#C4CCD8]">
          {missionLabel
            ? `${missionLabel} locked down after ${maxAttempts} incorrect Python attempts.`
            : `The Data Crystal locked down after ${maxAttempts} incorrect Python attempts.`}
        </p>

        {lastError && (
          <div className="mt-4 border border-[#3B2022] bg-[#140B0D] p-3">
            <p className="font-mono-tech text-[10px] tracking-wider text-[#E08989] uppercase">
              Last Diagnostic
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#E3C1C1] break-words">{lastError}</p>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onRetry();
            }}
            className="min-h-[46px] inline-flex items-center justify-center gap-2 bg-[#D95D24] px-4 py-2.5 text-sm font-bold text-[#07080A] transition-colors hover:bg-[#EA7338]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Retry
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onReturnToExploration();
            }}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 border border-[#2C3340] bg-[#13171E] px-4 py-2 text-xs font-medium text-[#DCE2EC] transition-colors hover:border-[#EA7338]"
          >
            <Compass className="h-4 w-4 text-[#9CA5B4]" aria-hidden="true" />
            Return to Exploration
          </button>
        </div>
      </div>
    </div>
  );
}
