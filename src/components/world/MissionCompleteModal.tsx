import { CheckCircle2, Home, Play, RotateCcw } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { STORY_CHAPTERS } from '../../config/storyChapters';
import type { TranslationPack } from '../../i18n/translations';

interface MissionCompleteModalProps {
  open: boolean;
  t: TranslationPack;
  elapsedSeconds: number;
  chaptersCleared: number;
  totalXp: number;
  onContinueExploring: () => void;
  onReplayMission: () => void;
  onReturnMainMenu: () => void;
}

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function MissionCompleteModal({
  open,
  t,
  elapsedSeconds,
  chaptersCleared,
  totalXp,
  onContinueExploring,
  onReplayMission,
  onReturnMainMenu,
}: MissionCompleteModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mission-complete-title"
      data-hud-control="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050608]/88 p-4 overflow-y-auto"
    >
      <div className="w-full max-w-lg border border-[#D95D24] bg-[#0B0D12] p-6 sm:p-7">
        <div className="flex items-start gap-3 border-b border-[#1D222B] pb-4">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#3BB2A8]" aria-hidden="true" />
          <div>
            <p className="font-mono-tech text-xs tracking-[0.16em] text-[#EA7338] uppercase">
              {t.mission.completeEyebrow}
            </p>
            <h2
              id="mission-complete-title"
              className="mt-1 font-display text-2xl font-bold tracking-wide text-[#F4F6F9]"
            >
              {t.mission.completeTitle}
            </h2>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#B2BAC7]">{t.mission.completeSummary}</p>

        <div className="mt-5 grid grid-cols-3 gap-2 border border-[#1E2430] bg-[#101319] p-3.5 text-center">
          <div>
            <p className="text-[11px] text-[#8E98A8]">{t.mission.timeElapsed}</p>
            <p className="mt-1 font-mono-tech text-base font-semibold text-[#F4F6F9]">
              {formatDuration(elapsedSeconds)}
            </p>
          </div>
          <div className="border-x border-[#1E2430]">
            <p className="text-[11px] text-[#8E98A8]">{t.mission.objectivesCleared}</p>
            <p className="mt-1 font-mono-tech text-base font-semibold text-[#3BB2A8]">
              {chaptersCleared} / {STORY_CHAPTERS.length}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#8E98A8]">Total XP</p>
            <p className="mt-1 font-mono-tech text-base font-semibold text-[#EA7338]">{totalXp}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onContinueExploring();
            }}
            className="min-h-[46px] inline-flex items-center justify-center gap-2 bg-[#D95D24] px-4 py-2.5 text-sm font-semibold text-[#07080A] hover:bg-[#EA7338]"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            {t.mission.continueExploring}
          </button>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onReplayMission();
              }}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 border border-[#282E38] bg-[#13171E] px-4 py-2 text-xs font-medium text-[#DCE2EC] hover:border-[#EA7338]"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#D95D24]" aria-hidden="true" />
              {t.mission.replayMission}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onReturnMainMenu();
              }}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 border border-[#282E38] bg-[#13171E] px-4 py-2 text-xs font-medium text-[#9CA5B4] hover:border-[#EA7338] hover:text-[#DCE2EC]"
            >
              <Home className="h-3.5 w-3.5" aria-hidden="true" />
              {t.mission.returnMenu}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
