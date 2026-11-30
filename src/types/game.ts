import type { LearningProgressState } from './pythonCurriculum';
import type { AtmosphereMode } from './world';

export type LanguageCode = 'en' | 'es';

export type GraphicsQuality = 'low' | 'medium' | 'high';

export type MainMenuSubView = 'home' | 'chapters' | 'credits';

export interface GameSettings {
  musicVolume: number; // 0..100
  sfxVolume: number; // 0..100
  graphicsQuality: GraphicsQuality;
  cameraSensitivity: number; // 0.5..2.0
  controlSensitivity: number; // 0.5..2.0
  language: LanguageCode;
}

export interface InventoryItem {
  id: string;
  name: string;
  description: string;
  category: 'device' | 'keyItem' | 'consumable' | 'clue';
  quantity: number;
  usable: boolean;
}

export interface GameNotification {
  id: string;
  title: string;
  detail?: string;
  tone: 'accent' | 'neutral' | 'warning';
}

export interface PythonLesson {
  id: string;
  levelNumber: number;
  title: string;
  topic: string;
  skillKey: 'syntax' | 'controlFlow' | 'dataStructures' | 'architecture';
  xpReward: number;
  briefing: string;
  starterCode: string;
  hint: string;
  explanation: string;
  validationCode: string;
  successMessage: string;
}

export interface PythonRunResult {
  success: boolean;
  stdout: string;
  stderr: string;
  errorType?: string;
  errorMessage?: string;
  friendlyExplanation?: string;
  validated?: boolean;
  validationFeedback?: string;
  timedOut?: boolean;
  durationMs: number;
}

export type StructureKind =
  | 'beacon'
  | 'powerTower'
  | 'gateConsole'
  | 'laserBridge'
  | 'mainframe'
  | 'watchtower'
  | 'vaultPylon'
  | 'steamRelay'
  | 'defenseTower'
  | 'coreSpire';

export interface StoryChapterDef {
  id: number;
  title: string;
  subtitle: string;
  locationLabel: string;
  summary: string;
  structureKind: StructureKind;
  requiresCombatClear?: boolean;
  ambushHeadline?: string;
  worldReactionText: string;
  npc: {
    id: string;
    name: string;
    role: string;
    position: [number, number, number];
    variant: 'drone' | 'engineer' | 'sentinel' | 'robot' | 'scientist' | 'hologram';
    greetingLines: string[];
    completedLines: string[];
  };
  clue: {
    id: string;
    title: string;
    text: string;
    position: [number, number, number];
    xpReward: number;
  };
  terminal: {
    id: string;
    label: string;
    position: [number, number, number];
    lessonId: string;
    lessonIds: string[];
  };
  rewardItemId: string;
  xpReward: number;
  unlocksDoor?: 'security-gate' | 'conduit-bridge' | 'underground-hatch';
}

export interface MissionHistoryEntry {
  chapterId: number;
  chapterTitle: string;
  completedAtIso: string;
  xpEarned: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  xpBonus: number;
}

export interface SavedGameState {
  schemaVersion: 2;
  checksum: string;
  hasActiveSave: boolean;
  playerName: string;
  currentChapter: number; // 1..10
  unlockedChapters: number[];
  completedChapters: number[];
  collectedClueIds: string[];
  collectedBonusIds: string[];
  completedPythonLevels: string[];
  unlockedAchievements: string[];
  missionHistory: MissionHistoryEntry[];
  learningProgress: LearningProgressState;
  playerPos: [number, number, number];
  playerYaw: number;
  health: number;
  energy: number;
  xp: number;
  inventory: InventoryItem[];
  elapsedSeconds: number;
  campaignCompleted: boolean;
  atmosphereMode: AtmosphereMode;
  lastSavedAt: string;
}
