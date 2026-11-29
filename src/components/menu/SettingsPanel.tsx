import { RotateCcw, X } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import type { TranslationPack } from '../../i18n/translations';
import type { GameSettings, GraphicsQuality, LanguageCode } from '../../types/game';
import { PWAInstallButton } from '../pwa/PWAInstallControls';

interface SettingsPanelProps {
  t: TranslationPack;
  settings: GameSettings;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onResetDefaults: () => void;
  onClose: () => void;
}

export function SettingsPanel({
  t,
  settings,
  onUpdateSettings,
  onResetDefaults,
  onClose,
}: SettingsPanelProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
      data-hud-control="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050608]/85 p-4 overflow-y-auto"
    >
      <div className="w-full max-w-xl border border-[#2C3340] bg-[#0B0D12] p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4 border-b border-[#1D222B] pb-4">
          <div>
            <h2
              id="settings-title"
              className="font-display text-2xl font-bold tracking-wide text-[#F4F6F9]"
            >
              {t.settings.title}
            </h2>
            <p className="mt-1 text-xs text-[#9CA5B4]">{t.settings.subtitle}</p>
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

        <div className="mt-5 space-y-4">
          {/* Music Volume */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <label htmlFor="setting-music" className="font-medium text-[#DCE2EC]">
                {t.settings.musicVolume}
              </label>
              <span className="font-mono-tech text-[#EA7338]">{settings.musicVolume}%</span>
            </div>
            <input
              id="setting-music"
              type="range"
              min={0}
              max={100}
              step={5}
              value={settings.musicVolume}
              onChange={(e) => {
                soundEngine.unlockAndStartMusic();
                onUpdateSettings({ musicVolume: Number(e.target.value) });
              }}
              className="h-2 w-full cursor-pointer accent-[#D95D24]"
            />
          </div>

          {/* Sound Effects Volume */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <label htmlFor="setting-sfx" className="font-medium text-[#DCE2EC]">
                {t.settings.sfxVolume}
              </label>
              <span className="font-mono-tech text-[#EA7338]">{settings.sfxVolume}%</span>
            </div>
            <input
              id="setting-sfx"
              type="range"
              min={0}
              max={100}
              step={5}
              value={settings.sfxVolume}
              onChange={(e) => onUpdateSettings({ sfxVolume: Number(e.target.value) })}
              onMouseUp={() => soundEngine.playUiClick()}
              onTouchEnd={() => soundEngine.playUiClick()}
              className="h-2 w-full cursor-pointer accent-[#D95D24]"
            />
          </div>

          {/* Camera Sensitivity */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <label htmlFor="setting-cam-sens" className="font-medium text-[#DCE2EC]">
                {t.settings.cameraSensitivity}
              </label>
              <span className="font-mono-tech text-[#EA7338]">
                {settings.cameraSensitivity.toFixed(1)}x
              </span>
            </div>
            <input
              id="setting-cam-sens"
              type="range"
              min={0.5}
              max={2.0}
              step={0.1}
              value={settings.cameraSensitivity}
              onChange={(e) => onUpdateSettings({ cameraSensitivity: Number(e.target.value) })}
              className="h-2 w-full cursor-pointer accent-[#D95D24]"
            />
          </div>

          {/* Control Sensitivity */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <label htmlFor="setting-ctrl-sens" className="font-medium text-[#DCE2EC]">
                {t.settings.controlSensitivity}
              </label>
              <span className="font-mono-tech text-[#EA7338]">
                {settings.controlSensitivity.toFixed(1)}x
              </span>
            </div>
            <input
              id="setting-ctrl-sens"
              type="range"
              min={0.5}
              max={1.8}
              step={0.1}
              value={settings.controlSensitivity}
              onChange={(e) => onUpdateSettings({ controlSensitivity: Number(e.target.value) })}
              className="h-2 w-full cursor-pointer accent-[#D95D24]"
            />
          </div>

          {/* Graphics Quality */}
          <div>
            <p className="mb-2 text-xs font-medium text-[#DCE2EC]">{t.settings.graphicsQuality}</p>
            <div
              className="grid grid-cols-3 gap-2"
              role="group"
              aria-label={t.settings.graphicsQuality}
            >
              {(
                [
                  { id: 'low', label: t.settings.qualityLow },
                  { id: 'medium', label: t.settings.qualityMedium },
                  { id: 'high', label: t.settings.qualityHigh },
                ] as { id: GraphicsQuality; label: string }[]
              ).map((opt) => {
                const active = settings.graphicsQuality === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      onUpdateSettings({ graphicsQuality: opt.id });
                    }}
                    className={`min-h-[44px] px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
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

          {/* Language Selection */}
          <div>
            <p className="mb-2 text-xs font-medium text-[#DCE2EC]">{t.settings.language}</p>
            <div className="grid grid-cols-2 gap-2" role="group" aria-label={t.settings.language}>
              {(
                [
                  { code: 'en', label: 'English (EN)' },
                  { code: 'es', label: 'Español (ES)' },
                ] as { code: LanguageCode; label: string }[]
              ).map((lang) => {
                const active = settings.language === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      onUpdateSettings({ language: lang.code });
                    }}
                    className={`min-h-[44px] px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'border border-[#EA7338] bg-[#1E1917] text-[#DCE2EC]'
                        : 'border border-[#282E38] bg-[#13171E] text-[#9CA5B4] hover:text-[#DCE2EC]'
                    }`}
                  >
                    {lang.label}
                  </button>
                );
              })}
            </div>
          </div>

          <PWAInstallButton />
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#1D222B] pt-4">
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onResetDefaults();
            }}
            className="min-h-[44px] inline-flex items-center gap-2 border border-[#282E38] bg-[#13171E] px-4 py-2 text-xs font-medium text-[#9CA5B4] hover:border-[#9CA5B4] hover:text-[#DCE2EC]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {t.settings.resetDefaults}
          </button>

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
