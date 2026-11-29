import { X } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import type { TranslationPack } from '../../i18n/translations';

interface HowToPlayPanelProps {
  t: TranslationPack;
  onClose: () => void;
}

export function HowToPlayPanel({ t, onClose }: HowToPlayPanelProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="howto-title"
      data-hud-control="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050608]/85 p-4 overflow-y-auto"
    >
      <div className="w-full max-w-2xl border border-[#2C3340] bg-[#0B0D12] p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4 border-b border-[#1D222B] pb-4">
          <div>
            <h2
              id="howto-title"
              className="font-display text-2xl font-bold tracking-wide text-[#F4F6F9]"
            >
              {t.howto.title}
            </h2>
            <p className="mt-1 text-xs text-[#9CA5B4]">{t.howto.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onClose();
            }}
            aria-label={t.settings.close}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center border border-[#282E38] bg-[#13171E] text-[#9CA5B4] hover:border-[#EA7338] hover:text-[#DCE2EC]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div className="border border-[#1F2530] bg-[#101319] p-4">
            <h3 className="font-display text-sm font-semibold tracking-wider text-[#EA7338]">
              {t.howto.desktopHeading}
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-[#C6CEDB]">
              <li className="flex justify-between gap-2">
                <span>Move</span>
                <span className="font-mono-tech text-[#DCE2EC]">WASD / Arrows</span>
              </li>
              <li className="flex justify-between gap-2">
                <span>Sprint</span>
                <span className="font-mono-tech text-[#DCE2EC]">Hold Shift</span>
              </li>
              <li className="flex justify-between gap-2">
                <span>Jump</span>
                <span className="font-mono-tech text-[#DCE2EC]">Space</span>
              </li>
              <li className="flex justify-between gap-2">
                <span>Activate Crystal / Talk</span>
                <span className="font-mono-tech text-[#DCE2EC]">Click / E</span>
              </li>
              <li className="flex justify-between gap-2">
                <span>Aim / Fire (Ch.2+)</span>
                <span className="font-mono-tech text-[#DCE2EC]">RMB (or V) / F or LMB</span>
              </li>
              <li className="flex justify-between gap-2">
                <span>Reload / Dodge Roll (Ch.2+)</span>
                <span className="font-mono-tech text-[#DCE2EC]">R / C (or Ctrl)</span>
              </li>
              <li className="flex justify-between gap-2">
                <span>Inventory / Mission Log</span>
                <span className="font-mono-tech text-[#DCE2EC]">I / M</span>
              </li>
              <li className="flex justify-between gap-2">
                <span>Smooth Camera / Zoom</span>
                <span className="font-mono-tech text-[#DCE2EC]">Mouse Move / Scroll</span>
              </li>
              <li className="flex justify-between gap-2">
                <span>Pause</span>
                <span className="font-mono-tech text-[#DCE2EC]">Esc</span>
              </li>
            </ul>
          </div>

          <div className="border border-[#1F2530] bg-[#101319] p-4">
            <h3 className="font-display text-sm font-semibold tracking-wider text-[#EA7338]">
              {t.howto.touchHeading}
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-[#C6CEDB]">
              <li className="flex justify-between gap-2">
                <span>Move</span>
                <span className="font-mono-tech text-[#DCE2EC]">Left Joystick</span>
              </li>
              <li className="flex justify-between gap-2">
                <span>Combat (Ch.2+)</span>
                <span className="font-mono-tech text-[#DCE2EC]">FIRE / AIM / DODGE</span>
              </li>
              <li className="flex justify-between gap-2">
                <span>Sprint</span>
                <span className="font-mono-tech text-[#DCE2EC]">Hold RUN</span>
              </li>
              <li className="flex justify-between gap-2">
                <span>Jump / Interact</span>
                <span className="font-mono-tech text-[#DCE2EC]">JUMP / USE</span>
              </li>
              <li className="flex justify-between gap-2">
                <span>Camera Look</span>
                <span className="font-mono-tech text-[#DCE2EC]">1-Finger Drag</span>
              </li>
              <li className="flex justify-between gap-2">
                <span>Camera Zoom</span>
                <span className="font-mono-tech text-[#DCE2EC]">2-Finger Pinch</span>
              </li>
              <li className="flex justify-between gap-2">
                <span>Inventory / Pause</span>
                <span className="font-mono-tech text-[#DCE2EC]">Top HUD Bar</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-4 border border-[#1F2530] bg-[#101319] p-4">
          <h3 className="font-display text-sm font-semibold tracking-wider text-[#DCE2EC]">
            {t.howto.missionHeading}
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[#9CA5B4]">{t.howto.missionBody}</p>
        </div>

        <div className="mt-5 flex justify-end border-t border-[#1D222B] pt-4">
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onClose();
            }}
            className="min-h-[44px] bg-[#D95D24] px-6 py-2 text-xs font-semibold text-[#07080A] hover:bg-[#EA7338]"
          >
            {t.settings.close}
          </button>
        </div>
      </div>
    </div>
  );
}
