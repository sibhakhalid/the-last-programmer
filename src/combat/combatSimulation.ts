import { STATIC_BOX_COLLIDERS } from '../config/worldColliders';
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
    label: 'Broken Substation Conduit',
    chapterId: 2,
    x: -20.8,
    y: 0.59,
    z: 4.5,
    radius: 1.4,
    damage: 20,
  },
];

export const CAMPAIGN_ENEMIES: Omit<
  EnemyUnitState,
  'patrolAngle' | 'yaw' | 'fireCooldown' | 'lastHitAt' | 'defeated'
>[] = [
  {
    id: 'enemy-ch2-drone-1',
    name: 'Rogue Recon Drone',
    kind: 'drone',
    chapterId: 2,
    x: -13.5,
    y: 1.35,
    z: 3.0,
    homeX: -13.5,
    homeZ: 3.0,
    patrolRadius: 3.2,
    radius: 0.65,
    hp: 75,
    maxHp: 75,
    speed: 2.6,
    detectRange: 14,
    attackRange: 11,
    fireInterval: 2.4,
    projectileDamage: 8,
    friendly: false,
    shielded: false,
    xpReward: 45,
  },
  {
    id: 'enemy-ch2-drone-2',
    name: 'Substation Patrol Drone',
    kind: 'drone',
    chapterId: 2,
    x: -17.5,
    y: 1.35,
    z: 9.2,
    homeX: -17.5,
    homeZ: 9.2,
    patrolRadius: 2.8,
    radius: 0.65,
    hp: 75,
    maxHp: 75,
    speed: 2.8,
    detectRange: 14,
    attackRange: 11,
    fireInterval: 2.3,
    projectileDamage: 8,
    friendly: false,
    shielded: false,
    xpReward: 45,
  },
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
    hp: 100,
    maxHp: 100,
    speed: 0,
    detectRange: 15,
    attackRange: 14,
    fireInterval: 2.2,
    projectileDamage: 10,
    friendly: false,
    shielded: false,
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
    hp: 100,
    maxHp: 100,
    speed: 0,
    detectRange: 15,
    attackRange: 14,
    fireInterval: 2.2,
    projectileDamage: 10,
    friendly: false,
    shielded: false,
    xpReward: 65,
  },
  {
    id: 'enemy-ch4-hunter',
    name: 'Corrupt Courtyard Unit',
    kind: 'drone',
    chapterId: 4,
    x: 1.5,
    y: 1.35,
    z: -21.5,
    homeX: 1.5,
    homeZ: -21.5,
    patrolRadius: 4.0,
    radius: 0.72,
    hp: 100,
    maxHp: 100,
    speed: 3.3,
    detectRange: 15,
    attackRange: 12,
    fireInterval: 2.0,
    projectileDamage: 11,
    friendly: false,
    shielded: false,
    xpReward: 75,
  },
  {
    id: 'enemy-ch5-mech',
    name: 'Vault Sentinel Mech',
    kind: 'mech',
    chapterId: 5,
    x: 15.2,
    y: 0.2,
    z: -24.0,
    homeX: 15.2,
    homeZ: -24.0,
    patrolRadius: 2.5,
    radius: 0.9,
    hp: 150,
    maxHp: 150,
    speed: 2.2,
    detectRange: 16,
    attackRange: 13,
    fireInterval: 1.9,
    projectileDamage: 12,
    friendly: false,
    shielded: true,
    xpReward: 120,
  },
  {
    id: 'enemy-ch6-boss',
    name: 'Core Guardian MK-IX',
    kind: 'boss',
    chapterId: 6,
    x: 20.5,
    y: 0.2,
    z: -16.8,
    homeX: 20.5,
    homeZ: -16.8,
    patrolRadius: 3.0,
    radius: 1.05,
    hp: 225,
    maxHp: 225,
    speed: 2.5,
    detectRange: 18,
    attackRange: 15,
    fireInterval: 1.7,
    projectileDamage: 14,
    friendly: false,
    shielded: false,
    xpReward: 200,
  },
];

export function createInitialTargets(): CalibrationTargetState[] {
  return PHASE_A_TRAINING_TARGETS.map((t) => ({
    ...t,
    respawnTimer: 0,
    lastHitAt: 0,
  }));
}

export function createInitialEnemies(): EnemyUnitState[] {
  return CAMPAIGN_ENEMIES.map((e, idx) => ({
    ...e,
    patrolAngle: idx * 1.1,
    yaw: 0,
    fireCooldown: 1.0 + idx * 0.25,
    lastHitAt: 0,
    defeated: false,
  }));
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
): { hitTargetId: string | null; destroyed: boolean } {
  if (!proj.fromPlayer) return { hitTargetId: null, destroyed: false };

  for (let i = 0; i < targets.length; i++) {
    const target = targets[i];
    if (target.hp <= 0 || !unlockedChapters.includes(target.chapterId)) continue;
    const dx = proj.x - target.x;
    const dz = proj.z - target.z;
    const centerY = target.y + 1.15;
    const dy = proj.y - centerY;
    if (dx * dx + dz * dz <= target.radius * target.radius && Math.abs(dy) <= 1.25) {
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
): PulseProjectile[] {
  const spawnedBolts: PulseProjectile[] = [];

  for (let i = 0; i < enemies.length; i++) {
    const enemy = enemies[i];
    if (enemy.defeated || enemy.friendly || !unlockedChapters.includes(enemy.chapterId)) {
      continue;
    }

    const dx = playerPos.x - enemy.x;
    const dz = playerPos.z - enemy.z;
    const dist = Math.hypot(dx, dz);

    if (dist <= enemy.detectRange) {
      // Face player and pursue if mobile and outside preferred standoff
      enemy.yaw = Math.atan2(dx, dz);
      if (enemy.speed > 0 && dist > 4.2) {
        const moveStep = enemy.speed * dt;
        enemy.x += (dx / dist) * moveStep;
        enemy.z += (dz / dist) * moveStep;
      }

      // Fire enemy plasma bolt if in range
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
    } else if (enemy.speed > 0 && enemy.patrolRadius > 0) {
      // Smooth patrol orbit around home post
      enemy.patrolAngle += dt * 0.65;
      const goalX = enemy.homeX + Math.cos(enemy.patrolAngle) * enemy.patrolRadius;
      const goalZ = enemy.homeZ + Math.sin(enemy.patrolAngle) * enemy.patrolRadius;
      const pdx = goalX - enemy.x;
      const pdz = goalZ - enemy.z;
      const pdist = Math.hypot(pdx, pdz);
      if (pdist > 0.05) {
        enemy.yaw = Math.atan2(pdx, pdz);
        const step = Math.min(pdist, enemy.speed * 0.65 * dt);
        enemy.x += (pdx / pdist) * step;
        enemy.z += (pdz / pdist) * step;
      }
    }
  }

  return spawnedBolts;
}

export function checkProjectileHitEnemy(
  proj: PulseProjectile,
  enemies: EnemyUnitState[],
  unlockedChapters: number[],
  nowMs: number,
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
    if (enemy.defeated || enemy.friendly || !unlockedChapters.includes(enemy.chapterId)) {
      continue;
    }

    const dx = proj.x - enemy.x;
    const dz = proj.z - enemy.z;
    const centerY = enemy.kind === 'drone' ? enemy.y : enemy.y + 1.0;
    const dy = proj.y - centerY;
    if (dx * dx + dz * dz <= enemy.radius * enemy.radius && Math.abs(dy) <= 1.25) {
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
