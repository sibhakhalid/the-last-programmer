import { PLAYABLE_BOUNDS, PLAYER_SPAWN } from '../config/worldColliders';
import type { GameSettings, InventoryItem, SavedGameState } from '../types/game';
import type {
  DifficultyTier,
  LearningProgressState,
  MissionAttemptStats,
} from '../types/pythonCurriculum';
import type { AtmosphereMode } from '../types/world';

export const SAVE_STORAGE_KEY = 'tlp_save_v2';
export const SETTINGS_STORAGE_KEY = 'tlp_settings_v2';

export interface SaveLoadResult {
  save: SavedGameState;
  recoveredFromCorruption: boolean;
}

export interface SaveStorageAdapter {
  loadSettings(defaults: GameSettings): GameSettings;
  saveSettings(settings: GameSettings): void;
  loadGame(createFresh: () => SavedGameState): SaveLoadResult;
  saveGame(state: SavedGameState): SavedGameState;
  clearGame(): void;
}

function computeChecksum(payload: Omit<SavedGameState, 'checksum'>): string {
  const serialized = JSON.stringify(payload);
  let hash = 2166136261;
  for (let i = 0; i < serialized.length; i++) {
    hash ^= serialized.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function clampNum(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, value));
}

function sanitizeStringArray(arr: unknown): string[] {
  if (!Array.isArray(arr)) return [];
  const seen = new Set<string>();
  for (const item of arr) {
    if (typeof item === 'string' && item.trim().length > 0) {
      seen.add(item);
    }
  }
  return Array.from(seen);
}

function sanitizeChapterArray(arr: unknown, fallback: number[]): number[] {
  if (!Array.isArray(arr)) return fallback;
  const valid = new Set<number>();
  for (const n of arr) {
    if (typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 10) {
      valid.add(n);
    }
  }
  return valid.size > 0 ? Array.from(valid).sort((a, b) => a - b) : fallback;
}

function sanitizeInventory(arr: unknown, fallback: InventoryItem[]): InventoryItem[] {
  if (!Array.isArray(arr)) return fallback;
  const out: InventoryItem[] = [];
  for (const raw of arr) {
    if (!raw || typeof raw !== 'object') continue;
    const item = raw as Partial<InventoryItem>;
    if (typeof item.id !== 'string' || typeof item.name !== 'string') continue;
    const cat =
      item.category === 'device' ||
      item.category === 'keyItem' ||
      item.category === 'consumable' ||
      item.category === 'clue'
        ? item.category
        : 'keyItem';
    out.push({
      id: item.id,
      name: item.name,
      description: typeof item.description === 'string' ? item.description : '',
      category: cat,
      quantity: Math.max(1, Math.min(99, Math.round(Number(item.quantity) || 1))),
      usable: Boolean(item.usable),
    });
  }
  return out.length > 0 ? out : fallback;
}

const VALID_DIFFICULTIES: DifficultyTier[] = [
  'Beginner',
  'Easy',
  'Intermediate',
  'Advanced',
  'Expert',
];

export function createDefaultLearningProgress(): LearningProgressState {
  return {
    completedConcepts: [],
    completedMissionIds: [],
    attemptStats: {},
    currentDifficulty: 'Beginner',
    unlockedStage: 1,
  };
}

function sanitizeLearningProgress(
  raw: unknown,
  completedLevelsFallback: string[],
): LearningProgressState {
  const defaults = createDefaultLearningProgress();
  if (!raw || typeof raw !== 'object') {
    return {
      ...defaults,
      completedMissionIds: [...completedLevelsFallback],
    };
  }
  const obj = raw as Partial<LearningProgressState>;
  const attemptStats: Record<string, MissionAttemptStats> = {};
  if (obj.attemptStats && typeof obj.attemptStats === 'object') {
    for (const [key, val] of Object.entries(obj.attemptStats)) {
      if (!val || typeof val !== 'object') continue;
      const v = val as Partial<MissionAttemptStats>;
      attemptStats[key] = {
        correct: Math.max(0, Math.round(Number(v.correct) || 0)),
        incorrect: Math.max(0, Math.round(Number(v.incorrect) || 0)),
        consecutiveWrong: Math.max(0, Math.round(Number(v.consecutiveWrong) || 0)),
        lastErrorType: typeof v.lastErrorType === 'string' ? v.lastErrorType : undefined,
        needsRevision: Boolean(v.needsRevision),
      };
    }
  }

  const diff = VALID_DIFFICULTIES.includes(obj.currentDifficulty as DifficultyTier)
    ? (obj.currentDifficulty as DifficultyTier)
    : defaults.currentDifficulty;
  const stage =
    typeof obj.unlockedStage === 'number' &&
    Number.isInteger(obj.unlockedStage) &&
    obj.unlockedStage >= 1 &&
    obj.unlockedStage <= 8
      ? (obj.unlockedStage as LearningProgressState['unlockedStage'])
      : 1;

  const completedMissionIds = sanitizeStringArray(obj.completedMissionIds);
  for (const id of completedLevelsFallback) {
    if (!completedMissionIds.includes(id)) completedMissionIds.push(id);
  }

  return {
    completedConcepts: sanitizeStringArray(obj.completedConcepts),
    completedMissionIds,
    attemptStats,
    currentDifficulty: diff,
    unlockedStage: stage,
  };
}

export function withChecksum(
  state: Omit<SavedGameState, 'checksum'> | SavedGameState,
): SavedGameState {
  const clean = { ...(state as Partial<SavedGameState>) };
  delete clean.checksum;
  const payload = clean as Omit<SavedGameState, 'checksum'>;
  return {
    ...payload,
    checksum: computeChecksum(payload),
  };
}

export function validateAndSanitizeSave(
  raw: unknown,
  createFresh: () => SavedGameState,
): { state: SavedGameState; corrupted: boolean } {
  const fresh = createFresh();
  if (!raw || typeof raw !== 'object') {
    return { state: fresh, corrupted: true };
  }

  const candidate = raw as Partial<SavedGameState>;
  if (candidate.schemaVersion !== 2) {
    return { state: fresh, corrupted: true };
  }

  const { checksum, ...rest } = candidate;
  if (typeof checksum !== 'string' || checksum.length !== 8) {
    return { state: fresh, corrupted: true };
  }

  // Verify structural integrity
  if (
    typeof rest.hasActiveSave !== 'boolean' ||
    typeof rest.currentChapter !== 'number' ||
    !Array.isArray(rest.playerPos) ||
    rest.playerPos.length !== 3
  ) {
    return { state: fresh, corrupted: true };
  }

  const expectedChecksum = computeChecksum(rest as Omit<SavedGameState, 'checksum'>);
  const checksumMatches = checksum === expectedChecksum;

  const atmosphereMode: AtmosphereMode =
    rest.atmosphereMode === 'dusk' ||
    rest.atmosphereMode === 'storm' ||
    rest.atmosphereMode === 'night'
      ? rest.atmosphereMode
      : fresh.atmosphereMode;

  const sanitizedBase: Omit<SavedGameState, 'checksum'> = {
    schemaVersion: 2,
    hasActiveSave: Boolean(rest.hasActiveSave),
    playerName:
      typeof rest.playerName === 'string' && rest.playerName.trim().length > 0
        ? rest.playerName.trim().slice(0, 24)
        : fresh.playerName,
    currentChapter: Math.round(clampNum(rest.currentChapter, 1, 10, fresh.currentChapter)),
    unlockedChapters: sanitizeChapterArray(rest.unlockedChapters, [1]),
    completedChapters: sanitizeChapterArray(rest.completedChapters, []).filter((n) =>
      rest.completedChapters?.includes(n),
    ),
    collectedClueIds: sanitizeStringArray(rest.collectedClueIds),
    collectedBonusIds: sanitizeStringArray(rest.collectedBonusIds),
    completedPythonLevels: sanitizeStringArray(rest.completedPythonLevels),
    unlockedAchievements: sanitizeStringArray(rest.unlockedAchievements),
    missionHistory: Array.isArray(rest.missionHistory)
      ? rest.missionHistory.filter(
          (m) =>
            m &&
            typeof m === 'object' &&
            typeof m.chapterId === 'number' &&
            typeof m.chapterTitle === 'string' &&
            typeof m.completedAtIso === 'string',
        )
      : [],
    learningProgress: sanitizeLearningProgress(
      rest.learningProgress,
      sanitizeStringArray(rest.completedPythonLevels),
    ),
    playerPos: [
      clampNum(rest.playerPos[0], PLAYABLE_BOUNDS.minX, PLAYABLE_BOUNDS.maxX, PLAYER_SPAWN[0]),
      clampNum(rest.playerPos[1], 0, 5, PLAYER_SPAWN[1]),
      clampNum(rest.playerPos[2], PLAYABLE_BOUNDS.minZ, PLAYABLE_BOUNDS.maxZ, PLAYER_SPAWN[2]),
    ],
    playerYaw: clampNum(rest.playerYaw, -Math.PI * 4, Math.PI * 4, Math.PI),
    health: clampNum(rest.health, 1, 150, 100),
    energy: clampNum(rest.energy, 0, 100, 100),
    xp: Math.max(0, Math.round(clampNum(rest.xp, 0, 999999, 0))),
    inventory: sanitizeInventory(rest.inventory, fresh.inventory),
    elapsedSeconds: Math.max(0, Math.round(clampNum(rest.elapsedSeconds, 0, 999999, 0))),
    campaignCompleted: Boolean(rest.campaignCompleted),
    atmosphereMode,
    lastSavedAt: typeof rest.lastSavedAt === 'string' ? rest.lastSavedAt : new Date().toISOString(),
  };

  return {
    state: withChecksum(sanitizedBase),
    corrupted: !checksumMatches,
  };
}

/**
 * LocalStorage implementation of SaveStorageAdapter (ready to swap or mirror
 * to a cloud persistence backend in future updates without changing callers).
 */
export const localSaveAdapter: SaveStorageAdapter = {
  loadSettings(defaults: GameSettings): GameSettings {
    try {
      const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw) as Partial<GameSettings>;
      return {
        musicVolume: clampNum(parsed.musicVolume, 0, 100, defaults.musicVolume),
        sfxVolume: clampNum(parsed.sfxVolume, 0, 100, defaults.sfxVolume),
        graphicsQuality:
          parsed.graphicsQuality === 'low' ||
          parsed.graphicsQuality === 'medium' ||
          parsed.graphicsQuality === 'high'
            ? parsed.graphicsQuality
            : defaults.graphicsQuality,
        cameraSensitivity: clampNum(parsed.cameraSensitivity, 0.5, 2.0, defaults.cameraSensitivity),
        controlSensitivity: clampNum(
          parsed.controlSensitivity,
          0.5,
          1.8,
          defaults.controlSensitivity,
        ),
        language: parsed.language === 'es' ? 'es' : 'en',
      };
    } catch {
      return defaults;
    }
  },

  saveSettings(settings: GameSettings): void {
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  },

  loadGame(createFresh: () => SavedGameState): SaveLoadResult {
    try {
      const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
      if (!raw) {
        return { save: createFresh(), recoveredFromCorruption: false };
      }
      const parsed = JSON.parse(raw) as unknown;
      const { state, corrupted } = validateAndSanitizeSave(parsed, createFresh);
      if (corrupted) {
        window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(state));
      }
      return { save: state, recoveredFromCorruption: corrupted };
    } catch {
      const fresh = createFresh();
      try {
        window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(fresh));
      } catch {
        // Ignore storage errors
      }
      return { save: fresh, recoveredFromCorruption: true };
    }
  },

  saveGame(state: SavedGameState): SavedGameState {
    const { checksum: _old, ...rest } = state;
    void _old;
    const signed = withChecksum({
      ...rest,
      lastSavedAt: new Date().toISOString(),
    });
    try {
      window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(signed));
    } catch {
      // Ignore storage quota errors
    }
    return signed;
  },

  clearGame(): void {
    try {
      window.localStorage.removeItem(SAVE_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  },
};
