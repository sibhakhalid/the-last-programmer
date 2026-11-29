import { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Code2,
  History,
  Lock,
  ShieldCheck,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { PYTHON_LEARNING_ROADMAP } from '../../config/curriculumRoadmap';
import {
  ACHIEVEMENTS,
  getLearningAnalytics,
  getLevelFromXp,
  getSkillProgression,
} from '../../config/progressionConfig';
import { PYTHON_CURRICULUM } from '../../config/pythonCurriculum';
import type { SavedGameState } from '../../types/game';

interface ProfileModalProps {
  open: boolean;
  saveState: SavedGameState;
  recoveredFromCorruption: boolean;
  onUpdatePlayerName: (name: string) => void;
  onResetAllProgress: () => void;
  onOpenPythonLab: () => void;
  onClose: () => void;
}

export function ProfileModal({
  open,
  saveState,
  recoveredFromCorruption,
  onUpdatePlayerName,
  onResetAllProgress,
  onOpenPythonLab,
  onClose,
}: ProfileModalProps) {
  const [confirmResetStep, setConfirmResetStep] = useState(false);
  const [nameDraft, setNameDraft] = useState(saveState.playerName);

  if (!open) return null;

  const levelInfo = getLevelFromXp(saveState.xp);
  const skills = getSkillProgression(saveState.completedPythonLevels);
  const analytics = getLearningAnalytics(saveState);

  const handleSaveName = () => {
    const trimmed = nameDraft.trim();
    if (trimmed.length > 0 && trimmed !== saveState.playerName) {
      soundEngine.playUiClick();
      onUpdatePlayerName(trimmed.slice(0, 24));
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      data-hud-control="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040507]/90 p-3 sm:p-5 overflow-y-auto"
    >
      <div className="flex max-h-[94dvh] w-full max-w-4xl flex-col border border-[#2C3340] bg-[#0B0D12]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#1E2430] bg-[#0F1218] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center border border-[#D95D24] bg-[#191310]">
              <User className="h-5 w-5 text-[#EA7338]" aria-hidden="true" />
            </div>
            <div>
              <p className="font-mono-tech text-[11px] tracking-[0.14em] text-[#EA7338] uppercase">
                Level {levelInfo.level} · {levelInfo.title}
              </p>
              <h2
                id="profile-modal-title"
                className="font-display text-lg sm:text-xl font-bold text-[#F4F6F9]"
              >
                Survivor Profile & Progression
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              setConfirmResetStep(false);
              onClose();
            }}
            aria-label="Close profile"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center border border-[#282E38] bg-[#13171E] text-[#9CA5B4] hover:border-[#EA7338] hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="grid flex-1 gap-5 overflow-y-auto p-5 lg:grid-cols-2">
          {/* Left Column: Identity, XP, Skills */}
          <div className="space-y-4">
            {/* Callsign & XP Meter */}
            <div className="border border-[#232934] bg-[#101319] p-4">
              <label
                htmlFor="survivor-callsign"
                className="block font-mono-tech text-[11px] text-[#9CA5B4] uppercase"
              >
                Survivor Callsign
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  id="survivor-callsign"
                  type="text"
                  maxLength={24}
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  onBlur={handleSaveName}
                  className="min-h-[40px] flex-1 border border-[#282E38] bg-[#080A0E] px-3 text-sm text-[#F4F6F9] focus:border-[#EA7338] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleSaveName}
                  className="min-h-[40px] border border-[#2C3340] bg-[#161B24] px-3 text-xs font-medium text-[#DCE2EC] hover:border-[#EA7338]"
                >
                  Save
                </button>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#9CA5B4]">Total Experience</span>
                  <span className="font-mono-tech font-semibold text-[#EA7338]">
                    {saveState.xp} XP
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full bg-[#191E28]">
                  <div
                    className="h-full bg-[#D95D24] transition-[width] duration-200"
                    style={{ width: `${levelInfo.progressPct}%` }}
                  />
                </div>
                <p className="mt-1 font-mono-tech text-[10px] text-[#7D8696]">
                  {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP to next rank
                </p>
              </div>

              {/* Compact Tabular Summary */}
              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#1D222B] pt-3 text-center">
                <div>
                  <p className="text-[10px] text-[#8E98A8] uppercase">Chapters</p>
                  <p className="mt-0.5 font-mono-tech text-sm font-bold text-[#F4F6F9]">
                    {saveState.completedChapters.length}/6
                  </p>
                </div>
                <div className="border-x border-[#1D222B]">
                  <p className="text-[10px] text-[#8E98A8] uppercase">Python</p>
                  <p className="mt-0.5 font-mono-tech text-sm font-bold text-[#3BB2A8]">
                    {saveState.completedPythonLevels.length}/{PYTHON_CURRICULUM.length}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-[#8E98A8] uppercase">Clues</p>
                  <p className="mt-0.5 font-mono-tech text-sm font-bold text-[#F4F6F9]">
                    {saveState.collectedClueIds.length}/6
                  </p>
                </div>
              </div>
            </div>

            {/* Skill Progression */}
            <div className="border border-[#232934] bg-[#101319] p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-[#F4F6F9]">
                  <Code2 className="h-4 w-4 text-[#EA7338]" aria-hidden="true" />
                  Python Skill Mastery
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    onClose();
                    onOpenPythonLab();
                  }}
                  className="text-[11px] font-medium text-[#EA7338] hover:underline"
                >
                  Open Python Lab
                </button>
              </div>

              <div className="mt-3 space-y-2.5">
                {skills.map((skill) => (
                  <div key={skill.key}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#C8D0DC]">{skill.label}</span>
                      <span className="font-mono-tech text-[11px] text-[#9CA5B4]">
                        {skill.completedCount}/{skill.totalCount} ({skill.pct}%)
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full bg-[#191E28]">
                      <div
                        className="h-full bg-[#3BB2A8] transition-[width] duration-200"
                        style={{ width: `${skill.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Learning Analytics & OOP Readiness */}
              <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#1D222B] pt-3 text-xs">
                <div className="border border-[#1E2430] bg-[#0B0D12] p-2.5">
                  <p className="font-mono-tech text-[10px] text-[#8E98A8] uppercase">
                    Level 1 Foundations
                  </p>
                  <p className="mt-0.5 font-mono-tech text-sm font-bold text-[#EA7338]">
                    {analytics.stage1CompletedCount}/{analytics.stage1TotalCount} (
                    {analytics.stage1Pct}%)
                  </p>
                </div>
                <div className="border border-[#1E2430] bg-[#0B0D12] p-2.5">
                  <p className="font-mono-tech text-[10px] text-[#8E98A8] uppercase">
                    OOP Readiness
                  </p>
                  <p className="mt-0.5 font-mono-tech text-sm font-bold text-[#7FE0D6]">
                    {analytics.oopReadinessPct}% · {analytics.currentDifficulty}
                  </p>
                </div>
                <div className="border border-[#1E2430] bg-[#0B0D12] p-2.5">
                  <p className="font-mono-tech text-[10px] text-[#8E98A8] uppercase">
                    Submission Accuracy
                  </p>
                  <p className="mt-0.5 font-mono-tech text-xs text-[#DCE2EC]">
                    {analytics.totalCorrectRuns} Pass / {analytics.totalIncorrectRuns} Miss
                  </p>
                </div>
                <div className="border border-[#1E2430] bg-[#0B0D12] p-2.5">
                  <p className="font-mono-tech text-[10px] text-[#8E98A8] uppercase">
                    Topics For Revision
                  </p>
                  <p className="mt-0.5 font-mono-tech text-xs text-[#F2C382]">
                    {analytics.revisionTopics.length === 0
                      ? 'All Clean'
                      : `${analytics.revisionTopics.length} Flagged`}
                  </p>
                </div>
              </div>

              {analytics.revisionTopics.length > 0 && (
                <div className="mt-2.5 border border-[#7A5325] bg-[#19130C] p-2.5 text-[11px] text-[#F2C382]">
                  Revision recommended: {analytics.revisionTopics.map((r) => r.title).join(', ')}
                </div>
              )}
            </div>

            {/* Save Integrity & Reset */}
            <div className="border border-[#232934] bg-[#101319] p-4">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#7FE0D6]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Save Checksum: {saveState.checksum}
                </span>
                <span className="font-mono-tech text-[10px] text-[#7D8696]">
                  {recoveredFromCorruption ? 'Corrupted save repaired' : 'Local Verified'}
                </span>
              </div>

              <div className="mt-3 border-t border-[#1D222B] pt-3">
                {!confirmResetStep ? (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setConfirmResetStep(true);
                    }}
                    className="min-h-[40px] inline-flex items-center gap-2 border border-[#5A2929] bg-[#1A0E10] px-3.5 py-2 text-xs font-medium text-[#F09B9B] hover:border-[#C94C4C]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Reset All Progress
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-[#F2A6A6]">Erase campaign, XP & badges?</span>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        setConfirmResetStep(false);
                        onResetAllProgress();
                      }}
                      className="min-h-[38px] bg-[#C94C4C] px-3 py-1.5 text-xs font-bold text-[#07080A] hover:bg-[#DF6363]"
                    >
                      Confirm Erase
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmResetStep(false)}
                      className="min-h-[38px] border border-[#2C3340] bg-[#141821] px-3 py-1.5 text-xs text-[#DCE2EC]"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Achievements & Mission History */}
          <div className="space-y-4">
            <div className="border border-[#232934] bg-[#101319] p-4">
              <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-[#F4F6F9]">
                <Award className="h-4 w-4 text-[#EA7338]" aria-hidden="true" />
                Achievement Badges ({saveState.unlockedAchievements.length}/{ACHIEVEMENTS.length})
              </h3>

              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {ACHIEVEMENTS.map((ach) => {
                  const unlocked = saveState.unlockedAchievements.includes(ach.id);
                  return (
                    <div
                      key={ach.id}
                      className={`border p-2.5 ${
                        unlocked
                          ? 'border-[#D95D24]/70 bg-[#171210]'
                          : 'border-[#1E232D] bg-[#0B0D12] opacity-65'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-xs font-semibold text-[#F4F6F9]">
                          {ach.title}
                        </span>
                        {unlocked ? (
                          <CheckCircle2
                            className="h-3.5 w-3.5 shrink-0 text-[#3BB2A8]"
                            aria-hidden="true"
                          />
                        ) : (
                          <Lock
                            className="h-3.5 w-3.5 shrink-0 text-[#657082]"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <p className="mt-1 text-[11px] leading-snug text-[#9CA5B4]">
                        {ach.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="border border-[#232934] bg-[#101319] p-4">
              <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-[#F4F6F9]">
                <History className="h-4 w-4 text-[#9CA5B4]" aria-hidden="true" />
                Mission History
              </h3>
              {saveState.missionHistory.length === 0 ? (
                <p className="mt-2.5 text-xs text-[#7D8696]">
                  Complete your first chapter terminal to log restoration records.
                </p>
              ) : (
                <div className="mt-2.5 max-h-44 space-y-1.5 overflow-y-auto pr-1">
                  {saveState.missionHistory.map((entry, idx) => (
                    <div
                      key={`${entry.chapterId}-${idx}`}
                      className="flex items-center justify-between border border-[#1D232E] bg-[#0B0D12] px-3 py-2 text-xs"
                    >
                      <div>
                        <span className="font-medium text-[#DCE2EC]">
                          Ch 0{entry.chapterId} · {entry.chapterTitle}
                        </span>
                        <p className="font-mono-tech text-[10px] text-[#7D8696]">
                          {new Date(entry.completedAtIso).toLocaleDateString()}
                        </p>
                      </div>
                      <span className="font-mono-tech text-xs text-[#EA7338]">
                        +{entry.xpEarned} XP
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 8-Stage Python Curriculum Roadmap */}
            <div className="border border-[#232934] bg-[#101319] p-4">
              <h3 className="font-display text-sm font-semibold text-[#F4F6F9]">
                8-Stage Python Learning Roadmap
              </h3>
              <div className="mt-2.5 max-h-48 space-y-1.5 overflow-y-auto pr-1">
                {PYTHON_LEARNING_ROADMAP.map((stage) => (
                  <div
                    key={stage.id}
                    className={`border px-3 py-2 text-xs ${
                      stage.status === 'active'
                        ? 'border-[#EA7338]/70 bg-[#171210]'
                        : 'border-[#1D232E] bg-[#0B0D12] opacity-75'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[#F4F6F9]">{stage.title}</span>
                      <span
                        className={`font-mono-tech text-[10px] uppercase ${
                          stage.status === 'active' ? 'text-[#3BB2A8]' : 'text-[#7D8696]'
                        }`}
                      >
                        {stage.status === 'active' ? 'Active' : 'Upcoming'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#9CA5B4]">{stage.subtitle}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
