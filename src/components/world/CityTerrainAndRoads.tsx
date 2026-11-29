import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { WorldTextureSet } from './proceduralTextures';

interface CityTerrainAndRoadsProps {
  textures: WorldTextureSet;
}

const BARRIER_POSITIONS: Array<{ pos: [number, number, number]; rotY: number }> = [
  { pos: [-5.4, 0.44, 22], rotY: 0.08 },
  { pos: [-5.6, 0.44, 16], rotY: -0.05 },
  { pos: [-5.3, 0.44, 9], rotY: 0.14 },
  { pos: [5.4, 0.44, 20], rotY: -0.1 },
  { pos: [5.7, 0.44, 11], rotY: 0.22 },
  { pos: [5.4, 0.44, -8], rotY: -0.04 },
  { pos: [-5.5, 0.44, -12], rotY: 0.05 },
  { pos: [-5.8, 0.44, -22], rotY: -0.18 },
  { pos: [12, 0.44, 5.2], rotY: Math.PI / 2 + 0.06 },
  { pos: [18, 0.44, 5.4], rotY: Math.PI / 2 - 0.12 },
  { pos: [-14, 0.44, 5.3], rotY: Math.PI / 2 + 0.04 },
  { pos: [-22, 0.44, 5.6], rotY: Math.PI / 2 - 0.08 },
];

const SIDEWALK_BLOCKS: Array<[number, number, number]> = [
  [-24, 0.1, -24],
  [24, 0.1, -24],
  [-24, 0.1, 24],
  [24, 0.1, 24],
];

const CROSSWALK_Z_OFFSETS = [-6.4, 6.4];
const CROSSWALK_X_OFFSETS = [-6.8, 6.8];

const RUBBLE_COUNT = 150;
const _dummy = new THREE.Object3D();

export function CityTerrainAndRoads({ textures }: CityTerrainAndRoadsProps) {
  const barrierRef = useRef<THREE.InstancedMesh>(null);
  const rubbleRef = useRef<THREE.InstancedMesh>(null);

  const geometries = useMemo(() => {
    const outerTerrain = new THREE.PlaneGeometry(240, 240, 28, 28);
    const pos = outerTerrain.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const dist = Math.hypot(x, y);
      if (dist > 48) {
        const ridge = Math.sin(x * 0.09) * Math.cos(y * 0.09) * 4.2 + (dist - 48) * 0.16;
        pos.setZ(i, Math.max(0, ridge));
      }
    }
    outerTerrain.computeVertexNormals();

    const mainRoad = new THREE.PlaneGeometry(10.6, 98);
    const crossRoad = new THREE.PlaneGeometry(96, 9.6);
    const sidewalkBlock = new THREE.BoxGeometry(36, 0.2, 36);
    const crosswalkBar = new THREE.PlaneGeometry(0.55, 2.2);
    const roadSlab = new THREE.BoxGeometry(10.4, 0.35, 11.2);
    const curb = new THREE.BoxGeometry(1.1, 0.72, 3.2);
    const rubble = new THREE.DodecahedronGeometry(0.32, 0);
    const craterRing = new THREE.RingGeometry(1.6, 3.1, 18);
    const pillar = new THREE.BoxGeometry(1.5, 6.2, 1.5);
    const overpassDeck = new THREE.BoxGeometry(12, 0.75, 22);

    return {
      outerTerrain,
      mainRoad,
      crossRoad,
      sidewalkBlock,
      crosswalkBar,
      roadSlab,
      curb,
      rubble,
      craterRing,
      pillar,
      overpassDeck,
    };
  }, []);

  const materials = useMemo(() => {
    const terrainMat = new THREE.MeshStandardMaterial({
      map: textures.terrain,
      color: '#6B6E73',
      roughness: 0.94,
      metalness: 0.04,
    });

    const asphaltMat = new THREE.MeshStandardMaterial({
      map: textures.asphalt,
      color: '#9BA2AD',
      roughness: 0.86,
      metalness: 0.08,
    });

    const sidewalkMat = new THREE.MeshStandardMaterial({
      map: textures.sidewalk,
      color: '#828994',
      roughness: 0.88,
      metalness: 0.06,
    });

    const concreteMat = new THREE.MeshStandardMaterial({
      map: textures.concrete,
      color: '#767D88',
      roughness: 0.82,
      metalness: 0.1,
    });

    const stripeMat = new THREE.MeshStandardMaterial({
      color: '#8A8D91',
      roughness: 0.9,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    const craterMat = new THREE.MeshStandardMaterial({
      color: '#0D0E11',
      roughness: 0.96,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    const rebarMat = new THREE.MeshStandardMaterial({
      color: '#6E4532',
      roughness: 0.42,
      metalness: 0.84,
    });

    return { terrainMat, asphaltMat, sidewalkMat, concreteMat, stripeMat, craterMat, rebarMat };
  }, [textures]);

  useEffect(() => {
    if (barrierRef.current) {
      BARRIER_POSITIONS.forEach((b, i) => {
        _dummy.position.set(b.pos[0], b.pos[1], b.pos[2]);
        _dummy.rotation.set(0, b.rotY, (i % 3 === 0 ? 1 : -1) * 0.04);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        barrierRef.current?.setMatrixAt(i, _dummy.matrix);
      });
      barrierRef.current.instanceMatrix.needsUpdate = true;
      barrierRef.current.computeBoundingSphere();
    }

    if (rubbleRef.current) {
      for (let i = 0; i < RUBBLE_COUNT; i++) {
        const angle = i * 2.39996;
        const radius = 5.5 + (i % 19) * 2.1;
        const rx = Math.cos(angle) * radius;
        const rz = Math.sin(angle) * radius;
        _dummy.position.set(rx, 0.14 + (i % 3) * 0.05, rz);
        _dummy.rotation.set(i * 0.7, i * 1.1, i * 0.4);
        _dummy.scale.set(0.6 + (i % 4) * 0.35, 0.45 + (i % 3) * 0.25, 0.65 + (i % 5) * 0.28);
        _dummy.updateMatrix();
        rubbleRef.current.setMatrixAt(i, _dummy.matrix);
      }
      rubbleRef.current.instanceMatrix.needsUpdate = true;
      rubbleRef.current.computeBoundingSphere();
    }
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [geometries, materials]);

  return (
    <group>
      {/* Continuous Wasteland Terrain Base */}
      <mesh
        geometry={geometries.outerTerrain}
        material={materials.terrainMat}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
      />

      {/* 4 Raised Paved City Block Sidewalk Quadrants */}
      {SIDEWALK_BLOCKS.map((pos, idx) => (
        <mesh
          key={`sidewalk-${idx}`}
          geometry={geometries.sidewalkBlock}
          material={materials.sidewalkMat}
          position={pos}
          receiveShadow
        />
      ))}

      {/* Primary North-South Destroyed Avenue */}
      <mesh
        geometry={geometries.mainRoad}
        material={materials.asphaltMat}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.03, 0]}
        receiveShadow
      />

      {/* East-West Cross Boulevard */}
      <mesh
        geometry={geometries.crossRoad}
        material={materials.asphaltMat}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.045, 0]}
        receiveShadow
      />

      {/* Faded Intersection Crosswalk Stripes */}
      {CROSSWALK_Z_OFFSETS.map((zPos) =>
        [-3.6, -2.4, -1.2, 0, 1.2, 2.4, 3.6].map((xPos) => (
          <mesh
            key={`cw-ns-${zPos}-${xPos}`}
            geometry={geometries.crosswalkBar}
            material={materials.stripeMat}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[xPos, 0.06, zPos]}
          />
        )),
      )}
      {CROSSWALK_X_OFFSETS.map((xPos) =>
        [-3.2, -2.0, -0.8, 0.4, 1.6, 2.8].map((zPos) => (
          <mesh
            key={`cw-ew-${xPos}-${zPos}`}
            geometry={geometries.crosswalkBar}
            material={materials.stripeMat}
            rotation={[-Math.PI / 2, 0, Math.PI / 2]}
            position={[xPos, 0.06, zPos]}
          />
        )),
      )}

      {/* Fractured & Buckled Road Slabs */}
      <mesh
        geometry={geometries.roadSlab}
        material={materials.asphaltMat}
        position={[0.4, 0.22, 18]}
        rotation={[0.06, 0.03, -0.05]}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={geometries.roadSlab}
        material={materials.asphaltMat}
        position={[-0.6, 0.19, -15]}
        rotation={[-0.07, -0.04, 0.04]}
        castShadow
        receiveShadow
      />

      {/* Sunken Road Craters */}
      <mesh
        geometry={geometries.craterRing}
        material={materials.craterMat}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[-1.4, 0.065, 8.5]}
      />
      <mesh
        geometry={geometries.craterRing}
        material={materials.craterMat}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[14.5, 0.065, -0.8]}
      />

      {/* Collapsed Elevated Overpass Span */}
      <group position={[0, 0, -34]}>
        <mesh
          geometry={geometries.pillar}
          material={materials.concreteMat}
          position={[-5.2, 3.0, 0]}
          castShadow
          receiveShadow
        />
        <mesh
          geometry={geometries.pillar}
          material={materials.concreteMat}
          position={[5.2, 2.7, 0.5]}
          rotation={[0, 0, 0.08]}
          castShadow
          receiveShadow
        />
        <mesh
          geometry={geometries.overpassDeck}
          material={materials.concreteMat}
          position={[0.4, 4.1, 4.2]}
          rotation={[0.29, 0.04, -0.06]}
          castShadow
          receiveShadow
        />
        <mesh
          geometry={geometries.pillar}
          material={materials.rebarMat}
          position={[-2.2, 2.4, 13.8]}
          rotation={[0.42, 0, 0.15]}
          scale={[0.16, 0.9, 0.16]}
        />
      </group>

      {/* Instanced Concrete Barriers */}
      <instancedMesh
        ref={barrierRef}
        args={[geometries.curb, materials.concreteMat, BARRIER_POSITIONS.length]}
        castShadow
        receiveShadow
      />

      {/* Instanced Concrete Rubble */}
      <instancedMesh
        ref={rubbleRef}
        args={[geometries.rubble, materials.concreteMat, RUBBLE_COUNT]}
        castShadow
        receiveShadow
      />
    </group>
  );
}
