import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { TouchControlsOverlay } from './components/controls/TouchControlsOverlay';
import { LoadingScreen } from './components/landing/LoadingScreen';
import { HowToPlayPanel } from './components/menu/HowToPlayPanel';
import { MainMenuScreen } from './components/menu/MainMenuScreen';
import { SettingsPanel } from './components/menu/SettingsPanel';
import { OfflineStatusBanner } from './components/pwa/PWAInstallControls';
import { type ActiveDialogueState, DialogueModal } from './components/world/DialogueModal';
import { InventoryModal } from './components/world/InventoryModal';
import { MissionCompleteModal } from './components/world/MissionCompleteModal';
import { MissionFailedModal } from './components/world/MissionFailedModal';
import { MissionLogModal } from './components/world/MissionLogModal';
import { PauseMenuModal } from './components/world/PauseMenuModal';
import { PlayerDefeatedModal } from './components/world/PlayerDefeatedModal';
import { WorldSceneCanvas } from './components/world/PostApocalypticWorld';
import { type NearbyInteractionInfo, WorldHUD } from './components/world/WorldHUD';

import {
  getCrystalGiftRewards,
  resolveWorldAction,
  type WorldActionCommand,
} from './combat/worldActionBridge';
import { evaluateNewAchievements, getLevelFromXp } from './config/progressionConfig';
import {
  getLessonById,
  getNextStage1LessonId,
  isStage1Complete,
  PYTHON_CURRICULUM,
} from './config/pythonCurriculum';
import {
  createInitialGameSave,
  DEFAULT_SETTINGS,
  ITEM_CATALOG,
  SECTOR01_BONUS_SUPPLIES,
  STORY_CHAPTERS,
} from './config/storyChapters';
import { PLAYER_SPAWN } from './config/worldColliders';
import { useCrossDeviceInput } from './hooks/useCrossDeviceInput';
import { TRANSLATIONS } from './i18n/translations';
import { localSaveAdapter } from './storage/saveAdapter';
import {
  type CombatSnapshot,
  DEFAULT_HEALTH_STATE,
  DEFAULT_WEAPON_STATE,
  type LootKind,
} from './types/combat';
import type { GameNotification, GameSettings, SavedGameState } from './types/game';
import type { PlayerStateSnapshot, WorldControlMode } from './types/player';
import type { CameraPresetId } from './types/world';

const PythonTerminalModal = lazy(() =>
  import('./components/python/PythonTerminalModal').then((m) => ({
    default: m.PythonTerminalModal,
  })),
);

const ProfileModal = lazy(() =>
  import('./components/world/ProfileModal').then((m) => ({
    default: m.ProfileModal,
  })),
);

const INITIAL_PLAYER_STATE: PlayerStateSnapshot = {
  animState: 'idle',
  speed: 0,
  grounded: true,
  atBoundary: false,
  posX: PLAYER_SPAWN[0],
  posZ: PLAYER_SPAWN[2],
  yaw: Math.PI,
  cameraYaw: 0,
  energy: 100,
  health: 100,
  isAiming: false,
  isDodging: false,
};

function addInventoryItem(
  inventory: SavedGameState['inventory'],
  itemId: string,
  customOverride?: { name: string; description: string; category: 'clue' },
): SavedGameState['inventory'] {
  if (customOverride) {
    if (inventory.some((i) => i.id === itemId)) return inventory;
    return [
      ...inventory,
      {
        id: itemId,
        name: customOverride.name,
        description: customOverride.description,
        category: 'clue',
        quantity: 1,
        usable: false,
      },
    ];
  }
  const template = ITEM_CATALOG[itemId];
  if (!template) return inventory;
  const existing = inventory.find((item) => item.id === itemId);
  if (existing) {
    return inventory.map((item) =>
      item.id === itemId ? { ...item, quantity: item.quantity + 1 } : item,
    );
  }
  return [...inventory, { ...template, quantity: 1 }];
}

export default function App() {
  const [initialLoad] = useState(() => localSaveAdapter.loadGame(createInitialGameSave));
  const [isLoading, setIsLoading] = useState(true);
  const [screenMode, setScreenMode] = useState<'title' | 'explore'>('title');
  const [settings, setSettings] = useState<GameSettings>(() =>
    localSaveAdapter.loadSettings(DEFAULT_SETTINGS),
  );
  const [saveState, setSaveState] = useState<SavedGameState>(initialLoad.save);
  const [recoveredFromCorruption, setRecoveredFromCorruption] = useState(
    initialLoad.recoveredFromCorruption,
  );

  const [isPaused, setIsPaused] = useState(false);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [missionLogOpen, setMissionLogOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [howToPlayOpen, setHowToPlayOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [missionCompleteOpen, setMissionCompleteOpen] = useState(false);
  const [missionFailed, setMissionFailed] = useState<{
    open: boolean;
    lessonId: string;
    missionLabel?: string;
    chapterId?: number;
    lastError?: string;
  }>({
    open: false,
    lessonId: 'level-1',
  });
  const [activeDialogue, setActiveDialogue] = useState<ActiveDialogueState | null>(null);
  const [pythonModal, setPythonModal] = useState<{
    open: boolean;
    mode: 'curriculum' | 'mission';
    lessonId: string;
    missionLabel?: string;
    chapterId?: number;
    retryNonce: number;
  }>({
    open: false,
    mode: 'curriculum',
    lessonId: 'level-1',
    retryNonce: 0,
  });

  const [controlMode, setControlMode] = useState<WorldControlMode>('play');
  const [playerState, setPlayerState] = useState<PlayerStateSnapshot>(INITIAL_PLAYER_STATE);
  const [activePresetId, setActivePresetId] = useState<CameraPresetId>('overview');
  const [transitionTrigger, setTransitionTrigger] = useState(0);
  const [playerResetSignal, setPlayerResetSignal] = useState(0);
  const [respawnSignal, setRespawnSignal] = useState(0);
  const [energyBoostSignal, setEnergyBoostSignal] = useState({ seq: 0, amount: 0 });
  const [healthBoostSignal, setHealthBoostSignal] = useState<{
    seq: number;
    amount: number;
    maxHealthBonus?: number;
  }>({ seq: 0, amount: 0 });
  const [worldActionSignal, setWorldActionSignal] = useState<{
    seq: number;
    command: WorldActionCommand | null;
  }>({ seq: 0, command: null });
  const [combatState, setCombatState] = useState<CombatSnapshot>(() => {
    const startUnlocked =
      initialLoad.save.unlockedChapters.includes(2) ||
      initialLoad.save.completedChapters.includes(1);
    const startMaxHp = startUnlocked ? 120 : DEFAULT_HEALTH_STATE.maxHealth;
    return {
      weapon: {
        ...DEFAULT_WEAPON_STATE,
        unlocked: startUnlocked,
      },
      health: {
        ...DEFAULT_HEALTH_STATE,
        maxHealth: startMaxHp,
        health:
          initialLoad.save.health > 0 ? Math.min(startMaxHp, initialLoad.save.health) : startMaxHp,
      },
      lastHitMarkerAt: 0,
      targetsHitCount: 0,
      enemiesDefeatedCount: 0,
      activeEnemyCount: 0,
    };
  });
  const [notifications, setNotifications] = useState<GameNotification[]>(() =>
    initialLoad.recoveredFromCorruption
      ? [
          {
            id: 'save-integrity-repair',
            title: 'Save Integrity Notice',
            detail: 'Corrupted local save data was safely repaired.',
            tone: 'warning',
          },
        ]
      : [],
  );

  const latestPlayerRef = useRef<PlayerStateSnapshot>(INITIAL_PLAYER_STATE);
  const lastShieldNoticeAtRef = useRef(0);
  const t = TRANSLATIONS[settings.language];
  const isExploring = !isLoading && screenMode === 'explore';
  const weaponUnlocked =
    saveState.unlockedChapters.includes(2) ||
    saveState.completedChapters.includes(1) ||
    combatState.weapon.unlocked;
  const simulationPaused =
    isPaused ||
    inventoryOpen ||
    missionLogOpen ||
    settingsOpen ||
    howToPlayOpen ||
    profileOpen ||
    missionCompleteOpen ||
    missionFailed.open ||
    combatState.health.isDefeated ||
    activeDialogue !== null ||
    pythonModal.open;

  // Sync audio volumes & persist settings
  useEffect(() => {
    soundEngine.setVolumes(settings.musicVolume, settings.sfxVolume);
    localSaveAdapter.saveSettings(settings);
  }, [settings]);

  const pushNotification = useCallback(
    (title: string, detail?: string, tone: GameNotification['tone'] = 'accent') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setNotifications((prev) => [...prev.slice(-2), { id, title, detail, tone }]);
      window.setTimeout(() => {
        setNotifications((prev) => prev.filter((item) => item.id !== id));
      }, 3800);
    },
    [],
  );

  const commitSave = useCallback(
    (updater: (prev: SavedGameState) => SavedGameState, checkAchievements = false) => {
      setSaveState((prev) => {
        let next = updater(prev);
        if (checkAchievements) {
          const prevLevel = getLevelFromXp(prev.xp).level;
          const earnedNow = evaluateNewAchievements(next);
          if (earnedNow.length > 0) {
            const bonusXp = earnedNow.reduce((sum, a) => sum + a.xpBonus, 0);
            next = {
              ...next,
              xp: next.xp + bonusXp,
              unlockedAchievements: [...next.unlockedAchievements, ...earnedNow.map((a) => a.id)],
            };
            earnedNow.forEach((a) => {
              pushNotification(
                `Achievement: ${a.title}`,
                `+${a.xpBonus} XP · ${a.description}`,
                'accent',
              );
            });
          }
          const nextLevel = getLevelFromXp(next.xp).level;
          if (nextLevel > prevLevel) {
            pushNotification(
              `Level Up! Rank ${nextLevel}`,
              getLevelFromXp(next.xp).title,
              'accent',
            );
          }
        }
        return localSaveAdapter.saveGame(next);
      });
    },
    [pushNotification],
  );

  // Escape handler closes top-most modal first, then toggles pause
  const handleEscapePressed = useCallback(() => {
    if (missionFailed.open) {
      setMissionFailed((prev) => ({ ...prev, open: false }));
      return;
    }
    if (pythonModal.open) {
      setPythonModal((prev) => ({ ...prev, open: false }));
      return;
    }
    if (activeDialogue) {
      setActiveDialogue(null);
      return;
    }
    if (profileOpen) {
      setProfileOpen(false);
      return;
    }
    if (settingsOpen) {
      setSettingsOpen(false);
      return;
    }
    if (howToPlayOpen) {
      setHowToPlayOpen(false);
      return;
    }
    if (inventoryOpen) {
      setInventoryOpen(false);
      return;
    }
    if (missionLogOpen) {
      setMissionLogOpen(false);
      return;
    }
    if (missionCompleteOpen) {
      setMissionCompleteOpen(false);
      return;
    }
    setIsPaused((prev) => !prev);
  }, [
    missionFailed.open,
    pythonModal.open,
    activeDialogue,
    profileOpen,
    settingsOpen,
    howToPlayOpen,
    inventoryOpen,
    missionLogOpen,
    missionCompleteOpen,
  ]);

  const crossInput = useCrossDeviceInput({
    active: isExploring,
    paused: simulationPaused,
    canLookCamera: controlMode === 'play',
    onTogglePause: handleEscapePressed,
  });

  // Inventory (I or Tab) and Mission Log (M) shortcuts during active exploration
  useEffect(() => {
    if (!isExploring) return;
    const onShortcutKey = (event: KeyboardEvent) => {
      if (event.repeat) return;
      if (
        pythonModal.open ||
        missionFailed.open ||
        activeDialogue ||
        settingsOpen ||
        howToPlayOpen ||
        profileOpen
      )
        return;
      if (event.code === 'KeyI' || event.code === 'Tab') {
        event.preventDefault();
        setIsPaused(false);
        setMissionLogOpen(false);
        setInventoryOpen((prev) => !prev);
      } else if (event.code === 'KeyM') {
        event.preventDefault();
        setIsPaused(false);
        setInventoryOpen(false);
        setMissionLogOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onShortcutKey);
    return () => window.removeEventListener('keydown', onShortcutKey);
  }, [
    isExploring,
    pythonModal.open,
    missionFailed.open,
    activeDialogue,
    settingsOpen,
    howToPlayOpen,
    profileOpen,
  ]);

  // Elapsed campaign clock & periodic autosave while playing
  useEffect(() => {
    if (!isExploring || simulationPaused) return;
    const timer = window.setInterval(() => {
      const snap = latestPlayerRef.current;
      setSaveState((prev) => {
        const updated: SavedGameState = {
          ...prev,
          hasActiveSave: true,
          playerPos: [snap.posX, 0.05, snap.posZ],
          playerYaw: snap.yaw,
          energy: snap.energy,
          health: Math.max(1, snap.health),
          elapsedSeconds: prev.campaignCompleted ? prev.elapsedSeconds : prev.elapsedSeconds + 1,
        };
        return localSaveAdapter.saveGame(updated);
      });
    }, 1500);
    return () => window.clearInterval(timer);
  }, [isExploring, simulationPaused]);

  const handlePlayerStateChange = useCallback((snapshot: PlayerStateSnapshot) => {
    latestPlayerRef.current = snapshot;
    setPlayerState(snapshot);
  }, []);

  const handleCombatStateChange = useCallback((snapshot: CombatSnapshot) => {
    setCombatState(snapshot);
  }, []);

  const handlePlayerDamaged = useCallback(
    (amount: number, defeatedNow: boolean) => {
      if (defeatedNow) {
        soundEngine.playPlayerDefeated();
        pushNotification(
          'Suit Critical',
          'Vital integrity lost — prepare checkpoint respawn.',
          'warning',
        );
      } else {
        soundEngine.playPlayerHit();
        pushNotification(
          `Hazard Damage (-${amount} HP)`,
          'Use Dodge (C / DODGE) for invulnerability frames.',
          'warning',
        );
      }
      setSaveState((prev) =>
        localSaveAdapter.saveGame({
          ...prev,
          health: defeatedNow ? 0 : Math.max(0, prev.health - amount),
        }),
      );
    },
    [pushNotification],
  );

  const handleTargetHit = useCallback(
    (destroyed: boolean) => {
      soundEngine.playTargetHit();
      if (destroyed) {
        pushNotification('Calibration Pylon Neutralized', 'Target resetting in 4.5s.', 'accent');
      }
    },
    [pushNotification],
  );

  const handleEnemyHit = useCallback(
    (enemyName: string, blockedByShield: boolean, defeated: boolean, xpReward: number) => {
      if (blockedByShield) {
        soundEngine.playError();
        const now = Date.now();
        if (now - lastShieldNoticeAtRef.current > 2400) {
          lastShieldNoticeAtRef.current = now;
          pushNotification(
            `${enemyName} Shielded`,
            'Solve Chapter 05 / OOP Python to disable its energy barrier.',
            'warning',
          );
        }
        return;
      }
      soundEngine.playTargetHit();
      if (defeated) {
        commitSave(
          (prev) => ({
            ...prev,
            hasActiveSave: true,
            xp: prev.xp + xpReward,
          }),
          true,
        );
        pushNotification(`${enemyName} Neutralized`, `+${xpReward} XP · Supply dropped`, 'accent');
      }
    },
    [commitSave, pushNotification],
  );

  const handleLootCollected = useCallback(
    (kind: LootKind, amount: number) => {
      soundEngine.playPickup();
      if (kind === 'medkit') {
        commitSave((prev) => ({
          ...prev,
          hasActiveSave: true,
          health: Math.min(prev.unlockedChapters.includes(2) ? 120 : 100, prev.health + amount),
        }));
        pushNotification(`Medkit Picked Up`, `+${amount} Suit Health`, 'accent');
      } else if (kind === 'ammo') {
        pushNotification(`Pulse Cell Picked Up`, `+${amount} Reserve Ammo`, 'accent');
      } else {
        pushNotification(`Capacitor Charge`, `+${amount} Suit Energy`, 'accent');
      }
    },
    [commitSave, pushNotification],
  );

  const handleJumpTriggered = useCallback(() => {
    soundEngine.playJump();
  }, []);

  const handleShotFired = useCallback(() => {
    soundEngine.playLaserShot();
  }, []);

  const handleReloadStarted = useCallback(() => {
    soundEngine.playReload();
  }, []);

  const handleDodgeTriggered = useCallback(() => {
    soundEngine.playDodge();
  }, []);

  const handleRespawnAtCheckpoint = useCallback(() => {
    soundEngine.playRespawn();
    setRespawnSignal((n) => n + 1);
    commitSave((prev) => ({
      ...prev,
      health: prev.unlockedChapters.includes(2) ? 120 : 100,
      energy: 100,
      playerPos: [...PLAYER_SPAWN],
      playerYaw: Math.PI,
    }));
    pushNotification('Exosuit Restored', 'Respawned at South Boulevard Checkpoint.', 'accent');
  }, [commitSave, pushNotification]);

  const handleNewGame = useCallback(() => {
    const freshSave: SavedGameState = localSaveAdapter.saveGame({
      ...createInitialGameSave(),
      hasActiveSave: true,
      atmosphereMode: saveState.atmosphereMode,
    });
    setSaveState(freshSave);
    setRecoveredFromCorruption(false);
    latestPlayerRef.current = INITIAL_PLAYER_STATE;
    setPlayerState(INITIAL_PLAYER_STATE);
    setCombatState({
      weapon: { ...DEFAULT_WEAPON_STATE, unlocked: false },
      health: { ...DEFAULT_HEALTH_STATE },
      lastHitMarkerAt: 0,
      targetsHitCount: 0,
      enemiesDefeatedCount: 0,
      activeEnemyCount: 0,
    });
    setWorldActionSignal((prev) => ({ seq: prev.seq + 1, command: null }));
    setPlayerResetSignal((n) => n + 1);
    setControlMode('play');
    setIsPaused(false);
    setInventoryOpen(false);
    setMissionLogOpen(false);
    setMissionCompleteOpen(false);
    setScreenMode('explore');
  }, [saveState.atmosphereMode]);

  const handleContinueGame = useCallback(() => {
    if (!saveState.hasActiveSave) return;
    setPlayerResetSignal((n) => n + 1);
    setControlMode('play');
    setIsPaused(false);
    setInventoryOpen(false);
    setMissionLogOpen(false);
    setMissionCompleteOpen(false);
    setScreenMode('explore');
  }, [saveState.hasActiveSave]);

  const handleDeployChapter = useCallback(
    (chapterId: number) => {
      const targetChapter = STORY_CHAPTERS.find((c) => c.id === chapterId) ?? STORY_CHAPTERS[0];
      const spawnNearNpc: [number, number, number] =
        chapterId === 1
          ? [...PLAYER_SPAWN]
          : [
              targetChapter.npc.position[0],
              targetChapter.npc.position[1],
              targetChapter.npc.position[2] + 3.2,
            ];
      commitSave((prev) => ({
        ...prev,
        hasActiveSave: true,
        currentChapter: chapterId,
        playerPos: spawnNearNpc,
        playerYaw: Math.PI,
      }));
      setPlayerResetSignal((n) => n + 1);
      setControlMode('play');
      setIsPaused(false);
      setMissionLogOpen(false);
      setScreenMode('explore');
    },
    [commitSave],
  );

  const handleResetAllProgress = useCallback(() => {
    localSaveAdapter.clearGame();
    const fresh = createInitialGameSave();
    setSaveState(fresh);
    setRecoveredFromCorruption(false);
    latestPlayerRef.current = INITIAL_PLAYER_STATE;
    setPlayerState(INITIAL_PLAYER_STATE);
    setCombatState({
      weapon: { ...DEFAULT_WEAPON_STATE, unlocked: false },
      health: { ...DEFAULT_HEALTH_STATE },
      lastHitMarkerAt: 0,
      targetsHitCount: 0,
      enemiesDefeatedCount: 0,
      activeEnemyCount: 0,
    });
    setPlayerResetSignal((n) => n + 1);
    setProfileOpen(false);
    setMissionLogOpen(false);
    setScreenMode('title');
    pushNotification(
      'Progress Reset',
      'All local campaign data, XP, and badges erased.',
      'neutral',
    );
  }, [pushNotification]);

  const handleExitToMenu = useCallback(() => {
    const snap = latestPlayerRef.current;
    commitSave((prev) => ({
      ...prev,
      hasActiveSave: true,
      playerPos: [snap.posX, 0.05, snap.posZ],
      playerYaw: snap.yaw,
      energy: snap.energy,
    }));
    setIsPaused(false);
    setInventoryOpen(false);
    setMissionLogOpen(false);
    setSettingsOpen(false);
    setHowToPlayOpen(false);
    setProfileOpen(false);
    setMissionCompleteOpen(false);
    setActiveDialogue(null);
    setPythonModal((prev) => ({ ...prev, open: false }));
    setScreenMode('title');
    setTransitionTrigger((n) => n + 1);
  }, [commitSave]);

  // Evaluate nearby interactable entity in 3D Sector 01
  let nearbyInteraction: NearbyInteractionInfo | null = null;
  if (isExploring && controlMode === 'play') {
    for (const supply of SECTOR01_BONUS_SUPPLIES) {
      if (saveState.collectedBonusIds.includes(supply.id)) continue;
      if (
        Math.hypot(playerState.posX - supply.position[0], playerState.posZ - supply.position[2]) <=
        supply.interactRadius
      ) {
        nearbyInteraction = { id: supply.id, label: t.mission.bonusPrompt, kind: 'supply' };
        break;
      }
    }

    if (!nearbyInteraction) {
      for (const ch of STORY_CHAPTERS) {
        if (!saveState.unlockedChapters.includes(ch.id)) continue;
        if (
          Math.hypot(
            playerState.posX - ch.terminal.position[0],
            playerState.posZ - ch.terminal.position[2],
          ) <= 4.2
        ) {
          nearbyInteraction = {
            id: ch.terminal.id,
            label: `Hack Level 0${ch.id} Crystal`,
            kind: 'crystal',
          };
          break;
        }
        if (!saveState.collectedClueIds.includes(ch.clue.id)) {
          if (
            Math.hypot(
              playerState.posX - ch.clue.position[0],
              playerState.posZ - ch.clue.position[2],
            ) <= 3.1
          ) {
            nearbyInteraction = {
              id: ch.clue.id,
              label: `Inspect Clue: ${ch.clue.title}`,
              kind: 'clue',
            };
            break;
          }
        }
        if (
          Math.hypot(
            playerState.posX - ch.npc.position[0],
            playerState.posZ - ch.npc.position[2],
          ) <= 3.2
        ) {
          nearbyInteraction = {
            id: ch.npc.id,
            label: `Talk to ${ch.npc.name}`,
            kind: 'npc',
          };
          break;
        }
      }
    }
  }

  const openMissionTerminal = useCallback(
    (ch: (typeof STORY_CHAPTERS)[number]) => {
      soundEngine.playInteract();
      setMissionFailed((prev) => ({ ...prev, open: false }));

      let targetLessonId = ch.terminal.lessonId;
      if (ch.id === 1) {
        targetLessonId = getNextStage1LessonId(saveState.completedPythonLevels);
      } else if (saveState.completedPythonLevels.includes(ch.terminal.lessonId)) {
        const nextUnfinished = PYTHON_CURRICULUM.find(
          (l) => !saveState.completedPythonLevels.includes(l.id),
        );
        if (nextUnfinished) {
          targetLessonId = nextUnfinished.id;
        }
      }

      setPythonModal((prev) => ({
        open: true,
        mode: 'mission',
        lessonId: targetLessonId,
        missionLabel: `Level 0${ch.id} · ${ch.terminal.label}`,
        chapterId: ch.id,
        retryNonce: prev.retryNonce + 1,
      }));
    },
    [saveState.completedPythonLevels],
  );

  const handleClickCrystal = useCallback(
    (chapterId: number) => {
      if (!isExploring || simulationPaused) return;
      const ch = STORY_CHAPTERS.find((c) => c.id === chapterId);
      if (!ch) return;
      if (!saveState.unlockedChapters.includes(ch.id)) {
        soundEngine.playError();
        pushNotification(
          `Level 0${ch.id} Locked`,
          `Complete Level 0${ch.id - 1} Crystal first to unlock.`,
          'warning',
        );
        return;
      }
      const snap = latestPlayerRef.current;
      const dist = Math.hypot(
        snap.posX - ch.terminal.position[0],
        snap.posZ - ch.terminal.position[2],
      );
      if (dist > 7.5) {
        pushNotification(
          `Move Closer (${Math.round(dist)}m)`,
          `Walk closer to the Level 0${ch.id} Data Crystal and click it again.`,
          'neutral',
        );
        return;
      }
      openMissionTerminal(ch);
    },
    [
      isExploring,
      simulationPaused,
      saveState.unlockedChapters,
      openMissionTerminal,
      pushNotification,
    ],
  );

  const handleClickClue = useCallback(
    (chapterId: number) => {
      if (!isExploring || simulationPaused) return;
      const ch = STORY_CHAPTERS.find((c) => c.id === chapterId);
      if (
        !ch ||
        !saveState.unlockedChapters.includes(ch.id) ||
        saveState.collectedClueIds.includes(ch.clue.id)
      ) {
        return;
      }
      const snap = latestPlayerRef.current;
      const dist = Math.hypot(snap.posX - ch.clue.position[0], snap.posZ - ch.clue.position[2]);
      if (dist > 6.5) {
        pushNotification(
          `Move Closer (${Math.round(dist)}m)`,
          `Walk closer to inspect ${ch.clue.title}.`,
          'neutral',
        );
        return;
      }
      soundEngine.playPickup();
      commitSave(
        (prev) => ({
          ...prev,
          hasActiveSave: true,
          collectedClueIds: [...prev.collectedClueIds, ch.clue.id],
          xp: prev.xp + ch.clue.xpReward,
          inventory: addInventoryItem(prev.inventory, ch.clue.id, {
            name: ch.clue.title,
            description: ch.clue.text,
            category: 'clue',
          }),
        }),
        true,
      );
      pushNotification(`Clue Recovered: ${ch.clue.title}`, `+${ch.clue.xpReward} XP`, 'accent');
    },
    [
      isExploring,
      simulationPaused,
      saveState.unlockedChapters,
      saveState.collectedClueIds,
      commitSave,
      pushNotification,
    ],
  );

  const handleClickNpc = useCallback(
    (chapterId: number) => {
      if (!isExploring || simulationPaused) return;
      const ch = STORY_CHAPTERS.find((c) => c.id === chapterId);
      if (!ch || !saveState.unlockedChapters.includes(ch.id)) return;
      const snap = latestPlayerRef.current;
      const dist = Math.hypot(snap.posX - ch.npc.position[0], snap.posZ - ch.npc.position[2]);
      if (dist > 6.5) {
        pushNotification(`Move Closer`, `Walk closer to speak with ${ch.npc.name}.`, 'neutral');
        return;
      }
      soundEngine.playInteract();
      const alreadyDone = saveState.completedChapters.includes(ch.id);
      setActiveDialogue({
        speakerName: ch.npc.name,
        speakerRole: ch.npc.role,
        lines: alreadyDone ? ch.npc.completedLines : ch.npc.greetingLines,
        chapterNumber: ch.id,
        terminalLessonId: ch.terminal.lessonId,
        terminalLabel: ch.terminal.label,
      });
    },
    [
      isExploring,
      simulationPaused,
      saveState.unlockedChapters,
      saveState.completedChapters,
      pushNotification,
    ],
  );

  const handleWorldInteract = useCallback(
    (posX: number, posZ: number) => {
      // 1. Reserve Energy Cells
      for (const supply of SECTOR01_BONUS_SUPPLIES) {
        if (saveState.collectedBonusIds.includes(supply.id)) continue;
        if (
          Math.hypot(posX - supply.position[0], posZ - supply.position[2]) <= supply.interactRadius
        ) {
          soundEngine.playPickup();
          commitSave((prev) => ({
            ...prev,
            hasActiveSave: true,
            collectedBonusIds: [...prev.collectedBonusIds, supply.id],
            inventory: addInventoryItem(prev.inventory, supply.itemId),
          }));
          pushNotification('Reserve Energy Cell', '+45 Energy / +15 Health when used.', 'accent');
          return;
        }
      }

      // 2. Story Crystals, Clues, and NPCs across unlocked levels
      for (const ch of STORY_CHAPTERS) {
        if (!saveState.unlockedChapters.includes(ch.id)) continue;

        if (Math.hypot(posX - ch.terminal.position[0], posZ - ch.terminal.position[2]) <= 4.2) {
          openMissionTerminal(ch);
          return;
        }

        if (
          !saveState.collectedClueIds.includes(ch.clue.id) &&
          Math.hypot(posX - ch.clue.position[0], posZ - ch.clue.position[2]) <= 3.1
        ) {
          soundEngine.playPickup();
          commitSave(
            (prev) => ({
              ...prev,
              hasActiveSave: true,
              collectedClueIds: [...prev.collectedClueIds, ch.clue.id],
              xp: prev.xp + ch.clue.xpReward,
              inventory: addInventoryItem(prev.inventory, ch.clue.id, {
                name: ch.clue.title,
                description: ch.clue.text,
                category: 'clue',
              }),
            }),
            true,
          );
          pushNotification(`Clue Recovered: ${ch.clue.title}`, `+${ch.clue.xpReward} XP`, 'accent');
          return;
        }

        if (Math.hypot(posX - ch.npc.position[0], posZ - ch.npc.position[2]) <= 3.2) {
          soundEngine.playInteract();
          const alreadyDone = saveState.completedChapters.includes(ch.id);
          setActiveDialogue({
            speakerName: ch.npc.name,
            speakerRole: ch.npc.role,
            lines: alreadyDone ? ch.npc.completedLines : ch.npc.greetingLines,
            chapterNumber: ch.id,
            terminalLessonId: ch.terminal.lessonId,
            terminalLabel: ch.terminal.label,
          });
          return;
        }
      }

      soundEngine.playInteract();
    },
    [
      saveState.collectedBonusIds,
      saveState.unlockedChapters,
      saveState.collectedClueIds,
      saveState.completedChapters,
      openMissionTerminal,
      commitSave,
      pushNotification,
    ],
  );

  const handleAttemptRecorded = useCallback(
    (lessonId: string, passed: boolean, errorType?: string) => {
      const lessonDef = getLessonById(lessonId);
      commitSave((prev) => {
        const prevStats = prev.learningProgress.attemptStats[lessonId] ?? {
          correct: 0,
          incorrect: 0,
          consecutiveWrong: 0,
          needsRevision: false,
        };
        const nextConsecutiveWrong = passed ? 0 : prevStats.consecutiveWrong + 1;
        const nextStats = {
          correct: prevStats.correct + (passed ? 1 : 0),
          incorrect: prevStats.incorrect + (passed ? 0 : 1),
          consecutiveWrong: nextConsecutiveWrong,
          lastErrorType: passed ? undefined : (errorType ?? prevStats.lastErrorType),
          needsRevision: passed ? false : prevStats.needsRevision || nextConsecutiveWrong >= 2,
        };

        const completedConcepts = passed
          ? Array.from(new Set([...prev.learningProgress.completedConcepts, lessonDef.conceptTag]))
          : prev.learningProgress.completedConcepts;
        const completedMissionIds = passed
          ? Array.from(new Set([...prev.learningProgress.completedMissionIds, lessonId]))
          : prev.learningProgress.completedMissionIds;

        return {
          ...prev,
          hasActiveSave: true,
          learningProgress: {
            ...prev.learningProgress,
            completedConcepts,
            completedMissionIds,
            currentDifficulty: passed
              ? lessonDef.difficulty
              : prev.learningProgress.currentDifficulty,
            attemptStats: {
              ...prev.learningProgress.attemptStats,
              [lessonId]: nextStats,
            },
          },
        };
      });
    },
    [commitSave],
  );

  const handlePythonLessonValidated = useCallback(
    (lessonId: string, lessonXp: number, fromMission: boolean) => {
      const targetChapter = fromMission
        ? (STORY_CHAPTERS.find((c) => c.id === pythonModal.chapterId) ?? null)
        : null;
      const lessonDef = getLessonById(lessonId);

      let triggeredCampaignFinish = false;
      let chapterCompletedNow = false;
      let grantedLabGift = false;

      commitSave((prev) => {
        const isNewLevel = !prev.completedPythonLevels.includes(lessonId);
        let nextXp = prev.xp + (isNewLevel ? lessonXp : 0);
        let nextInventory = prev.inventory;
        let nextUnlocked = [...prev.unlockedChapters];
        let nextCompleted = [...prev.completedChapters];
        const nextHistory = [...prev.missionHistory];
        let nextCurrent = prev.currentChapter;
        let campaignDone = prev.campaignCompleted;
        let nextHealth = prev.health;
        let nextEnergy = prev.energy;

        const nextLevels = isNewLevel
          ? [...prev.completedPythonLevels, lessonId]
          : prev.completedPythonLevels;

        // 1 Crystal = 1 Task: clearing the chapter's assigned crystal puzzle completes that chapter immediately
        const readyToCompleteChapter =
          targetChapter && !prev.completedChapters.includes(targetChapter.id);

        if (readyToCompleteChapter && targetChapter) {
          chapterCompletedNow = true;
          nextCompleted.push(targetChapter.id);
          nextCompleted = Array.from(new Set(nextCompleted)).sort((a, b) => a - b);
          nextXp += targetChapter.xpReward;
          nextInventory = addInventoryItem(nextInventory, targetChapter.rewardItemId);

          if (targetChapter.id === 1) {
            nextHealth = 120;
            nextEnergy = 100;
          } else if (targetChapter.id === 2) {
            nextInventory = addInventoryItem(nextInventory, 'reserve-cell');
          } else if (targetChapter.id === 4) {
            nextHealth = Math.min(120, nextHealth + 35);
            nextEnergy = Math.min(100, nextEnergy + 50);
          } else if (targetChapter.id === 5) {
            nextHealth = Math.min(120, nextHealth + 40);
          } else if (targetChapter.id === 6) {
            nextHealth = 120;
            nextEnergy = 100;
          }

          nextHistory.push({
            chapterId: targetChapter.id,
            chapterTitle: targetChapter.title,
            completedAtIso: new Date().toISOString(),
            xpEarned: targetChapter.xpReward,
          });

          if (targetChapter.id < 6) {
            const nextChId = targetChapter.id + 1;
            if (!nextUnlocked.includes(nextChId)) {
              nextUnlocked.push(nextChId);
              nextUnlocked = Array.from(new Set(nextUnlocked)).sort((a, b) => a - b);
            }
            nextCurrent = nextChId;
          } else {
            campaignDone = true;
            triggeredCampaignFinish = true;
          }
        } else if (!fromMission && isNewLevel) {
          grantedLabGift = true;
          const cap = nextUnlocked.includes(2) ? 120 : 100;
          nextHealth = Math.min(cap, nextHealth + 10);
          nextEnergy = Math.min(100, nextEnergy + 15);
        }

        const nextUnlockedStage = Math.min(
          8,
          Math.max(
            prev.learningProgress.unlockedStage,
            isStage1Complete(nextLevels) ? 2 : 1,
            nextCompleted.includes(1) ? 2 : 1,
            lessonDef.stageId + 1,
            nextCurrent,
          ),
        );

        return {
          ...prev,
          hasActiveSave: true,
          xp: nextXp,
          health: nextHealth,
          energy: nextEnergy,
          completedPythonLevels: nextLevels,
          completedChapters: nextCompleted,
          unlockedChapters: nextUnlocked,
          currentChapter: nextCurrent,
          inventory: nextInventory,
          missionHistory: nextHistory,
          campaignCompleted: campaignDone,
          learningProgress: {
            ...prev.learningProgress,
            unlockedStage: nextUnlockedStage as typeof prev.learningProgress.unlockedStage,
          },
        };
      }, true);

      // Safe Python-to-3D World Action Bridge
      const resolvedCmd: WorldActionCommand | null =
        chapterCompletedNow && targetChapter?.id === 1
          ? 'unlock_pulse_carbine'
          : (lessonDef.worldAction ??
            (chapterCompletedNow && targetChapter?.unlocksDoor === 'security-gate'
              ? 'open_security_gate'
              : chapterCompletedNow && targetChapter?.unlocksDoor === 'underground-hatch'
                ? 'unseal_lab_hatch'
                : null));

      if (resolvedCmd) {
        setWorldActionSignal((prev) => ({ seq: prev.seq + 1, command: resolvedCmd }));
      } else if (grantedLabGift) {
        setHealthBoostSignal((prev) => ({ seq: prev.seq + 1, amount: 10 }));
        setEnergyBoostSignal((prev) => ({ seq: prev.seq + 1, amount: 15 }));
      }

      if (targetChapter && chapterCompletedNow) {
        if (targetChapter.id === 1) {
          pushNotification(
            'Gift Unlocked: Pulse Carbine + 120 Max HP!',
            'Head west to West Power Station (Level 02).',
            'accent',
          );
        } else if (targetChapter.id === 2) {
          pushNotification(
            'Gift Unlocked: Carbine +10 DMG & Reserve Cell!',
            'Grid restored. Advance north to the Security Gate.',
            'accent',
          );
        } else if (targetChapter.unlocksDoor === 'security-gate') {
          pushNotification(
            `Gift Unlocked: Gate Open & Friendly Turrets!`,
            '+24 Reserve Ammo added. Enter the Northern Courtyard.',
            'accent',
          );
        } else if (targetChapter.unlocksDoor === 'underground-hatch') {
          pushNotification(
            `Gift Unlocked: Lab Unsealed & Medkit (+40 HP)!`,
            'Sentinel energy shield dropped.',
            'accent',
          );
        } else {
          pushNotification(
            `Level 0${targetChapter.id} Cleared · Gift Claimed!`,
            `+${targetChapter.xpReward + lessonXp} XP earned`,
            'accent',
          );
        }

        if (triggeredCampaignFinish) {
          window.setTimeout(() => {
            setPythonModal((prev) => ({ ...prev, open: false }));
            setMissionCompleteOpen(true);
          }, 1400);
        }
      } else if (resolvedCmd) {
        const effect = resolveWorldAction(resolvedCmd);
        pushNotification(effect.headline, `${effect.detail} (+${lessonXp} XP)`, 'accent');
      } else {
        pushNotification(
          `Mastered ${lessonDef.stageId}.${lessonDef.orderInStage}: ${lessonDef.conceptTag}`,
          grantedLabGift
            ? `+${lessonXp} XP · Gift: +10 Suit Health & +15 Energy`
            : `+${lessonXp} XP · Next concept unlocked`,
          'accent',
        );
      }
    },
    [pythonModal.chapterId, commitSave, pushNotification],
  );

  const handleUseInventoryItem = useCallback(
    (itemId: string) => {
      if (itemId !== 'reserve-cell') return;
      soundEngine.playPickup();
      setEnergyBoostSignal((prev) => ({ seq: prev.seq + 1, amount: 45 }));
      setHealthBoostSignal((prev) => ({ seq: prev.seq + 1, amount: 15 }));
      commitSave((prev) => {
        const nextInventory = prev.inventory
          .map((item) => (item.id === itemId ? { ...item, quantity: item.quantity - 1 } : item))
          .filter((item) => item.quantity > 0);
        return {
          ...prev,
          health: Math.min(prev.unlockedChapters.includes(2) ? 120 : 100, prev.health + 15),
          energy: Math.min(100, latestPlayerRef.current.energy + 45),
          inventory: nextInventory,
        };
      });
      pushNotification('Reserve Energy Cell', '+45 Energy · +15 Health', 'accent');
    },
    [commitSave, pushNotification],
  );

  const handleResetSpawnOrCamera = useCallback(() => {
    if (controlMode === 'play') {
      commitSave((prev) => ({
        ...prev,
        playerPos: [...PLAYER_SPAWN],
        playerYaw: Math.PI,
      }));
      setPlayerResetSignal((n) => n + 1);
    } else {
      setActivePresetId('overview');
      setTransitionTrigger((n) => n + 1);
    }
  }, [controlMode, commitSave]);

  const activeChapter =
    STORY_CHAPTERS.find((c) => c.id === saveState.currentChapter) ?? STORY_CHAPTERS[0];
  const activeTargetPos = !saveState.completedChapters.includes(activeChapter.id)
    ? activeChapter.terminal.position
    : null;

  return (
    <div
      className={`relative min-h-screen bg-[#07080A] text-[#DCE2EC] ${
        isExploring ? 'gameplay-touch-lock h-[100dvh] overflow-hidden' : ''
      }`}
    >
      <WorldSceneCanvas
        interactive={isExploring}
        paused={simulationPaused}
        controlMode={controlMode}
        activePresetId={activePresetId}
        transitionTrigger={transitionTrigger}
        playerResetSignal={playerResetSignal}
        respawnSignal={respawnSignal}
        atmosphereMode={saveState.atmosphereMode}
        graphicsQuality={settings.graphicsQuality}
        currentChapterId={saveState.currentChapter}
        unlockedChapters={saveState.unlockedChapters}
        completedChapters={saveState.completedChapters}
        collectedClueIds={saveState.collectedClueIds}
        collectedBonusIds={saveState.collectedBonusIds}
        weaponUnlocked={weaponUnlocked}
        initialPlayerPos={saveState.playerPos}
        initialPlayerYaw={saveState.playerYaw}
        initialEnergy={saveState.energy}
        initialHealth={saveState.health > 0 ? saveState.health : 100}
        energyBoostSignal={energyBoostSignal}
        healthBoostSignal={healthBoostSignal}
        worldActionSignal={worldActionSignal}
        cameraSensitivity={settings.cameraSensitivity}
        controlSensitivity={settings.controlSensitivity}
        inputRef={crossInput.inputRef}
        onInteractPressed={handleWorldInteract}
        onInteractCrystal={handleClickCrystal}
        onInteractClue={handleClickClue}
        onInteractNpc={handleClickNpc}
        onJumpTriggered={handleJumpTriggered}
        onShotFired={handleShotFired}
        onReloadStarted={handleReloadStarted}
        onDodgeTriggered={handleDodgeTriggered}
        onTargetHit={handleTargetHit}
        onEnemyHit={handleEnemyHit}
        onLootCollected={handleLootCollected}
        onPlayerDamaged={handlePlayerDamaged}
        onPlayerStateChange={handlePlayerStateChange}
        onCombatStateChange={handleCombatStateChange}
      />

      {isLoading ? (
        <LoadingScreen onComplete={() => setIsLoading(false)} />
      ) : screenMode === 'explore' ? (
        <>
          {crossInput.showTouchControls && controlMode === 'play' && !simulationPaused && (
            <TouchControlsOverlay
              key={crossInput.viewport.isLandscape ? 'touch-land' : 'touch-port'}
              canLookCamera={controlMode === 'play' && !simulationPaused}
              viewport={crossInput.viewport}
              weaponUnlocked={weaponUnlocked}
              needsReload={
                combatState.weapon.ammo < combatState.weapon.magSize &&
                combatState.weapon.reserveAmmo > 0
              }
              isAiming={combatState.weapon.isAiming}
              onJoystickMove={crossInput.setTouchJoystick}
              onSprintChange={crossInput.setTouchSprint}
              onJump={crossInput.triggerJump}
              onInteract={crossInput.triggerInteract}
              onAimToggle={crossInput.setTouchAiming}
              onFireHeldChange={crossInput.setTouchFireHeld}
              onReload={crossInput.triggerReload}
              onDodge={crossInput.triggerDodge}
              onCameraLook={crossInput.addCameraLook}
              onCameraZoom={crossInput.addCameraZoom}
            />
          )}

          <WorldHUD
            t={t}
            controlMode={controlMode}
            playerState={playerState}
            combatState={combatState}
            health={combatState.health.health}
            currentChapterId={saveState.currentChapter}
            activeChapterTitle={activeChapter.title}
            activeLocationLabel={activeChapter.locationLabel}
            activeTargetPos={activeTargetPos}
            completedChapters={saveState.completedChapters}
            collectedClueIds={saveState.collectedClueIds}
            collectedBonusIds={saveState.collectedBonusIds}
            nearbyInteraction={nearbyInteraction}
            onTriggerNearbyInteract={crossInput.triggerInteract}
            notifications={notifications}
            onResetCameraOrSpawn={handleResetSpawnOrCamera}
            onOpenInventory={() => {
              setIsPaused(false);
              setMissionLogOpen(false);
              setInventoryOpen(true);
            }}
            onOpenMissionLog={() => {
              setIsPaused(false);
              setInventoryOpen(false);
              setMissionLogOpen(true);
            }}
            onOpenPause={() => setIsPaused(true)}
            showTouchControls={crossInput.showTouchControls}
            viewport={crossInput.viewport}
          />

          {activeDialogue && (
            <DialogueModal
              key={`${activeDialogue.chapterNumber}-${activeDialogue.speakerName}`}
              dialogue={activeDialogue}
              onLaunchTerminal={(lessonId, label) => {
                const chNum = activeDialogue?.chapterNumber;
                setActiveDialogue(null);
                setPythonModal((prev) => ({
                  open: true,
                  mode: 'mission',
                  lessonId,
                  missionLabel: chNum ? `Level 0${chNum} · ${label}` : label,
                  chapterId: chNum,
                  retryNonce: prev.retryNonce + 1,
                }));
              }}
              onClose={() => setActiveDialogue(null)}
            />
          )}

          <PauseMenuModal
            open={
              isPaused &&
              !inventoryOpen &&
              !missionLogOpen &&
              !settingsOpen &&
              !howToPlayOpen &&
              !profileOpen &&
              !pythonModal.open &&
              !missionFailed.open
            }
            t={t}
            controlMode={controlMode}
            inputPreference={crossInput.inputPreference}
            atmosphereMode={saveState.atmosphereMode}
            onResume={() => setIsPaused(false)}
            onToggleControlMode={() =>
              setControlMode((prev) => (prev === 'play' ? 'freecam' : 'play'))
            }
            onOpenInventory={() => {
              setIsPaused(false);
              setInventoryOpen(true);
            }}
            onOpenMissionLog={() => {
              setIsPaused(false);
              setMissionLogOpen(true);
            }}
            onOpenProfile={() => {
              setIsPaused(false);
              setProfileOpen(true);
            }}
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenHowToPlay={() => setHowToPlayOpen(true)}
            onResetPosition={handleResetSpawnOrCamera}
            onChangeInputPreference={crossInput.setInputPreference}
            onSelectAtmosphere={(mode) => commitSave((prev) => ({ ...prev, atmosphereMode: mode }))}
            onExitToTitle={handleExitToMenu}
          />

          <InventoryModal
            open={inventoryOpen}
            t={t}
            items={saveState.inventory}
            onUseItem={handleUseInventoryItem}
            onClose={() => setInventoryOpen(false)}
          />

          <MissionLogModal
            open={missionLogOpen}
            t={t}
            saveState={saveState}
            playerPos={[playerState.posX, playerState.posZ]}
            onHackActiveCrystal={(chapterId) => {
              const target = STORY_CHAPTERS.find((c) => c.id === chapterId);
              if (target) openMissionTerminal(target);
            }}
            onClose={() => setMissionLogOpen(false)}
          />

          <MissionCompleteModal
            open={missionCompleteOpen}
            t={t}
            elapsedSeconds={saveState.elapsedSeconds}
            chaptersCleared={saveState.completedChapters.length}
            totalXp={saveState.xp}
            onContinueExploring={() => setMissionCompleteOpen(false)}
            onReplayMission={handleNewGame}
            onReturnMainMenu={handleExitToMenu}
          />

          <MissionFailedModal
            open={missionFailed.open}
            missionLabel={missionFailed.missionLabel}
            attemptsUsed={5}
            maxAttempts={5}
            lastError={missionFailed.lastError}
            onRetry={() => {
              const failedCtx = missionFailed;
              setMissionFailed((prev) => ({ ...prev, open: false }));
              setPythonModal((prev) => ({
                open: true,
                mode: 'mission',
                lessonId: failedCtx.lessonId,
                missionLabel: failedCtx.missionLabel,
                chapterId: failedCtx.chapterId,
                retryNonce: prev.retryNonce + 1,
              }));
            }}
            onReturnToExploration={() => {
              setMissionFailed((prev) => ({ ...prev, open: false }));
              setPythonModal((prev) => ({ ...prev, open: false }));
            }}
          />

          <PlayerDefeatedModal
            open={combatState.health.isDefeated && !isPaused}
            respawns={combatState.health.respawns}
            onRespawn={handleRespawnAtCheckpoint}
            onReturnMainMenu={handleExitToMenu}
          />
        </>
      ) : (
        <MainMenuScreen
          t={t}
          saveState={saveState}
          onNewGame={handleNewGame}
          onContinueGame={handleContinueGame}
          onDeployChapter={handleDeployChapter}
          onOpenProfile={() => setProfileOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenHowToPlay={() => setHowToPlayOpen(true)}
          onReplayIntro={() => {
            setScreenMode('title');
            setIsLoading(true);
          }}
        />
      )}

      {/* Shared Modals across Menu and Gameplay */}
      {pythonModal.open && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#040507]/90 font-mono-tech text-xs text-[#EA7338]">
              Loading Python Terminal...
            </div>
          }
        >
          <PythonTerminalModal
            key={`${pythonModal.mode}-${pythonModal.lessonId}-${pythonModal.chapterId ?? 0}-${pythonModal.retryNonce}`}
            open={pythonModal.open}
            mode={pythonModal.mode}
            initialLessonId={pythonModal.lessonId}
            missionLabel={pythonModal.missionLabel}
            giftRewards={
              pythonModal.mode === 'mission' && pythonModal.chapterId
                ? getCrystalGiftRewards(
                    pythonModal.chapterId,
                    getLessonById(pythonModal.lessonId).xpReward,
                  )
                : undefined
            }
            completedPythonLevels={saveState.completedPythonLevels}
            unlockedChapters={saveState.unlockedChapters}
            attemptStats={saveState.learningProgress.attemptStats}
            onAttemptRecorded={handleAttemptRecorded}
            onLessonValidated={handlePythonLessonValidated}
            onMissionFailed={(lastError, failedLessonId) => {
              setPythonModal((prev) => ({ ...prev, open: false }));
              setMissionFailed({
                open: true,
                lessonId: failedLessonId,
                missionLabel: pythonModal.missionLabel,
                chapterId: pythonModal.chapterId,
                lastError,
              });
            }}
            onClose={() => setPythonModal((prev) => ({ ...prev, open: false }))}
          />
        </Suspense>
      )}

      {profileOpen && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#040507]/90 font-mono-tech text-xs text-[#EA7338]">
              Loading Profile...
            </div>
          }
        >
          <ProfileModal
            open={profileOpen}
            saveState={saveState}
            recoveredFromCorruption={recoveredFromCorruption}
            onUpdatePlayerName={(name) => commitSave((prev) => ({ ...prev, playerName: name }))}
            onResetAllProgress={handleResetAllProgress}
            onOpenPythonLab={() =>
              setPythonModal((prev) => ({
                open: true,
                mode: 'curriculum',
                lessonId:
                  activeChapter.id === 1
                    ? getNextStage1LessonId(saveState.completedPythonLevels)
                    : activeChapter.terminal.lessonId,
                retryNonce: prev.retryNonce + 1,
              }))
            }
            onClose={() => setProfileOpen(false)}
          />
        </Suspense>
      )}

      {settingsOpen && (
        <SettingsPanel
          t={t}
          settings={settings}
          onUpdateSettings={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
          onResetDefaults={() => setSettings(DEFAULT_SETTINGS)}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {howToPlayOpen && <HowToPlayPanel t={t} onClose={() => setHowToPlayOpen(false)} />}

      <OfflineStatusBanner />
    </div>
  );
}
