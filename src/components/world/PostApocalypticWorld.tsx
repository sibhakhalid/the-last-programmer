import {
  Component,
  memo,
  type ReactNode,
  type RefObject,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createCampaignEnemies, createInitialTargets } from '../../combat/combatSimulation';
import type { WorldActionCommand } from '../../combat/worldActionBridge';
import type { CameraFocusState, WorldImpactSignal } from '../../config/cameraFocusConfig';
import { ATMOSPHERE_CONFIGS, CAMERA_PRESETS } from '../../config/worldConfig';
import type {
  CalibrationTargetState,
  CombatSnapshot,
  EnemyUnitState,
  LootDropState,
  LootKind,
  PulseProjectile,
} from '../../types/combat';
import type { GraphicsQuality } from '../../types/game';
import type {
  CrossDeviceInputState,
  PlayerStateSnapshot,
  WorldControlMode,
} from '../../types/player';
import type { AtmosphereMode, CameraPresetId } from '../../types/world';
import { ThirdPersonController } from '../player/ThirdPersonController';
import { probeWebGLProfile } from '../scene/webglCapabilities';
import { CityInfrastructure } from './CityInfrastructure';
import { CityTerrainAndRoads } from './CityTerrainAndRoads';
import { CombatEntities3D } from './CombatEntities3D';
import { DamagedBuildings } from './DamagedBuildings';
import { OvergrownVegetation } from './OvergrownVegetation';
import { createWorldTextures } from './proceduralTextures';
import { SkyAndAtmosphere } from './SkyAndAtmosphere';
import { StoryWorldEntities3D } from './StoryWorldEntities3D';
import { WorldCameraRig } from './WorldCameraRig';
import { WorldImpactEffect3D } from './WorldImpactEffect3D';

interface WorldSceneCanvasProps {
  interactive: boolean;
  paused: boolean;
  controlMode: WorldControlMode;
  activePresetId: CameraPresetId;
  transitionTrigger: number;
  playerResetSignal: number;
  respawnSignal: number;
  atmosphereMode: AtmosphereMode;
  graphicsQuality: GraphicsQuality;
  currentChapterId: number;
  unlockedChapters: number[];
  completedChapters: number[];
  combatLockedChapters: number[];
  collectedClueIds: string[];
  collectedBonusIds: string[];
  weaponUnlocked: boolean;
  initialPlayerPos?: [number, number, number];
  initialPlayerYaw?: number;
  initialEnergy?: number;
  initialHealth?: number;
  energyBoostSignal?: { seq: number; amount: number };
  healthBoostSignal?: { seq: number; amount: number; maxHealthBonus?: number };
  worldActionSignal?: { seq: number; command: WorldActionCommand | null };
  cameraFocus?: CameraFocusState | null;
  impactEffectSignal?: WorldImpactSignal | null;
  cameraSensitivity: number;
  controlSensitivity: number;
  inputRef: RefObject<CrossDeviceInputState>;
  onInteractPressed?: (posX: number, posZ: number) => void;
  onInteractCrystal?: (chapterId: number) => void;
  onInteractClue?: (chapterId: number) => void;
  onInteractNpc?: (chapterId: number) => void;
  onJumpTriggered?: () => void;
  onShotFired?: () => void;
  onReloadStarted?: () => void;
  onDodgeTriggered?: () => void;
  onTargetHit?: (destroyed: boolean) => void;
  onEnemyHit?: (
    enemyName: string,
    blockedByShield: boolean,
    defeated: boolean,
    xpReward: number,
  ) => void;
  onAmbushTriggered?: (chapterId: number) => void;
  onLootCollected?: (kind: LootKind, amount: number) => void;
  onPlayerDamaged?: (amount: number, defeatedNow: boolean) => void;
  onPlayerStateChange?: (snapshot: PlayerStateSnapshot) => void;
  onCombatStateChange?: (snapshot: CombatSnapshot) => void;
}

interface WorldBoundaryProps {
  children: ReactNode;
}

interface WorldBoundaryState {
  hasError: boolean;
}

class WorldErrorBoundary extends Component<WorldBoundaryProps, WorldBoundaryState> {
  state: WorldBoundaryState = { hasError: false };

  static getDerivedStateFromError(): WorldBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 bg-[#07080A]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 68% 45%, rgba(217, 93, 36, 0.2) 0%, rgba(16, 19, 24, 0.7) 42%, rgba(7, 8, 10, 1) 76%)',
          }}
        />
      );
    }
    return this.props.children;
  }
}

function SoftwareGlWorldPacer({
  isSoftwareGl,
  paused,
}: {
  isSoftwareGl: boolean;
  paused: boolean;
}) {
  const { invalidate } = useThree();

  useEffect(() => {
    if (paused) return;
    invalidate();
    if (!isSoftwareGl) return;
    const timer = window.setInterval(() => {
      invalidate();
    }, 33);
    return () => window.clearInterval(timer);
  }, [isSoftwareGl, paused, invalidate]);

  return null;
}

function SectorSceneContent({
  atmosphereMode,
  activePresetId,
  transitionTrigger,
  playerResetSignal,
  respawnSignal,
  isSoftwareGl,
  graphicsQuality,
  interactive,
  paused,
  controlMode,
  currentChapterId,
  unlockedChapters,
  completedChapters,
  combatLockedChapters,
  collectedClueIds,
  collectedBonusIds,
  weaponUnlocked,
  initialPlayerPos,
  initialPlayerYaw,
  initialEnergy,
  initialHealth,
  energyBoostSignal,
  healthBoostSignal,
  worldActionSignal,
  cameraFocus,
  impactEffectSignal,
  cameraSensitivity,
  controlSensitivity,
  inputRef,
  onInteractPressed,
  onInteractCrystal,
  onInteractClue,
  onInteractNpc,
  onJumpTriggered,
  onShotFired,
  onReloadStarted,
  onDodgeTriggered,
  onTargetHit,
  onEnemyHit,
  onAmbushTriggered,
  onLootCollected,
  onPlayerDamaged,
  onPlayerStateChange,
  onCombatStateChange,
}: {
  atmosphereMode: AtmosphereMode;
  activePresetId: CameraPresetId;
  transitionTrigger: number;
  playerResetSignal: number;
  respawnSignal: number;
  isSoftwareGl: boolean;
  graphicsQuality: GraphicsQuality;
  interactive: boolean;
  paused: boolean;
  controlMode: WorldControlMode;
  currentChapterId: number;
  unlockedChapters: number[];
  completedChapters: number[];
  combatLockedChapters: number[];
  collectedClueIds: string[];
  collectedBonusIds: string[];
  weaponUnlocked: boolean;
  initialPlayerPos?: [number, number, number];
  initialPlayerYaw?: number;
  initialEnergy?: number;
  initialHealth?: number;
  energyBoostSignal?: { seq: number; amount: number };
  healthBoostSignal?: { seq: number; amount: number; maxHealthBonus?: number };
  worldActionSignal?: { seq: number; command: WorldActionCommand | null };
  cameraFocus?: CameraFocusState | null;
  impactEffectSignal?: WorldImpactSignal | null;
  cameraSensitivity: number;
  controlSensitivity: number;
  inputRef: RefObject<CrossDeviceInputState>;
  onInteractPressed?: (posX: number, posZ: number) => void;
  onInteractCrystal?: (chapterId: number) => void;
  onInteractClue?: (chapterId: number) => void;
  onInteractNpc?: (chapterId: number) => void;
  onJumpTriggered?: () => void;
  onShotFired?: () => void;
  onReloadStarted?: () => void;
  onDodgeTriggered?: () => void;
  onTargetHit?: (destroyed: boolean) => void;
  onEnemyHit?: (
    enemyName: string,
    blockedByShield: boolean,
    defeated: boolean,
    xpReward: number,
  ) => void;
  onAmbushTriggered?: (chapterId: number) => void;
  onLootCollected?: (kind: LootKind, amount: number) => void;
  onPlayerDamaged?: (amount: number, defeatedNow: boolean) => void;
  onPlayerStateChange?: (snapshot: PlayerStateSnapshot) => void;
  onCombatStateChange?: (snapshot: CombatSnapshot) => void;
}) {
  const { gl } = useThree();
  const atmosphere = ATMOSPHERE_CONFIGS[atmosphereMode];
  const projectilesRef = useRef<PulseProjectile[]>([]);
  const targetsRef = useRef<CalibrationTargetState[]>(createInitialTargets());
  const enemiesRef = useRef<EnemyUnitState[]>(createCampaignEnemies(completedChapters));
  const lootRef = useRef<LootDropState[]>([]);

  const textures = useMemo(() => {
    const maxAnisotropy = Math.min(gl.capabilities.getMaxAnisotropy(), 8);
    return createWorldTextures(maxAnisotropy, graphicsQuality);
  }, [gl, graphicsQuality]);

  useEffect(() => {
    return () => {
      textures.dispose();
    };
  }, [textures]);

  useFrame((state, delta) => {
    state.gl.toneMappingExposure = THREE.MathUtils.damp(
      state.gl.toneMappingExposure,
      atmosphere.exposure,
      4,
      Math.min(delta, 0.05),
    );
  });

  const activePreset =
    CAMERA_PRESETS.find((preset) => preset.id === activePresetId) ?? CAMERA_PRESETS[0];

  const useThirdPerson = interactive && controlMode === 'play';
  const useFreeOrTitleCam = !useThirdPerson;
  const securityGateUnlocked = completedChapters.includes(3);
  const conduitBridgeUnlocked = completedChapters.includes(4);
  const powerRestored = completedChapters.includes(2);
  const eastGridRestored = completedChapters.includes(8);
  const coreRestored = completedChapters.includes(10);

  return (
    <>
      <SoftwareGlWorldPacer isSoftwareGl={isSoftwareGl} paused={paused} />
      <SkyAndAtmosphere
        atmosphere={atmosphere}
        isSoftwareGl={isSoftwareGl}
        graphicsQuality={graphicsQuality}
      />

      {useFreeOrTitleCam && (
        <WorldCameraRig
          activePreset={activePreset}
          transitionTrigger={transitionTrigger}
          isSoftwareGl={isSoftwareGl}
          interactive={interactive && controlMode === 'freecam'}
          paused={paused}
        />
      )}

      <ThirdPersonController
        active={useThirdPerson}
        paused={paused}
        resetSignal={playerResetSignal}
        respawnSignal={respawnSignal}
        weaponUnlocked={weaponUnlocked}
        unlockedChapters={unlockedChapters}
        completedChapters={completedChapters}
        initialPos={initialPlayerPos}
        initialYaw={initialPlayerYaw}
        initialEnergy={initialEnergy}
        initialHealth={initialHealth}
        energyBoostSignal={energyBoostSignal}
        healthBoostSignal={healthBoostSignal}
        worldActionSignal={worldActionSignal}
        cameraFocus={cameraFocus}
        cameraSensitivity={cameraSensitivity}
        controlSensitivity={controlSensitivity}
        securityGateUnlocked={securityGateUnlocked}
        conduitBridgeUnlocked={conduitBridgeUnlocked}
        inputRef={inputRef}
        projectilesRef={projectilesRef}
        targetsRef={targetsRef}
        enemiesRef={enemiesRef}
        lootRef={lootRef}
        onInteractPressed={onInteractPressed}
        onJumpTriggered={onJumpTriggered}
        onShotFired={onShotFired}
        onReloadStarted={onReloadStarted}
        onDodgeTriggered={onDodgeTriggered}
        onTargetHit={onTargetHit}
        onEnemyHit={onEnemyHit}
        onAmbushTriggered={onAmbushTriggered}
        onLootCollected={onLootCollected}
        onPlayerDamaged={onPlayerDamaged}
        onStateChange={onPlayerStateChange}
        onCombatStateChange={onCombatStateChange}
      />

      <CityTerrainAndRoads textures={textures} />
      <DamagedBuildings textures={textures} />
      <OvergrownVegetation graphicsQuality={graphicsQuality} paused={paused} />
      <CityInfrastructure
        streetLightIntensity={
          powerRestored ? atmosphere.streetLightIntensity * 1.45 : atmosphere.streetLightIntensity
        }
        graphicsQuality={graphicsQuality}
        powerRestored={powerRestored}
        eastGridRestored={eastGridRestored}
        coreRestored={coreRestored}
      />
      <CombatEntities3D
        projectilesRef={projectilesRef}
        targetsRef={targetsRef}
        enemiesRef={enemiesRef}
        lootRef={lootRef}
        unlockedChapters={unlockedChapters}
        completedChapters={completedChapters}
        paused={paused}
      />
      <StoryWorldEntities3D
        currentChapterId={currentChapterId}
        unlockedChapters={unlockedChapters}
        completedChapters={completedChapters}
        combatLockedChapters={combatLockedChapters}
        collectedClueIds={collectedClueIds}
        collectedBonusIds={collectedBonusIds}
        onInteractCrystal={onInteractCrystal}
        onInteractClue={onInteractClue}
        onInteractNpc={onInteractNpc}
      />
      <WorldImpactEffect3D signal={impactEffectSignal ?? null} />
    </>
  );
}

export const WorldSceneCanvas = memo(function WorldSceneCanvas({
  interactive,
  paused,
  controlMode,
  activePresetId,
  transitionTrigger,
  playerResetSignal,
  respawnSignal,
  atmosphereMode,
  graphicsQuality,
  currentChapterId,
  unlockedChapters,
  completedChapters,
  combatLockedChapters,
  collectedClueIds,
  collectedBonusIds,
  weaponUnlocked,
  initialPlayerPos,
  initialPlayerYaw,
  initialEnergy,
  initialHealth,
  energyBoostSignal,
  healthBoostSignal,
  worldActionSignal,
  cameraFocus,
  impactEffectSignal,
  cameraSensitivity,
  controlSensitivity,
  inputRef,
  onInteractPressed,
  onInteractCrystal,
  onInteractClue,
  onInteractNpc,
  onJumpTriggered,
  onShotFired,
  onReloadStarted,
  onDodgeTriggered,
  onTargetHit,
  onEnemyHit,
  onAmbushTriggered,
  onLootCollected,
  onPlayerDamaged,
  onPlayerStateChange,
  onCombatStateChange,
}: WorldSceneCanvasProps) {
  const webglProfile = useMemo(() => probeWebGLProfile(), []);
  const envTargetRef = useRef<THREE.WebGLRenderTarget | null>(null);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    return () => {
      envTargetRef.current?.dispose();
      envTargetRef.current = null;
    };
  }, []);

  if (!webglProfile.available || contextLost) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 bg-[#07080A]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 68% 45%, rgba(217, 93, 36, 0.18) 0%, rgba(16, 19, 24, 0.65) 42%, rgba(7, 8, 10, 1) 76%)',
        }}
      />
    );
  }

  const dprSetting: number | [number, number] = webglProfile.isSoftwareGl
    ? [0.75, 1]
    : graphicsQuality === 'low'
      ? 1
      : graphicsQuality === 'medium'
        ? [1, 1.25]
        : [1, 1.5];

  return (
    <WorldErrorBoundary>
      <div
        className={`fixed inset-0 z-0 ${interactive ? 'pointer-events-auto' : 'pointer-events-none'}`}
      >
        <Canvas
          dpr={dprSetting}
          shadows={!webglProfile.isSoftwareGl && graphicsQuality !== 'low'}
          frameloop={paused || webglProfile.isSoftwareGl ? 'demand' : 'always'}
          camera={{ position: [22, 12.5, 28], fov: 48, near: 0.25, far: 260 }}
          gl={{
            antialias: !webglProfile.isSoftwareGl && graphicsQuality !== 'low',
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.06,
          }}
          onCreated={({ gl, scene }) => {
            gl.outputColorSpace = THREE.SRGBColorSpace;
            const pmremGenerator = new THREE.PMREMGenerator(gl);
            const roomEnv = new RoomEnvironment();
            const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
            envTargetRef.current?.dispose();
            envTargetRef.current = envTarget;
            scene.environment = envTarget.texture;
            roomEnv.dispose();
            pmremGenerator.dispose();

            const canvasEl = gl.domElement;
            canvasEl.addEventListener('webglcontextlost', (event) => {
              event.preventDefault();
              setContextLost(true);
            });
            canvasEl.addEventListener('webglcontextrestored', () => {
              setContextLost(false);
            });
          }}
        >
          <SectorSceneContent
            atmosphereMode={atmosphereMode}
            activePresetId={activePresetId}
            transitionTrigger={transitionTrigger}
            playerResetSignal={playerResetSignal}
            respawnSignal={respawnSignal}
            isSoftwareGl={webglProfile.isSoftwareGl}
            graphicsQuality={graphicsQuality}
            interactive={interactive}
            paused={paused}
            controlMode={controlMode}
            currentChapterId={currentChapterId}
            unlockedChapters={unlockedChapters}
            completedChapters={completedChapters}
            combatLockedChapters={combatLockedChapters}
            collectedClueIds={collectedClueIds}
            collectedBonusIds={collectedBonusIds}
            weaponUnlocked={weaponUnlocked}
            initialPlayerPos={initialPlayerPos}
            initialPlayerYaw={initialPlayerYaw}
            initialEnergy={initialEnergy}
            initialHealth={initialHealth}
            energyBoostSignal={energyBoostSignal}
            healthBoostSignal={healthBoostSignal}
            worldActionSignal={worldActionSignal}
            cameraFocus={cameraFocus}
            impactEffectSignal={impactEffectSignal}
            cameraSensitivity={cameraSensitivity}
            controlSensitivity={controlSensitivity}
            inputRef={inputRef}
            onInteractPressed={onInteractPressed}
            onInteractCrystal={onInteractCrystal}
            onInteractClue={onInteractClue}
            onInteractNpc={onInteractNpc}
            onJumpTriggered={onJumpTriggered}
            onShotFired={onShotFired}
            onReloadStarted={onReloadStarted}
            onDodgeTriggered={onDodgeTriggered}
            onTargetHit={onTargetHit}
            onEnemyHit={onEnemyHit}
            onAmbushTriggered={onAmbushTriggered}
            onLootCollected={onLootCollected}
            onPlayerDamaged={onPlayerDamaged}
            onPlayerStateChange={onPlayerStateChange}
            onCombatStateChange={onCombatStateChange}
          />
        </Canvas>
      </div>
    </WorldErrorBoundary>
  );
});
