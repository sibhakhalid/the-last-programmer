import { RotateCcw, ShieldAlert } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';

interface PlayerDefeatedModalProps {
  open: boolean;
  respawns: number;
  onRespawn: () => void;
  onReturnMainMenu: () => void;
}

export function PlayerDefeatedModal({
  open,
  respawns,
  onRespawn,
  onReturnMainMenu,
}: PlayerDefeatedModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="player-defeated-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040507]/88 px-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-md border border-[#DC2626]/70 bg-[#0A0C10] p-6 shadow-2xl">
        <div className="flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.2em] text-[#EF4444] uppercase">
          <ShieldAlert className="h-4 w-4" aria-hidden="true" />
          <span>Suit Integrity Critical</span>
        </div>

        <h2
          id="player-defeated-title"
          className="mt-2 font-display text-2xl font-bold tracking-tight text-[#F4F6F9]"
        >
          EXOSUIT OFFLINE
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-[#9CA5B4]">
          Vital telemetry dropped to zero in Sector 01. Your learned Python modules, XP, and mission
          keys remain safely backed up on your Wrist Programmer ROM.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2 border border-[#1E242E] bg-[#0F131A] p-3 font-mono-tech text-xs">
          <div>
            <div className="text-[10px] text-[#7E8796] uppercase">Restore Point</div>
            <div className="mt-0.5 text-[#DCE2EC]">South Boulevard</div>
          </div>
          <div>
            <div className="text-[10px] text-[#7E8796] uppercase">Recoveries</div>
            <div className="mt-0.5 text-[#EA7338]">{respawns}</div>
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playRespawn();
              onRespawn();
            }}
            className="min-h-[44px] flex-1 inline-flex items-center justify-center gap-2 bg-[#D95D24] px-4 py-2.5 font-display text-sm font-bold text-[#07080A] transition-colors hover:bg-[#EA7338]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Respawn at Checkpoint</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onReturnMainMenu();
            }}
            className="min-h-[44px] inline-flex items-center justify-center border border-[#2D3542] bg-[#12161E] px-4 py-2.5 font-display text-xs font-semibold text-[#DCE2EC] transition-colors hover:border-[#9CA5B4]"
          >
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}
