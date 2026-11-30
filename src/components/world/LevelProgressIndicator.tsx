import { CheckCircle2, ChevronRight, Layers, ShieldAlert, Sparkles } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { getLevelFromXp } from '../../config/progressionConfig';
import { getLessonById } from '../../config/pythonCurriculum';
import { getChapterById, getNextLessonForChapter, STORY_CHAPTERS } from '../../config/storyChapters';

interface LevelProgressIndicatorProps {
  currentChapterId: number;
  completedChapters: number[];
  completedPythonLevels: string[];
  xp: number;
  activeAmbushChapterId: number | null;
  activeAmbushEnemyCount: number;
  combatLockedChapters: number[];
  compact?: boolean;
  onOpenMissionLog: () => void;
}

export function LevelProgressIndicator({
  currentChapterId,
  completedChapters,
  completedPythonLevels,
  xp,
  activeAmbushChapterId,
  activeAmbushEnemyCount,
  combatLockedChapters,
  compact = false,
  onOpenMissionLog,
}: LevelProgressIndicatorProps) {
  const activeChapter = getChapterById(currentChapterId);
  const rankInfo = getLevelFromXp(xp);
  const totalChapters = STORY_CHAPTERS.length;
  const completedCount = completedChapters.length;
  const campaignPct = Math.round((completedCount / Math.max(1, totalChapters)) * 100);
  const allChaptersDone = completedCount >= totalChapters;

  const activeLessonId = getNextLessonForChapter(activeChapter, completedPythonLevels);
  const activeLesson = getLessonById(activeLessonId);

  const isAmbushActive = activeAmbushEnemyCount > 0;
  const isCurrentLockedByCombat = combatLockedChapters.includes(currentChapterId);
  const isCurrentRestored = completedChapters.includes(currentChapterId);

  if (compact) {
    return (
      <div
        data-hud-control="true"
        className="pointer-events-auto flex items-center gap-2 border border-[#282E38] bg-[#0A0C10]/92 px-2.5 py-1.5"
      >
        <button
          type="button"
          onClick={() => {
            soundEngine.playUiClick();
            onOpenMissionLog();
          }}
          className="flex flex-col items-start text-left"
          aria-label="Open Mission Log and Encounter Status"
        >
          <span className="font-mono-tech text-[10px] font-semibold text-[#F4F6F9] whitespace-nowrap">
            Zone {String(currentChapterId).padStart(2, '0')}/{String(totalChapters).padStart(2, '0')}
            {' · '}
            {completedCount}/{totalChapters}
          </span>
          <span className="mt-1 block h-1 w-20 bg-[#191E26]">
            <span
              className="block h-full bg-[#EA7338] transition-[width] duration-200"
              style={{ width: `${campaignPct}%` }}
            />
          </span>
        </button>

        <span className="h-5 w-px bg-[#282E38]" aria-hidden="true" />

        <button
          type="button"
          onClick={() => {
            soundEngine.playUiClick();
            onOpenMissionLog();
          }}
          className={`inline-flex items-center gap-1 font-mono-tech text-[10px] whitespace-nowrap ${
            isAmbushActive
              ? 'text-[#FCA5A5]'
              : isCurrentRestored
                ? 'text-[#7FE0D6]'
                : 'text-[#EA7338]'
          }`}
          aria-label="Encounter Status"
        >
          {isAmbushActive ? (
            <>
              <ShieldAlert className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>{activeAmbushEnemyCount} Hostile</span>
            </>
          ) : isCurrentRestored ? (
            <>
              <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>Restored</span>
            </>
          ) : (
            <>
              <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>Clear</span>
            </>
          )}
        </button>
      </div>
    );
  }

  return (
    <div
      data-hud-control="true"
      className="pointer-events-auto w-[242px] sm:w-[274px] border border-[#282E38] bg-[#0A0C10]/90 px-3 py-2.5"
    >
      <button
        type="button"
        onClick={() => {
          soundEngine.playUiClick();
          onOpenMissionLog();
        }}
        className="w-full text-left group"
      >
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="inline-flex items-center gap-1.5 font-display font-bold text-[#F4F6F9] group-hover:text-[#EA7338] transition-colors">
            <Layers className="h-3.5 w-3.5 text-[#EA7338]" aria-hidden="true" />
            <span>
              Zone {String(currentChapterId).padStart(2, '0')} /{' '}
              {String(totalChapters).padStart(2, '0')}
            </span>
          </span>
          <span className="font-mono-tech text-[10px] text-[#9CA5B4]">
            Rank {rankInfo.level} · {xp} XP
          </span>
        </div>

        <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#9CA5B4]">
          <span className="truncate max-w-[180px]">
            {allChaptersDone
              ? 'All Zones Restored'
              : `${completedCount} of ${totalChapters} Zones Restored`}
          </span>
          <span className="font-mono-tech text-[#EA7338]">{campaignPct}%</span>
        </div>
        <div className="mt-1 h-1.5 w-full bg-[#191E26]">
          <div
            className="h-full bg-[#D95D24] transition-[width] duration-200"
            style={{ width: `${campaignPct}%` }}
          />
        </div>

        {/* Dynamic Encounter Status */}
        <div className="mt-2 border-t border-[#1D232E] pt-2">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              {isAmbushActive ? (
                <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[#FCA5A5]">
                  <ShieldAlert className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>
                    AMBUSH · {activeAmbushEnemyCount} Hostile
                    {activeAmbushChapterId ? ` (Z${String(activeAmbushChapterId).padStart(2, '0')})` : ''}
                  </span>
                </div>
              ) : isCurrentRestored ? (
                <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[#7FE0D6]">
                  <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>Zone Restored</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[#EA7338]">
                  <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>Area Clear · Interact [E]</span>
                </div>
              )}

              <p className="mt-0.5 truncate text-[11px] text-[#DCE2EC] group-hover:text-[#EA7338] transition-colors">
                {isAmbushActive && isCurrentLockedByCombat
                  ? `Survive combat to unlock ${activeChapter.terminal.label}`
                  : isAmbushActive
                    ? `Hack ${activeChapter.terminal.label} (${activeLesson.conceptTag})`
                    : `${activeChapter.terminal.label} · ${activeLesson.conceptTag}`}
              </p>
            </div>
            <ChevronRight
              className="h-3.5 w-3.5 shrink-0 text-[#7E8796] group-hover:text-[#EA7338] transition-colors"
              aria-hidden="true"
            />
          </div>
        </div>
      </button>
    </div>
  );
}
