import {
  CheckCircle2,
  Circle,
  ClipboardList,
  Code2,
  Compass,
  Lock,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { getCrystalGiftRewards } from '../../combat/worldActionBridge';
import { getLevelFromXp } from '../../config/progressionConfig';
import { getLessonById } from '../../config/pythonCurriculum';
import {
  getChapterById,
  getNextLessonForChapter,
  ITEM_CATALOG,
  SECTOR01_BONUS_SUPPLIES,
  STORY_CHAPTERS,
} from '../../config/storyChapters';
import type { TranslationPack } from '../../i18n/translations';
import type { SavedGameState } from '../../types/game';

interface MissionLogModalProps {
  open: boolean;
  t: TranslationPack;
  saveState: SavedGameState;
  playerPos: [number, number];
  combatLockedChapters?: number[];
  onHackActiveCrystal?: (chapterId: number) => void;
  onClose: () => void;
}

export function MissionLogModal({
  open,
  t,
  saveState,
  playerPos,
  combatLockedChapters = [],
  onHackActiveCrystal,
  onClose,
}: MissionLogModalProps) {
  if (!open) return null;

  const activeChapter = getChapterById(saveState.currentChapter);
  const currentLessonId = getNextLessonForChapter(activeChapter, saveState.completedPythonLevels);
  const activeLesson = getLessonById(currentLessonId);
  const activeGifts = getCrystalGiftRewards(activeChapter.id, activeLesson.xpReward);
  const rewardItem = ITEM_CATALOG[activeChapter.rewardItemId];
  const levelInfo = getLevelFromXp(saveState.xp);

  const isActiveChapterDone = saveState.completedChapters.includes(activeChapter.id);
  const isClueCollected = saveState.collectedClueIds.includes(activeChapter.clue.id);
  const isCombatLocked = Boolean(
    activeChapter.requiresCombatClear && combatLockedChapters.includes(activeChapter.id),
  );

  const distToCrystal = Math.round(
    Math.hypot(
      playerPos[0] - activeChapter.terminal.position[0],
      playerPos[1] - activeChapter.terminal.position[2],
    ),
  );
  const distToClue = Math.round(
    Math.hypot(
      playerPos[0] - activeChapter.clue.position[0],
      playerPos[1] - activeChapter.clue.position[2],
    ),
  );
  const distToNpc = Math.round(
    Math.hypot(
      playerPos[0] - activeChapter.npc.position[0],
      playerPos[1] - activeChapter.npc.position[2],
    ),
  );

  const campaignPct = Math.round(
    (saveState.completedChapters.length / STORY_CHAPTERS.length) * 100,
  );
  const inCrystalRange = distToCrystal <= 7.5;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mission-log-title"
      data-hud-control="true"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#050608]/86 p-3 sm:p-5 overflow-y-auto"
    >
      <div className="my-auto flex w-full max-w-3xl flex-col border border-[#2C3340] bg-[#0B0D12] shadow-2xl max-h-[92dvh]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#1D222B] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#2D3442] bg-[#13171E]">
              <ClipboardList className="h-5 w-5 text-[#EA7338]" aria-hidden="true" />
            </div>
            <div>
              <p className="font-mono-tech text-[10px] tracking-[0.16em] text-[#EA7338] uppercase">
                {t.missionLog.eyebrow}
              </p>
              <h2
                id="mission-log-title"
                className="mt-0.5 font-display text-xl sm:text-2xl font-bold tracking-wide text-[#F4F6F9]"
              >
                {t.missionLog.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onClose();
            }}
            aria-label={t.missionLog.close}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center border border-[#282E38] bg-[#13171E] text-[#9CA5B4] transition-colors hover:border-[#EA7338] hover:text-[#DCE2EC]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6 space-y-5">
          {/* Progress Summary Bar */}
          <section aria-label={t.missionLog.progressSummary}>
            <div className="flex items-center justify-between text-xs text-[#9CA5B4]">
              <span className="font-mono-tech text-[11px] tracking-wider uppercase text-[#DCE2EC]">
                {t.missionLog.progressSummary}
              </span>
              <span className="font-mono-tech text-[11px] text-[#EA7338]">
                {campaignPct}% {t.missionLog.restoredLabel}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full bg-[#191E26]">
              <div
                className="h-full bg-[#D95D24] transition-[width] duration-300"
                style={{ width: `${campaignPct}%` }}
              />
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <div className="border border-[#1E2430] bg-[#101319] px-3 py-2.5">
                <p className="font-mono-tech text-[10px] tracking-wider text-[#7E8796] uppercase">
                  {t.missionLog.chaptersStat}
                </p>
                <p className="mt-0.5 font-display text-base font-bold text-[#F4F6F9]">
                  {saveState.completedChapters.length} / {STORY_CHAPTERS.length}
                </p>
              </div>
              <div className="border border-[#1E2430] bg-[#101319] px-3 py-2.5">
                <p className="font-mono-tech text-[10px] tracking-wider text-[#7E8796] uppercase">
                  {t.missionLog.rankStat}
                </p>
                <p className="mt-0.5 font-display text-base font-bold text-[#EA7338]">
                  Lv.{levelInfo.level} · {saveState.xp} XP
                </p>
              </div>
              <div className="border border-[#1E2430] bg-[#101319] px-3 py-2.5">
                <p className="font-mono-tech text-[10px] tracking-wider text-[#7E8796] uppercase">
                  {t.missionLog.cluesStat}
                </p>
                <p className="mt-0.5 font-display text-base font-bold text-[#7FE0D6]">
                  {saveState.collectedClueIds.length} / {STORY_CHAPTERS.length}
                </p>
              </div>
              <div className="border border-[#1E2430] bg-[#101319] px-3 py-2.5">
                <p className="font-mono-tech text-[10px] tracking-wider text-[#7E8796] uppercase">
                  {t.missionLog.suppliesStat}
                </p>
                <p className="mt-0.5 font-display text-base font-bold text-[#DCE2EC]">
                  {saveState.collectedBonusIds.length} / {SECTOR01_BONUS_SUPPLIES.length}
                </p>
              </div>
            </div>
          </section>

          {/* Active Mission & Current Requirements */}
          <section
            aria-label={t.missionLog.activeObjectives}
            className="border border-[#EA7338]/55 bg-[#11141B] p-4 sm:p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#1E2532] pb-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="bg-[#D95D24] px-2 py-0.5 font-mono-tech text-[10px] font-bold tracking-wider text-[#07080A] uppercase">
                    Zone {String(activeChapter.id).padStart(2, '0')} /{' '}
                    {String(STORY_CHAPTERS.length).padStart(2, '0')}
                  </span>
                  <span className="font-mono-tech text-[11px] text-[#9CA5B4]">
                    {activeChapter.locationLabel}
                  </span>
                </div>
                <h3 className="mt-1.5 font-display text-lg sm:text-xl font-bold text-[#F4F6F9]">
                  {activeChapter.title}
                </h3>
              </div>

              <div className="text-right">
                <span
                  className={`inline-block border px-2.5 py-1 font-mono-tech text-[10px] uppercase ${
                    isActiveChapterDone
                      ? 'border-[#3BB2A8]/60 bg-[#0D1E1D] text-[#7FE0D6]'
                      : isCombatLocked
                        ? 'border-[#EF4444]/60 bg-[#231012] text-[#FCA5A5]'
                        : 'border-[#EA7338]/60 bg-[#1B130E] text-[#EA7338]'
                  }`}
                >
                  {isActiveChapterDone
                    ? t.missionLog.statusCleared
                    : isCombatLocked
                      ? 'Ambush Active'
                      : t.missionLog.statusActive}
                </span>
                <p className="mt-1 font-mono-tech text-[10px] text-[#9CA5B4]">
                  +{activeChapter.xpReward} XP
                  {rewardItem ? ` · ${rewardItem.name}` : ''}
                </p>
              </div>
            </div>

            <p className="mt-3 text-xs sm:text-sm leading-relaxed text-[#C4CCD8]">
              {activeChapter.summary}
            </p>

            {/* Active Objective Checklist */}
            <div className="mt-4 space-y-2">
              <p className="font-mono-tech text-[10px] tracking-[0.14em] text-[#9CA5B4] uppercase">
                {t.missionLog.activeObjectives}
              </p>

              {/* 1. Primary Structure Override */}
              <div className="flex flex-col gap-2 border border-[#242B37] bg-[#0B0E14] p-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-2.5">
                  {isActiveChapterDone ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3BB2A8]" />
                  ) : isCombatLocked ? (
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#EF4444]" />
                  ) : (
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#EA7338]" />
                  )}
                  <div>
                    <p className="text-xs font-semibold text-[#F4F6F9]">
                      {activeChapter.terminal.label} · {activeLesson.conceptTag}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#9CA5B4]">
                      {isActiveChapterDone
                        ? 'Structure restored and operating online.'
                        : isCombatLocked
                          ? `${activeChapter.ambushHeadline || 'Ambush Detected'} — Defeat nearby enemies to unlock (${distToCrystal}m away)`
                          : `${distToCrystal}m away · Approach & click structure (or press E) to run Python override`}
                    </p>
                  </div>
                </div>

                {!isActiveChapterDone && inCrystalRange && onHackActiveCrystal ? (
                  isCombatLocked ? (
                    <span className="inline-flex items-center gap-1 self-start sm:self-center border border-[#EF4444]/50 bg-[#231012] px-2.5 py-1 font-mono-tech text-[10px] text-[#FCA5A5] whitespace-nowrap">
                      <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                      Clear Ambush First
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        onClose();
                        onHackActiveCrystal(activeChapter.id);
                      }}
                      className="min-h-[36px] shrink-0 bg-[#D95D24] px-3 py-1.5 font-mono-tech text-[11px] font-bold text-[#07080A] hover:bg-[#EA7338] whitespace-nowrap"
                    >
                      Override Structure
                    </button>
                  )
                ) : (
                  <span className="inline-flex items-center gap-1 self-start sm:self-center font-mono-tech text-[10px] text-[#EA7338] whitespace-nowrap">
                    <Compass className="h-3 w-3" aria-hidden="true" />
                    {isActiveChapterDone ? 'DONE' : `${distToCrystal}m`}
                  </span>
                )}
              </div>

              {/* 2. Optional Field Clue */}
              <div className="flex items-center justify-between gap-3 border border-[#1E2430] bg-[#0B0E14] p-3">
                <div className="flex items-start gap-2.5">
                  {isClueCollected ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3BB2A8]" />
                  ) : (
                    <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#6F7887]" />
                  )}
                  <div>
                    <p className="text-xs font-medium text-[#DCE2EC]">
                      Optional Clue: {activeChapter.clue.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#8E98A8]">
                      {isClueCollected
                        ? 'Recovered and logged in Field Inventory.'
                        : `Inspect archive node (${distToClue}m away) for +${activeChapter.clue.xpReward} XP`}
                    </p>
                  </div>
                </div>
                <span className="font-mono-tech text-[10px] text-[#7FE0D6] whitespace-nowrap">
                  {isClueCollected ? 'COLLECTED' : `+${activeChapter.clue.xpReward} XP`}
                </span>
              </div>

              {/* 3. Field Ally Intel */}
              <div className="flex items-center justify-between gap-3 border border-[#1E2430] bg-[#0B0E14] p-3">
                <div className="flex items-start gap-2.5">
                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#6F7887]" />
                  <div>
                    <p className="text-xs font-medium text-[#DCE2EC]">
                      Field Ally: {activeChapter.npc.name} ({activeChapter.npc.role})
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#8E98A8]">
                      Briefing and mission hints available {distToNpc}m away.
                    </p>
                  </div>
                </div>
                <span className="font-mono-tech text-[10px] text-[#9CA5B4] whitespace-nowrap">
                  {distToNpc}m
                </span>
              </div>
            </div>

            {/* Current Python Mission Requirements */}
            <div className="mt-4 border border-[#242D3B] bg-[#090C11] p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Code2 className="h-4 w-4 text-[#EA7338]" aria-hidden="true" />
                  <p className="font-mono-tech text-[11px] font-semibold tracking-wider text-[#DCE2EC] uppercase">
                    {t.missionLog.currentRequirements} · {activeLesson.topic}
                  </p>
                </div>
                <span className="font-mono-tech text-[10px] text-[#7FE0D6]">
                  +{activeLesson.xpReward} Python XP
                </span>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-[#C4CCD8]">{activeLesson.briefing}</p>

              <div className="mt-3 rounded border border-[#2B5954]/70 bg-[#0B1716] px-3 py-2">
                <p className="font-mono-tech text-[10px] tracking-wider text-[#7FE0D6] uppercase">
                  World Reaction &amp; Rewards
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-[#D8F5F0]">
                  {activeChapter.worldReactionText}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {activeGifts.map((gift, idx) => (
                    <span
                      key={idx}
                      className="border border-[#3BB2A8]/35 bg-[#0F2321] px-2 py-0.5 text-[11px] text-[#C8F3EE]"
                    >
                      {gift}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#181E28] pt-2.5 text-[11px]">
                <span className="inline-flex items-center gap-1.5 text-[#E59C9C]">
                  <ShieldAlert className="h-3.5 w-3.5 text-[#EA7338]" aria-hidden="true" />
                  5-Strike Rule: 1–4 wrong runs issue warnings; 5th failure triggers lockout.
                </span>
                {activeChapter.unlocksDoor && (
                  <span className="font-mono-tech text-[10px] text-[#7FE0D6] uppercase">
                    {activeChapter.unlocksDoor === 'security-gate'
                      ? 'Unlocks Northern Security Gate'
                      : activeChapter.unlocksDoor === 'conduit-bridge'
                        ? 'Unlocks NW Supply Vault & Bridge'
                        : 'Unlocks Underground Lab Hatch'}
                  </span>
                )}
              </div>
            </div>
          </section>

          {/* All 10 Adventure Zones */}
          <section aria-label={t.missionLog.campaignOverview}>
            <p className="mb-2.5 font-mono-tech text-[11px] tracking-[0.14em] text-[#9CA5B4] uppercase">
              {t.missionLog.campaignOverview}
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {STORY_CHAPTERS.map((ch) => {
                const done = saveState.completedChapters.includes(ch.id);
                const unlocked = saveState.unlockedChapters.includes(ch.id);
                const isCurrent = ch.id === saveState.currentChapter;
                const clueDone = saveState.collectedClueIds.includes(ch.clue.id);

                return (
                  <div
                    key={ch.id}
                    className={`border p-3 ${
                      isCurrent
                        ? 'border-[#EA7338] bg-[#161210]'
                        : done
                          ? 'border-[#26423F] bg-[#0D1615]'
                          : unlocked
                            ? 'border-[#252B36] bg-[#101319]'
                            : 'border-[#1A1F28] bg-[#0A0C10] opacity-70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tech text-[10px] text-[#EA7338]">
                        ZONE {String(ch.id).padStart(2, '0')} · {ch.locationLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] uppercase">
                        {done ? (
                          <span className="text-[#3BB2A8]">{t.missionLog.statusCleared}</span>
                        ) : isCurrent ? (
                          <span className="text-[#EA7338]">{t.missionLog.statusActive}</span>
                        ) : unlocked ? (
                          <span className="text-[#DCE2EC]">OPEN</span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[#7E8796]">
                            <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                            {t.chapters.lockedLabel}
                          </span>
                        )}
                      </span>
                    </div>

                    <p className="mt-1 font-display text-sm font-bold text-[#F4F6F9]">{ch.title}</p>
                    <p className="mt-0.5 text-[11px] text-[#9CA5B4]">{ch.terminal.label}</p>

                    <div className="mt-2 flex items-center justify-between font-mono-tech text-[10px] text-[#7E8796]">
                      <span>+{ch.xpReward} XP</span>
                      <span className={clueDone ? 'text-[#7FE0D6]' : ''}>
                        {clueDone ? 'Clue ✓' : 'Clue ○'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[#1D222B] px-5 py-3.5 sm:px-6">
          <span className="font-mono-tech text-[11px] text-[#7E8796]">M · MISSION LOG</span>
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onClose();
            }}
            className="min-h-[42px] border border-[#282E38] bg-[#13171E] px-5 py-2 text-xs font-medium text-[#DCE2EC] transition-colors hover:border-[#EA7338]"
          >
            {t.missionLog.close}
          </button>
        </div>
      </div>
    </div>
  );
}
