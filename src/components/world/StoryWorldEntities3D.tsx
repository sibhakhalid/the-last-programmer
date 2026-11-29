import { useEffect, useMemo, useRef, useState } from 'react';
import { type ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SECTOR01_BONUS_SUPPLIES, STORY_CHAPTERS } from '../../config/storyChapters';
import type { StoryChapterDef } from '../../types/game';

interface StoryWorldEntities3DProps {
  currentChapterId: number;
  completedChapters: number[];
  unlockedChapters: number[];
  collectedClueIds: string[];
  collectedBonusIds: string[];
  onInteractCrystal?: (chapterId: number) => void;
  onInteractClue?: (chapterId: number) => void;
  onInteractNpc?: (chapterId: number) => void;
}

function NpcFigure({
  variant,
  isCompleted,
  mats,
}: {
  variant: StoryChapterDef['npc']['variant'];
  isCompleted: boolean;
  mats: {
    chassis: THREE.MeshStandardMaterial;
    alloy: THREE.MeshStandardMaterial;
    ember: THREE.MeshStandardMaterial;
    cyan: THREE.MeshStandardMaterial;
    holo: THREE.MeshStandardMaterial;
  };
}) {
  const accentMat = isCompleted ? mats.cyan : mats.ember;

  if (variant === 'drone' || variant === 'hologram') {
    const bodyMat = variant === 'hologram' ? mats.holo : mats.chassis;
    return (
      <group position={[0, 1.35, 0]}>
        <mesh material={bodyMat} castShadow>
          <octahedronGeometry args={[0.38, 1]} />
        </mesh>
        <mesh material={accentMat} position={[0, 0, 0.34]}>
          <boxGeometry args={[0.34, 0.1, 0.08]} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.alloy}>
          <torusGeometry args={[0.52, 0.035, 8, 24]} />
        </mesh>
      </group>
    );
  }

  return (
    <group>
      <mesh position={[-0.12, 0.42, 0]} material={mats.chassis} castShadow>
        <boxGeometry args={[0.16, 0.84, 0.18]} />
      </mesh>
      <mesh position={[0.12, 0.42, 0]} material={mats.chassis} castShadow>
        <boxGeometry args={[0.16, 0.84, 0.18]} />
      </mesh>
      <mesh
        position={[0, 1.15, 0]}
        material={variant === 'scientist' ? mats.alloy : mats.chassis}
        castShadow
      >
        <boxGeometry args={[0.48, 0.64, 0.28]} />
      </mesh>
      <mesh position={[0, 1.2, 0.15]} material={accentMat}>
        <boxGeometry args={[0.2, 0.08, 0.03]} />
      </mesh>
      <mesh position={[0, 1.66, 0]} material={mats.alloy} castShadow>
        <boxGeometry args={[0.28, 0.28, 0.26]} />
      </mesh>
      <mesh position={[0, 1.67, 0.14]} material={accentMat}>
        <boxGeometry args={[0.2, 0.08, 0.03]} />
      </mesh>
    </group>
  );
}

export function StoryWorldEntities3D({
  currentChapterId,
  completedChapters,
  unlockedChapters,
  collectedClueIds,
  collectedBonusIds,
  onInteractCrystal,
  onInteractClue,
  onInteractNpc,
}: StoryWorldEntities3DProps) {
  const pulseRingRef = useRef<THREE.Mesh>(null);
  const beaconBeamRef = useRef<THREE.Mesh>(null);
  const gateLeafLeftRef = useRef<THREE.Mesh>(null);
  const gateLeafRightRef = useRef<THREE.Mesh>(null);
  const hatchLidRef = useRef<THREE.Group>(null);
  const coreBeamRef = useRef<THREE.Mesh>(null);
  const supplyRefs = useRef<(THREE.Group | null)[]>([]);
  const clueRefs = useRef<(THREE.Mesh | null)[]>([]);
  const crystalRefs = useRef<(THREE.Group | null)[]>([]);
  const robotRefs = useRef<(THREE.Group | null)[]>([]);
  const [hoveredCrystalId, setHoveredCrystalId] = useState<number | null>(null);

  useEffect(() => {
    document.body.style.cursor = hoveredCrystalId !== null ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hoveredCrystalId]);

  const mats = useMemo(() => {
    return {
      chassis: new THREE.MeshStandardMaterial({
        color: '#191D25',
        roughness: 0.45,
        metalness: 0.72,
      }),
      alloy: new THREE.MeshStandardMaterial({
        color: '#8E99A8',
        roughness: 0.32,
        metalness: 0.85,
      }),
      ember: new THREE.MeshStandardMaterial({
        color: '#D95D24',
        emissive: '#EA6D32',
        emissiveIntensity: 2.1,
        roughness: 0.25,
      }),
      crystalActive: new THREE.MeshStandardMaterial({
        color: '#FF9854',
        emissive: '#EA6D32',
        emissiveIntensity: 2.6,
        roughness: 0.15,
        metalness: 0.3,
        transparent: true,
        opacity: 0.94,
      }),
      crystalHover: new THREE.MeshStandardMaterial({
        color: '#FFD08A',
        emissive: '#FF8D3B',
        emissiveIntensity: 3.3,
        roughness: 0.1,
        metalness: 0.25,
      }),
      crystalDone: new THREE.MeshStandardMaterial({
        color: '#4FD3C8',
        emissive: '#3BB2A8',
        emissiveIntensity: 1.8,
        roughness: 0.2,
        metalness: 0.4,
      }),
      crystalLocked: new THREE.MeshStandardMaterial({
        color: '#2A313D',
        roughness: 0.6,
        metalness: 0.65,
      }),
      cyan: new THREE.MeshStandardMaterial({
        color: '#3BB2A8',
        emissive: '#3BB2A8',
        emissiveIntensity: 1.5,
        roughness: 0.28,
      }),
      holo: new THREE.MeshStandardMaterial({
        color: '#5ED4CA',
        emissive: '#3BB2A8',
        emissiveIntensity: 1.3,
        transparent: true,
        opacity: 0.82,
      }),
      gateMetal: new THREE.MeshStandardMaterial({
        color: '#2A303B',
        roughness: 0.55,
        metalness: 0.78,
      }),
      ringMat: new THREE.MeshBasicMaterial({
        color: '#EA7338',
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
      activeBeamMat: new THREE.MeshBasicMaterial({
        color: '#EA7338',
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
      beamMat: new THREE.MeshBasicMaterial({
        color: '#3BB2A8',
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [mats]);

  const securityGateUnlocked = completedChapters.includes(3);
  const robotsRestored = completedChapters.includes(4);
  const hatchOpened = completedChapters.includes(5);
  const coreRestored = completedChapters.includes(6);

  const activeChapter = STORY_CHAPTERS.find((c) => c.id === currentChapterId) ?? STORY_CHAPTERS[0];
  const activeTerminalPos = !completedChapters.includes(activeChapter.id)
    ? activeChapter.terminal.position
    : null;

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    if (pulseRingRef.current) {
      const scale = 1.0 + Math.sin(t * 3.2) * 0.16;
      pulseRingRef.current.scale.set(scale, scale, 1);
      pulseRingRef.current.rotation.z = t * 0.6;
    }

    if (beaconBeamRef.current) {
      beaconBeamRef.current.rotation.y = t * 0.7;
    }

    // Rotate & levitate every Level Data Crystal
    crystalRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      grp.rotation.y = t * 1.45 + idx * 0.7;
      grp.position.y = 1.55 + Math.sin(t * 2.5 + idx) * 0.14;
    });

    // Smoothly slide Northern Security Gate blast doors open when Chapter 3 completes
    const leftTargetX = securityGateUnlocked ? -7.4 : -2.65;
    const rightTargetX = securityGateUnlocked ? 7.4 : 2.65;
    if (gateLeafLeftRef.current) {
      gateLeafLeftRef.current.position.x = THREE.MathUtils.damp(
        gateLeafLeftRef.current.position.x,
        leftTargetX,
        5,
        dt,
      );
    }
    if (gateLeafRightRef.current) {
      gateLeafRightRef.current.position.x = THREE.MathUtils.damp(
        gateLeafRightRef.current.position.x,
        rightTargetX,
        5,
        dt,
      );
    }

    // Smoothly unfold Underground Lab hatch when Chapter 5 completes
    if (hatchLidRef.current) {
      const targetRot = hatchOpened ? -1.45 : 0;
      hatchLidRef.current.rotation.x = THREE.MathUtils.damp(
        hatchLidRef.current.rotation.x,
        targetRot,
        4.5,
        dt,
      );
    }

    // Floating clues & supplies
    clueRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      mesh.rotation.y = t * 1.6 + idx;
      mesh.position.y = 0.55 + Math.sin(t * 2.4 + idx) * 0.08;
    });

    supplyRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      grp.rotation.y = t * 1.1 + idx;
    });

    // Lost Robots slumped vs upright animation
    robotRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      const targetTilt = robotsRestored ? 0 : 0.48;
      grp.rotation.x = THREE.MathUtils.damp(grp.rotation.x, targetTilt, 4, dt);
      if (robotsRestored) {
        grp.position.y = 0.05 + Math.abs(Math.sin(t * 2.5 + idx)) * 0.06;
      }
    });

    if (coreBeamRef.current) {
      coreBeamRef.current.rotation.y = t * 0.8;
    }
  });

  const handleCrystalClick = (chapterId: number, e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onInteractCrystal?.(chapterId);
  };

  return (
    <group>
      {/* Active Level Ground Ring + Skyward Light Beacon so the player ALWAYS knows where to go */}
      {activeTerminalPos && (
        <group position={[activeTerminalPos[0], activeTerminalPos[1], activeTerminalPos[2]]}>
          <mesh
            ref={pulseRingRef}
            position={[0, 0.05, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            material={mats.ringMat}
          >
            <ringGeometry args={[1.3, 1.72, 32]} />
          </mesh>
          <mesh ref={beaconBeamRef} position={[0, 9.0, 0]} material={mats.activeBeamMat}>
            <cylinderGeometry args={[0.28, 0.72, 18, 12, 1, true]} />
          </mesh>
        </group>
      )}

      {/* Dynamic Northern Security Gate at z = -14.5 */}
      <group position={[0, 0.05, -14.5]}>
        <mesh position={[-7.9, 1.8, 0]} material={mats.chassis} castShadow receiveShadow>
          <boxGeometry args={[5.2, 3.6, 1.4]} />
        </mesh>
        <mesh position={[7.9, 1.8, 0]} material={mats.chassis} castShadow receiveShadow>
          <boxGeometry args={[5.2, 3.6, 1.4]} />
        </mesh>
        <mesh position={[0, 4.1, 0]} material={mats.alloy} castShadow>
          <boxGeometry args={[11.2, 0.8, 1.3]} />
        </mesh>
        <mesh position={[0, 3.62, 0.68]} material={securityGateUnlocked ? mats.cyan : mats.ember}>
          <boxGeometry args={[4.6, 0.16, 0.08]} />
        </mesh>

        <mesh
          ref={gateLeafLeftRef}
          position={[-2.65, 1.75, 0]}
          material={mats.gateMetal}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[5.2, 3.4, 0.55]} />
        </mesh>
        <mesh
          ref={gateLeafRightRef}
          position={[2.65, 1.75, 0]}
          material={mats.gateMetal}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[5.2, 3.4, 0.55]} />
        </mesh>
      </group>

      {/* Lost Robots Trio in Northern Courtyard */}
      {[
        [-3.5, 0.05, -22.5],
        [-1.8, 0.05, -24.2],
        [2.4, 0.05, -23.6],
      ].map((pos, idx) => (
        <group
          key={`lost-bot-${idx}`}
          ref={(el) => {
            robotRefs.current[idx] = el;
          }}
          position={[pos[0], pos[1], pos[2]]}
          rotation={[0, idx * 0.45 - 0.3, 0]}
        >
          <mesh position={[0, 0.55, 0]} material={mats.chassis} castShadow>
            <boxGeometry args={[0.56, 0.72, 0.42]} />
          </mesh>
          <mesh position={[0, 1.08, 0]} material={mats.alloy} castShadow>
            <boxGeometry args={[0.36, 0.3, 0.32]} />
          </mesh>
          <mesh position={[0, 1.08, 0.17]} material={robotsRestored ? mats.cyan : mats.ember}>
            <boxGeometry args={[0.24, 0.08, 0.03]} />
          </mesh>
        </group>
      ))}

      {/* Underground Lab Blast Hatch at Northeast Plaza */}
      <group position={[15.5, 0.2, -28.0]}>
        <mesh position={[0, 0.12, 0]} material={mats.chassis} castShadow receiveShadow>
          <boxGeometry args={[3.4, 0.24, 3.4]} />
        </mesh>
        <mesh position={[0, 0.06, 0]} material={hatchOpened ? mats.cyan : mats.ember}>
          <boxGeometry args={[2.5, 0.14, 2.5]} />
        </mesh>
        <group ref={hatchLidRef} position={[0, 0.26, -1.35]}>
          <mesh position={[0, 0.06, 1.35]} material={mats.gateMetal} castShadow>
            <boxGeometry args={[2.7, 0.12, 2.7]} />
          </mesh>
        </group>
      </group>

      {/* Central Core Spire Orbital Restoration Beam (Level 6 Completed) */}
      {coreRestored && (
        <mesh ref={coreBeamRef} position={[24, 20, -20]} material={mats.beamMat}>
          <cylinderGeometry args={[0.45, 1.2, 40, 16, 1, true]} />
        </mesh>
      )}

      {/* Level NPCs, Collectible Clues & Clickable Rotating Data Crystals */}
      {STORY_CHAPTERS.map((chapter, idx) => {
        const isDone = completedChapters.includes(chapter.id);
        const isUnlocked = unlockedChapters.includes(chapter.id);
        const isCurrent = chapter.id === currentChapterId && !isDone;
        const clueCollected = collectedClueIds.includes(chapter.clue.id);

        const crystalMat = isDone
          ? mats.crystalDone
          : hoveredCrystalId === chapter.id && isUnlocked
            ? mats.crystalHover
            : isCurrent
              ? mats.crystalActive
              : mats.crystalLocked;

        return (
          <group key={chapter.id}>
            {/* Interactive NPC */}
            {chapter.id !== 4 && isUnlocked ? (
              <group
                position={chapter.npc.position}
                onClick={(e) => {
                  e.stopPropagation();
                  onInteractNpc?.(chapter.id);
                }}
              >
                <NpcFigure variant={chapter.npc.variant} isCompleted={isDone} mats={mats} />
              </group>
            ) : null}

            {/* Collectible Clue Datapad */}
            {!clueCollected && isUnlocked && (
              <group
                position={chapter.clue.position}
                onClick={(e) => {
                  e.stopPropagation();
                  onInteractClue?.(chapter.id);
                }}
              >
                <mesh position={[0, 0.1, 0]} material={mats.chassis} castShadow>
                  <boxGeometry args={[0.55, 0.18, 0.55]} />
                </mesh>
                <mesh
                  ref={(el) => {
                    clueRefs.current[idx] = el;
                  }}
                  position={[0, 0.55, 0]}
                  material={mats.cyan}
                >
                  <octahedronGeometry args={[0.16, 0]} />
                </mesh>
              </group>
            )}

            {/* Level Data Crystal Pedestal + Clickable Floating Crystal */}
            <group
              position={chapter.terminal.position}
              onClick={(e) => handleCrystalClick(chapter.id, e)}
              onPointerOver={(e) => {
                if (!isUnlocked) return;
                e.stopPropagation();
                setHoveredCrystalId(chapter.id);
              }}
              onPointerOut={() => {
                if (hoveredCrystalId === chapter.id) {
                  setHoveredCrystalId(null);
                }
              }}
            >
              {/* Octagonal Pedestal Base */}
              <mesh position={[0, 0.35, 0]} material={mats.chassis} castShadow receiveShadow>
                <cylinderGeometry args={[0.58, 0.74, 0.7, 8]} />
              </mesh>
              <mesh
                position={[0, 0.72, 0]}
                material={isDone ? mats.cyan : isCurrent ? mats.ember : mats.alloy}
              >
                <cylinderGeometry args={[0.5, 0.58, 0.08, 8]} />
              </mesh>

              {/* Floating Rotating Data Crystal (progressively revealed once unlocked) */}
              {isUnlocked && (
                <group
                  ref={(el) => {
                    crystalRefs.current[idx] = el;
                  }}
                  position={[0, 1.55, 0]}
                >
                  <mesh material={crystalMat} castShadow>
                    <octahedronGeometry args={[0.48, 0]} />
                  </mesh>
                  <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.alloy}>
                    <torusGeometry args={[0.72, 0.03, 8, 24]} />
                  </mesh>
                </group>
              )}
            </group>
          </group>
        );
      })}

      {/* Bonus Reserve Energy Cells */}
      {SECTOR01_BONUS_SUPPLIES.map((supply, idx) => {
        if (collectedBonusIds.includes(supply.id)) return null;
        return (
          <group
            key={supply.id}
            ref={(el) => {
              supplyRefs.current[idx] = el;
            }}
            position={supply.position}
          >
            <mesh position={[0, 0.25, 0]} material={mats.chassis} castShadow>
              <cylinderGeometry args={[0.2, 0.22, 0.48, 12]} />
            </mesh>
            <mesh position={[0, 0.28, 0]} material={mats.ember}>
              <cylinderGeometry args={[0.21, 0.21, 0.12, 12]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
