import {
  getGroundHeightAt,
  resolvePlayerCollisions,
  STATIC_BOX_COLLIDERS,
} from '../config/worldColliders';
import type {
  CalibrationTargetState,
  EnemyUnitState,
  HazardZoneDef,
  LootDropState,
  LootKind,
  PlayerHealthState,
  PlayerWeaponState,
  PulseProjectile,
} from '../types/combat';

export const WEAPON_FIRE_INTERVAL = 0.18;
export const WEAPON_RELOAD_DURATION = 1.25;
export const WEAPON_PROJECTILE_SPEED = 40;
export const WEAPON_PROJECTILE_DAMAGE = 38;
export const DODGE_DURATION = 0.42;
export const DODGE_COOLDOWN = 0.65;
export const DODGE_ENERGY_COST = 12;
export const DODGE_SPEED = 14.5;
export const PLAYER_HIT_INVULN = 1.25;

export const PHASE_A_TRAINING_TARGETS: Omit<
  CalibrationTargetState,
  'respawnTimer' | 'lastHitAt'
>[] = [
  {
    id: 'target-substation-1',
    label: 'Calibration Pylon',
    chapterId: 2,
    x: -11.5,
    y: 0.2,
    z: 8.2,
    radius: 0.72,
    hp: 75,
    maxHp: 75,
  },
];

export const PHASE_A_HAZARD_ZONES: HazardZoneDef[] = [
  {
    id: 'hazard-arc-west',
    label: 'Live Substation Arc',
    chapterId: 2,
    x: -20.8,
    y: 0.59,
    z: 4.5,
    radius: 1.45,
    damage: 18,
  },
  {
    id: 'hazard-steam-east',
    label: 'Ruptured Thermal Vent',
    chapterId: 8,
    x: 25.2,
    y: 0.2,
    z: 2.8,
    radius: 1.6,
    damage: 20,
  },
];

export const CAMPAIGN_ENEMIES: Omit<
  EnemyUnitState,
  | 'patrolAngle'
  | 'yaw'
  | 'fireCooldown'
  | 'lastHitAt'
  | 'defeated'
  | 'ambushTriggered'
  | 'spawnProgress'
>[] = [
  // Zone 2 Ambush: West Power Substation
  {
    id: 'enemy-ch2-drone-1',
    name: 'Rogue Recon Drone',
    kind: 'drone',
    chapterId: 2,
    x: -13.5,
    y: 1.35,
    z: 3.4,
    homeX: -13.5,
    homeZ: 3.4,
    patrolRadius: 3.0,
    radius: 0.68,
    hp: 75,
    maxHp: 75,
    speed: 2.7,
    detectRange: 17,
    attackRange: 12,
    fireInterval: 2.3,
    projectileDamage: 8,
    friendly: false,
    shielded: false,
    ambushRadius: 15.5,
    xpReward: 50,
  },
  {
    id: 'enemy-ch2-drone-2',
    name: 'Substation Patrol Drone',
    kind: 'drone',
    chapterId: 2,
    x: -16.8,
    y: 1.35,
    z: 8.8,
    homeX: -16.8,
    homeZ: 8.8,
    patrolRadius: 2.8,
    radius: 0.68,
    hp: 75,
    maxHp: 75,
    speed: 2.8,
    detectRange: 17,
    attackRange: 12,
    fireInterval: 2.2,
    projectileDamage: 8,
    friendly: false,
    shielded: false,
    ambushRadius: 15.5,
    xpReward: 50,
  },

  // Zone 3 Ambush: Northern Security Checkpoint
  {
    id: 'enemy-ch3-turret-w',
    name: 'Checkpoint Turret W',
    kind: 'turret',
    chapterId: 3,
    x: -4.2,
    y: 0.05,
    z: -10.8,
    homeX: -4.2,
    homeZ: -10.8,
    patrolRadius: 0,
    radius: 0.72,
    hp: 95,
    maxHp: 95,
    speed: 0,
    detectRange: 15,
    attackRange: 14,
    fireInterval: 2.2,
    projectileDamage: 10,
    friendly: false,
    shielded: false,
    ambushRadius: 15.0,
    xpReward: 65,
  },
  {
    id: 'enemy-ch3-turret-e',
    name: 'Checkpoint Turret E',
    kind: 'turret',
    chapterId: 3,
    x: 4.2,
    y: 0.05,
    z: -10.8,
    homeX: 4.2,
    homeZ: -10.8,
    patrolRadius: 0,
    radius: 0.72,
    hp: 95,
    maxHp: 95,
    speed: 0,
    detectRange: 15,
    attackRange: 14,
    fireInterval: 2.2,
    projectileDamage: 10,
    friendly: false,
    shielded: false,
    ambushRadius: 15.0,
    xpReward: 65,
  },

  // Zone 4 Ambush: Northwest Conduit Alley
  {
    id: 'enemy-ch4-stalker',
    name: 'Conduit Stalker Drone',
    kind: 'drone',
    chapterId: 4,
    x: -13.2,
    y: 1.35,
    z: -24.0,
    homeX: -13.2,
    homeZ: -24.0,
    patrolRadius: 3.0,
    radius: 0.7,
    hp: 100,
    maxHp: 100,
    speed: 3.1,
    detectRange: 16,
    attackRange: 12.5,
    fireInterval: 2.1,
    projectileDamage: 9,
    friendly: false,
    shielded: false,
    ambushRadius: 14.5,
    xpReward: 75,
  },

  // Zone 5 Ambush: Northern Courtyard Robotics Bay
  {
    id: 'enemy-ch5-hunter-1',
    name: 'Corrupt Courtyard Drone',
    kind: 'drone',
    chapterId: 5,
    x: -1.8,
    y: 1.35,
    z: -21.2,
    homeX: -1.8,
    homeZ: -21.2,
    patrolRadius: 3.6,
    radius: 0.72,
    hp: 105,
    maxHp: 105,
    speed: 3.1,
    detectRange: 16,
    attackRange: 12,
    fireInterval: 2.0,
    projectileDamage: 10,
    friendly: false,
    shielded: false,
    ambushRadius: 14.5,
    xpReward: 75,
  },
  {
    id: 'enemy-ch5-hunter-2',
    name: 'Bay Suppressor Drone',
    kind: 'drone',
    chapterId: 5,
    x: 2.8,
    y: 1.35,
    z: -22.5,
    homeX: 2.8,
    homeZ: -22.5,
    patrolRadius: 3.2,
    radius: 0.72,
    hp: 105,
    maxHp: 105,
    speed: 3.0,
    detectRange: 16,
    attackRange: 12,
    fireInterval: 2.1,
    projectileDamage: 10,
    friendly: false,
    shielded: false,
    ambushRadius: 14.5,
    xpReward: 75,
  },

  // Zone 6 Ambush: North Overpass Watchtower
  {
    id: 'enemy-ch6-sentry',
    name: 'Overpass Sentry Drone',
    kind: 'drone',
    chapterId: 6,
    x: 0.5,
    y: 1.45,
    z: -33.2,
    homeX: 0.5,
    homeZ: -33.2,
    patrolRadius: 3.4,
    radius: 0.74,
    hp: 120,
    maxHp: 120,
    speed: 3.2,
    detectRange: 16,
    attackRange: 13,
    fireInterval: 1.95,
    projectileDamage: 10,
    friendly: false,
    shielded: false,
    ambushRadius: 14.5,
    xpReward: 90,
  },

  // Zone 7 Encounter: Shielded Vault Sentinel Mech (hack Vault Pylon mid-fight to drop shield!)
  {
    id: 'enemy-ch7-mech',
    name: 'Vault Sentinel Mech',
    kind: 'mech',
    chapterId: 7,
    x: 15.2,
    y: 0.2,
    z: -23.5,
    homeX: 15.2,
    homeZ: -23.5,
    patrolRadius: 2.6,
    radius: 0.9,
    hp: 150,
    maxHp: 150,
    speed: 2.1,
    detectRange: 16,
    attackRange: 13,
    fireInterval: 2.0,
    projectileDamage: 11,
    friendly: false,
    shielded: true,
    ambushRadius: 15.0,
    xpReward: 130,
  },

  // Zone 8 Ambush: East Boulevard Relay
  {
    id: 'enemy-ch8-drone',
    name: 'East Relay Interceptor',
    kind: 'drone',
    chapterId: 8,
    x: 24.5,
    y: 1.35,
    z: -4.2,
    homeX: 24.5,
    homeZ: -4.2,
    patrolRadius: 3.2,
    radius: 0.72,
    hp: 125,
    maxHp: 125,
    speed: 3.2,
    detectRange: 16,
    attackRange: 12.5,
    fireInterval: 1.95,
    projectileDamage: 11,
    friendly: false,
    shielded: false,
    ambushRadius: 15.0,
    xpReward: 100,
  },

  // Zone 9 Ambush: Southeast Ruins (OOP Defense Tower)
  {
    id: 'enemy-ch9-drone-1',
    name: 'Ruin Raider Alpha',
    kind: 'drone',
    chapterId: 9,
    x: 12.2,
    y: 1.35,
    z: 23.2,
    homeX: 12.2,
    homeZ: 23.2,
    patrolRadius: 3.0,
    radius: 0.75,
    hp: 130,
    maxHp: 130,
    speed: 3.3,
    detectRange: 16,
    attackRange: 13,
    fireInterval: 1.9,
    projectileDamage: 12,
    friendly: false,
    shielded: false,
    ambushRadius: 15.5,
    xpReward: 110,
  },
  {
    id: 'enemy-ch9-drone-2',
    name: 'Ruin Raider Beta',
    kind: 'drone',
    chapterId: 9,
    x: 18.2,
    y: 1.35,
    z: 24.4,
    homeX: 18.2,
    homeZ: 24.4,
    patrolRadius: 3.0,
    radius: 0.75,
    hp: 130,
    maxHp: 130,
    speed: 3.3,
    detectRange: 16,
    attackRange: 13,
    fireInterval: 1.9,
    projectileDamage: 12,
    friendly: false,
    shielded: false,
    ambushRadius: 15.5,
    xpReward: 110,
  },

  // Zone 10 Boss Encounter: Central Core Spire
  {
    id: 'enemy-ch10-boss',
    name: 'Core Guardian MK-IX',
    kind: 'boss',
    chapterId: 10,
    x: 29.0,
    y: 0.2,
    z: -8.5,
    homeX: 29.0,
    homeZ: -8.5,
    patrolRadius: 3.0,
    radius: 1.05,
    hp: 225,
    maxHp: 225,
    speed: 2.4,
    detectRange: 18,
    attackRange: 15,
    fireInterval: 1.8,
    projectileDamage: 13,
    friendly: false,
    shielded: false,
    ambushRadius: 15.5,
    xpReward: 240,
  },
];

export function createInitialTargets(): CalibrationTargetState[] {
  return PHASE_A_TRAINING_TARGETS.map((t) => ({
    ...t,
    respawnTimer: 0,
    lastHitAt: 0,
  }));
}

export function createCampaignEnemies(completedChapters: number[]): EnemyUnitState[] {
  const completedSet = new Set(completedChapters);
  return CAMPAIGN_ENEMIES.map((e, idx) => {
    const chapterDone = completedSet.has(e.chapterId);
    const isFriendlyTurret = chapterDone && e.kind === 'turret' && e.chapterId === 3;
    return {
      ...e,
      patrolAngle: idx * 1.1,
      yaw: 0,
      fireCooldown: 0.9 + idx * 0.2,
      ambushTriggered: chapterDone,
      spawnProgress: chapterDone ? 1 : 0,
      lastHitAt: 0,
      friendly: isFriendlyTurret ? true : e.friendly,
      shielded: chapterDone ? false : e.shielded,
      hp: chapterDone && !isFriendlyTurret ? 0 : e.hp,
      defeated: chapterDone && !isFriendlyTurret,
    };
  });
}

export function createInitialEnemies(): EnemyUnitState[] {
  return createCampaignEnemies([]);
}

export function getActiveAmbushInfo(
  enemies: EnemyUnitState[],
  unlockedChapters: number[],
): {
  activeAmbushChapterId: number | null;
  activeAmbushEnemyCount: number;
  combatLockedChapters: number[];
} {
  const countsByChapter = new Map<number, number>();
  let activeAmbushChapterId: number | null = null;
  let activeAmbushEnemyCount = 0;

  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (e.defeated || e.friendly || !unlockedChapters.includes(e.chapterId)) continue;
    countsByChapter.set(e.chapterId, (countsByChapter.get(e.chapterId) ?? 0) + 1);
    if (e.ambushTriggered) {
      if (activeAmbushChapterId === null) {
        activeAmbushChapterId = e.chapterId;
      }
      if (e.chapterId === activeAmbushChapterId) {
        activeAmbushEnemyCount += 1;
      }
    }
  }

  return {
    activeAmbushChapterId,
    activeAmbushEnemyCount,
    combatLockedChapters: Array.from(countsByChapter.keys()),
  };
}

export function canFireWeapon(weapon: PlayerWeaponState): boolean {
  return weapon.unlocked && !weapon.isReloading && weapon.fireCooldown <= 0 && weapon.ammo > 0;
}

export function startWeaponReload(weapon: PlayerWeaponState): {
  weapon: PlayerWeaponState;
  started: boolean;
} {
  if (
    !weapon.unlocked ||
    weapon.isReloading ||
    weapon.ammo >= weapon.magSize ||
    weapon.reserveAmmo <= 0
  ) {
    return { weapon, started: false };
  }
  return {
    weapon: {
      ...weapon,
      isReloading: true,
      reloadProgress: 0,
    },
    started: true,
  };
}

export function completeWeaponReload(weapon: PlayerWeaponState): PlayerWeaponState {
  const needed = weapon.magSize - weapon.ammo;
  if (needed <= 0 || weapon.reserveAmmo <= 0) {
    return {
      ...weapon,
      isReloading: false,
      reloadProgress: 0,
    };
  }
  const loaded = Math.min(needed, weapon.reserveAmmo);
  return {
    ...weapon,
    ammo: weapon.ammo + loaded,
    reserveAmmo: weapon.reserveAmmo - loaded,
    isReloading: false,
    reloadProgress: 0,
  };
}

export function stepWeaponTimers(
  weapon: PlayerWeaponState,
  dt: number,
): { weapon: PlayerWeaponState; finishedReload: boolean } {
  let next = {
    ...weapon,
    fireCooldown: Math.max(0, weapon.fireCooldown - dt),
    dodgeCooldown: Math.max(0, weapon.dodgeCooldown - dt),
  };
  let finishedReload = false;

  if (next.isReloading) {
    const nextProgress = next.reloadProgress + dt / WEAPON_RELOAD_DURATION;
    if (nextProgress >= 1) {
      next = completeWeaponReload(next);
      finishedReload = true;
    } else {
      next.reloadProgress = nextProgress;
    }
  }

  return { weapon: next, finishedReload };
}

export function fireWeaponShot(
  weapon: PlayerWeaponState,
  nextId: number,
  origin: { x: number; y: number; z: number },
  dir: { x: number; y: number; z: number },
): {
  weapon: PlayerWeaponState;
  projectile: PulseProjectile | null;
  autoReloadStarted: boolean;
} {
  if (!canFireWeapon(weapon)) {
    return { weapon, projectile: null, autoReloadStarted: false };
  }

  const len = Math.hypot(dir.x, dir.y, dir.z) || 1;
  const nx = dir.x / len;
  const ny = dir.y / len;
  const nz = dir.z / len;

  const projectile: PulseProjectile = {
    id: nextId,
    x: origin.x,
    y: origin.y,
    z: origin.z,
    vx: nx * WEAPON_PROJECTILE_SPEED,
    vy: ny * WEAPON_PROJECTILE_SPEED,
    vz: nz * WEAPON_PROJECTILE_SPEED,
    life: 1.4,
    maxLife: 1.4,
    damage: WEAPON_PROJECTILE_DAMAGE + weapon.damageBonus,
    fromPlayer: true,
  };

  let nextWeapon: PlayerWeaponState = {
    ...weapon,
    ammo: weapon.ammo - 1,
    fireCooldown: WEAPON_FIRE_INTERVAL,
  };

  let autoReloadStarted = false;
  if (nextWeapon.ammo === 0 && nextWeapon.reserveAmmo > 0) {
    const reloadRes = startWeaponReload(nextWeapon);
    nextWeapon = reloadRes.weapon;
    autoReloadStarted = reloadRes.started;
  }

  return { weapon: nextWeapon, projectile, autoReloadStarted };
}

export function applyPlayerDamage(
  healthState: PlayerHealthState,
  rawDamage: number,
  nowMs: number,
  isDodging: boolean,
): { healthState: PlayerHealthState; damaged: boolean; defeatedNow: boolean } {
  if (healthState.isDefeated || healthState.invulnTimer > 0 || isDodging || rawDamage <= 0) {
    return { healthState, damaged: false, defeatedNow: false };
  }

  const nextHp = Math.max(0, healthState.health - rawDamage);
  const defeatedNow = nextHp <= 0;

  return {
    healthState: {
      ...healthState,
      health: nextHp,
      invulnTimer: defeatedNow ? 0 : PLAYER_HIT_INVULN,
      lastDamageAt: nowMs,
      lastDamageAmount: rawDamage,
      isDefeated: defeatedNow,
    },
    damaged: true,
    defeatedNow,
  };
}

export function healPlayerHealth(
  healthState: PlayerHealthState,
  amount: number,
): PlayerHealthState {
  if (healthState.isDefeated || amount <= 0) return healthState;
  return {
    ...healthState,
    health: Math.min(healthState.maxHealth, healthState.health + amount),
  };
}

export function respawnPlayerCombatState(
  prevHealth: PlayerHealthState,
  prevWeapon: PlayerWeaponState,
): { healthState: PlayerHealthState; weaponState: PlayerWeaponState } {
  return {
    healthState: {
      health: prevHealth.maxHealth,
      maxHealth: prevHealth.maxHealth,
      invulnTimer: 1.6,
      lastDamageAt: 0,
      lastDamageAmount: 0,
      isDefeated: false,
      respawns: prevHealth.respawns + 1,
    },
    weaponState: {
      ...prevWeapon,
      ammo: prevWeapon.magSize,
      reserveAmmo: Math.max(prevWeapon.reserveAmmo, 48),
      isReloading: false,
      reloadProgress: 0,
      fireCooldown: 0,
      dodgeCooldown: 0,
      isDodging: false,
    },
  };
}

export function pointHitsStaticBox(x: number, y: number, z: number): boolean {
  if (y < 0.05 || y > 8.5) return false;
  for (let i = 0; i < STATIC_BOX_COLLIDERS.length; i++) {
    const b = STATIC_BOX_COLLIDERS[i];
    if (x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ) {
      return true;
    }
  }
  return false;
}

export function stepTargetsRespawn(
  targets: CalibrationTargetState[],
  dt: number,
): CalibrationTargetState[] {
  return targets.map((target) => {
    if (target.hp > 0) return target;
    const nextTimer = target.respawnTimer - dt;
    if (nextTimer <= 0) {
      return {
        ...target,
        hp: target.maxHp,
        respawnTimer: 0,
      };
    }
    return {
      ...target,
      respawnTimer: nextTimer,
    };
  });
}

export function checkProjectileHitTarget(
  proj: PulseProjectile,
  targets: CalibrationTargetState[],
  unlockedChapters: number[],
  nowMs: number,
  previousPosition: { x: number; y: number; z: number } = proj,
): { hitTargetId: string | null; destroyed: boolean } {
  if (!proj.fromPlayer) return { hitTargetId: null, destroyed: false };

  for (let i = 0; i < targets.length; i++) {
    const target = targets[i];
    if (target.hp <= 0 || !unlockedChapters.includes(target.chapterId)) continue;
    const centerY = target.y + 1.15;
    if (
      segmentHitsVerticalCylinder(
        previousPosition,
        proj,
        { x: target.x, y: centerY, z: target.z },
        target.radius,
        1.25,
      )
    ) {
      target.hp = Math.max(0, target.hp - proj.damage);
      target.lastHitAt = nowMs;
      const destroyed = target.hp === 0;
      if (destroyed) {
        target.respawnTimer = 4.5;
      }
      return { hitTargetId: target.id, destroyed };
    }
  }

  return { hitTargetId: null, destroyed: false };
}

export function stepEnemyAI(
  enemies: EnemyUnitState[],
  playerPos: { x: number; y: number; z: number },
  unlockedChapters: number[],
  dt: number,
  nextProjIdRef: { current: number },
): { spawnedBolts: PulseProjectile[]; newlyTriggeredChapterIds: number[] } {
  const spawnedBolts: PulseProjectile[] = [];
  const newlyTriggeredChapters = new Set<number>();

  // Pass 1: Detect player proximity to dynamically trigger zone ambush waves
  for (let i = 0; i < enemies.length; i++) {
    const enemy = enemies[i];
    if (
      enemy.defeated ||
      enemy.friendly ||
      enemy.ambushTriggered ||
      !unlockedChapters.includes(enemy.chapterId)
    ) {
      continue;
    }
    const dist = Math.hypot(playerPos.x - enemy.homeX, playerPos.z - enemy.homeZ);
    if (dist <= enemy.ambushRadius) {
      newlyTriggeredChapters.add(enemy.chapterId);
    }
  }

  if (newlyTriggeredChapters.size > 0) {
    for (let i = 0; i < enemies.length; i++) {
      const enemy = enemies[i];
      if (!enemy.defeated && newlyTriggeredChapters.has(enemy.chapterId)) {
        enemy.ambushTriggered = true;
      }
    }
  }

  // Pass 2: Step warp-in animation, pursuit, patrol & ranged attacks for triggered ambushes
  for (let i = 0; i < enemies.length; i++) {
    const enemy = enemies[i];
    if (enemy.defeated || !unlockedChapters.includes(enemy.chapterId)) {
      continue;
    }

    if (enemy.ambushTriggered && enemy.spawnProgress < 1) {
      enemy.spawnProgress = Math.min(1, enemy.spawnProgress + dt * 2.8);
    }

    if (enemy.friendly || !enemy.ambushTriggered) {
      continue;
    }

    const dx = playerPos.x - enemy.x;
    const dz = playerPos.z - enemy.z;
    const dist = Math.hypot(dx, dz);

    if (dist <= enemy.detectRange) {
      enemy.yaw = Math.atan2(dx, dz);
      if (enemy.speed > 0 && dist > 4.2) {
        const moveStep = enemy.speed * dt;
        const candX = enemy.x + (dx / dist) * moveStep;
        const candZ = enemy.z + (dz / dist) * moveStep;
        if (enemy.kind !== 'drone') {
          const resolved = resolvePlayerCollisions(candX, candZ, enemy.radius, true, false);
          enemy.x = resolved.x;
          enemy.z = resolved.z;
          enemy.y = getGroundHeightAt(enemy.x, enemy.z);
        } else {
          enemy.x = candX;
          enemy.z = candZ;
        }
      }

      if (enemy.spawnProgress >= 0.85) {
        enemy.fireCooldown -= dt;
        if (enemy.fireCooldown <= 0 && dist <= enemy.attackRange) {
          enemy.fireCooldown = enemy.fireInterval;
          const originY = enemy.kind === 'drone' ? enemy.y : enemy.y + 1.15;
          const targetY = playerPos.y + 1.1;
          const dirLen = Math.hypot(dx, targetY - originY, dz) || 1;
          const boltSpeed = enemy.kind === 'boss' ? 19 : 16;
          spawnedBolts.push({
            id: nextProjIdRef.current++,
            x: enemy.x + (dx / (dist || 1)) * 0.65,
            y: originY,
            z: enemy.z + (dz / (dist || 1)) * 0.65,
            vx: (dx / dirLen) * boltSpeed,
            vy: ((targetY - originY) / dirLen) * boltSpeed,
            vz: (dz / dirLen) * boltSpeed,
            life: 1.8,
            maxLife: 1.8,
            damage: enemy.projectileDamage,
            fromPlayer: false,
          });
        }
      }
    } else if (enemy.speed > 0 && enemy.patrolRadius > 0) {
      enemy.patrolAngle += dt * 0.65;
      const goalX = enemy.homeX + Math.cos(enemy.patrolAngle) * enemy.patrolRadius;
      const goalZ = enemy.homeZ + Math.sin(enemy.patrolAngle) * enemy.patrolRadius;
      const pdx = goalX - enemy.x;
      const pdz = goalZ - enemy.z;
      const pdist = Math.hypot(pdx, pdz);
      if (pdist > 0.05) {
        enemy.yaw = Math.atan2(pdx, pdz);
        const step = Math.min(pdist, enemy.speed * 0.65 * dt);
        const candX = enemy.x + (pdx / pdist) * step;
        const candZ = enemy.z + (pdz / pdist) * step;
        if (enemy.kind !== 'drone') {
          const resolved = resolvePlayerCollisions(candX, candZ, enemy.radius, true, false);
          enemy.x = resolved.x;
          enemy.z = resolved.z;
          enemy.y = getGroundHeightAt(enemy.x, enemy.z);
        } else {
          enemy.x = candX;
          enemy.z = candZ;
        }
      }
    }
  }

  return {
    spawnedBolts,
    newlyTriggeredChapterIds: Array.from(newlyTriggeredChapters),
  };
}

export function checkProjectileHitEnemy(
  proj: PulseProjectile,
  enemies: EnemyUnitState[],
  unlockedChapters: number[],
  nowMs: number,
  previousPosition: { x: number; y: number; z: number } = proj,
): {
  hitEnemy: EnemyUnitState | null;
  blockedByShield: boolean;
  defeatedNow: boolean;
  droppedLoot: LootDropState | null;
} {
  if (!proj.fromPlayer) {
    return { hitEnemy: null, blockedByShield: false, defeatedNow: false, droppedLoot: null };
  }

  for (let i = 0; i < enemies.length; i++) {
    const enemy = enemies[i];
    if (
      enemy.defeated ||
      enemy.friendly ||
      !enemy.ambushTriggered ||
      !unlockedChapters.includes(enemy.chapterId)
    ) {
      continue;
    }

    const centerY = enemy.kind === 'drone' ? enemy.y : enemy.y + 1.0;
    if (
      segmentHitsVerticalCylinder(
        previousPosition,
        proj,
        { x: enemy.x, y: centerY, z: enemy.z },
        enemy.radius,
        1.25,
      )
    ) {
      enemy.lastHitAt = nowMs;
      if (enemy.shielded) {
        return { hitEnemy: enemy, blockedByShield: true, defeatedNow: false, droppedLoot: null };
      }
      enemy.hp = Math.max(0, enemy.hp - proj.damage);
      const defeatedNow = enemy.hp <= 0;
      if (defeatedNow) {
        enemy.defeated = true;
      }
      const lootKind: LootKind =
        enemy.kind === 'mech' || enemy.kind === 'boss' ? 'medkit' : i % 2 === 0 ? 'ammo' : 'energy';
      const droppedLoot: LootDropState | null = defeatedNow
        ? {
            id: `loot-${enemy.id}-${nowMs}`,
            kind: lootKind,
            x: enemy.x,
            y: enemy.kind === 'drone' ? 0.35 : enemy.y + 0.35,
            z: enemy.z,
            amount: lootKind === 'medkit' ? 30 : lootKind === 'ammo' ? 16 : 35,
            life: 45,
          }
        : null;
      return { hitEnemy: enemy, blockedByShield: false, defeatedNow, droppedLoot };
    }
  }

  return { hitEnemy: null, blockedByShield: false, defeatedNow: false, droppedLoot: null };
}

export function segmentHitsVerticalCylinder(
  start: { x: number; y: number; z: number },
  end: { x: number; y: number; z: number },
  center: { x: number; y: number; z: number },
  radius: number,
  verticalTolerance: number,
): boolean {
  const dx = end.x - start.x;
  const dz = end.z - start.z;
  const horizontalLengthSq = dx * dx + dz * dz;
  const closestT =
    horizontalLengthSq > 0
      ? Math.max(
          0,
          Math.min(1, ((center.x - start.x) * dx + (center.z - start.z) * dz) / horizontalLengthSq),
        )
      : 0;
  const closestX = start.x + dx * closestT;
  const closestY = start.y + (end.y - start.y) * closestT;
  const closestZ = start.z + dz * closestT;
  const offsetX = closestX - center.x;
  const offsetZ = closestZ - center.z;
  return (
    offsetX * offsetX + offsetZ * offsetZ <= radius * radius &&
    Math.abs(closestY - center.y) <= verticalTolerance
  );
}
