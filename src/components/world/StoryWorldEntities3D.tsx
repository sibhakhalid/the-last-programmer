import { useEffect, useMemo, useRef, useState } from 'react';
import { type ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SECTOR01_BONUS_SUPPLIES, STORY_CHAPTERS } from '../../config/storyChapters';
import type { StoryChapterDef, StructureKind } from '../../types/game';

interface StoryWorldEntities3DProps {
  currentChapterId: number;
  completedChapters: number[];
  unlockedChapters: number[];
  combatLockedChapters: number[];
  collectedClueIds: string[];
  collectedBonusIds: string[];
  onInteractCrystal?: (chapterId: number) => void;
  onInteractClue?: (chapterId: number) => void;
  onInteractNpc?: (chapterId: number) => void;
}

interface SharedWorldMats {
  chassis: THREE.MeshStandardMaterial;
  alloy: THREE.MeshStandardMaterial;
  ember: THREE.MeshStandardMaterial;
  lockdownRed: THREE.MeshStandardMaterial;
  laserBeam: THREE.MeshBasicMaterial;
  cyan: THREE.MeshStandardMaterial;
  holo: THREE.MeshStandardMaterial;
  gateMetal: THREE.MeshStandardMaterial;
  ringMat: THREE.MeshBasicMaterial;
  lockRingMat: THREE.MeshBasicMaterial;
  activeBeamMat: THREE.MeshBasicMaterial;
  beamMat: THREE.MeshBasicMaterial;
  scanConeMat: THREE.MeshBasicMaterial;
}

function NpcFigure({
  variant,
  isCompleted,
  mats,
}: {
  variant: StoryChapterDef['npc']['variant'];
  isCompleted: boolean;
  mats: SharedWorldMats;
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

function InteractiveStructureMesh({
  kind,
  isDone,
  isUnlocked,
  isCombatLocked,
  isHovered,
  mats,
  mastRef,
  rotorRef,
}: {
  kind: StructureKind;
  isDone: boolean;
  isUnlocked: boolean;
  isCombatLocked: boolean;
  isHovered: boolean;
  mats: SharedWorldMats;
  mastRef: (el: THREE.Group | null) => void;
  rotorRef: (el: THREE.Group | null) => void;
}) {
  const statusMat = !isUnlocked
    ? mats.chassis
    : isDone
      ? mats.cyan
      : isCombatLocked
        ? mats.lockdownRed
        : isHovered
          ? mats.holo
          : mats.ember;

  switch (kind) {
    case 'beacon':
      return (
        <group>
          <mesh position={[0, 0.2, 0]} material={mats.chassis} castShadow receiveShadow>
            <boxGeometry args={[1.2, 0.4, 1.2]} />
          </mesh>
          <group ref={mastRef} position={[0, 0.4, 0]} rotation={[0.42, 0, -0.3]}>
            <mesh position={[0, 1.35, 0]} material={mats.alloy} castShadow>
              <cylinderGeometry args={[0.09, 0.16, 2.7, 8]} />
            </mesh>
            <mesh position={[0, 2.3, 0]} material={mats.chassis}>
              <boxGeometry args={[0.62, 0.14, 0.14]} />
            </mesh>
            <mesh position={[0, 2.75, 0]} material={statusMat}>
              <sphereGeometry args={[0.24, 12, 12]} />
            </mesh>
            <group ref={rotorRef} position={[0, 2.15, 0]}>
              <mesh material={statusMat}>
                <torusGeometry args={[0.42, 0.03, 8, 20]} />
              </mesh>
            </group>
          </group>
        </group>
      );

    case 'powerTower':
      return (
        <group>
          <mesh position={[0, 0.35, 0]} material={mats.chassis} castShadow receiveShadow>
            <boxGeometry args={[1.6, 0.7, 1.4]} />
          </mesh>
          <group ref={mastRef} position={[0, 0.7, 0]} rotation={[0.32, 0, 0.28]}>
            <mesh position={[-0.32, 1.9, 0]} material={mats.alloy} castShadow>
              <cylinderGeometry args={[0.1, 0.14, 3.8, 6]} />
            </mesh>
            <mesh position={[0.32, 1.9, 0]} material={mats.alloy} castShadow>
              <cylinderGeometry args={[0.1, 0.14, 3.8, 6]} />
            </mesh>
            <mesh position={[0, 3.4, 0]} material={mats.chassis} castShadow>
              <boxGeometry args={[1.55, 0.22, 0.24]} />
            </mesh>
            <mesh position={[0, 2.2, 0]} material={statusMat}>
              <cylinderGeometry args={[0.22, 0.22, 0.75, 10]} />
            </mesh>
            <group ref={rotorRef} position={[0, 3.65, 0]}>
              <mesh material={statusMat}>
                <octahedronGeometry args={[0.26, 0]} />
              </mesh>
            </group>
          </group>
        </group>
      );

    case 'gateConsole':
      return (
        <group>
          <mesh position={[0, 0.55, 0]} material={mats.chassis} castShadow receiveShadow>
            <boxGeometry args={[0.92, 1.1, 0.75]} />
          </mesh>
          <mesh position={[0, 1.15, 0.18]} rotation={[-0.45, 0, 0]} material={mats.alloy} castShadow>
            <boxGeometry args={[0.82, 0.16, 0.56]} />
          </mesh>
          <mesh position={[0, 1.24, 0.2]} rotation={[-0.45, 0, 0]} material={statusMat}>
            <boxGeometry args={[0.66, 0.04, 0.42]} />
          </mesh>
          <group ref={mastRef} position={[0, 1.2, -0.2]} rotation={[0.5, 0, 0]}>
            <mesh position={[0, 0.5, 0]} material={mats.alloy}>
              <cylinderGeometry args={[0.05, 0.06, 1.0, 8]} />
            </mesh>
            <mesh position={[0, 1.02, 0]} material={statusMat}>
              <boxGeometry args={[0.24, 0.24, 0.24]} />
            </mesh>
          </group>
        </group>
      );

    case 'laserBridge':
      return (
        <group>
          <mesh position={[0, 0.5, 0]} material={mats.chassis} castShadow receiveShadow>
            <cylinderGeometry args={[0.42, 0.55, 1.0, 6]} />
          </mesh>
          <mesh position={[0, 1.18, 0]} material={mats.alloy} castShadow>
            <boxGeometry args={[0.78, 0.44, 0.48]} />
          </mesh>
          <mesh position={[0, 1.22, 0.26]} material={statusMat}>
            <boxGeometry args={[0.56, 0.26, 0.04]} />
          </mesh>
          <group ref={rotorRef} position={[0, 1.75, 0]}>
            <mesh material={statusMat}>
              <torusGeometry args={[0.36, 0.045, 8, 16]} />
            </mesh>
          </group>
        </group>
      );

    case 'mainframe':
      return (
        <group>
          <mesh position={[0, 0.9, 0]} material={mats.chassis} castShadow receiveShadow>
            <boxGeometry args={[1.45, 1.8, 0.95]} />
          </mesh>
          {[-0.45, 0, 0.45].map((xOff, i) => (
            <mesh key={i} position={[xOff, 1.05, 0.49]} material={statusMat}>
              <boxGeometry args={[0.26, 1.15, 0.05]} />
            </mesh>
          ))}
          <group ref={rotorRef} position={[0, 2.25, 0]}>
            <mesh material={statusMat}>
              <octahedronGeometry args={[0.35, 0]} />
            </mesh>
          </group>
        </group>
      );

    case 'watchtower':
      return (
        <group>
          <mesh position={[0, 0.4, 0]} material={mats.chassis} castShadow receiveShadow>
            <boxGeometry args={[1.9, 0.8, 1.9]} />
          </mesh>
          <mesh position={[0, 1.0, 0.86]} material={statusMat}>
            <boxGeometry args={[0.8, 0.45, 0.06]} />
          </mesh>
          {/* Winching 8m radar lattice */}
          <group ref={mastRef} position={[0, 0.8, 0]} rotation={[0.36, 0, -0.24]}>
            <mesh position={[-0.45, 3.6, -0.45]} material={mats.alloy} castShadow>
              <cylinderGeometry args={[0.08, 0.12, 7.2, 6]} />
            </mesh>
            <mesh position={[0.45, 3.6, -0.45]} material={mats.alloy} castShadow>
              <cylinderGeometry args={[0.08, 0.12, 7.2, 6]} />
            </mesh>
            <mesh position={[0, 3.6, 0.48]} material={mats.alloy} castShadow>
              <cylinderGeometry args={[0.08, 0.12, 7.2, 6]} />
            </mesh>
            <mesh position={[0, 7.25, 0]} material={mats.chassis} castShadow>
              <boxGeometry args={[1.4, 0.25, 1.4]} />
            </mesh>
            <group ref={rotorRef} position={[0, 8.0, 0]}>
              <mesh rotation={[0.35, 0, 0]} material={mats.alloy} castShadow>
                <cylinderGeometry args={[0.95, 0.24, 0.32, 16]} />
              </mesh>
              <mesh position={[0, 0.2, 0.42]} material={statusMat}>
                <sphereGeometry args={[0.16, 10, 10]} />
              </mesh>
              {isDone && (
                <mesh
                  position={[0, -0.2, 3.5]}
                  rotation={[-Math.PI / 2, 0, 0]}
                  material={mats.scanConeMat}
                >
                  <coneGeometry args={[1.9, 6.8, 16, 1, true]} />
                </mesh>
              )}
            </group>
          </group>
        </group>
      );

    case 'vaultPylon':
      return (
        <group>
          <mesh position={[0, 0.45, 0]} material={mats.chassis} castShadow receiveShadow>
            <cylinderGeometry args={[0.52, 0.72, 0.9, 8]} />
          </mesh>
          <mesh position={[0, 1.0, 0]} material={mats.alloy} castShadow>
            <cylinderGeometry args={[0.42, 0.5, 0.22, 8]} />
          </mesh>
          <group ref={rotorRef} position={[0, 1.65, 0]}>
            <mesh material={statusMat} castShadow>
              <octahedronGeometry args={[0.44, 0]} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.alloy}>
              <torusGeometry args={[0.72, 0.035, 8, 24]} />
            </mesh>
          </group>
        </group>
      );

    case 'steamRelay':
      return (
        <group>
          <mesh position={[0, 0.45, 0]} material={mats.chassis} castShadow receiveShadow>
            <boxGeometry args={[1.55, 0.9, 1.15]} />
          </mesh>
          <mesh position={[-0.45, 1.25, 0]} material={mats.alloy} castShadow>
            <cylinderGeometry args={[0.22, 0.24, 1.1, 12]} />
          </mesh>
          <mesh position={[0.45, 1.25, 0]} material={mats.alloy} castShadow>
            <cylinderGeometry args={[0.22, 0.24, 1.1, 12]} />
          </mesh>
          <mesh position={[0, 0.85, 0.59]} material={statusMat}>
            <boxGeometry args={[0.92, 0.42, 0.06]} />
          </mesh>
          <group ref={rotorRef} position={[0, 1.95, 0]}>
            <mesh material={statusMat}>
              <torusGeometry args={[0.46, 0.05, 8, 20]} />
            </mesh>
          </group>
        </group>
      );

    case 'defenseTower':
      return (
        <group>
          <mesh position={[0, 0.4, 0]} material={mats.chassis} castShadow receiveShadow>
            <cylinderGeometry args={[1.05, 1.35, 0.8, 8]} />
          </mesh>
          <group ref={mastRef} position={[0, 0.65, 0]}>
            <mesh position={[0, 1.15, 0]} material={mats.alloy} castShadow>
              <cylinderGeometry args={[0.38, 0.56, 2.3, 8]} />
            </mesh>
            <group ref={rotorRef} position={[0, 2.45, 0]}>
              <mesh material={mats.chassis} castShadow>
                <boxGeometry args={[1.1, 0.55, 1.15]} />
              </mesh>
              <mesh position={[-0.36, 0.04, 0.88]} material={mats.alloy}>
                <boxGeometry args={[0.16, 0.16, 1.25]} />
              </mesh>
              <mesh position={[0.36, 0.04, 0.88]} material={mats.alloy}>
                <boxGeometry args={[0.16, 0.16, 1.25]} />
              </mesh>
              <mesh position={[0, 0.34, 0.1]} material={statusMat}>
                <boxGeometry args={[0.68, 0.14, 0.62]} />
              </mesh>
            </group>
          </group>
        </group>
      );

    case 'coreSpire':
    default:
      return (
        <group>
          <mesh position={[0, 0.55, 0]} material={mats.chassis} castShadow receiveShadow>
            <cylinderGeometry args={[0.7, 0.95, 1.1, 8]} />
          </mesh>
          <mesh position={[0, 1.18, 0]} material={mats.alloy}>
            <cylinderGeometry args={[0.56, 0.68, 0.16, 8]} />
          </mesh>
          <group ref={rotorRef} position={[0, 1.85, 0]}>
            <mesh material={statusMat} castShadow>
              <octahedronGeometry args={[0.5, 0]} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={statusMat}>
              <torusGeometry args={[0.85, 0.04, 8, 24]} />
            </mesh>
          </group>
        </group>
      );
  }
}

export function StoryWorldEntities3D({
  currentChapterId,
  completedChapters,
  unlockedChapters,
  combatLockedChapters,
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
  const conduitBridgeRef = useRef<THREE.Group>(null);
  const hatchLidRef = useRef<THREE.Group>(null);
  const coreBeamRef = useRef<THREE.Mesh>(null);
  const supplyRefs = useRef<(THREE.Group | null)[]>([]);
  const clueRefs = useRef<(THREE.Mesh | null)[]>([]);
  const mastRefs = useRef<(THREE.Group | null)[]>([]);
  const rotorRefs = useRef<(THREE.Group | null)[]>([]);
  const robotRefs = useRef<(THREE.Group | null)[]>([]);
  const [hoveredCrystalId, setHoveredCrystalId] = useState<number | null>(null);

  useEffect(() => {
    document.body.style.cursor = hoveredCrystalId !== null ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hoveredCrystalId]);

  const mats = useMemo<SharedWorldMats>(() => {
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
      lockdownRed: new THREE.MeshStandardMaterial({
        color: '#EF4444',
        emissive: '#DC2626',
        emissiveIntensity: 2.3,
        roughness: 0.22,
      }),
      laserBeam: new THREE.MeshBasicMaterial({
        color: '#EF4444',
        transparent: true,
        opacity: 0.75,
      }),
      cyan: new THREE.MeshStandardMaterial({
        color: '#3BB2A8',
        emissive: '#3BB2A8',
        emissiveIntensity: 1.8,
        roughness: 0.25,
      }),
      holo: new THREE.MeshStandardMaterial({
        color: '#5ED4CA',
        emissive: '#3BB2A8',
        emissiveIntensity: 1.5,
        transparent: true,
        opacity: 0.86,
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
      lockRingMat: new THREE.MeshBasicMaterial({
        color: '#EF4444',
        transparent: true,
        opacity: 0.82,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
      activeBeamMat: new THREE.MeshBasicMaterial({
        color: '#EA7338',
        transparent: true,
        opacity: 0.2,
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
      scanConeMat: new THREE.MeshBasicMaterial({
        color: '#4FD3C8',
        transparent: true,
        opacity: 0.16,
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
  const conduitBridgeUnlocked = completedChapters.includes(4);
  const robotsRestored = completedChapters.includes(5);
  const hatchOpened = completedChapters.includes(7);
  const coreRestored = completedChapters.includes(10);

  const activeChapter = STORY_CHAPTERS.find((c) => c.id === currentChapterId) ?? STORY_CHAPTERS[0];
  const activeTerminalPos = !completedChapters.includes(activeChapter.id)
    ? activeChapter.terminal.position
    : null;
  const activeIsLocked =
    Boolean(activeChapter.requiresCombatClear) && combatLockedChapters.includes(activeChapter.id);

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

    // Real-time structural restoration animations per encounter
    STORY_CHAPTERS.forEach((chapter, idx) => {
      const isDone = completedChapters.includes(chapter.id);
      const mast = mastRefs.current[idx];
      const rotor = rotorRefs.current[idx];

      if (mast) {
        if (chapter.structureKind === 'defenseTower') {
          const targetY = isDone ? 0.65 : -1.15;
          mast.position.y = THREE.MathUtils.damp(mast.position.y, targetY, 4.2, dt);
        } else {
          mast.rotation.x = THREE.MathUtils.damp(mast.rotation.x, isDone ? 0 : 0.36, 4.5, dt);
          mast.rotation.z = THREE.MathUtils.damp(mast.rotation.z, isDone ? 0 : -0.24, 4.5, dt);
        }
      }

      if (rotor) {
        if (chapter.structureKind === 'watchtower') {
          rotor.rotation.y = isDone ? t * 0.95 : -0.5;
        } else if (chapter.structureKind === 'defenseTower') {
          rotor.rotation.y = isDone ? Math.sin(t * 1.1) * 1.35 : 0;
        } else {
          rotor.rotation.y = t * (isDone ? 1.8 : 0.85) + idx * 0.6;
        }
      }
    });

    // Smoothly slide Northern Security Gate blast doors open when Zone 3 completes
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

    // Extend Steel Catwalk Bridge into NW Vault when Zone 4 completes
    if (conduitBridgeRef.current) {
      conduitBridgeRef.current.scale.z = THREE.MathUtils.damp(
        conduitBridgeRef.current.scale.z,
        conduitBridgeUnlocked ? 1 : 0.15,
        5,
        dt,
      );
    }

    // Unfold Underground Lab hatch when Zone 7 completes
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

    // Courtyard Fallen Robots slumped -> upright when Zone 5 completes
    robotRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      const targetTilt = robotsRestored ? 0 : 0.56;
      grp.rotation.x = THREE.MathUtils.damp(grp.rotation.x, targetTilt, 4.2, dt);
      if (robotsRestored) {
        grp.position.y = 0.05 + Math.abs(Math.sin(t * 2.5 + idx)) * 0.06;
      }
    });

    if (coreBeamRef.current) {
      coreBeamRef.current.rotation.y = t * 0.8;
    }
  });

  const markNativeConsumed = (e: ThreeEvent<PointerEvent | MouseEvent>) => {
    (e.nativeEvent as (PointerEvent | MouseEvent) & { __tlpConsumed?: boolean }).__tlpConsumed =
      true;
  };

  const handleStructureClick = (chapterId: number, e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    markNativeConsumed(e);
    onInteractCrystal?.(chapterId);
  };

  return (
    <group>
      {/* Active Encounter Marker Ring + Skyward Light Beacon */}
      {activeTerminalPos && (
        <group position={[activeTerminalPos[0], activeTerminalPos[1], activeTerminalPos[2]]}>
          <mesh
            ref={pulseRingRef}
            position={[0, 0.05, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            material={activeIsLocked ? mats.lockRingMat : mats.ringMat}
          >
            <ringGeometry args={[1.45, 1.9, 32]} />
          </mesh>
          <mesh ref={beaconBeamRef} position={[0, 9.0, 0]} material={mats.activeBeamMat}>
            <cylinderGeometry args={[0.25, 0.72, 18, 12, 1, true]} />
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

      {/* NW Sealed Conduit Vault Laser Barrier & Extending Catwalk Bridge (Zone 4) */}
      <group position={[-16.7, 0.15, -29.0]}>
        <mesh position={[-2.5, 1.35, 0]} material={mats.chassis} castShadow>
          <boxGeometry args={[0.45, 2.7, 0.45]} />
        </mesh>
        <mesh position={[2.5, 1.35, 0]} material={mats.chassis} castShadow>
          <boxGeometry args={[0.45, 2.7, 0.45]} />
        </mesh>
        {!conduitBridgeUnlocked &&
          [0.55, 1.15, 1.75, 2.35].map((yPos, lIdx) => (
            <mesh key={lIdx} position={[0, yPos, 0]} material={mats.laserBeam}>
              <boxGeometry args={[4.7, 0.08, 0.08]} />
            </mesh>
          ))}
        <group ref={conduitBridgeRef} position={[0, 0.08, -1.6]} scale={[1, 1, 0.15]}>
          <mesh material={mats.alloy} receiveShadow castShadow>
            <boxGeometry args={[4.2, 0.18, 4.4]} />
          </mesh>
        </group>
      </group>

      {/* Fallen Robots Trio in Northern Courtyard (stand upright on Zone 5 completion) */}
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
          rotation={[0.56, idx * 0.45 - 0.3, 0]}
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

      {/* Central Core Spire Orbital Restoration Beam (Zone 10 Completed) */}
      {coreRestored && (
        <mesh ref={coreBeamRef} position={[29, 20, -17.5]} material={mats.beamMat}>
          <cylinderGeometry args={[0.45, 1.2, 40, 16, 1, true]} />
        </mesh>
      )}

      {/* Encounter NPCs, Collectible Clues & Unique Interactive 3D World Structures */}
      {STORY_CHAPTERS.map((chapter, idx) => {
        const isDone = completedChapters.includes(chapter.id);
        const isUnlocked = unlockedChapters.includes(chapter.id);
        const isCombatLocked =
          Boolean(chapter.requiresCombatClear) && combatLockedChapters.includes(chapter.id);
        const clueCollected = collectedClueIds.includes(chapter.clue.id);

        return (
          <group key={chapter.id}>
            {/* Encounter Ally NPC */}
            {chapter.id !== 5 && isUnlocked ? (
              <group
                position={chapter.npc.position}
                onPointerDown={markNativeConsumed}
                onClick={(e) => {
                  e.stopPropagation();
                  markNativeConsumed(e);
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
                onPointerDown={markNativeConsumed}
                onClick={(e) => {
                  e.stopPropagation();
                  markNativeConsumed(e);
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

            {/* Unique Architectural World Structure */}
            <group
              position={chapter.terminal.position}
              onPointerDown={markNativeConsumed}
              onClick={(e) => handleStructureClick(chapter.id, e)}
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
              <InteractiveStructureMesh
                kind={chapter.structureKind}
                isDone={isDone}
                isUnlocked={isUnlocked}
                isCombatLocked={isCombatLocked}
                isHovered={hoveredCrystalId === chapter.id}
                mats={mats}
                mastRef={(el) => {
                  mastRefs.current[idx] = el;
                }}
                rotorRef={(el) => {
                  rotorRefs.current[idx] = el;
                }}
              />
            </group>
          </group>
        );
      })}

      {/* Bonus Reserve Energy Cells (vault caches locked until barrier/hatch opens) */}
      {SECTOR01_BONUS_SUPPLIES.map((supply, idx) => {
        if (collectedBonusIds.includes(supply.id)) return null;
        if (
          supply.requiredChapterCompleted &&
          !completedChapters.includes(supply.requiredChapterCompleted)
        ) {
          return null;
        }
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
