import {
  Award,
  BookOpen,
  ClipboardList,
  Eye,
  Home,
  Package,
  Play,
  RotateCcw,
  Settings,
} from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { ATMOSPHERE_CONFIGS } from '../../config/worldConfig';
import type { TranslationPack } from '../../i18n/translations';
import type { InputDevicePreference, WorldControlMode } from '../../types/player';
import type { AtmosphereMode } from '../../types/world';

interface PauseMenuModalProps {
  open: boolean;
  t: TranslationPack;
  controlMode: WorldControlMode;
  inputPreference: InputDevicePreference;
  atmosphereMode: AtmosphereMode;
  onResume: () => void;
  onToggleControlMode: () => void;
  onOpenInventory: () => void;
  onOpenMissionLog: () => void;
  onOpenProfile: () => void;
  onOpenSettings: () => void;
  onOpenHowToPlay: () => void;
  onResetPosition: () => void;
  onChangeInputPreference: (pref: InputDevicePreference) => void;
  onSelectAtmosphere: (mode: AtmosphereMode) => void;
  onExitToTitle: () => void;
}

export function PauseMenuModal({
  open,
  t,
  controlMode,
  inputPreference,
  atmosphereMode,
  onResume,
  onToggleControlMode,
  onOpenInventory,
  onOpenMissionLog,
  onOpenProfile,
  onOpenSettings,
  onOpenHowToPlay,
  onResetPosition,
  onChangeInputPreference,
  onSelectAtmosphere,
  onExitToTitle,
}: PauseMenuModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-menu-heading"
      data-hud-control="true"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#050608]/84 p-4 overflow-y-auto"
    >
      <div className="w-full max-w-lg border border-[#2A313D] bg-[#0B0D12] p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4 border-b border-[#1D222B] pb-4">
          <div>
            <p className="font-mono-tech text-xs tracking-[0.14em] text-[#EA7338]">
              {t.pause.eyebrow}
            </p>
            <h2
              id="pause-menu-heading"
              className="mt-1 font-display text-2xl font-bold tracking-wide text-[#F4F6F9]"
            >
              {t.pause.title}
            </h2>
          </div>
          <span className="font-mono-tech text-xs text-[#7E8796]">ESC</span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onResume();
            }}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 bg-[#D95D24] px-4 py-2.5 text-sm font-semibold text-[#07080A] transition-colors hover:bg-[#EA7338] whitespace-nowrap"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            {t.pause.resume}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onOpenMissionLog();
            }}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 border border-[#2A313D] bg-[#13171E] px-4 py-2.5 text-sm font-medium text-[#DCE2EC] transition-colors hover:border-[#D95D24] whitespace-nowrap"
          >
            <ClipboardList className="h-4 w-4 text-[#EA7338]" aria-hidden="true" />
            {t.pause.missionLog}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onOpenInventory();
            }}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 border border-[#2A313D] bg-[#13171E] px-4 py-2.5 text-sm font-medium text-[#DCE2EC] transition-colors hover:border-[#D95D24] whitespace-nowrap"
          >
            <Package className="h-4 w-4 text-[#D95D24]" aria-hidden="true" />
            {t.pause.inventory}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onOpenProfile();
            }}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 border border-[#2A313D] bg-[#13171E] px-4 py-2.5 text-sm font-medium text-[#DCE2EC] transition-colors hover:border-[#D95D24] whitespace-nowrap"
          >
            <Award className="h-4 w-4 text-[#EA7338]" aria-hidden="true" />
            {t.pause.profile}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onOpenSettings();
            }}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 border border-[#2A313D] bg-[#13171E] px-4 py-2.5 text-sm font-medium text-[#DCE2EC] transition-colors hover:border-[#D95D24] whitespace-nowrap"
          >
            <Settings className="h-4 w-4 text-[#9CA5B4]" aria-hidden="true" />
            {t.pause.settings}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onOpenHowToPlay();
            }}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 border border-[#2A313D] bg-[#13171E] px-4 py-2.5 text-sm font-medium text-[#DCE2EC] transition-colors hover:border-[#D95D24] whitespace-nowrap"
          >
            <BookOpen className="h-4 w-4 text-[#9CA5B4]" aria-hidden="true" />
            {t.pause.howToPlay}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onToggleControlMode();
              onResume();
            }}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 border border-[#2A313D] bg-[#13171E] px-4 py-2.5 text-sm font-medium text-[#DCE2EC] transition-colors hover:border-[#D95D24] whitespace-nowrap"
          >
            <Eye className="h-4 w-4 text-[#9CA5B4]" aria-hidden="true" />
            {controlMode === 'play' ? t.hud.freeCamMode : t.hud.playMode}
          </button>
        </div>

        {/* Input Mode */}
        <div className="mt-5 border-t border-[#1D222B] pt-4">
          <p className="text-xs font-medium text-[#9CA5B4]">{t.pause.inputControls}</p>
          <div
            className="mt-2 grid grid-cols-3 gap-1.5"
            role="group"
            aria-label={t.pause.inputControls}
          >
            {(
              [
                { id: 'auto', label: t.pause.autoDetect },
                { id: 'touch', label: t.pause.touchPad },
                { id: 'desktop', label: t.pause.keyboard },
              ] as const
            ).map((opt) => {
              const active = inputPreference === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    onChangeInputPreference(opt.id);
                  }}
                  className={`min-h-[44px] px-2.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#D95D24] text-[#07080A] font-semibold'
                      : 'border border-[#282E38] bg-[#13171E] text-[#9CA5B4] hover:text-[#DCE2EC]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Lighting Preset */}
        <div className="mt-4">
          <p className="text-xs font-medium text-[#9CA5B4]">{t.pause.atmosphere}</p>
          <div
            className="mt-2 grid grid-cols-3 gap-1.5"
            role="group"
            aria-label={t.pause.atmosphere}
          >
            {(Object.keys(ATMOSPHERE_CONFIGS) as AtmosphereMode[]).map((modeKey) => {
              const cfg = ATMOSPHERE_CONFIGS[modeKey];
              const active = modeKey === atmosphereMode;
              return (
                <button
                  key={cfg.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    onSelectAtmosphere(cfg.id);
                  }}
                  className={`min-h-[44px] px-2.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'border border-[#EA7338] bg-[#1E1917] text-[#DCE2EC]'
                      : 'border border-[#282E38] bg-[#13171E] text-[#9CA5B4] hover:text-[#DCE2EC]'
                  }`}
                >
                  {cfg.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-2 border-t border-[#1D222B] pt-4 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onResetPosition();
              onResume();
            }}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 border border-[#2A313D] bg-[#13171E] px-4 py-2 text-xs font-medium text-[#DCE2EC] hover:border-[#EA7338]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#D95D24]" aria-hidden="true" />
            {controlMode === 'play' ? t.pause.resetSpawn : t.pause.resetCamera}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onExitToTitle();
            }}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 border border-[#2A313D] bg-[#13171E] px-4 py-2 text-xs font-medium text-[#9CA5B4] hover:border-[#EA7338] hover:text-[#DCE2EC]"
          >
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
            {t.pause.mainMenu}
          </button>
        </div>
      </div>
    </div>
  );
}
