import { ClipboardList, Navigation, Package, Pause, RotateCcw, Sparkles } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import type { ViewportMetrics } from '../../hooks/useCrossDeviceInput';
import type { TranslationPack } from '../../i18n/translations';
import type { CombatSnapshot } from '../../types/combat';
import type { GameNotification } from '../../types/game';
import type { PlayerStateSnapshot, WorldControlMode } from '../../types/player';
import { CombatHUD } from './CombatHUD';
import { MiniMap } from './MiniMap';
import { NotificationStack } from './NotificationStack';

export interface NearbyInteractionInfo {
  id: string;
  label: string;
  kind?: 'crystal' | 'npc' | 'clue' | 'supply';
}

interface WorldHUDProps {
  t: TranslationPack;
  controlMode: WorldControlMode;
  playerState: PlayerStateSnapshot;
  combatState: CombatSnapshot;
  health: number;
  currentChapterId: number;
  activeChapterTitle: string;
  activeLocationLabel: string;
  activeTargetPos: [number, number, number] | null;
  completedChapters: number[];
  collectedClueIds: string[];
  collectedBonusIds: string[];
  nearbyInteraction: NearbyInteractionInfo | null;
  onTriggerNearbyInteract: () => void;
  notifications: GameNotification[];
  onResetCameraOrSpawn: () => void;
  onOpenInventory: () => void;
  onOpenMissionLog: () => void;
  onOpenPause: () => void;
  showTouchControls: boolean;
  viewport: ViewportMetrics;
}

export function WorldHUD({
  t,
  controlMode,
  playerState,
  combatState,
  health,
  currentChapterId,
  activeChapterTitle,
  activeLocationLabel,
  activeTargetPos,
  completedChapters,
  collectedClueIds,
  collectedBonusIds,
  nearbyInteraction,
  onTriggerNearbyInteract,
  notifications,
  onResetCameraOrSpawn,
  onOpenInventory,
  onOpenMissionLog,
  onOpenPause,
  showTouchControls,
  viewport,
}: WorldHUDProps) {
  const compactLandscape = viewport.isCompactHeight && viewport.isLandscape;
  const miniMapSize = compactLandscape ? 72 : viewport.width < 640 ? 84 : 108;

  // Compute screen-relative angle to active Data Crystal for the top Waypoint Compass
  let distanceMeters: number | null = null;
  let arrowDeg = 0;
  if (activeTargetPos) {
    const dx = activeTargetPos[0] - playerState.posX;
    const dz = activeTargetPos[2] - playerState.posZ;
    distanceMeters = Math.round(Math.hypot(dx, dz));
    const worldAngle = Math.atan2(dx, -dz);
    const relativeRad = worldAngle + playerState.cameraYaw;
    arrowDeg = (relativeRad * 180) / Math.PI;
  }

  return (
    <>
      <NotificationStack notifications={notifications} />

      {/* Clean Top Game HUD */}
      <div
        className={`pointer-events-none fixed inset-x-0 top-0 z-30 flex items-start justify-between gap-2 safe-x ${
          compactLandscape ? 'py-2' : 'safe-top pb-2'
        }`}
      >
        {/* Top-Left: Pause + Inventory + Mission Log + Health/Energy */}
        <div className="flex flex-col items-start gap-2">
          <div
            data-hud-control="true"
            className="pointer-events-auto flex items-center gap-0.5 border border-[#282E38] bg-[#0A0C10]/92 p-1"
          >
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onOpenPause();
              }}
              aria-label={t.hud.pause}
              className="min-h-[36px] inline-flex items-center gap-1.5 px-2.5 text-xs font-medium text-[#DCE2EC] transition-colors hover:bg-[#161B23] hover:text-[#EA7338] whitespace-nowrap"
            >
              <Pause className="h-3.5 w-3.5 text-[#D95D24]" aria-hidden="true" />
              <span>{t.hud.pause}</span>
            </button>

            <span className="h-4 w-px bg-[#282E38]" aria-hidden="true" />

            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onOpenInventory();
              }}
              aria-label={t.hud.inventory}
              className="min-h-[36px] inline-flex items-center gap-1.5 px-2.5 text-xs font-medium text-[#DCE2EC] transition-colors hover:bg-[#161B23] hover:text-[#EA7338] whitespace-nowrap"
            >
              <Package className="h-3.5 w-3.5 text-[#9CA5B4]" aria-hidden="true" />
              <span>{t.hud.inventory}</span>
            </button>

            <span className="h-4 w-px bg-[#282E38]" aria-hidden="true" />

            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onOpenMissionLog();
              }}
              aria-label={t.hud.missionLog}
              className="min-h-[36px] inline-flex items-center gap-1.5 px-2.5 text-xs font-medium text-[#DCE2EC] transition-colors hover:bg-[#161B23] hover:text-[#EA7338] whitespace-nowrap"
            >
              <ClipboardList className="h-3.5 w-3.5 text-[#EA7338]" aria-hidden="true" />
              <span>{t.hud.missionLog}</span>
            </button>
          </div>

          {controlMode === 'play' && (
            <div className="pointer-events-none w-[195px] sm:w-[235px] border border-[#282E38] bg-[#0A0C10]/88 px-2.5 py-2">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <div className="flex items-center justify-between text-[10px] text-[#9CA5B4]">
                    <span>{t.hud.health}</span>
                    <span
                      className={`font-mono-tech ${
                        health <= 25 ? 'text-[#EF4444]' : 'text-[#DCE2EC]'
                      }`}
                    >
                      {Math.round(health)}/{combatState.health.maxHealth}
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 w-full bg-[#191E26]">
                    <div
                      className={`h-full transition-[width] duration-150 ${
                        health <= 25 ? 'bg-[#EF4444]' : 'bg-[#DCE2EC]'
                      }`}
                      style={{
                        width: `${Math.max(
                          0,
                          Math.min(100, (health / Math.max(1, combatState.health.maxHealth)) * 100),
                        )}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-[10px] text-[#9CA5B4]">
                    <span>{t.hud.energy}</span>
                    <span className="font-mono-tech text-[#EA7338]">
                      {Math.round(playerState.energy)}
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 w-full bg-[#191E26]">
                    <div
                      className="h-full bg-[#D95D24] transition-[width] duration-75"
                      style={{ width: `${Math.max(0, Math.min(100, playerState.energy))}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Top-Center: Clear Level & Crystal Waypoint Compass (click for Mission Log) */}
        {controlMode === 'play' && (
          <button
            type="button"
            data-hud-control="true"
            onClick={() => {
              soundEngine.playUiClick();
              onOpenMissionLog();
            }}
            className="hidden md:flex pointer-events-auto max-w-md flex-col items-center border border-[#2A313D] bg-[#0A0C10]/92 px-4 py-2 text-center transition-colors hover:border-[#EA7338]"
          >
            <div className="flex items-center gap-2 font-mono-tech text-[10px] tracking-[0.14em] text-[#EA7338] uppercase">
              <span>
                Level 0{currentChapterId}/06 · {activeLocationLabel}
              </span>
              {distanceMeters !== null && (
                <span className="inline-flex items-center gap-1 border border-[#2D3644] bg-[#11151C] px-1.5 py-0.5 text-[#F4F6F9]">
                  <Navigation
                    className="h-2.5 w-2.5 text-[#EA7338]"
                    style={{ transform: `rotate(${arrowDeg}deg)` }}
                    aria-hidden="true"
                  />
                  {distanceMeters}m
                </span>
              )}
              {combatState.weapon.unlocked && combatState.activeEnemyCount > 0 && (
                <span className="border border-[#5A2020] bg-[#1F0B0C] px-1.5 py-0.5 text-[#FCA5A5]">
                  {combatState.activeEnemyCount} Hostile
                </span>
              )}
            </div>
            <p className="mt-0.5 font-display text-xs font-bold text-[#F4F6F9]">
              {completedChapters.includes(6)
                ? t.hud.allObjectivesDone
                : currentChapterId === 1 && completedChapters.length === 0
                  ? `${activeChapterTitle} — Walk to glowing Crystal (Click / E)`
                  : `${activeChapterTitle} — Follow beam to glowing Crystal`}
            </p>
          </button>
        )}

        {/* Top-Right: Compact MiniMap + Reset */}
        <div className="flex flex-col items-end gap-1.5">
          {controlMode === 'play' ? (
            <MiniMap
              playerX={playerState.posX}
              playerZ={playerState.posZ}
              playerYaw={playerState.yaw}
              currentChapterId={currentChapterId}
              completedChapters={completedChapters}
              collectedClueIds={collectedClueIds}
              collectedBonusIds={collectedBonusIds}
              sizePx={miniMapSize}
            />
          ) : (
            <button
              type="button"
              data-hud-control="true"
              onClick={() => {
                soundEngine.playUiClick();
                onResetCameraOrSpawn();
              }}
              className="pointer-events-auto min-h-[36px] inline-flex items-center gap-1.5 border border-[#282E38] bg-[#0A0C10]/92 px-3 py-1 text-xs font-medium text-[#DCE2EC] hover:border-[#D95D24]"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#D95D24]" aria-hidden="true" />
              <span>{t.hud.resetView}</span>
            </button>
          )}

          {/* Mobile compact objective distance pill */}
          {controlMode === 'play' && distanceMeters !== null && (
            <div className="md:hidden pointer-events-none flex items-center gap-1.5 border border-[#282E38] bg-[#0A0C10]/90 px-2 py-1 font-mono-tech text-[10px] text-[#F4F6F9]">
              <Navigation
                className="h-3 w-3 text-[#EA7338]"
                style={{ transform: `rotate(${arrowDeg}deg)` }}
                aria-hidden="true"
              />
              <span>
                L0{currentChapterId} · {distanceMeters}m
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Sleek Centered Proximity Interaction Prompt */}
      {controlMode === 'play' && nearbyInteraction && (
        <div
          data-hud-control="true"
          className="pointer-events-auto fixed left-1/2 z-20 -translate-x-1/2"
          style={{
            bottom: showTouchControls
              ? 'max(6.2rem, calc(env(safe-area-inset-bottom) + 5.5rem))'
              : 'max(2.2rem, calc(env(safe-area-inset-bottom) + 1.5rem))',
          }}
        >
          <button
            type="button"
            onClick={onTriggerNearbyInteract}
            className="min-h-[46px] flex items-center gap-3 border border-[#EA7338] bg-[#0A0C10]/96 px-4 py-2 text-left shadow-xl transition-colors hover:bg-[#191310]"
          >
            <span className="inline-flex items-center gap-1 bg-[#D95D24] px-2.5 py-0.5 font-mono-tech text-[11px] font-bold text-[#07080A] whitespace-nowrap">
              {nearbyInteraction.kind === 'crystal' && (
                <Sparkles className="h-3 w-3" aria-hidden="true" />
              )}
              {showTouchControls
                ? t.hud.pressInteractTouch
                : nearbyInteraction.kind === 'crystal'
                  ? 'CLICK / E'
                  : t.hud.pressInteractDesktop}
            </span>
            <span className="font-display text-xs sm:text-sm font-semibold text-[#F4F6F9] whitespace-nowrap">
              {nearbyInteraction.label}
            </span>
          </button>
        </div>
      )}

      {controlMode === 'play' && (
        <CombatHUD combat={combatState} showTouchControls={showTouchControls} viewport={viewport} />
      )}
    </>
  );
}
