import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { WorldTextureSet } from './proceduralTextures';

interface BuildingSpec {
  id: string;
  position: [number, number, number];
  rotationY: number;
  width: number;
  depth: number;
  height: number;
  leanZ?: number;
  hasBeacon?: boolean;
  hasSignage?: boolean;
  damagedTop?: boolean;
}

const CITY_BUILDINGS: BuildingSpec[] = [
  {
    id: 'tower-nw',
    position: [-16, 0, -16],
    rotationY: 0.06,
    width: 10,
    depth: 9,
    height: 26,
    leanZ: -0.03,
    hasBeacon: true,
    hasSignage: true,
    damagedTop: true,
  },
  {
    id: 'tower-ne',
    position: [17, 0, -15],
    rotationY: -0.1,
    width: 11,
    depth: 10,
    height: 31,
    hasSignage: true,
    damagedTop: true,
  },
  {
    id: 'tower-sw',
    position: [-14, 0, 18],
    rotationY: 0.02,
    width: 9,
    depth: 8,
    height: 17,
    damagedTop: false,
  },
  {
    id: 'tower-se',
    position: [15, 0, 17],
    rotationY: -0.05,
    width: 10,
    depth: 9,
    height: 22,
    leanZ: 0.025,
    hasBeacon: true,
    hasSignage: true,
    damagedTop: true,
  },
  {
    id: 'tower-mid-e',
    position: [26, 0, 14],
    rotationY: 0.14,
    width: 8.5,
    depth: 8,
    height: 15,
    damagedTop: true,
  },
  {
    id: 'tower-far-n',
    position: [-26, 0, -28],
    rotationY: 0.2,
    width: 12,
    depth: 11,
    height: 36,
    damagedTop: true,
  },
  {
    id: 'tower-far-ne',
    position: [31, 0, -29],
    rotationY: -0.18,
    width: 11,
    depth: 11,
    height: 34,
    damagedTop: true,
  },
];

interface DamagedBuildingsProps {
  textures: WorldTextureSet;
}

export function DamagedBuildings({ textures }: DamagedBuildingsProps) {
  const sharedMaterials = useMemo(() => {
    const facadeMat = new THREE.MeshStandardMaterial({
      map: textures.facade,
      color: '#9BA3B0',
      roughness: 0.42,
      metalness: 0.45,
    });

    const concretePillarMat = new THREE.MeshStandardMaterial({
      map: textures.concrete,
      color: '#5A616C',
      roughness: 0.88,
      metalness: 0.08,
    });

    const alloyTrimMat = new THREE.MeshStandardMaterial({
      color: '#7D8796',
      roughness: 0.28,
      metalness: 0.88,
    });

    const emberBeaconMat = new THREE.MeshStandardMaterial({
      color: '#D95D24',
      emissive: '#EA6D32',
      emissiveIntensity: 1.9,
      roughness: 0.35,
      metalness: 0.2,
    });

    const signageMat = new THREE.MeshStandardMaterial({
      color: '#EA7338',
      emissive: '#D95D24',
      emissiveIntensity: 1.4,
      roughness: 0.3,
      metalness: 0.25,
    });

    return { facadeMat, concretePillarMat, alloyTrimMat, emberBeaconMat, signageMat };
  }, [textures]);

  useEffect(() => {
    return () => {
      Object.values(sharedMaterials).forEach((m) => m.dispose());
    };
  }, [sharedMaterials]);

  return (
    <group>
      {CITY_BUILDINGS.map((b) => {
        const lowerHeight = b.height * 0.58;
        const upperHeight = b.height * 0.42;

        return (
          <group
            key={b.id}
            position={[b.position[0], 0.15, b.position[2]]}
            rotation={[0, b.rotationY, b.leanZ ?? 0]}
          >
            {/* 1. Grounded Brutalist Plinth */}
            <mesh
              position={[0, 0.85, 0]}
              material={sharedMaterials.concretePillarMat}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[b.width + 1.4, 1.7, b.depth + 1.4]} />
            </mesh>

            {/* 2. Lower Main Tower Core */}
            <mesh
              position={[0, lowerHeight / 2 + 1.4, 0]}
              material={sharedMaterials.facadeMat}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[b.width, lowerHeight, b.depth]} />
            </mesh>

            {/* 3. Stepped Upper Tower */}
            <mesh
              position={[b.damagedTop ? 0.5 : 0, lowerHeight + upperHeight / 2 + 1.1, 0]}
              rotation={[0, 0, b.damagedTop ? -0.045 : 0]}
              material={sharedMaterials.facadeMat}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[b.width * 0.72, upperHeight, b.depth * 0.72]} />
            </mesh>

            {/* 4. 4 External Exoskeleton Structural Ribs */}
            {[
              [-b.width * 0.49, b.depth * 0.49],
              [b.width * 0.49, b.depth * 0.49],
              [-b.width * 0.49, -b.depth * 0.49],
              [b.width * 0.49, -b.depth * 0.49],
            ].map(([cx, cz], idx) => (
              <mesh
                key={`col-${idx}`}
                position={[cx, lowerHeight / 2 + 1.4, cz]}
                material={sharedMaterials.concretePillarMat}
                castShadow
              >
                <boxGeometry args={[0.92, lowerHeight + 0.8, 0.92]} />
              </mesh>
            ))}

            {/* 5. Mid-Level Protruding Steel Terrace & Mechanical Band */}
            <mesh
              position={[0, lowerHeight + 1.45, 0]}
              material={sharedMaterials.alloyTrimMat}
              castShadow
            >
              <boxGeometry args={[b.width * 0.92, 0.85, b.depth * 0.92]} />
            </mesh>

            {/* 6. Damaged Cantilevered Balcony Fin */}
            <mesh
              position={[0, lowerHeight * 0.52, b.depth * 0.53]}
              rotation={[0.04, 0, 0.03]}
              material={sharedMaterials.alloyTrimMat}
              castShadow
            >
              <boxGeometry args={[b.width * 0.68, 0.35, 1.1]} />
            </mesh>

            {/* 7. Weathered Glowing Corporate Sign Bar */}
            {b.hasSignage && (
              <group position={[0, lowerHeight * 0.72, b.depth * 0.52]}>
                <mesh material={sharedMaterials.concretePillarMat}>
                  <boxGeometry args={[b.width * 0.58, 1.15, 0.25]} />
                </mesh>
                <mesh position={[0, 0, 0.16]} material={sharedMaterials.signageMat}>
                  <boxGeometry args={[b.width * 0.48, 0.24, 0.08]} />
                </mesh>
              </group>
            )}

            {/* 8. Sheared Roof Slab & Rooftop HVAC Housing */}
            {b.damagedTop && (
              <mesh
                position={[-b.width * 0.16, b.height + 1.0, b.depth * 0.1]}
                rotation={[0.14, 0.1, -0.24]}
                material={sharedMaterials.concretePillarMat}
                castShadow
              >
                <boxGeometry args={[b.width * 0.52, 0.6, b.depth * 0.48]} />
              </mesh>
            )}

            <mesh
              position={[-b.width * 0.18, b.height + 1.2, -b.depth * 0.15]}
              material={sharedMaterials.alloyTrimMat}
              castShadow
            >
              <boxGeometry args={[2.1, 1.1, 1.7]} />
            </mesh>

            {/* 9. Rooftop Spire Antenna & Aviation Beacon */}
            <mesh
              position={[b.width * 0.18, b.height + 3.0, -b.depth * 0.15]}
              rotation={[0.06, 0, 0.08]}
              material={sharedMaterials.alloyTrimMat}
            >
              <cylinderGeometry args={[0.08, 0.16, 4.0, 8]} />
            </mesh>

            {b.hasBeacon && (
              <mesh
                position={[b.width * 0.18, b.height + 4.95, -b.depth * 0.15]}
                material={sharedMaterials.emberBeaconMat}
              >
                <sphereGeometry args={[0.22, 10, 10]} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}
