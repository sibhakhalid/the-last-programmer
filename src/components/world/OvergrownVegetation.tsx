import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

interface TreePlacement {
  pos: [number, number, number];
  scale: number;
  rotY: number;
}

const TREE_PLACEMENTS: TreePlacement[] = [
  { pos: [-8.2, 0.15, 12], scale: 1.1, rotY: 0.4 },
  { pos: [8.4, 0.15, 14], scale: 0.95, rotY: 1.6 },
  { pos: [-9.2, 0.15, -6.5], scale: 1.25, rotY: 2.3 },
  { pos: [9.0, 0.15, -8.5], scale: 1.05, rotY: 0.9 },
  { pos: [-17.5, 0.15, 9.2], scale: 1.3, rotY: 3.1 },
  { pos: [17.8, 0.15, 8.4], scale: 0.88, rotY: 1.1 },
  { pos: [-19.0, 0.15, -10.5], scale: 1.15, rotY: 2.7 },
  { pos: [19.5, 0.15, -11.8], scale: 1.2, rotY: 0.2 },
  { pos: [11.5, 0.15, -25.0], scale: 1.35, rotY: 1.9 },
  { pos: [-11.5, 0.15, -26.5], scale: 1.0, rotY: 4.1 },
  { pos: [6.8, 0.15, 26.5], scale: 1.1, rotY: 2.5 },
  { pos: [-7.2, 0.15, 25.0], scale: 0.92, rotY: 0.7 },
];

const GRASS_COUNT = 560;
const SHRUB_COUNT = 78;
const MOSS_COUNT = 48;

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

function createSeededRand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function buildGrassTuftGeometry(): THREE.BufferGeometry {
  const b1 = new THREE.ConeGeometry(0.06, 0.72, 3);
  b1.translate(0, 0.36, 0);
  b1.rotateZ(0.14);

  const b2 = new THREE.ConeGeometry(0.055, 0.62, 3);
  b2.translate(0, 0.31, 0);
  b2.rotateY(2.1);
  b2.rotateZ(-0.18);

  const b3 = new THREE.ConeGeometry(0.05, 0.56, 3);
  b3.translate(0, 0.28, 0);
  b3.rotateY(4.2);
  b3.rotateX(0.16);

  return mergeGeometries([b1, b2, b3]);
}

import type { GraphicsQuality } from '../../types/game';

interface OvergrownVegetationProps {
  graphicsQuality: GraphicsQuality;
  paused: boolean;
}

export function OvergrownVegetation({ graphicsQuality, paused }: OvergrownVegetationProps) {
  const grassRef = useRef<THREE.InstancedMesh>(null);
  const shrubRef = useRef<THREE.InstancedMesh>(null);
  const mossRef = useRef<THREE.InstancedMesh>(null);
  const frameCounterRef = useRef(0);
  const activeGrassCount =
    graphicsQuality === 'low' ? 200 : graphicsQuality === 'medium' ? 380 : GRASS_COUNT;

  const grassSeeds = useMemo(() => {
    const rand = createSeededRand(88213);
    return Array.from({ length: GRASS_COUNT }, () => {
      const onRoadEdge = rand() < 0.62;
      let x: number;
      let z: number;
      if (onRoadEdge) {
        const alongNorthSouth = rand() < 0.58;
        if (alongNorthSouth) {
          x = (rand() < 0.5 ? -1 : 1) * (4.7 + rand() * 3.8);
          z = (rand() - 0.5) * 76;
        } else {
          x = (rand() - 0.5) * 74;
          z = (rand() < 0.5 ? -1 : 1) * (4.3 + rand() * 3.5);
        }
      } else {
        x = (rand() - 0.5) * 68;
        z = (rand() - 0.5) * 68;
      }
      const onSidewalk = Math.abs(x) > 5.5 && Math.abs(z) > 5.5;
      return {
        x,
        y: onSidewalk ? 0.18 : 0.04,
        z,
        scaleY: 0.6 + rand() * 1.15,
        scaleXZ: 0.75 + rand() * 0.7,
        rotY: rand() * Math.PI * 2,
        phase: rand() * Math.PI * 2,
        tint: 0.78 + rand() * 0.44,
      };
    });
  }, []);

  const shrubSeeds = useMemo(() => {
    const rand = createSeededRand(33417);
    return Array.from({ length: SHRUB_COUNT }, () => {
      const x = (rand() < 0.5 ? -1 : 1) * (5.6 + rand() * 24);
      const z = (rand() < 0.5 ? -1 : 1) * (5.6 + rand() * 24);
      return {
        x,
        z,
        scale: 0.48 + rand() * 0.68,
        rotY: rand() * Math.PI * 2,
      };
    });
  }, []);

  const mossSeeds = useMemo(() => {
    const rand = createSeededRand(19304);
    return Array.from({ length: MOSS_COUNT }, () => ({
      x: (rand() - 0.5) * 58,
      z: (rand() - 0.5) * 58,
      scale: 0.7 + rand() * 1.5,
      rotY: rand() * Math.PI * 2,
    }));
  }, []);

  const geometries = useMemo(() => {
    const trunk = new THREE.CylinderGeometry(0.16, 0.28, 2.8, 7);
    const branch = new THREE.CylinderGeometry(0.06, 0.12, 1.5, 6);
    const canopy = new THREE.DodecahedronGeometry(1.05, 0);
    const grassTuft = buildGrassTuftGeometry();
    const shrub = new THREE.DodecahedronGeometry(0.75, 1);
    shrub.scale(1.2, 0.78, 1.1);
    const moss = new THREE.DodecahedronGeometry(0.55, 0);
    moss.scale(1.6, 0.32, 1.4);

    return { trunk, branch, canopy, grassTuft, shrub, moss };
  }, []);

  const materials = useMemo(() => {
    const barkMat = new THREE.MeshStandardMaterial({
      color: '#2B241E',
      roughness: 0.92,
      metalness: 0.02,
    });

    const canopyMat = new THREE.MeshStandardMaterial({
      color: '#3D4B34',
      roughness: 0.85,
      metalness: 0.02,
    });

    const grassMat = new THREE.MeshStandardMaterial({
      color: '#5A6940',
      roughness: 0.82,
      metalness: 0.02,
    });

    const shrubMat = new THREE.MeshStandardMaterial({
      color: '#3A4A30',
      roughness: 0.88,
      metalness: 0.02,
    });

    const mossMat = new THREE.MeshStandardMaterial({
      color: '#34422B',
      roughness: 0.9,
      metalness: 0.02,
    });

    return { barkMat, canopyMat, grassMat, shrubMat, mossMat };
  }, []);

  useEffect(() => {
    if (grassRef.current) {
      grassSeeds.forEach((g, idx) => {
        _dummy.position.set(g.x, g.y, g.z);
        _dummy.rotation.set(0, g.rotY, 0);
        _dummy.scale.set(g.scaleXZ, g.scaleY, g.scaleXZ);
        _dummy.updateMatrix();
        grassRef.current?.setMatrixAt(idx, _dummy.matrix);

        _color.setRGB(0.34 * g.tint, 0.41 * g.tint, 0.24 * g.tint);
        grassRef.current?.setColorAt(idx, _color);
      });
      grassRef.current.instanceMatrix.needsUpdate = true;
      if (grassRef.current.instanceColor) {
        grassRef.current.instanceColor.needsUpdate = true;
      }
      grassRef.current.computeBoundingSphere();
    }

    if (shrubRef.current) {
      shrubSeeds.forEach((s, idx) => {
        _dummy.position.set(s.x, 0.42, s.z);
        _dummy.rotation.set(0, s.rotY, 0);
        _dummy.scale.setScalar(s.scale);
        _dummy.updateMatrix();
        shrubRef.current?.setMatrixAt(idx, _dummy.matrix);
      });
      shrubRef.current.instanceMatrix.needsUpdate = true;
      shrubRef.current.computeBoundingSphere();
    }

    if (mossRef.current) {
      mossSeeds.forEach((m, idx) => {
        _dummy.position.set(m.x, 0.08, m.z);
        _dummy.rotation.set(0, m.rotY, 0);
        _dummy.scale.setScalar(m.scale);
        _dummy.updateMatrix();
        mossRef.current?.setMatrixAt(idx, _dummy.matrix);
      });
      mossRef.current.instanceMatrix.needsUpdate = true;
      mossRef.current.computeBoundingSphere();
    }
  }, [grassSeeds, shrubSeeds, mossSeeds]);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [geometries, materials]);

  useEffect(() => {
    if (grassRef.current) {
      grassRef.current.count = activeGrassCount;
    }
  }, [activeGrassCount]);

  useFrame((state, delta) => {
    if (paused || graphicsQuality === 'low') return;
    frameCounterRef.current += delta;
    const minInterval = graphicsQuality === 'medium' ? 0.09 : 0.055;
    if (frameCounterRef.current < minInterval) return;
    frameCounterRef.current = 0;

    const mesh = grassRef.current;
    if (!mesh) return;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < activeGrassCount; i++) {
      const g = grassSeeds[i];
      const sway = Math.sin(t * 1.4 + g.phase) * 0.11;
      _dummy.position.set(g.x, g.y, g.z);
      _dummy.rotation.set(sway, g.rotY, sway * 0.6);
      _dummy.scale.set(g.scaleXZ, g.scaleY, g.scaleXZ);
      _dummy.updateMatrix();
      mesh.setMatrixAt(i, _dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      {/* Multi-Part Overgrown City Trees */}
      {TREE_PLACEMENTS.map((tree, idx) => (
        <group
          key={`tree-${idx}`}
          position={tree.pos}
          rotation={[0, tree.rotY, 0]}
          scale={tree.scale}
        >
          <mesh
            geometry={geometries.trunk}
            material={materials.barkMat}
            position={[0, 1.38, 0]}
            rotation={[0.04, 0, -0.05]}
            castShadow={graphicsQuality !== 'low'}
            receiveShadow
          />
          <mesh
            geometry={geometries.branch}
            material={materials.barkMat}
            position={[-0.48, 2.35, 0.15]}
            rotation={[0.2, 0, 0.65]}
            castShadow={graphicsQuality === 'high'}
          />
          <mesh
            geometry={geometries.branch}
            material={materials.barkMat}
            position={[0.45, 2.55, -0.18]}
            rotation={[-0.25, 0, -0.58]}
            castShadow={graphicsQuality === 'high'}
          />
          <mesh
            geometry={geometries.canopy}
            material={materials.canopyMat}
            position={[0, 3.25, 0]}
            scale={[1.15, 0.85, 1.1]}
            castShadow={graphicsQuality !== 'low'}
            receiveShadow
          />
          <mesh
            geometry={geometries.canopy}
            material={materials.canopyMat}
            position={[-0.78, 2.8, 0.25]}
            scale={[0.78, 0.68, 0.78]}
            castShadow={graphicsQuality === 'high'}
          />
          <mesh
            geometry={geometries.canopy}
            material={materials.canopyMat}
            position={[0.72, 2.95, -0.25]}
            scale={[0.72, 0.64, 0.72]}
            castShadow={graphicsQuality === 'high'}
          />
        </group>
      ))}

      {/* Instanced 3-Blade Swaying Grass Tufts */}
      <instancedMesh
        ref={grassRef}
        args={[geometries.grassTuft, materials.grassMat, GRASS_COUNT]}
        frustumCulled={false}
      />

      {/* Instanced Roadside Shrubs */}
      <instancedMesh
        ref={shrubRef}
        args={[geometries.shrub, materials.shrubMat, SHRUB_COUNT]}
        castShadow={graphicsQuality !== 'low'}
        receiveShadow
      />

      {/* Instanced Overgrown Moss Patches */}
      <instancedMesh
        ref={mossRef}
        args={[geometries.moss, materials.mossMat, MOSS_COUNT]}
        receiveShadow
      />
    </group>
  );
}
