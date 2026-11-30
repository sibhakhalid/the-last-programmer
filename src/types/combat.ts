export type EnemyKind = 'drone' | 'turret' | 'mech' | 'boss';

export interface PlayerWeaponState {
  unlocked: boolean;
  ammo: number;
  magSize: number;
  reserveAmmo: number;
  damageBonus: number;
  isReloading: boolean;
  reloadProgress: number; // 0..1
  isAiming: boolean;
  fireCooldown: number;
  dodgeCooldown: number;
  isDodging: boolean;
}

export interface PlayerHealthState {
  health: number;
  maxHealth: number;
  invulnTimer: number;
  lastDamageAt: number;
  lastDamageAmount: number;
  isDefeated: boolean;
  respawns: number;
}

export interface EnemyUnitState {
  id: string;
  name: string;
  kind: EnemyKind;
  chapterId: number; // Encounter zone ID (1..10)
  x: number;
  y: number;
  z: number;
  homeX: number;
  homeZ: number;
  patrolRadius: number;
  patrolAngle: number;
  yaw: number;
  radius: number;
  hp: number;
  maxHp: number;
  speed: number;
  detectRange: number;
  attackRange: number;
  fireCooldown: number;
  fireInterval: number;
  projectileDamage: number;
  friendly: boolean; // Flipped true via Python Bridge (e.g., Chapter 3 Turrets)
  shielded: boolean; // Dropped via Python Bridge (e.g., Chapter 7 Vault Mech)
  ambushTriggered: boolean; // Becomes true dynamically when player enters ambushRadius
  ambushRadius: number;
  spawnProgress: number; // 0..1 warp-in scale animation
  lastHitAt: number;
  defeated: boolean;
  xpReward: number;
}

export type LootKind = 'ammo' | 'medkit' | 'energy';

export interface LootDropState {
  id: string;
  kind: LootKind;
  x: number;
  y: number;
  z: number;
  amount: number;
  life: number;
}

export interface CombatSnapshot {
  weapon: PlayerWeaponState;
  health: PlayerHealthState;
  lastHitMarkerAt: number;
  targetsHitCount: number;
  enemiesDefeatedCount: number;
  activeEnemyCount: number;
  activeAmbushChapterId: number | null;
  activeAmbushEnemyCount: number;
  combatLockedChapters: number[];
}

export interface PulseProjectile {
  id: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  damage: number;
  fromPlayer: boolean;
}

export interface CalibrationTargetState {
  id: string;
  label: string;
  chapterId: number;
  x: number;
  y: number;
  z: number;
  radius: number;
  hp: number;
  maxHp: number;
  respawnTimer: number;
  lastHitAt: number;
}

export interface HazardZoneDef {
  id: string;
  label: string;
  chapterId: number;
  x: number;
  y: number;
  z: number;
  radius: number;
  damage: number;
}

export const DEFAULT_WEAPON_STATE: PlayerWeaponState = {
  unlocked: false,
  ammo: 12,
  magSize: 12,
  reserveAmmo: 48,
  damageBonus: 0,
  isReloading: false,
  reloadProgress: 0,
  isAiming: false,
  fireCooldown: 0,
  dodgeCooldown: 0,
  isDodging: false,
};

export const DEFAULT_HEALTH_STATE: PlayerHealthState = {
  health: 100,
  maxHealth: 100,
  invulnTimer: 0,
  lastDamageAt: 0,
  lastDamageAmount: 0,
  isDefeated: false,
  respawns: 0,
};
