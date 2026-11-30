import { PYTHON_CURRICULUM, STAGE1_LESSON_IDS } from './pythonCurriculum';
import type { AchievementDef, SavedGameState } from '../types/game';
import type { DifficultyTier } from '../types/pythonCurriculum';

export interface PlayerLevelInfo {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPct: number;
}

const LEVEL_THRESHOLDS = [0, 150, 350, 620, 950, 1350, 1820, 2360, 3000];
const LEVEL_TITLES = [
  'Field Initiate',
  'Syntax Scavenger',
  'Grid Debugger',
  'Gate Engineer',
  'Robotics Coder',
  'Vault Architect',
  'Core Restorer',
  'Senior Systems Survivor',
  'The Last Programmer',
];

export function getLevelFromXp(xp: number): PlayerLevelInfo {
  let level = 1;
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (xp >= LEVEL_THRESHOLDS[i]) {
      level = i + 1;
    }
  }
  const idx = level - 1;
  const floorXp = LEVEL_THRESHOLDS[idx] ?? 0;
  const ceilXp = LEVEL_THRESHOLDS[idx + 1] ?? floorXp + 600;
  const span = Math.max(1, ceilXp - floorXp);
  const currentLevelXp = Math.max(0, xp - floorXp);
  const progressPct =
    level >= LEVEL_THRESHOLDS.length
      ? 100
      : Math.min(100, Math.round((currentLevelXp / span) * 100));

  return {
    level,
    title: LEVEL_TITLES[idx] ?? LEVEL_TITLES[LEVEL_TITLES.length - 1],
    currentLevelXp,
    nextLevelXp: ceilXp - floorXp,
    progressPct,
  };
}

export interface SkillMasteryTrack {
  key: 'syntax' | 'controlFlow' | 'dataStructures' | 'architecture';
  label: string;
  completedCount: number;
  totalCount: number;
  pct: number;
}

export function getSkillProgression(completedPythonLevels: string[]): SkillMasteryTrack[] {
  const defs: Array<{ key: SkillMasteryTrack['key']; label: string }> = [
    { key: 'syntax', label: 'Syntax, Variables & Operators' },
    { key: 'controlFlow', label: 'Conditions, Loops & Functions' },
    { key: 'dataStructures', label: 'Lists & Dictionaries' },
    { key: 'architecture', label: 'Systems Problem Solving' },
  ];

  return defs.map((d) => {
    const lessons = PYTHON_CURRICULUM.filter((l) => l.skillKey === d.key);
    const done = lessons.filter((l) => completedPythonLevels.includes(l.id)).length;
    const total = Math.max(1, lessons.length);
    return {
      key: d.key,
      label: d.label,
      completedCount: done,
      totalCount: lessons.length,
      pct: Math.round((done / total) * 100),
    };
  });
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'ach-first-signal',
    title: 'First Light',
    description: 'Broadcast the Sector 01 wake signal and complete Chapter 1.',
    xpBonus: 50,
  },
  {
    id: 'ach-power-restored',
    title: 'Grid Ignited',
    description: 'Balance the West Power Station transformers in Chapter 2.',
    xpBonus: 60,
  },
  {
    id: 'ach-gatekeeper',
    title: 'Alpha Override',
    description: 'Unlock the Northern Security Gate using conditional Python.',
    xpBonus: 75,
  },
  {
    id: 'ach-robot-whisperer',
    title: 'Silicon Shepherd',
    description: 'Reboot the three lost courtyard robots in Chapter 6.',
    xpBonus: 80,
  },
  {
    id: 'ach-vault-breaker',
    title: 'Archivist’s Cipher',
    description: 'Unseal the Underground Lab hatch using Python dictionaries in Chapter 7.',
    xpBonus: 90,
  },
  {
    id: 'ach-clue-hunter',
    title: 'Lore Archivist',
    description: 'Recover at least 3 field clue blackboxes across Sector 01.',
    xpBonus: 100,
  },
  {
    id: 'ach-python-scholar',
    title: 'Ten-Level Master',
    description: 'Complete all lessons in the interactive Python Curriculum Lab.',
    xpBonus: 200,
  },
  {
    id: 'ach-last-programmer',
    title: 'The Last Programmer',
    description: 'Restore the Central Core in Chapter 10 and reconnect humanity.',
    xpBonus: 250,
  },
];

export function evaluateNewAchievements(state: SavedGameState): AchievementDef[] {
  const earned = new Set(state.unlockedAchievements);
  const newlyUnlocked: AchievementDef[] = [];

  const check = (id: string, condition: boolean) => {
    if (condition && !earned.has(id)) {
      const def = ACHIEVEMENTS.find((a) => a.id === id);
      if (def) newlyUnlocked.push(def);
    }
  };

  check('ach-first-signal', state.completedChapters.includes(1));
  check('ach-power-restored', state.completedChapters.includes(2));
  check('ach-gatekeeper', state.completedChapters.includes(3));
  check('ach-robot-whisperer', state.completedChapters.includes(6));
  check('ach-vault-breaker', state.completedChapters.includes(7));
  check('ach-clue-hunter', state.collectedClueIds.length >= 3);
  check('ach-python-scholar', state.completedPythonLevels.length >= PYTHON_CURRICULUM.length);
  check('ach-last-programmer', state.completedChapters.includes(10));

  return newlyUnlocked;
}

export interface LearningAnalyticsSummary {
  stage1CompletedCount: number;
  stage1TotalCount: number;
  stage1Pct: number;
  overallCurriculumPct: number;
  totalCorrectRuns: number;
  totalIncorrectRuns: number;
  revisionTopics: Array<{ lessonId: string; title: string; incorrect: number }>;
  currentDifficulty: DifficultyTier;
  oopReadinessPct: number;
  oopReadinessLabel: string;
}

export function getLearningAnalytics(state: SavedGameState): LearningAnalyticsSummary {
  const completedSet = new Set(state.completedPythonLevels);
  const stage1CompletedCount = STAGE1_LESSON_IDS.filter((id) => completedSet.has(id)).length;
  const stage1TotalCount = STAGE1_LESSON_IDS.length;
  const stage1Pct = Math.round((stage1CompletedCount / Math.max(1, stage1TotalCount)) * 100);

  const totalCurriculumCompleted = PYTHON_CURRICULUM.filter((l) => completedSet.has(l.id)).length;
  const overallCurriculumPct = Math.round(
    (totalCurriculumCompleted / Math.max(1, PYTHON_CURRICULUM.length)) * 100,
  );

  let totalCorrectRuns = 0;
  let totalIncorrectRuns = 0;
  const revisionTopics: Array<{ lessonId: string; title: string; incorrect: number }> = [];

  for (const [lessonId, stats] of Object.entries(state.learningProgress.attemptStats)) {
    totalCorrectRuns += stats.correct;
    totalIncorrectRuns += stats.incorrect;
    if (stats.needsRevision) {
      const def = PYTHON_CURRICULUM.find((l) => l.id === lessonId);
      if (def) {
        revisionTopics.push({
          lessonId,
          title: def.title,
          incorrect: stats.incorrect,
        });
      }
    }
  }

  // OOP readiness tracks foundations + control flow + data structures progression toward Stage 6 OOP
  const oopReadinessPct = Math.min(100, Math.round(stage1Pct * 0.45 + overallCurriculumPct * 0.55));
  const oopReadinessLabel =
    oopReadinessPct >= 85
      ? 'Ready for Stage 6 OOP'
      : oopReadinessPct >= 50
        ? 'Building Core Logic'
        : 'Foundations In Progress';

  return {
    stage1CompletedCount,
    stage1TotalCount,
    stage1Pct,
    overallCurriculumPct,
    totalCorrectRuns,
    totalIncorrectRuns,
    revisionTopics,
    currentDifficulty: state.learningProgress.currentDifficulty,
    oopReadinessPct,
    oopReadinessLabel,
  };
}
