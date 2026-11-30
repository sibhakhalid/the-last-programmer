import { useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Layers,
  Lock,
  Play,
  RotateCcw,
  Settings,
  Users,
} from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { GAME_IDENTITY } from '../../config/brandTokens';
import { getLevelFromXp } from '../../config/progressionConfig';
import { STORY_CHAPTERS } from '../../config/storyChapters';
import type { TranslationPack } from '../../i18n/translations';
import type { MainMenuSubView, SavedGameState } from '../../types/game';
import { GameLogoLockup } from '../brand/BrandLogoMark';
import { PWAInstallButton } from '../pwa/PWAInstallControls';

interface MainMenuScreenProps {
  t: TranslationPack;
  saveState: SavedGameState;
  onNewGame: () => void;
  onContinueGame: () => void;
  onDeployChapter: (chapterId: number) => void;
  onOpenProfile: () => void;
  onOpenSettings: () => void;
  onOpenHowToPlay: () => void;
  onReplayIntro: () => void;
}

export function MainMenuScreen({
  t,
  saveState,
  onNewGame,
  onContinueGame,
  onDeployChapter,
  onOpenProfile,
  onOpenSettings,
  onOpenHowToPlay,
  onReplayIntro,
}: MainMenuScreenProps) {
  const [subView, setSubView] = useState<MainMenuSubView>('home');

  const canContinue = saveState.hasActiveSave;
  const levelInfo = getLevelFromXp(saveState.xp);

  return (
    <div className="relative z-10 flex min-h-[100dvh] flex-col justify-between px-5 py-6 sm:px-10 sm:py-8">
      {/* Directional gradient backing so the live 3D city remains legible on the right */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 left-0 z-0 w-full bg-gradient-to-r from-[#07080A]/96 via-[#07080A]/78 to-transparent lg:w-[68%]"
      />

      {/* Minimal Top Bar */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
        <span className="font-mono-tech text-xs tracking-[0.16em] text-[#9CA5B4] uppercase">
          {GAME_IDENTITY.genre}
        </span>

        <div className="flex items-center gap-2">
          <PWAInstallButton compact />
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onReplayIntro();
            }}
            className="min-h-[38px] inline-flex items-center gap-2 border border-[#282E38] bg-[#0B0D12]/90 px-3 py-1.5 text-xs font-medium text-[#9CA5B4] transition-colors hover:border-[#EA7338] hover:text-[#DCE2EC] whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#D95D24]" aria-hidden="true" />
            {t.menu.replayIntro}
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="relative z-10 mx-auto my-auto w-full max-w-6xl py-6">
        <GameLogoLockup compact />

        {subView === 'home' && (
          <div className="mt-8 grid gap-8 lg:grid-cols-[340px_1fr] lg:items-end">
            <nav aria-label="Main menu" className="flex flex-col gap-2.5">
              {canContinue && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlockAndStartMusic();
                    soundEngine.playUiClick();
                    onContinueGame();
                  }}
                  className="min-h-[50px] flex items-center justify-between bg-[#D95D24] px-4 py-3 text-left text-[#07080A] transition-colors hover:bg-[#EA7338]"
                >
                  <span className="inline-flex items-center gap-2.5 font-display text-sm font-bold tracking-wider uppercase">
                    <Play className="h-4 w-4" aria-hidden="true" />
                    {t.menu.continueGame}
                  </span>
                  <span className="font-mono-tech text-[11px] font-bold">
                    Level {String(saveState.currentChapter).padStart(2, '0')} · Rank{' '}
                    {levelInfo.level}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  soundEngine.unlockAndStartMusic();
                  soundEngine.playUiClick();
                  onNewGame();
                }}
                className={`min-h-[48px] flex items-center justify-between px-4 py-3 text-left transition-colors ${
                  canContinue
                    ? 'border border-[#2C3340] bg-[#0B0D12]/92 text-[#F4F6F9] hover:border-[#EA7338]'
                    : 'bg-[#D95D24] text-[#07080A] hover:bg-[#EA7338]'
                }`}
              >
                <span className="inline-flex items-center gap-2.5 font-display text-sm font-bold tracking-wider uppercase">
                  <Play
                    className={`h-4 w-4 ${canContinue ? 'text-[#EA7338]' : ''}`}
                    aria-hidden="true"
                  />
                  {canContinue ? t.menu.newGame : 'Start Mission'}
                </span>
                <span className="font-mono-tech text-[11px] font-semibold">Level 01</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.unlockAndStartMusic();
                  soundEngine.playUiClick();
                  setSubView('chapters');
                }}
                className="min-h-[44px] flex items-center justify-between border border-[#282E38] bg-[#0B0D12]/90 px-4 py-2.5 text-sm font-medium text-[#DCE2EC] transition-colors hover:border-[#EA7338] hover:text-white"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Layers className="h-4 w-4 text-[#EA7338]" aria-hidden="true" />
                  Adventure Zones
                </span>
                <span className="font-mono-tech text-[11px] text-[#9CA5B4]">
                  {saveState.completedChapters.length}/{STORY_CHAPTERS.length} Restored
                </span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlockAndStartMusic();
                    soundEngine.playUiClick();
                    onOpenHowToPlay();
                  }}
                  className="min-h-[44px] flex items-center justify-center gap-2 border border-[#282E38] bg-[#0B0D12]/90 px-3 py-2.5 text-xs font-medium text-[#DCE2EC] transition-colors hover:border-[#EA7338] hover:text-white whitespace-nowrap"
                >
                  <BookOpen className="h-3.5 w-3.5 text-[#9CA5B4]" aria-hidden="true" />
                  {t.menu.howToPlay}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlockAndStartMusic();
                    soundEngine.playUiClick();
                    onOpenSettings();
                  }}
                  className="min-h-[44px] flex items-center justify-center gap-2 border border-[#282E38] bg-[#0B0D12]/90 px-3 py-2.5 text-xs font-medium text-[#DCE2EC] transition-colors hover:border-[#EA7338] hover:text-white whitespace-nowrap"
                >
                  <Settings className="h-3.5 w-3.5 text-[#9CA5B4]" aria-hidden="true" />
                  {t.menu.settings}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlockAndStartMusic();
                    soundEngine.playUiClick();
                    onOpenProfile();
                  }}
                  className="min-h-[42px] flex items-center justify-center gap-2 border border-[#232934] bg-[#0B0D12]/80 px-3 py-2 text-xs font-medium text-[#B8C0CE] transition-colors hover:border-[#EA7338] hover:text-white whitespace-nowrap"
                >
                  <Award className="h-3.5 w-3.5 text-[#EA7338]" aria-hidden="true" />
                  Progress &amp; XP
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlockAndStartMusic();
                    soundEngine.playUiClick();
                    setSubView('credits');
                  }}
                  className="min-h-[42px] flex items-center justify-center gap-2 border border-[#232934] bg-[#0B0D12]/80 px-3 py-2 text-xs font-medium text-[#B8C0CE] transition-colors hover:border-[#EA7338] hover:text-white whitespace-nowrap"
                >
                  <Users className="h-3.5 w-3.5 text-[#9CA5B4]" aria-hidden="true" />
                  {t.menu.credits}
                </button>
              </div>

              <PWAInstallButton />
            </nav>

            <div className="hidden lg:block max-w-md space-y-2 border-l-2 border-[#D95D24] pl-4">
              <p className="font-mono-tech text-[11px] tracking-[0.14em] text-[#EA7338] uppercase">
                Year 2095 · Sector 01
              </p>
              <p className="text-sm leading-relaxed text-[#B4BDCC]">
                Explore the ruined city, survive hostile ambushes, and write Python to physically
                repair towers, drop laser barriers, and bring Sector 01 back online.
              </p>
            </div>
          </div>
        )}

        {subView === 'chapters' && (
          <div className="mt-6 max-w-4xl border border-[#282E38] bg-[#0B0D12]/96 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4 border-b border-[#1D222B] pb-4">
              <div>
                <h2 className="font-display text-xl font-bold tracking-wide text-[#F4F6F9]">
                  Select Sector Zone
                </h2>
                <p className="mt-1 text-xs text-[#9CA5B4]">
                  Restore each damaged zone encounter to unlock deeper areas and advanced Python skills.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setSubView('home');
                }}
                className="min-h-[40px] inline-flex items-center gap-1.5 border border-[#282E38] bg-[#13171E] px-3 py-1.5 text-xs font-medium text-[#DCE2EC] hover:border-[#EA7338]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                {t.menu.backToMenu}
              </button>
            </div>

            <div className="mt-4 grid max-h-[55vh] gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
              {STORY_CHAPTERS.map((ch) => {
                const unlocked = saveState.unlockedChapters.includes(ch.id);
                const completed = saveState.completedChapters.includes(ch.id);

                return (
                  <div
                    key={ch.id}
                    className={`flex flex-col justify-between gap-3 border p-4 ${
                      completed
                        ? 'border-[#2E625D] bg-[#0D1717]'
                        : unlocked
                          ? 'border-[#D95D24]/70 bg-[#141111]'
                          : 'border-[#1E232D] bg-[#0E1117] opacity-70'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tech text-[10px] tracking-wider text-[#EA7338] uppercase">
                          Level {String(ch.id).padStart(2, '0')} · {ch.locationLabel}
                        </span>
                        {completed && (
                          <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-[#3BB2A8]">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            {t.chapters.completedLabel}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1 font-display text-sm font-bold text-[#F4F6F9]">
                        {ch.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#A8B2C2]">{ch.summary}</p>
                    </div>

                    <div className="flex items-center justify-between border-t border-[#1D222B] pt-2.5">
                      <span className="font-mono-tech text-[10px] text-[#8E98A8]">
                        +{ch.xpReward} XP
                      </span>

                      {unlocked ? (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.unlockAndStartMusic();
                            soundEngine.playUiClick();
                            onDeployChapter(ch.id);
                          }}
                          className="min-h-[38px] bg-[#D95D24] px-3.5 py-1.5 text-xs font-bold text-[#07080A] hover:bg-[#EA7338]"
                        >
                          {completed ? t.chapters.replayChapter : 'Start Level'}
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#7D8694]">
                          <Lock className="h-3 w-3" aria-hidden="true" />
                          {t.chapters.lockedLabel}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {subView === 'credits' && (
          <div className="mt-7 max-w-2xl border border-[#282E38] bg-[#0B0D12]/95 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4 border-b border-[#1D222B] pb-4">
              <div>
                <h2 className="font-display text-xl font-bold tracking-wide text-[#F4F6F9]">
                  {t.credits.title}
                </h2>
                <p className="mt-1 text-xs text-[#9CA5B4]">{t.credits.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setSubView('home');
                }}
                className="min-h-[40px] inline-flex items-center gap-1.5 border border-[#282E38] bg-[#13171E] px-3 py-1.5 text-xs font-medium text-[#DCE2EC] hover:border-[#EA7338]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                {t.menu.backToMenu}
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="flex flex-col justify-between gap-1 border-b border-[#1A1F27] pb-2.5 sm:flex-row">
                <span className="text-[#9CA5B4]">{t.credits.roleGameDesign}</span>
                <span className="font-medium text-[#DCE2EC]">THE LAST PROGRAMMER Team</span>
              </div>
              <div className="flex flex-col justify-between gap-1 border-b border-[#1A1F27] pb-2.5 sm:flex-row">
                <span className="text-[#9CA5B4]">{t.credits.roleEngine}</span>
                <span className="font-medium text-[#DCE2EC]">Three.js · React Three Fiber</span>
              </div>
              <div className="flex flex-col justify-between gap-1 border-b border-[#1A1F27] pb-2.5 sm:flex-row">
                <span className="text-[#9CA5B4]">{t.credits.rolePython}</span>
                <span className="font-medium text-[#DCE2EC]">Pyodide CPython + CodeMirror 6</span>
              </div>
              <div className="flex flex-col justify-between gap-1 border-b border-[#1A1F27] pb-2.5 sm:flex-row">
                <span className="text-[#9CA5B4]">{t.credits.roleAudio}</span>
                <span className="font-medium text-[#DCE2EC]">Web Audio API Synth</span>
              </div>
              <div className="flex flex-col justify-between gap-1 sm:flex-row">
                <span className="text-[#9CA5B4]">{t.credits.roleAssets}</span>
                <span className="font-medium text-[#DCE2EC]">Kenney · Quaternius · Poly Pizza</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Clean Minimal Footer */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between border-t border-[#1D222B] pt-3.5 text-xs text-[#8E98A8]">
        <span>{GAME_IDENTITY.tagline}</span>
        <span className="font-mono-tech text-[11px]">Sector 01 · Real Python</span>
      </div>
    </div>
  );
}
