import { type RefObject, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  CAMPAIGN_ENEMIES,
  PHASE_A_HAZARD_ZONES,
  PHASE_A_TRAINING_TARGETS,
} from '../../combat/combatSimulation';
import type {
  CalibrationTargetState,
  EnemyUnitState,
  LootDropState,
  PulseProjectile,
} from '../../types/combat';

interface CombatEntities3DProps {
  projectilesRef: RefObject<PulseProjectile[]>;
  targetsRef: RefObject<CalibrationTargetState[]>;
  enemiesRef: RefObject<EnemyUnitState[]>;
  lootRef: RefObject<LootDropState[]>;
  unlockedChapters: number[];
  completedChapters: number[];
  paused: boolean;
}

const MAX_RENDERED_BOLTS = 36;
const MAX_RENDERED_LOOT = 12;

export function CombatEntities3D({
  projectilesRef,
  targetsRef,
  enemiesRef,
  lootRef,
  unlockedChapters,
  completedChapters,
  paused,
}: CombatEntities3DProps) {
  const boltRefs = useRef<(THREE.Group | null)[]>([]);
  const boltOuterMeshes = useRef<(THREE.Mesh | null)[]>([]);
  const targetGroupRefs = useRef<(THREE.Group | null)[]>([]);
  const targetCoreRefs = useRef<(THREE.Mesh | null)[]>([]);
  const targetHpBarRefs = useRef<(THREE.Mesh | null)[]>([]);
  const enemyGroupRefs = useRef<(THREE.Group | null)[]>([]);
  const enemyEyeRefs = useRef<(THREE.Mesh | null)[]>([]);
  const enemyHpBarRefs = useRef<(THREE.Mesh | null)[]>([]);
  const enemyShieldRefs = useRef<(THREE.Mesh | null)[]>([]);
  const lootGroupRefs = useRef<(THREE.Group | null)[]>([]);
  const lootMeshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const hazardRingRefs = useRef<(THREE.Mesh | null)[]>([]);
  const hazardCoreRefs = useRef<(THREE.Mesh | null)[]>([]);

  const mats = useMemo(() => {
    return {
      playerBoltOuter: new THREE.MeshBasicMaterial({ color: '#EA7338' }),
      enemyBoltOuter: new THREE.MeshBasicMaterial({ color: '#EF4444' }),
      boltInner: new THREE.MeshBasicMaterial({ color: '#FFF0C9' }),
      pylonBody: new THREE.MeshStandardMaterial({
        color: '#191E26',
        roughness: 0.45,
        metalness: 0.78,
      }),
      pylonArmor: new THREE.MeshStandardMaterial({
        color: '#9BA5B5',
        roughness: 0.3,
        metalness: 0.84,
      }),
      targetActive: new THREE.MeshStandardMaterial({
        color: '#D95D24',
        emissive: '#EA7338',
        emissiveIntensity: 2.2,
        roughness: 0.25,
      }),
      targetHit: new THREE.MeshBasicMaterial({ color: '#FFF0C9' }),
      targetDestroyed: new THREE.MeshStandardMaterial({
        color: '#28303D',
        roughness: 0.7,
        metalness: 0.4,
      }),
      enemyEye: new THREE.MeshStandardMaterial({
        color: '#EF4444',
        emissive: '#DC2626',
        emissiveIntensity: 2.4,
      }),
      friendlyEye: new THREE.MeshStandardMaterial({
        color: '#3BB2A8',
        emissive: '#3BB2A8',
        emissiveIntensity: 2.0,
      }),
      shieldDome: new THREE.MeshBasicMaterial({
        color: '#60A5FA',
        transparent: true,
        opacity: 0.24,
        wireframe: true,
      }),
      hpBg: new THREE.MeshBasicMaterial({ color: '#14181F' }),
      hpFill: new THREE.MeshBasicMaterial({ color: '#EF4444' }),
      targetHpFill: new THREE.MeshBasicMaterial({ color: '#EA7338' }),
      lootAmmo: new THREE.MeshStandardMaterial({
        color: '#EA7338',
        emissive: '#D95D24',
        emissiveIntensity: 1.5,
      }),
      lootMedkit: new THREE.MeshStandardMaterial({
        color: '#34D399',
        emissive: '#10B981',
        emissiveIntensity: 1.6,
      }),
      lootEnergy: new THREE.MeshStandardMaterial({
        color: '#3BB2A8',
        emissive: '#3BB2A8',
        emissiveIntensity: 1.6,
      }),
      hazardRing: new THREE.MeshBasicMaterial({
        color: '#EF4444',
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
      hazardCore: new THREE.MeshStandardMaterial({
        color: '#EF4444',
        emissive: '#DC2626',
        emissiveIntensity: 2.8,
        roughness: 0.2,
      }),
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [mats]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const nowMs = Date.now();

    // 1. Pooled Projectiles
    const projectiles = projectilesRef.current;
    for (let i = 0; i < MAX_RENDERED_BOLTS; i++) {
      const boltGroup = boltRefs.current[i];
      const outer = boltOuterMeshes.current[i];
      if (!boltGroup) continue;
      const proj = projectiles[i];
      if (!proj) {
        boltGroup.visible = false;
        continue;
      }
      boltGroup.visible = true;
      boltGroup.position.set(proj.x, proj.y, proj.z);
      boltGroup.lookAt(proj.x + proj.vx, proj.y + proj.vy, proj.z + proj.vz);
      if (outer) {
        outer.material = proj.fromPlayer ? mats.playerBoltOuter : mats.enemyBoltOuter;
      }
    }

    // 2. Calibration Target Pylons (only visible when unlocked)
    const targets = targetsRef.current;
    for (let i = 0; i < targets.length; i++) {
      const target = targets[i];
      const grp = targetGroupRefs.current[i];
      const core = targetCoreRefs.current[i];
      const hpBar = targetHpBarRefs.current[i];
      if (!grp || !core) continue;

      const unlocked = unlockedChapters.includes(target.chapterId);
      grp.visible = unlocked;
      if (!unlocked) continue;

      const alive = target.hp > 0;
      const hitRecently = alive && nowMs - target.lastHitAt < 130;
      core.material = !alive
        ? mats.targetDestroyed
        : hitRecently
          ? mats.targetHit
          : mats.targetActive;

      if (!paused) {
        core.rotation.y = t * (alive ? 2.1 : 0.2) + i;
        core.position.y = alive ? 1.35 + Math.sin(t * 3 + i) * 0.08 : 0.9;
      }

      if (hpBar) {
        const ratio = Math.max(0.001, target.hp / target.maxHp);
        hpBar.visible = alive;
        hpBar.scale.x = ratio;
        hpBar.position.x = -(1 - ratio) * 0.45;
      }
    }

    // 3. Campaign Enemy AI Units (progressively spawned on proximity ambush)
    const enemies = enemiesRef.current;
    for (let i = 0; i < enemies.length; i++) {
      const enemy = enemies[i];
      const grp = enemyGroupRefs.current[i];
      const eye = enemyEyeRefs.current[i];
      const hpBar = enemyHpBarRefs.current[i];
      const shieldMesh = enemyShieldRefs.current[i];
      if (!grp) continue;

      const deathAgeMs = enemy.defeated ? nowMs - enemy.lastHitAt : 0;
      const dying = enemy.defeated && deathAgeMs >= 0 && deathAgeMs < 520;
      const visible =
        (!enemy.defeated || dying) &&
        enemy.ambushTriggered &&
        unlockedChapters.includes(enemy.chapterId);
      grp.visible = visible;
      if (!visible) continue;

      const warpScale = Math.max(0.08, enemy.spawnProgress);
      const deathProgress = dying ? Math.min(1, deathAgeMs / 520) : 0;
      const hitProgress = !enemy.defeated ? Math.max(0, 1 - (nowMs - enemy.lastHitAt) / 130) : 0;
      const hitPulse = Math.sin(hitProgress * Math.PI) * 0.1;
      grp.scale.setScalar(warpScale * (1 + hitPulse) * (1 - deathProgress * 0.82));
      const hoverOffset =
        enemy.kind === 'drone' && !paused && !dying ? Math.sin(t * 3.6 + i * 1.3) * 0.12 : 0;
      grp.position.set(enemy.x, enemy.y + hoverOffset - deathProgress * 0.48, enemy.z);
      grp.rotation.set(
        hitProgress * 0.1,
        enemy.yaw,
        deathProgress * (enemy.kind === 'drone' ? 1.6 : 0.95),
      );

      const hitRecently = nowMs - enemy.lastHitAt < 130;
      if (eye) {
        eye.material = hitRecently
          ? mats.targetHit
          : enemy.friendly
            ? mats.friendlyEye
            : mats.enemyEye;
      }

      if (shieldMesh) {
        shieldMesh.visible = enemy.shielded;
        if (enemy.shielded && !paused) {
          shieldMesh.rotation.y = t * 0.9;
        }
      }

      if (hpBar) {
        hpBar.visible = !enemy.friendly && !enemy.defeated;
        const ratio = Math.max(0.001, enemy.hp / enemy.maxHp);
        hpBar.scale.x = ratio;
        hpBar.position.x = -(1 - ratio) * 0.48;
      }
    }

    // 4. Dropped Loot Pickups
    const loot = lootRef.current;
    for (let i = 0; i < MAX_RENDERED_LOOT; i++) {
      const lGrp = lootGroupRefs.current[i];
      const lMesh = lootMeshRefs.current[i];
      if (!lGrp) continue;
      const item = loot[i];
      if (!item) {
        lGrp.visible = false;
        continue;
      }
      lGrp.visible = true;
      const bob = paused ? 0 : Math.sin(t * 3.5 + i) * 0.1;
      lGrp.position.set(item.x, item.y + bob, item.z);
      if (!paused) lGrp.rotation.y = t * 2.0 + i;
      if (lMesh) {
        lMesh.material =
          item.kind === 'medkit'
            ? mats.lootMedkit
            : item.kind === 'ammo'
              ? mats.lootAmmo
              : mats.lootEnergy;
      }
    }

    // 5. Hazard Conduits & Ruptured Steam Vents
    if (!paused) {
      for (let i = 0; i < PHASE_A_HAZARD_ZONES.length; i++) {
        const ring = hazardRingRefs.current[i];
        const core = hazardCoreRefs.current[i];
        if (ring) {
          const pulse = 0.94 + Math.sin(t * 5.2 + i) * 0.07;
          ring.scale.set(pulse, pulse, 1);
          ring.rotation.z = -t * 0.85;
        }
        if (core) {
          core.rotation.y = t * 3.4 + i;
          core.position.y = 0.95 + Math.sin(t * 6 + i) * 0.12;
        }
      }
    }
  });

  return (
    <group>
      {/* Pooled Projectiles */}
      {Array.from({ length: MAX_RENDERED_BOLTS }).map((_, idx) => (
        <group
          key={`bolt-${idx}`}
          ref={(el) => {
            boltRefs.current[idx] = el;
          }}
          visible={false}
        >
          <mesh
            ref={(el) => {
              boltOuterMeshes.current[idx] = el;
            }}
            material={mats.playerBoltOuter}
          >
            <boxGeometry args={[0.075, 0.075, 0.65]} />
          </mesh>
          <mesh material={mats.boltInner}>
            <boxGeometry args={[0.04, 0.04, 0.45]} />
          </mesh>
        </group>
      ))}

      {/* Calibration Target Pylons (Chapter 2+) */}
      {PHASE_A_TRAINING_TARGETS.map((target, idx) => (
        <group
          key={target.id}
          ref={(el) => {
            targetGroupRefs.current[idx] = el;
          }}
          position={[target.x, target.y, target.z]}
          visible={false}
        >
          <mesh position={[0, 0.35, 0]} material={mats.pylonBody} castShadow receiveShadow>
            <cylinderGeometry args={[0.36, 0.5, 0.7, 8]} />
          </mesh>
          <mesh position={[0, 0.76, 0]} material={mats.pylonArmor} castShadow>
            <cylinderGeometry args={[0.42, 0.38, 0.14, 8]} />
          </mesh>
          <mesh
            ref={(el) => {
              targetCoreRefs.current[idx] = el;
            }}
            position={[0, 1.35, 0]}
            material={mats.targetActive}
            castShadow
          >
            <octahedronGeometry args={[0.42, 0]} />
          </mesh>
          <group position={[0, 2.1, 0]}>
            <mesh material={mats.hpBg}>
              <boxGeometry args={[0.96, 0.09, 0.04]} />
            </mesh>
            <mesh
              ref={(el) => {
                targetHpBarRefs.current[idx] = el;
              }}
              position={[0, 0, 0.025]}
              material={mats.targetHpFill}
            >
              <boxGeometry args={[0.9, 0.055, 0.02]} />
            </mesh>
          </group>
        </group>
      ))}

      {/* Campaign Enemy AI Units (Drones, Turrets, Mechs, Core Boss) */}
      {CAMPAIGN_ENEMIES.map((enemy, idx) => (
        <group
          key={enemy.id}
          ref={(el) => {
            enemyGroupRefs.current[idx] = el;
          }}
          position={[enemy.x, enemy.y, enemy.z]}
          visible={false}
        >
          {enemy.kind === 'drone' && (
            <>
              <mesh material={mats.pylonBody} castShadow>
                <octahedronGeometry args={[0.45, 1]} />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.pylonArmor}>
                <torusGeometry args={[0.62, 0.04, 8, 20]} />
              </mesh>
              <mesh
                ref={(el) => {
                  enemyEyeRefs.current[idx] = el;
                }}
                position={[0, 0.02, 0.42]}
                material={mats.enemyEye}
              >
                <boxGeometry args={[0.32, 0.1, 0.08]} />
              </mesh>
            </>
          )}

          {enemy.kind === 'turret' && (
            <>
              <mesh position={[0, 0.45, 0]} material={mats.pylonBody} castShadow receiveShadow>
                <cylinderGeometry args={[0.48, 0.62, 0.9, 8]} />
              </mesh>
              <mesh position={[0, 1.08, 0]} material={mats.pylonArmor} castShadow>
                <boxGeometry args={[0.58, 0.4, 0.68]} />
              </mesh>
              <mesh position={[0, 1.12, 0.46]} material={mats.pylonBody}>
                <boxGeometry args={[0.16, 0.14, 0.5]} />
              </mesh>
              <mesh
                ref={(el) => {
                  enemyEyeRefs.current[idx] = el;
                }}
                position={[0, 1.18, 0.36]}
                material={mats.enemyEye}
              >
                <boxGeometry args={[0.34, 0.1, 0.05]} />
              </mesh>
            </>
          )}

          {(enemy.kind === 'mech' || enemy.kind === 'boss') && (
            <>
              <mesh position={[-0.22, 0.45, 0]} material={mats.pylonBody} castShadow>
                <boxGeometry args={[0.24, 0.9, 0.28]} />
              </mesh>
              <mesh position={[0.22, 0.45, 0]} material={mats.pylonBody} castShadow>
                <boxGeometry args={[0.24, 0.9, 0.28]} />
              </mesh>
              <mesh position={[0, 1.25, 0]} material={mats.pylonArmor} castShadow>
                <boxGeometry
                  args={enemy.kind === 'boss' ? [0.95, 0.85, 0.62] : [0.78, 0.72, 0.5]}
                />
              </mesh>
              <mesh
                ref={(el) => {
                  enemyEyeRefs.current[idx] = el;
                }}
                position={[0, 1.32, 0.32]}
                material={mats.enemyEye}
              >
                <boxGeometry args={[0.4, 0.16, 0.08]} />
              </mesh>
              <mesh
                ref={(el) => {
                  enemyShieldRefs.current[idx] = el;
                }}
                position={[0, 1.1, 0]}
                material={mats.shieldDome}
                visible={enemy.shielded}
              >
                <icosahedronGeometry args={[1.25, 1]} />
              </mesh>
            </>
          )}

          {/* Enemy HP Bar */}
          <group position={[0, enemy.kind === 'drone' ? 0.95 : 2.25, 0]}>
            <mesh material={mats.hpBg}>
              <boxGeometry args={[1.02, 0.1, 0.04]} />
            </mesh>
            <mesh
              ref={(el) => {
                enemyHpBarRefs.current[idx] = el;
              }}
              position={[0, 0, 0.025]}
              material={mats.hpFill}
            >
              <boxGeometry args={[0.96, 0.06, 0.02]} />
            </mesh>
          </group>
        </group>
      ))}

      {/* Pooled Dropped Supply Pickups */}
      {Array.from({ length: MAX_RENDERED_LOOT }).map((_, idx) => (
        <group
          key={`loot-${idx}`}
          ref={(el) => {
            lootGroupRefs.current[idx] = el;
          }}
          visible={false}
        >
          <mesh
            ref={(el) => {
              lootMeshRefs.current[idx] = el;
            }}
            material={mats.lootAmmo}
          >
            <octahedronGeometry args={[0.26, 0]} />
          </mesh>
        </group>
      ))}

      {/* Environmental Hazard Zones (shut down once corresponding Zone is repaired) */}
      {PHASE_A_HAZARD_ZONES.map((hazard, idx) => {
        const activeHazard =
          unlockedChapters.includes(hazard.chapterId) &&
          !completedChapters.includes(hazard.chapterId);
        return (
          <group key={hazard.id} position={[hazard.x, hazard.y, hazard.z]} visible={activeHazard}>
            <mesh position={[0, 0.25, 0]} material={mats.pylonBody} castShadow>
              <cylinderGeometry args={[0.34, 0.44, 0.5, 8]} />
            </mesh>
            <mesh
              ref={(el) => {
                hazardCoreRefs.current[idx] = el;
              }}
              position={[0, 0.95, 0]}
              material={mats.hazardCore}
            >
              <octahedronGeometry args={[0.32, 0]} />
            </mesh>
            <mesh
              ref={(el) => {
                hazardRingRefs.current[idx] = el;
              }}
              position={[0, 0.06, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
              material={mats.hazardRing}
            >
              <ringGeometry args={[hazard.radius - 0.18, hazard.radius, 32]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
