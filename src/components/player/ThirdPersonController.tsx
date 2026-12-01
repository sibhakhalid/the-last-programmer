import { type RefObject, useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  applyPlayerDamage,
  checkProjectileHitEnemy,
  checkProjectileHitTarget,
  createCampaignEnemies,
  DODGE_COOLDOWN,
  DODGE_DURATION,
  DODGE_ENERGY_COST,
  DODGE_SPEED,
  fireWeaponShot,
  getActiveAmbushInfo,
  PHASE_A_HAZARD_ZONES,
  pointHitsStaticBox,
  segmentHitsVerticalCylinder,
  startWeaponReload,
  stepEnemyAI,
  stepTargetsRespawn,
  stepWeaponTimers,
} from '../../combat/combatSimulation';
import type { WorldActionCommand } from '../../combat/worldActionBridge';
import type { CameraFocusState } from '../../config/cameraFocusConfig';
import {
  getGroundHeightAt,
  PLAYER_SPAWN,
  resolvePlayerCollisions,
} from '../../config/worldColliders';
import {
  type CalibrationTargetState,
  type CombatSnapshot,
  DEFAULT_HEALTH_STATE,
  DEFAULT_WEAPON_STATE,
  type EnemyUnitState,
  type LootDropState,
  type LootKind,
  type PlayerHealthState,
  type PlayerWeaponState,
  type PulseProjectile,
} from '../../types/combat';
import type {
  CharacterAnimState,
  CrossDeviceInputState,
  PlayerStateSnapshot,
} from '../../types/player';
import { SurvivorCharacter } from './SurvivorCharacter';

interface ThirdPersonControllerProps {
  active: boolean;
  paused: boolean;
  resetSignal: number;
  respawnSignal?: number;
  weaponUnlocked: boolean;
  unlockedChapters: number[];
  completedChapters: number[];
  initialPos?: [number, number, number];
  initialYaw?: number;
  initialEnergy?: number;
  initialHealth?: number;
  energyBoostSignal?: { seq: number; amount: number };
  healthBoostSignal?: { seq: number; amount: number; maxHealthBonus?: number };
  worldActionSignal?: { seq: number; command: WorldActionCommand | null };
  cameraSensitivity?: number;
  controlSensitivity?: number;
  securityGateUnlocked?: boolean;
  conduitBridgeUnlocked?: boolean;
  cameraFocus?: CameraFocusState | null;
  inputRef: RefObject<CrossDeviceInputState>;
  projectilesRef: RefObject<PulseProjectile[]>;
  targetsRef: RefObject<CalibrationTargetState[]>;
  enemiesRef: RefObject<EnemyUnitState[]>;
  lootRef: RefObject<LootDropState[]>;
  onInteractPressed?: (posX: number, posZ: number) => void;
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
  onStateChange?: (snapshot: PlayerStateSnapshot) => void;
  onCombatStateChange?: (snapshot: CombatSnapshot) => void;
}

const WALK_SPEED = 4.2;
const RUN_SPEED = 8.4;
const JUMP_VELOCITY = 7.8;
const GRAVITY = -21.5;

const _desiredMove = new THREE.Vector3();
const _camGoal = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _camForward = new THREE.Vector3();
const _aimPoint = new THREE.Vector3();
const _muzzleOrigin = new THREE.Vector3();
const _shotDir = new THREE.Vector3();

function shortestAngleDiff(from: number, to: number): number {
  let diff = (to - from + Math.PI) % (Math.PI * 2);
  if (diff < 0) diff += Math.PI * 2;
  return diff - Math.PI;
}

function getDamageBonusForChapters(completedChapters: number[]): number {
  let bonus = 0;
  if (completedChapters.includes(2)) bonus += 10;
  if (completedChapters.includes(4)) bonus += 10;
  if (completedChapters.includes(8)) bonus += 10;
  return bonus;
}

export function ThirdPersonController({
  active,
  paused,
  resetSignal,
  respawnSignal = 0,
  weaponUnlocked,
  unlockedChapters,
  completedChapters,
  initialPos = PLAYER_SPAWN,
  initialYaw = Math.PI,
  initialEnergy = 100,
  initialHealth = 100,
  energyBoostSignal,
  healthBoostSignal,
  worldActionSignal,
  cameraSensitivity = 1.0,
  controlSensitivity = 1.0,
  securityGateUnlocked = false,
  conduitBridgeUnlocked = false,
  cameraFocus = null,
  inputRef,
  projectilesRef,
  targetsRef,
  enemiesRef,
  lootRef,
  onInteractPressed,
  onJumpTriggered,
  onShotFired,
  onReloadStarted,
  onDodgeTriggered,
  onTargetHit,
  onEnemyHit,
  onAmbushTriggered,
  onLootCollected,
  onPlayerDamaged,
  onStateChange,
  onCombatStateChange,
}: ThirdPersonControllerProps) {
  const playerGroupRef = useRef<THREE.Group>(null);

  const orbitRef = useRef({
    yaw: 0.0,
    targetYaw: 0.0,
    pitch: 0.34,
    targetPitch: 0.34,
    distance: 6.2,
    targetDistance: 6.2,
    cursorOffsetYaw: 0,
    cursorOffsetPitch: 0,
    shoulderOffset: 0,
  });

  const physicsRef = useRef({
    pos: new THREE.Vector3(...initialPos),
    velXZ: new THREE.Vector2(0, 0),
    velY: 0,
    yaw: initialYaw,
    grounded: true,
    interactTimer: 0,
    shootTimer: 0,
    turnDelta: 0,
    atBoundary: false,
    energy: initialEnergy,
    dodgeTimer: 0,
    dodgeDirX: 0,
    dodgeDirZ: -1,
  });

  const initialMaxHp = unlockedChapters.includes(2) ? 120 : DEFAULT_HEALTH_STATE.maxHealth;

  const weaponRef = useRef<PlayerWeaponState>({
    ...DEFAULT_WEAPON_STATE,
    unlocked: weaponUnlocked,
    damageBonus: getDamageBonusForChapters(completedChapters),
  });
  const healthRef = useRef<PlayerHealthState>({
    ...DEFAULT_HEALTH_STATE,
    maxHealth: initialMaxHp,
    health: Math.min(initialMaxHp, Math.max(1, initialHealth)),
    isDefeated: initialHealth <= 0,
  });
  const nextProjIdRef = useRef({ current: 1 });
  const lastHitMarkerAtRef = useRef(0);
  const targetsHitCountRef = useRef(0);
  const enemiesDefeatedCountRef = useRef(0);
  const muzzleFlashRef = useRef(0);

  const camInitializedRef = useRef(false);
  const smoothedLookRef = useRef(new THREE.Vector3(initialPos[0], 1.45, initialPos[2]));
  const lastBoostSeqRef = useRef(0);
  const lastHealthBoostSeqRef = useRef(0);
  const lastRespawnSeqRef = useRef(respawnSignal);
  const lastWorldActionSeqRef = useRef(0);

  const [animState, setAnimState] = useState<CharacterAnimState>('idle');
  const animStateRef = useRef<CharacterAnimState>('idle');
  const speedRatioRef = useRef(0);
  const turnDeltaRef = useRef(0);
  const lastReportRef = useRef<{
    anim: CharacterAnimState;
    time: number;
    posX: number;
    posZ: number;
    yaw: number;
    camYaw: number;
    energy: number;
    health: number;
    aiming: boolean;
  }>({
    anim: 'idle',
    time: 0,
    posX: initialPos[0],
    posZ: initialPos[2],
    yaw: initialYaw,
    camYaw: 0,
    energy: initialEnergy,
    health: initialHealth,
    aiming: false,
  });

  const cachedLockedChaptersRef = useRef<number[]>([]);
  const lastCombatReportRef = useRef<{
    unlocked: boolean;
    ammo: number;
    reserve: number;
    reloading: boolean;
    reloadStep: number;
    aiming: boolean;
    dodging: boolean;
    dodgeStep: number;
    health: number;
    maxHealth: number;
    defeated: boolean;
    hitAt: number;
    defeatedEnemies: number;
    targetsHit: number;
    activeEnemyCount: number;
    ambushChapterId: number | null;
    ambushCount: number;
  }>({
    unlocked: weaponUnlocked,
    ammo: DEFAULT_WEAPON_STATE.ammo,
    reserve: DEFAULT_WEAPON_STATE.reserveAmmo,
    reloading: false,
    reloadStep: 0,
    aiming: false,
    dodging: false,
    dodgeStep: 0,
    health: initialHealth,
    maxHealth: initialMaxHp,
    defeated: initialHealth <= 0,
    hitAt: 0,
    defeatedEnemies: 0,
    targetsHit: 0,
    activeEnemyCount: 0,
    ambushChapterId: null,
    ambushCount: 0,
  });

  // Keep unlocked flag synced
  useEffect(() => {
    weaponRef.current = { ...weaponRef.current, unlocked: weaponUnlocked };
  }, [weaponUnlocked]);

  // Reset on New Game / Chapter Deploy
  useEffect(() => {
    const p = physicsRef.current;
    p.pos.set(...initialPos);
    p.velXZ.set(0, 0);
    p.velY = 0;
    p.yaw = initialYaw;
    p.grounded = true;
    p.interactTimer = 0;
    p.shootTimer = 0;
    p.dodgeTimer = 0;
    p.atBoundary = false;
    p.energy = initialEnergy;
    const resetMaxHp = unlockedChapters.includes(2) ? 120 : DEFAULT_HEALTH_STATE.maxHealth;
    const resetHealth = Math.min(resetMaxHp, Math.max(1, initialHealth));
    weaponRef.current = {
      ...DEFAULT_WEAPON_STATE,
      unlocked: weaponUnlocked,
      damageBonus: getDamageBonusForChapters(completedChapters),
    };
    healthRef.current = {
      ...DEFAULT_HEALTH_STATE,
      maxHealth: resetMaxHp,
      health: resetHealth,
      isDefeated: initialHealth <= 0,
    };
    projectilesRef.current.length = 0;
    lootRef.current.length = 0;
    enemiesRef.current = createCampaignEnemies(completedChapters);
    enemiesDefeatedCountRef.current = 0;
    targetsHitCountRef.current = 0;
    muzzleFlashRef.current = 0;

    orbitRef.current.yaw = 0.0;
    orbitRef.current.targetYaw = 0.0;
    orbitRef.current.pitch = 0.34;
    orbitRef.current.targetPitch = 0.34;
    orbitRef.current.distance = 6.2;
    orbitRef.current.targetDistance = 6.2;
    orbitRef.current.cursorOffsetYaw = 0;
    orbitRef.current.cursorOffsetPitch = 0;
    orbitRef.current.shoulderOffset = 0;
    camInitializedRef.current = false;

    lastReportRef.current = {
      anim: 'idle',
      time: 0,
      posX: initialPos[0],
      posZ: initialPos[2],
      yaw: initialYaw,
      camYaw: 0,
      energy: initialEnergy,
      health: resetHealth,
      aiming: false,
    };
    onStateChange?.({
      animState: 'idle',
      speed: 0,
      grounded: true,
      atBoundary: false,
      posX: initialPos[0],
      posZ: initialPos[2],
      yaw: initialYaw,
      cameraYaw: 0,
      energy: initialEnergy,
      health: resetHealth,
      isAiming: false,
      isDodging: false,
    });

    const initAmbush = getActiveAmbushInfo(enemiesRef.current, unlockedChapters);
    cachedLockedChaptersRef.current = initAmbush.combatLockedChapters;
    onCombatStateChange?.({
      weapon: { ...weaponRef.current },
      health: { ...healthRef.current },
      lastHitMarkerAt: lastHitMarkerAtRef.current,
      targetsHitCount: targetsHitCountRef.current,
      enemiesDefeatedCount: enemiesDefeatedCountRef.current,
      activeEnemyCount: enemiesRef.current.filter(
        (e) => !e.defeated && !e.friendly && unlockedChapters.includes(e.chapterId),
      ).length,
      activeAmbushChapterId: initAmbush.activeAmbushChapterId,
      activeAmbushEnemyCount: initAmbush.activeAmbushEnemyCount,
      combatLockedChapters: cachedLockedChaptersRef.current,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetSignal]);

  // Execute Safe Python-to-Gameplay Bridge Actions
  useEffect(() => {
    if (
      !worldActionSignal ||
      !worldActionSignal.command ||
      worldActionSignal.seq === lastWorldActionSeqRef.current
    ) {
      return;
    }
    lastWorldActionSeqRef.current = worldActionSignal.seq;
    const cmd = worldActionSignal.command;

    if (cmd === 'unlock_pulse_carbine') {
      weaponRef.current = { ...weaponRef.current, unlocked: true };
      const boostedMax = Math.max(healthRef.current.maxHealth, 120);
      healthRef.current = {
        ...healthRef.current,
        maxHealth: boostedMax,
        health: boostedMax,
        isDefeated: false,
      };
    } else if (
      cmd === 'boost_carbine_damage' ||
      cmd === 'restore_substation_power' ||
      cmd === 'extend_conduit_bridge' ||
      cmd === 'cool_east_vents'
    ) {
      weaponRef.current = {
        ...weaponRef.current,
        unlocked: true,
        damageBonus: weaponRef.current.damageBonus + 10,
      };
    } else if (cmd === 'open_security_gate' || cmd === 'flip_turrets_friendly') {
      enemiesRef.current.forEach((e) => {
        if (e.kind === 'turret') e.friendly = true;
      });
      weaponRef.current = {
        ...weaponRef.current,
        reserveAmmo: weaponRef.current.reserveAmmo + 24,
      };
    } else if (cmd === 'reboot_courtyard_allies' || cmd === 'deploy_oop_defense_tower') {
      healthRef.current = {
        ...healthRef.current,
        health: Math.min(healthRef.current.maxHealth, healthRef.current.health + 30),
      };
      physicsRef.current.energy = Math.min(100, physicsRef.current.energy + 40);
      weaponRef.current = {
        ...weaponRef.current,
        reserveAmmo: weaponRef.current.reserveAmmo + 24,
      };
    } else if (cmd === 'raise_watchtower') {
      healthRef.current = {
        ...healthRef.current,
        health: Math.min(healthRef.current.maxHealth, healthRef.current.health + 35),
      };
      physicsRef.current.energy = Math.min(100, physicsRef.current.energy + 50);
    } else if (cmd === 'unseal_lab_hatch' || cmd === 'drop_boss_shield') {
      enemiesRef.current.forEach((e) => {
        if (e.kind === 'mech' || e.kind === 'boss') e.shielded = false;
      });
      if (cmd === 'unseal_lab_hatch') {
        healthRef.current = {
          ...healthRef.current,
          health: Math.min(healthRef.current.maxHealth, healthRef.current.health + 40),
        };
      }
    } else if (cmd === 'restore_central_core') {
      healthRef.current = {
        ...healthRef.current,
        health: healthRef.current.maxHealth,
        isDefeated: false,
      };
      physicsRef.current.energy = 100;
    }
  }, [worldActionSignal, enemiesRef]);

  // Respawn at checkpoint when player triggers Respawn from Defeated modal
  useEffect(() => {
    if (respawnSignal === lastRespawnSeqRef.current) return;
    lastRespawnSeqRef.current = respawnSignal;
    const p = physicsRef.current;
    p.pos.set(...PLAYER_SPAWN);
    p.velXZ.set(0, 0);
    p.velY = 0;
    p.yaw = Math.PI;
    p.grounded = true;
    p.dodgeTimer = 0;
    p.shootTimer = 0;
    p.energy = 100;
    weaponRef.current = {
      ...DEFAULT_WEAPON_STATE,
      unlocked: weaponUnlocked,
      damageBonus: weaponRef.current.damageBonus,
      reserveAmmo: Math.max(weaponRef.current.reserveAmmo, 48),
    };
    const respawnMaxHp = unlockedChapters.includes(2) ? 120 : DEFAULT_HEALTH_STATE.maxHealth;
    healthRef.current = {
      ...DEFAULT_HEALTH_STATE,
      maxHealth: respawnMaxHp,
      health: respawnMaxHp,
      invulnTimer: 1.6,
      respawns: healthRef.current.respawns + 1,
    };
    projectilesRef.current.length = 0;
    camInitializedRef.current = false;

    lastReportRef.current = {
      anim: 'idle',
      time: 0,
      posX: PLAYER_SPAWN[0],
      posZ: PLAYER_SPAWN[2],
      yaw: Math.PI,
      camYaw: orbitRef.current.yaw,
      energy: 100,
      health: respawnMaxHp,
      aiming: false,
    };
    onStateChange?.({
      animState: 'idle',
      speed: 0,
      grounded: true,
      atBoundary: false,
      posX: PLAYER_SPAWN[0],
      posZ: PLAYER_SPAWN[2],
      yaw: Math.PI,
      cameraYaw: orbitRef.current.yaw,
      energy: 100,
      health: respawnMaxHp,
      isAiming: false,
      isDodging: false,
    });

    const respawnAmbush = getActiveAmbushInfo(enemiesRef.current, unlockedChapters);
    cachedLockedChaptersRef.current = respawnAmbush.combatLockedChapters;
    onCombatStateChange?.({
      weapon: { ...weaponRef.current },
      health: { ...healthRef.current },
      lastHitMarkerAt: lastHitMarkerAtRef.current,
      targetsHitCount: targetsHitCountRef.current,
      enemiesDefeatedCount: enemiesDefeatedCountRef.current,
      activeEnemyCount: enemiesRef.current.filter(
        (e) => !e.defeated && !e.friendly && unlockedChapters.includes(e.chapterId),
      ).length,
      activeAmbushChapterId: respawnAmbush.activeAmbushChapterId,
      activeAmbushEnemyCount: respawnAmbush.activeAmbushEnemyCount,
      combatLockedChapters: cachedLockedChaptersRef.current,
    });
  }, [
    respawnSignal,
    weaponUnlocked,
    unlockedChapters,
    projectilesRef,
    enemiesRef,
    onStateChange,
    onCombatStateChange,
  ]);

  // Apply consumable energy boost
  useEffect(() => {
    if (!energyBoostSignal || energyBoostSignal.seq === lastBoostSeqRef.current) return;
    lastBoostSeqRef.current = energyBoostSignal.seq;
    physicsRef.current.energy = Math.min(100, physicsRef.current.energy + energyBoostSignal.amount);
  }, [energyBoostSignal]);

  // Apply consumable / gift health boost
  useEffect(() => {
    if (!healthBoostSignal || healthBoostSignal.seq === lastHealthBoostSeqRef.current) return;
    lastHealthBoostSeqRef.current = healthBoostSignal.seq;
    if (!healthRef.current.isDefeated) {
      const nextMax = healthRef.current.maxHealth + (healthBoostSignal.maxHealthBonus ?? 0);
      healthRef.current = {
        ...healthRef.current,
        maxHealth: nextMax,
        health: Math.min(nextMax, healthRef.current.health + healthBoostSignal.amount),
      };
    }
  }, [healthBoostSignal]);

  useFrame((state, delta) => {
    const p = physicsRef.current;
    const dt = Math.min(delta, 0.05);
    const nowMs = Date.now();

    if (active && !paused && !healthRef.current.isDefeated) {
      if (cameraFocus) {
        p.velXZ.set(0, 0);
        p.shootTimer = 0;
        p.interactTimer = 0;
        if (animStateRef.current !== 'idle') {
          animStateRef.current = 'idle';
          setAnimState('idle');
        }
        speedRatioRef.current = 0;

        const t = state.clock.elapsedTime;
        const swayX = cameraFocus.phase === 'reaction' ? Math.sin(t * 0.95) * 0.35 : 0;
        const swayY = cameraFocus.phase === 'reaction' ? Math.cos(t * 0.8) * 0.14 : 0;

        _camGoal.set(
          cameraFocus.cameraPos[0] + swayX,
          cameraFocus.cameraPos[1] + swayY,
          cameraFocus.cameraPos[2],
        );
        _lookTarget.set(cameraFocus.focusPos[0], cameraFocus.focusPos[1], cameraFocus.focusPos[2]);

        const cam = state.camera;
        const posLambda = cameraFocus.phase === 'intro' ? 6.4 : 5.4;
        const lookLambda = 7.6;
        if (!camInitializedRef.current) {
          cam.position.copy(_camGoal);
          smoothedLookRef.current.copy(_lookTarget);
          camInitializedRef.current = true;
        } else {
          cam.position.x = THREE.MathUtils.damp(cam.position.x, _camGoal.x, posLambda, dt);
          cam.position.y = THREE.MathUtils.damp(cam.position.y, _camGoal.y, posLambda, dt);
          cam.position.z = THREE.MathUtils.damp(cam.position.z, _camGoal.z, posLambda, dt);

          smoothedLookRef.current.x = THREE.MathUtils.damp(
            smoothedLookRef.current.x,
            _lookTarget.x,
            lookLambda,
            dt,
          );
          smoothedLookRef.current.y = THREE.MathUtils.damp(
            smoothedLookRef.current.y,
            _lookTarget.y,
            lookLambda,
            dt,
          );
          smoothedLookRef.current.z = THREE.MathUtils.damp(
            smoothedLookRef.current.z,
            _lookTarget.z,
            lookLambda,
            dt,
          );
        }
        cam.lookAt(smoothedLookRef.current);

        if (cam instanceof THREE.PerspectiveCamera) {
          if (Math.abs(cam.fov - cameraFocus.fov) > 0.05) {
            cam.fov = THREE.MathUtils.damp(cam.fov, cameraFocus.fov, 6.5, dt);
            cam.updateProjectionMatrix();
          }
        }

        if (playerGroupRef.current) {
          playerGroupRef.current.position.copy(p.pos);
          playerGroupRef.current.rotation.y = p.yaw;
        }
        return;
      }

      const input = inputRef.current;
      const orbit = orbitRef.current;
      const canCombat = weaponRef.current.unlocked;
      const effectiveAiming = canCombat && input.aiming;

      // 0. Smooth Camera Look (explicit drag / touch look only; no uncommanded edge-spin)
      if (input.cameraDeltaYaw !== 0 || input.cameraDeltaPitch !== 0) {
        const clampedYawDelta = THREE.MathUtils.clamp(input.cameraDeltaYaw, -0.45, 0.45);
        const clampedPitchDelta = THREE.MathUtils.clamp(input.cameraDeltaPitch, -0.35, 0.35);
        orbit.targetYaw += clampedYawDelta * cameraSensitivity;
        orbit.targetPitch = THREE.MathUtils.clamp(
          orbit.targetPitch + clampedPitchDelta * cameraSensitivity,
          0.12,
          1.05,
        );
        input.cameraDeltaYaw = 0;
        input.cameraDeltaPitch = 0;
      }

      if (input.pointerActive && effectiveAiming) {
        const nx = input.pointerNormX;
        const ny = input.pointerNormY;
        orbit.cursorOffsetYaw = THREE.MathUtils.damp(
          orbit.cursorOffsetYaw,
          -nx * 0.14 * cameraSensitivity,
          8,
          dt,
        );
        orbit.cursorOffsetPitch = THREE.MathUtils.damp(
          orbit.cursorOffsetPitch,
          ny * 0.12 * cameraSensitivity,
          8,
          dt,
        );
      } else {
        orbit.cursorOffsetYaw = THREE.MathUtils.damp(orbit.cursorOffsetYaw, 0, 7, dt);
        orbit.cursorOffsetPitch = THREE.MathUtils.damp(orbit.cursorOffsetPitch, 0, 7, dt);
      }

      if (input.cameraZoomDelta !== 0) {
        orbit.targetDistance = THREE.MathUtils.clamp(
          orbit.targetDistance + input.cameraZoomDelta,
          3.4,
          12.5,
        );
        input.cameraZoomDelta = 0;
      }

      const desiredCamDist = effectiveAiming
        ? Math.min(orbit.targetDistance, 4.35)
        : orbit.targetDistance;
      orbit.yaw = THREE.MathUtils.damp(orbit.yaw, orbit.targetYaw, 24, dt);
      orbit.pitch = THREE.MathUtils.damp(orbit.pitch, orbit.targetPitch, 24, dt);
      orbit.distance = THREE.MathUtils.damp(orbit.distance, desiredCamDist, 14, dt);
      orbit.shoulderOffset = THREE.MathUtils.damp(
        orbit.shoulderOffset,
        effectiveAiming ? 0.52 : 0,
        14,
        dt,
      );

      // Tick weapon & health timers
      const weaponStep = stepWeaponTimers(weaponRef.current, dt);
      weaponRef.current = {
        ...weaponStep.weapon,
        unlocked: canCombat,
        isAiming: effectiveAiming,
        isDodging: p.dodgeTimer > 0,
      };
      if (healthRef.current.invulnTimer > 0) {
        healthRef.current = {
          ...healthRef.current,
          invulnTimer: Math.max(0, healthRef.current.invulnTimer - dt),
        };
      }
      muzzleFlashRef.current = Math.max(0, muzzleFlashRef.current - dt);
      p.shootTimer = Math.max(0, p.shootTimer - dt);

      // 1. Edge-triggered jump, interact, reload, and dodge
      if (input.jumpQueued) {
        input.jumpQueued = false;
        if (p.grounded && p.dodgeTimer <= 0) {
          p.interactTimer = 0;
          p.velY = JUMP_VELOCITY;
          p.grounded = false;
          p.energy = Math.max(0, p.energy - 5);
          onJumpTriggered?.();
        }
      }

      if (input.interactQueued) {
        input.interactQueued = false;
        if (p.grounded && p.dodgeTimer <= 0) {
          p.interactTimer = 0.42;
          onInteractPressed?.(p.pos.x, p.pos.z);
        }
      }

      if (input.reloadQueued) {
        input.reloadQueued = false;
        if (canCombat) {
          const reloadRes = startWeaponReload(weaponRef.current);
          weaponRef.current = reloadRes.weapon;
          if (reloadRes.started) onReloadStarted?.();
        }
      }

      if (input.dodgeQueued) {
        input.dodgeQueued = false;
        if (
          canCombat &&
          p.dodgeTimer <= 0 &&
          weaponRef.current.dodgeCooldown <= 0 &&
          p.energy >= DODGE_ENERGY_COST
        ) {
          p.energy = Math.max(0, p.energy - DODGE_ENERGY_COST);
          p.dodgeTimer = DODGE_DURATION;
          weaponRef.current = {
            ...weaponRef.current,
            dodgeCooldown: DODGE_COOLDOWN,
            isDodging: true,
          };

          const rawRight = THREE.MathUtils.clamp(input.kbdMoveX + input.touchMoveX, -1, 1);
          const rawForward = THREE.MathUtils.clamp(input.kbdMoveY + input.touchMoveY, -1, 1);
          if (Math.hypot(rawRight, rawForward) > 0.1) {
            const camYaw = orbit.yaw;
            const dx = -Math.sin(camYaw) * rawForward + Math.cos(camYaw) * rawRight;
            const dz = -Math.cos(camYaw) * rawForward - Math.sin(camYaw) * rawRight;
            const len = Math.hypot(dx, dz) || 1;
            p.dodgeDirX = dx / len;
            p.dodgeDirZ = dz / len;
          } else {
            p.dodgeDirX = Math.sin(p.yaw);
            p.dodgeDirZ = Math.cos(p.yaw);
          }
          p.yaw = Math.atan2(p.dodgeDirX, p.dodgeDirZ);
          onDodgeTriggered?.();
        }
      }

      if (p.interactTimer > 0) {
        p.interactTimer = Math.max(0, p.interactTimer - dt);
      }

      // 2. Movement & Dodge Physics
      const rawRight = THREE.MathUtils.clamp(input.kbdMoveX + input.touchMoveX, -1, 1);
      const rawForward = THREE.MathUtils.clamp(input.kbdMoveY + input.touchMoveY, -1, 1);
      const inputMagnitude = Math.min(1, Math.hypot(rawRight, rawForward));

      _desiredMove.set(0, 0, 0);
      if (inputMagnitude > 0.05 && p.dodgeTimer <= 0) {
        p.interactTimer = 0;
        const camYaw = orbit.yaw;
        const forwardX = -Math.sin(camYaw);
        const forwardZ = -Math.cos(camYaw);
        const rightX = Math.cos(camYaw);
        const rightZ = -Math.sin(camYaw);

        _desiredMove.set(
          forwardX * rawForward + rightX * rawRight,
          0,
          forwardZ * rawForward + rightZ * rawRight,
        );
        if (_desiredMove.lengthSq() > 0.001) {
          _desiredMove.normalize();
        }
      }

      const touchMag = Math.hypot(input.touchMoveX, input.touchMoveY);
      const wantsSprint =
        (input.kbdSprint || input.touchSprint || touchMag > 0.78) && !effectiveAiming;
      const canSprint = p.energy > 3.5;
      const isRunning = wantsSprint && canSprint && _desiredMove.lengthSq() > 0.01;

      if (p.dodgeTimer > 0) {
        p.dodgeTimer = Math.max(0, p.dodgeTimer - dt);
        p.velXZ.set(p.dodgeDirX * DODGE_SPEED, p.dodgeDirZ * DODGE_SPEED);
      } else {
        if (isRunning) {
          p.energy = Math.max(0, p.energy - dt * 13);
        } else {
          const recoverRate = _desiredMove.lengthSq() > 0.01 ? 7.5 : 13.5;
          p.energy = Math.min(100, p.energy + dt * recoverRate);
        }

        const speedScalar = THREE.MathUtils.clamp(controlSensitivity, 0.65, 1.45);
        const baseSpeed = effectiveAiming ? WALK_SPEED * 0.85 : isRunning ? RUN_SPEED : WALK_SPEED;
        const targetSpeed =
          _desiredMove.lengthSq() > 0.01
            ? baseSpeed * inputMagnitude * (0.85 + 0.15 * speedScalar)
            : 0;
        const targetVx = _desiredMove.x * targetSpeed;
        const targetVz = _desiredMove.z * targetSpeed;

        const accel = (targetSpeed > 0 ? 11.5 : 14.0) * controlSensitivity;
        p.velXZ.x = THREE.MathUtils.damp(p.velXZ.x, targetVx, accel, dt);
        p.velXZ.y = THREE.MathUtils.damp(p.velXZ.y, targetVz, accel, dt);
      }

      // 3. Apply horizontal motion + collisions
      const candidateX = p.pos.x + p.velXZ.x * dt;
      const candidateZ = p.pos.z + p.velXZ.y * dt;
      const resolved = resolvePlayerCollisions(
        candidateX,
        candidateZ,
        0.45,
        securityGateUnlocked,
        conduitBridgeUnlocked,
      );
      p.pos.x = resolved.x;
      p.pos.z = resolved.z;
      p.atBoundary = resolved.hitBoundary;

      // 4. Smooth Follow Camera
      const effectiveYaw = orbit.yaw + orbit.cursorOffsetYaw;
      const effectivePitch = THREE.MathUtils.clamp(orbit.pitch + orbit.cursorOffsetPitch, 0.1, 1.1);
      const horizDist = Math.cos(effectivePitch) * orbit.distance;
      const vertDist = Math.sin(effectivePitch) * orbit.distance;

      const camRightX = Math.cos(effectiveYaw);
      const camRightZ = -Math.sin(effectiveYaw);

      _camGoal.set(
        p.pos.x + Math.sin(effectiveYaw) * horizDist + camRightX * orbit.shoulderOffset,
        Math.max(getGroundHeightAt(p.pos.x, p.pos.z) + 0.65, p.pos.y + 1.38 + vertDist),
        p.pos.z + Math.cos(effectiveYaw) * horizDist + camRightZ * orbit.shoulderOffset,
      );

      _lookTarget.set(
        p.pos.x -
          Math.sin(effectiveYaw) * (effectiveAiming ? 2.4 : 0.65) +
          camRightX * orbit.shoulderOffset * 0.75,
        p.pos.y + (effectiveAiming ? 1.48 : 1.42),
        p.pos.z -
          Math.cos(effectiveYaw) * (effectiveAiming ? 2.4 : 0.65) +
          camRightZ * orbit.shoulderOffset * 0.75,
      );

      const cam = state.camera;
      if (!camInitializedRef.current) {
        cam.position.copy(_camGoal);
        smoothedLookRef.current.copy(_lookTarget);
        camInitializedRef.current = true;
      } else {
        cam.position.x = THREE.MathUtils.damp(cam.position.x, _camGoal.x, 24, dt);
        cam.position.y = THREE.MathUtils.damp(cam.position.y, _camGoal.y, 18, dt);
        cam.position.z = THREE.MathUtils.damp(cam.position.z, _camGoal.z, 24, dt);

        smoothedLookRef.current.x = THREE.MathUtils.damp(
          smoothedLookRef.current.x,
          _lookTarget.x,
          26,
          dt,
        );
        smoothedLookRef.current.y = THREE.MathUtils.damp(
          smoothedLookRef.current.y,
          _lookTarget.y,
          20,
          dt,
        );
        smoothedLookRef.current.z = THREE.MathUtils.damp(
          smoothedLookRef.current.z,
          _lookTarget.z,
          26,
          dt,
        );
      }
      cam.lookAt(smoothedLookRef.current);

      if (cam instanceof THREE.PerspectiveCamera) {
        const targetFov = effectiveAiming ? 42 : isRunning ? 51.5 : 48;
        if (Math.abs(cam.fov - targetFov) > 0.05) {
          cam.fov = THREE.MathUtils.damp(cam.fov, targetFov, 9, dt);
          cam.updateProjectionMatrix();
        }
      }

      // 5. Firing Pulse Carbine (only when unlocked!)
      const wantsFire = canCombat && (input.fireQueued || input.fireHeld);
      input.fireQueued = false;
      if (wantsFire && p.dodgeTimer <= 0 && p.interactTimer <= 0.1) {
        if (
          weaponRef.current.ammo === 0 &&
          weaponRef.current.reserveAmmo > 0 &&
          !weaponRef.current.isReloading
        ) {
          const reloadRes = startWeaponReload(weaponRef.current);
          weaponRef.current = reloadRes.weapon;
          if (reloadRes.started) onReloadStarted?.();
        } else {
          _camForward.subVectors(smoothedLookRef.current, cam.position).normalize();
          if (effectiveAiming) {
            _aimPoint.copy(cam.position).addScaledVector(_camForward, 26);
          } else {
            const aimX = -Math.sin(effectiveYaw);
            const aimZ = -Math.cos(effectiveYaw);
            _aimPoint.set(p.pos.x + aimX * 26, p.pos.y + 1.36, p.pos.z + aimZ * 26);
          }

          const faceYaw = Math.atan2(_aimPoint.x - p.pos.x, _aimPoint.z - p.pos.z);
          p.yaw = faceYaw;

          _muzzleOrigin.set(
            p.pos.x + Math.sin(faceYaw) * 0.58,
            p.pos.y + 1.36,
            p.pos.z + Math.cos(faceYaw) * 0.58,
          );
          _shotDir.subVectors(_aimPoint, _muzzleOrigin).normalize();

          const shotRes = fireWeaponShot(
            weaponRef.current,
            nextProjIdRef.current.current,
            _muzzleOrigin,
            _shotDir,
          );
          weaponRef.current = shotRes.weapon;
          if (shotRes.projectile) {
            nextProjIdRef.current.current += 1;
            projectilesRef.current.push(shotRes.projectile);
            p.shootTimer = 0.24;
            muzzleFlashRef.current = 0.08;
            onShotFired?.();
            if (shotRes.autoReloadStarted) {
              onReloadStarted?.();
            }
          }
        }
      }

      // 6. Character Facing
      let yawDelta = 0;
      if (p.dodgeTimer <= 0) {
        if (effectiveAiming || p.shootTimer > 0) {
          const aimYaw = Math.atan2(-Math.sin(effectiveYaw), -Math.cos(effectiveYaw));
          yawDelta = shortestAngleDiff(p.yaw, aimYaw);
          p.yaw += yawDelta * Math.min(1, dt * 16);
        } else if (_desiredMove.lengthSq() > 0.01) {
          const targetYaw = Math.atan2(_desiredMove.x, _desiredMove.z);
          yawDelta = shortestAngleDiff(p.yaw, targetYaw);
          p.yaw += yawDelta * Math.min(1, dt * 11 * controlSensitivity);
        }
      }
      p.turnDelta = yawDelta;

      // 7. Vertical Ground Physics
      const groundY = getGroundHeightAt(p.pos.x, p.pos.z);
      if (!p.grounded) {
        p.velY += GRAVITY * dt;
        p.pos.y += p.velY * dt;
        if (p.pos.y <= groundY) {
          p.pos.y = groundY;
          p.velY = 0;
          p.grounded = true;
        }
      } else {
        p.pos.y = THREE.MathUtils.damp(p.pos.y, groundY, 18, dt);
      }

      // 8. Step Enemy AI, Projectiles, Targets & Loot Drops
      const { spawnedBolts: enemyBolts, newlyTriggeredChapterIds } = stepEnemyAI(
        enemiesRef.current,
        { x: p.pos.x, y: p.pos.y, z: p.pos.z },
        unlockedChapters,
        dt,
        nextProjIdRef.current,
      );
      if (newlyTriggeredChapterIds.length > 0) {
        newlyTriggeredChapterIds.forEach((cid) => onAmbushTriggered?.(cid));
      }
      if (enemyBolts.length > 0) {
        projectilesRef.current.push(...enemyBolts);
      }

      targetsRef.current = stepTargetsRespawn(targetsRef.current, dt);
      const projectiles = projectilesRef.current;
      for (let i = projectiles.length - 1; i >= 0; i--) {
        const proj = projectiles[i];
        const previousPosition = { x: proj.x, y: proj.y, z: proj.z };
        proj.x += proj.vx * dt;
        proj.y += proj.vy * dt;
        proj.z += proj.vz * dt;
        proj.life -= dt;

        if (proj.fromPlayer) {
          const enemyHit = checkProjectileHitEnemy(
            proj,
            enemiesRef.current,
            unlockedChapters,
            nowMs,
            previousPosition,
          );
          if (enemyHit.hitEnemy) {
            lastHitMarkerAtRef.current = nowMs;
            if (enemyHit.defeatedNow) {
              enemiesDefeatedCountRef.current += 1;
              if (enemyHit.droppedLoot) {
                lootRef.current.push(enemyHit.droppedLoot);
              }
            }
            onEnemyHit?.(
              enemyHit.hitEnemy.name,
              enemyHit.blockedByShield,
              enemyHit.defeatedNow,
              enemyHit.hitEnemy.xpReward,
            );
            projectiles.splice(i, 1);
            continue;
          }

          const hitRes = checkProjectileHitTarget(
            proj,
            targetsRef.current,
            unlockedChapters,
            nowMs,
            previousPosition,
          );
          if (hitRes.hitTargetId) {
            lastHitMarkerAtRef.current = nowMs;
            targetsHitCountRef.current += 1;
            onTargetHit?.(hitRes.destroyed);
            projectiles.splice(i, 1);
            continue;
          }
        } else {
          // Enemy projectile hitting player
          if (
            segmentHitsVerticalCylinder(
              previousPosition,
              proj,
              { x: p.pos.x, y: p.pos.y + 1.05, z: p.pos.z },
              0.65,
              1.05,
            )
          ) {
            const dmgRes = applyPlayerDamage(
              healthRef.current,
              proj.damage,
              nowMs,
              p.dodgeTimer > 0,
            );
            if (dmgRes.damaged) {
              healthRef.current = dmgRes.healthState;
              onPlayerDamaged?.(proj.damage, dmgRes.defeatedNow);
            }
            projectiles.splice(i, 1);
            continue;
          }
        }

        if (proj.life <= 0 || proj.y < 0.02 || pointHitsStaticBox(proj.x, proj.y, proj.z)) {
          projectiles.splice(i, 1);
        }
      }

      // 9. Loot Pickup Check
      const loot = lootRef.current;
      for (let i = loot.length - 1; i >= 0; i--) {
        const drop = loot[i];
        drop.life -= dt;
        if (drop.life <= 0) {
          loot.splice(i, 1);
          continue;
        }
        if (Math.hypot(p.pos.x - drop.x, p.pos.z - drop.z) <= 1.75) {
          if (drop.kind === 'ammo') {
            weaponRef.current = {
              ...weaponRef.current,
              reserveAmmo: weaponRef.current.reserveAmmo + drop.amount,
            };
          } else if (drop.kind === 'medkit') {
            healthRef.current = {
              ...healthRef.current,
              health: Math.min(healthRef.current.maxHealth, healthRef.current.health + drop.amount),
            };
          } else {
            p.energy = Math.min(100, p.energy + drop.amount);
          }
          onLootCollected?.(drop.kind, drop.amount);
          loot.splice(i, 1);
        }
      }

      // 10. Hazard Contact (active only until chapter threat is repaired)
      for (let i = 0; i < PHASE_A_HAZARD_ZONES.length; i++) {
        const hz = PHASE_A_HAZARD_ZONES[i];
        if (!unlockedChapters.includes(hz.chapterId) || completedChapters.includes(hz.chapterId)) {
          continue;
        }
        const dist = Math.hypot(p.pos.x - hz.x, p.pos.z - hz.z);
        if (dist <= hz.radius && p.pos.y < hz.y + 1.4) {
          const dmgRes = applyPlayerDamage(healthRef.current, hz.damage, nowMs, p.dodgeTimer > 0);
          if (dmgRes.damaged) {
            healthRef.current = dmgRes.healthState;
            const kbLen = dist || 1;
            p.velXZ.set(((p.pos.x - hz.x) / kbLen) * 3.5, ((p.pos.z - hz.z) / kbLen) * 3.5);
            onPlayerDamaged?.(hz.damage, dmgRes.defeatedNow);
          }
        }
      }

      // 11. Animation State
      const currentSpeed = Math.hypot(p.velXZ.x, p.velXZ.y);
      let nextAnim: CharacterAnimState = 'idle';
      if (p.dodgeTimer > 0) {
        nextAnim = 'dodge';
      } else if (!p.grounded) {
        nextAnim = 'jump';
      } else if (p.interactTimer > 0) {
        nextAnim = 'interact';
      } else if (p.shootTimer > 0) {
        nextAnim = 'shoot';
      } else if (effectiveAiming) {
        nextAnim = 'aim';
      } else if (currentSpeed > 5.4) {
        nextAnim = 'run';
      } else if (currentSpeed > 0.45) {
        nextAnim = Math.abs(yawDelta) > 0.85 ? 'turn' : 'walk';
      } else if (Math.abs(yawDelta) > 0.25) {
        nextAnim = 'turn';
      }

      if (nextAnim !== animStateRef.current) {
        animStateRef.current = nextAnim;
        setAnimState(nextAnim);
      }
      speedRatioRef.current = THREE.MathUtils.clamp(currentSpeed / RUN_SPEED, 0, 1);
      turnDeltaRef.current = yawDelta;

      const now = state.clock.elapsedTime;
      const lr = lastReportRef.current;
      const movedSignificantly =
        Math.abs(p.pos.x - lr.posX) >= 0.14 || Math.abs(p.pos.z - lr.posZ) >= 0.14;
      const turnedSignificantly =
        Math.abs(p.yaw - lr.yaw) >= 0.05 || Math.abs(orbit.yaw - lr.camYaw) >= 0.04;
      const energyChanged = Math.round(p.energy) !== Math.round(lr.energy);
      const hudChanged =
        nextAnim !== lr.anim ||
        healthRef.current.health !== lr.health ||
        effectiveAiming !== lr.aiming;

      if (
        onStateChange &&
        (hudChanged ||
          ((movedSignificantly || turnedSignificantly || energyChanged) && now - lr.time >= 0.06))
      ) {
        lastReportRef.current = {
          anim: nextAnim,
          time: now,
          posX: p.pos.x,
          posZ: p.pos.z,
          yaw: p.yaw,
          camYaw: orbit.yaw,
          energy: p.energy,
          health: healthRef.current.health,
          aiming: effectiveAiming,
        };
        onStateChange({
          animState: nextAnim,
          speed: currentSpeed,
          grounded: p.grounded,
          atBoundary: p.atBoundary,
          posX: p.pos.x,
          posZ: p.pos.z,
          yaw: p.yaw,
          cameraYaw: orbit.yaw,
          energy: p.energy,
          health: healthRef.current.health,
          isAiming: effectiveAiming,
          isDodging: p.dodgeTimer > 0,
        });
      }

      const w = weaponRef.current;
      const h = healthRef.current;
      const lc = lastCombatReportRef.current;
      const ambushInfo = getActiveAmbushInfo(enemiesRef.current, unlockedChapters);

      // Keep combatLockedChapters array reference stable unless sorted contents actually change
      const prevLocked = cachedLockedChaptersRef.current;
      const nextLocked = ambushInfo.combatLockedChapters;
      const lockedChanged =
        prevLocked.length !== nextLocked.length ||
        prevLocked.some((val, idx) => val !== nextLocked[idx]);
      if (lockedChanged) {
        cachedLockedChaptersRef.current = nextLocked;
      }

      const activeEnemyCount = enemiesRef.current.filter(
        (e) => !e.defeated && !e.friendly && unlockedChapters.includes(e.chapterId),
      ).length;
      const reloadStep = w.isReloading ? Math.floor(w.reloadProgress * 20) : 0;
      const dodgeStep = w.dodgeCooldown > 0.05 ? Math.ceil(w.dodgeCooldown * 5) : 0;

      if (
        onCombatStateChange &&
        (w.unlocked !== lc.unlocked ||
          w.ammo !== lc.ammo ||
          w.reserveAmmo !== lc.reserve ||
          w.isReloading !== lc.reloading ||
          reloadStep !== lc.reloadStep ||
          w.isAiming !== lc.aiming ||
          w.isDodging !== lc.dodging ||
          dodgeStep !== lc.dodgeStep ||
          h.health !== lc.health ||
          h.maxHealth !== lc.maxHealth ||
          h.isDefeated !== lc.defeated ||
          lastHitMarkerAtRef.current !== lc.hitAt ||
          enemiesDefeatedCountRef.current !== lc.defeatedEnemies ||
          targetsHitCountRef.current !== lc.targetsHit ||
          activeEnemyCount !== lc.activeEnemyCount ||
          ambushInfo.activeAmbushChapterId !== lc.ambushChapterId ||
          ambushInfo.activeAmbushEnemyCount !== lc.ambushCount ||
          lockedChanged)
      ) {
        lastCombatReportRef.current = {
          unlocked: w.unlocked,
          ammo: w.ammo,
          reserve: w.reserveAmmo,
          reloading: w.isReloading,
          reloadStep,
          aiming: w.isAiming,
          dodging: w.isDodging,
          dodgeStep,
          health: h.health,
          maxHealth: h.maxHealth,
          defeated: h.isDefeated,
          hitAt: lastHitMarkerAtRef.current,
          defeatedEnemies: enemiesDefeatedCountRef.current,
          targetsHit: targetsHitCountRef.current,
          activeEnemyCount,
          ambushChapterId: ambushInfo.activeAmbushChapterId,
          ambushCount: ambushInfo.activeAmbushEnemyCount,
        };
        onCombatStateChange({
          weapon: { ...w },
          health: { ...h },
          lastHitMarkerAt: lastHitMarkerAtRef.current,
          targetsHitCount: targetsHitCountRef.current,
          enemiesDefeatedCount: enemiesDefeatedCountRef.current,
          activeEnemyCount,
          activeAmbushChapterId: ambushInfo.activeAmbushChapterId,
          activeAmbushEnemyCount: ambushInfo.activeAmbushEnemyCount,
          combatLockedChapters: cachedLockedChaptersRef.current,
        });
      }
    } else if (!active) {
      camInitializedRef.current = false;
    }

    if (playerGroupRef.current) {
      playerGroupRef.current.position.copy(p.pos);
      playerGroupRef.current.rotation.y = p.yaw;
    }
  });

  return (
    <group ref={playerGroupRef} position={initialPos}>
      <SurvivorCharacter
        animState={animState}
        moveSpeedRatioRef={speedRatioRef}
        turnDeltaRef={turnDeltaRef}
        muzzleFlashRef={muzzleFlashRef}
        weaponUnlocked={weaponUnlocked}
      />
    </group>
  );
}
