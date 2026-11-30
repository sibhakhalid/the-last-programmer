import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

import type { GraphicsQuality } from '../../types/game';

interface CityInfrastructureProps {
  streetLightIntensity: number;
  graphicsQuality: GraphicsQuality;
  powerRestored?: boolean;
  eastGridRestored?: boolean;
  coreRestored?: boolean;
}

interface VehiclePlacement {
  pos: [number, number, number];
  rotY: number;
  tiltZ: number;
  color: string;
  isVan?: boolean;
}

const VEHICLES: VehiclePlacement[] = [
  { pos: [-2.1, 0.06, 15.5], rotY: 0.34, tiltZ: -0.05, color: '#4E5661' },
  { pos: [2.4, 0.06, 5.2], rotY: -0.52, tiltZ: 0.04, color: '#6E4B3A', isVan: true },
  { pos: [-1.8, 0.06, -9.5], rotY: 2.7, tiltZ: -0.03, color: '#39414C' },
  { pos: [12.5, 0.06, -1.5], rotY: 1.35, tiltZ: 0.06, color: '#585F6B', isVan: true },
  { pos: [-11.5, 0.06, 2.1], rotY: -1.85, tiltZ: -0.04, color: '#61463A' },
];

interface StreetlightPlacement {
  pos: [number, number, number];
  rotY: number;
  bent: boolean;
  lit: boolean;
  hasPointLight?: boolean;
}

const STREETLIGHTS: StreetlightPlacement[] = [
  { pos: [-5.6, 0.15, 20], rotY: 0, bent: false, lit: true, hasPointLight: true },
  { pos: [5.6, 0.15, 12], rotY: Math.PI, bent: true, lit: false },
  { pos: [-5.6, 0.15, 4], rotY: 0, bent: false, lit: true },
  { pos: [5.6, 0.15, -4], rotY: Math.PI, bent: false, lit: true, hasPointLight: true },
  { pos: [-5.6, 0.15, -14], rotY: 0, bent: true, lit: false },
  { pos: [5.6, 0.15, -22], rotY: Math.PI, bent: false, lit: true },
  { pos: [16, 0.15, -5.2], rotY: -Math.PI / 2, bent: true, lit: false },
  { pos: [-16, 0.15, -5.2], rotY: -Math.PI / 2, bent: false, lit: true },
];

function buildRoverProfile(isVan: boolean): THREE.Shape {
  const shape = new THREE.Shape();
  if (isVan) {
    shape.moveTo(-2.3, 0.25);
    shape.lineTo(2.3, 0.25);
    shape.lineTo(2.35, 0.85);
    shape.lineTo(1.75, 1.45);
    shape.lineTo(-1.85, 1.45);
    shape.lineTo(-2.35, 1.05);
    shape.closePath();
  } else {
    shape.moveTo(-2.1, 0.25);
    shape.lineTo(2.15, 0.25);
    shape.lineTo(2.2, 0.68);
    shape.lineTo(1.25, 0.86);
    shape.lineTo(0.55, 1.32);
    shape.lineTo(-1.15, 1.32);
    shape.lineTo(-1.95, 0.88);
    shape.lineTo(-2.15, 0.6);
    shape.closePath();
  }
  return shape;
}

export function CityInfrastructure({
  streetLightIntensity,
  graphicsQuality,
  powerRestored = false,
  eastGridRestored = false,
  coreRestored = false,
}: CityInfrastructureProps) {
  const towerBeaconRef = useRef<THREE.MeshStandardMaterial>(null);
  const powerConduitRef = useRef<THREE.MeshStandardMaterial>(null);
  const flickerLightRef = useRef<THREE.PointLight>(null);
  const spireMastRef = useRef<THREE.Group>(null);

  const vehicleGeos = useMemo(() => {
    const extrudeOpts: THREE.ExtrudeGeometryOptions = {
      depth: 1.72,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.06,
      bevelThickness: 0.06,
    };
    const sedanBody = new THREE.ExtrudeGeometry(buildRoverProfile(false), extrudeOpts);
    sedanBody.translate(0, 0, -0.86);
    sedanBody.rotateY(Math.PI / 2);

    const vanBody = new THREE.ExtrudeGeometry(buildRoverProfile(true), extrudeOpts);
    vanBody.translate(0, 0, -0.86);
    vanBody.rotateY(Math.PI / 2);

    return { sedanBody, vanBody };
  }, []);

  const cableGeometries = useMemo(() => {
    const cable1 = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-24, 9.2, 6),
        new THREE.Vector3(-19, 7.6, -2),
        new THREE.Vector3(-14, 8.8, -10),
      ]),
      18,
      0.045,
      6,
      false,
    );
    const cable2 = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-21.5, 9.2, 6),
        new THREE.Vector3(-16.5, 7.8, -2),
        new THREE.Vector3(-11.5, 8.8, -10),
      ]),
      18,
      0.045,
      6,
      false,
    );
    return { cable1, cable2 };
  }, []);

  const sharedMats = useMemo(() => {
    const darkMetal = new THREE.MeshStandardMaterial({
      color: '#252A33',
      metalness: 0.82,
      roughness: 0.34,
    });
    const weatheredSteel = new THREE.MeshStandardMaterial({
      color: '#6B7482',
      metalness: 0.85,
      roughness: 0.36,
    });
    const tireRubber = new THREE.MeshStandardMaterial({
      color: '#111317',
      metalness: 0.05,
      roughness: 0.9,
    });
    const tintedGlass = new THREE.MeshStandardMaterial({
      color: '#161F2B',
      metalness: 0.35,
      roughness: 0.14,
    });
    const warmLamp = new THREE.MeshStandardMaterial({
      color: '#FFB370',
      emissive: '#EA6D32',
      emissiveIntensity: 2.2,
      roughness: 0.25,
    });
    const deadLamp = new THREE.MeshStandardMaterial({
      color: '#1E222A',
      roughness: 0.7,
    });
    const padConcrete = new THREE.MeshStandardMaterial({
      color: '#343A44',
      roughness: 0.88,
      metalness: 0.08,
    });
    const rustAccent = new THREE.MeshStandardMaterial({
      color: '#7A3E23',
      metalness: 0.65,
      roughness: 0.52,
    });
    const wireCable = new THREE.MeshStandardMaterial({
      color: '#1A1D24',
      metalness: 0.6,
      roughness: 0.5,
    });
    const hazardBright = new THREE.MeshStandardMaterial({
      color: '#D95D24',
      emissive: '#D95D24',
      emissiveIntensity: 0.95,
    });
    const hazardDim = new THREE.MeshStandardMaterial({
      color: '#D95D24',
      emissive: '#D95D24',
      emissiveIntensity: 0.15,
    });

    return {
      darkMetal,
      weatheredSteel,
      tireRubber,
      tintedGlass,
      warmLamp,
      deadLamp,
      padConcrete,
      rustAccent,
      wireCable,
      hazardBright,
      hazardDim,
    };
  }, []);

  const vehicleBodyMats = useMemo(
    () =>
      VEHICLES.map(
        (v) =>
          new THREE.MeshStandardMaterial({
            color: v.color,
            metalness: 0.62,
            roughness: 0.58,
          }),
      ),
    [],
  );

  useEffect(() => {
    return () => {
      vehicleGeos.sedanBody.dispose();
      vehicleGeos.vanBody.dispose();
      cableGeometries.cable1.dispose();
      cableGeometries.cable2.dispose();
      Object.values(sharedMats).forEach((m) => m.dispose());
      vehicleBodyMats.forEach((m) => m.dispose());
    };
  }, [vehicleGeos, cableGeometries, sharedMats, vehicleBodyMats]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    if (towerBeaconRef.current) {
      towerBeaconRef.current.emissiveIntensity =
        (coreRestored ? 2.4 : 1.2) + Math.max(0, Math.sin(t * 2.6)) * 2.4;
      towerBeaconRef.current.color.set(coreRestored ? '#4FD3C8' : '#D95D24');
      towerBeaconRef.current.emissive.set(coreRestored ? '#3BB2A8' : '#EA6D32');
    }
    if (powerConduitRef.current) {
      powerConduitRef.current.emissiveIntensity =
        (powerRestored ? 2.2 : 1.1) + Math.sin(t * 3.1) * 0.35;
      powerConduitRef.current.color.set(powerRestored ? '#4FD3C8' : '#D95D24');
      powerConduitRef.current.emissive.set(powerRestored ? '#3BB2A8' : '#EA6D32');
    }
    if (flickerLightRef.current) {
      const flicker =
        !powerRestored && Math.sin(t * 17.0) * Math.sin(t * 4.3) > 0.72 ? 0.35 : 1.0;
      flickerLightRef.current.intensity = streetLightIntensity * flicker;
    }
    if (spireMastRef.current) {
      spireMastRef.current.rotation.x = THREE.MathUtils.damp(
        spireMastRef.current.rotation.x,
        coreRestored ? 0 : 0.18,
        3.5,
        dt,
      );
      spireMastRef.current.rotation.y = THREE.MathUtils.damp(
        spireMastRef.current.rotation.y,
        coreRestored ? 0 : 0.22,
        3.5,
        dt,
      );
      spireMastRef.current.rotation.z = THREE.MathUtils.damp(
        spireMastRef.current.rotation.z,
        coreRestored ? 0 : -0.44,
        3.5,
        dt,
      );
    }
  });

  return (
    <group>
      {/* 1. ABANDONED FUTURISTIC VEHICLES (Beveled ExtrudeGeometry Silhouettes) */}
      {VEHICLES.map((v, idx) => (
        <group key={`vehicle-${idx}`} position={v.pos} rotation={[0, v.rotY, v.tiltZ]}>
          <mesh
            geometry={v.isVan ? vehicleGeos.vanBody : vehicleGeos.sedanBody}
            material={vehicleBodyMats[idx]}
            castShadow
            receiveShadow
          />

          {/* Sloped Tinted Windshield */}
          <mesh
            position={[0, 1.08, v.isVan ? -1.96 : -0.92]}
            rotation={[0.52, 0, 0]}
            material={sharedMats.tintedGlass}
          >
            <boxGeometry args={[1.54, 0.56, 0.08]} />
          </mesh>

          {/* Roof Rack */}
          <mesh position={[0, 1.54, 0.25]} material={sharedMats.rustAccent}>
            <boxGeometry args={[1.38, 0.1, 1.75]} />
          </mesh>

          {/* 4 Recessed Wheels */}
          {[
            [-0.96, 0.36, 1.32],
            [0.96, 0.36, 1.32],
            [-0.96, 0.36, -1.32],
            [0.96, 0.36, -1.32],
          ].map((wheelPos, wIdx) => (
            <mesh
              key={`wheel-${wIdx}`}
              position={wheelPos as [number, number, number]}
              rotation={[0, 0, Math.PI / 2]}
              material={sharedMats.tireRubber}
            >
              <cylinderGeometry args={[0.38, 0.38, 0.28, 12]} />
            </mesh>
          ))}

          {/* Dim Amber Hazard Tail Strip */}
          <mesh
            position={[0, 0.72, v.isVan ? 2.38 : 2.18]}
            material={idx % 2 === 0 ? sharedMats.hazardBright : sharedMats.hazardDim}
          >
            <boxGeometry args={[1.45, 0.1, 0.06]} />
          </mesh>
        </group>
      ))}

      {/* 2. CANTILEVERED FUTURISTIC STREETLIGHTS */}
      {STREETLIGHTS.map((lamp, idx) => {
        const isLit = lamp.lit || (idx <= 4 ? powerRestored : eastGridRestored);
        return (
          <group
            key={`lamp-${idx}`}
            position={lamp.pos}
            rotation={[lamp.bent ? 0.24 : 0, lamp.rotY, lamp.bent ? -0.18 : 0]}
          >
            <mesh position={[0, 0.3, 0]} material={sharedMats.padConcrete} castShadow>
              <cylinderGeometry args={[0.24, 0.32, 0.6, 8]} />
            </mesh>
            <mesh position={[0, 3.1, 0]} material={sharedMats.weatheredSteel} castShadow>
              <cylinderGeometry args={[0.09, 0.13, 5.4, 8]} />
            </mesh>
            <mesh
              position={[0.75, 5.65, 0]}
              rotation={[0, 0, -0.14]}
              material={sharedMats.weatheredSteel}
              castShadow
            >
              <boxGeometry args={[1.65, 0.12, 0.16]} />
            </mesh>
            <mesh position={[1.45, 5.5, 0]} material={sharedMats.darkMetal}>
              <boxGeometry args={[0.56, 0.16, 0.28]} />
            </mesh>
            <mesh
              position={[1.45, 5.4, 0]}
              material={isLit ? sharedMats.warmLamp : sharedMats.deadLamp}
            >
              <boxGeometry args={[0.42, 0.06, 0.2]} />
            </mesh>
            {isLit && lamp.hasPointLight && graphicsQuality === 'high' && (
              <pointLight
                ref={idx === 0 ? flickerLightRef : undefined}
                position={[1.45, 4.9, 0]}
                color="#FF944D"
                intensity={streetLightIntensity}
                distance={16}
                decay={2}
              />
            )}
          </group>
        );
      })}

      {/* 3. ABANDONED POWER STATION */}
      <group position={[-24, 0.15, 6]}>
        <mesh position={[0, 0.22, 0]} material={sharedMats.padConcrete} receiveShadow castShadow>
          <boxGeometry args={[13.5, 0.44, 11.5]} />
        </mesh>

        <mesh position={[-2.8, 2.05, 1.2]} material={sharedMats.darkMetal} castShadow receiveShadow>
          <boxGeometry args={[4.2, 3.2, 3.6]} />
        </mesh>
        {[-1.4, -0.5, 0.4, 1.3].map((zOff, i) => (
          <mesh
            key={`fin-${i}`}
            position={[-0.45, 2.0, 1.2 + zOff]}
            material={sharedMats.weatheredSteel}
            castShadow
          >
            <boxGeometry args={[0.55, 2.4, 0.24]} />
          </mesh>
        ))}

        {[2.8, 2.8].map((xPos, i) => (
          <mesh
            key={`silo-${i}`}
            position={[xPos, 1.85, i === 0 ? -2.2 : 2.1]}
            material={sharedMats.rustAccent}
            castShadow
            receiveShadow
          >
            <cylinderGeometry args={[1.15, 1.15, 2.9, 14]} />
          </mesh>
        ))}

        <mesh position={[0.2, 1.15, -2.2]}>
          <boxGeometry args={[4.4, 0.36, 0.36]} />
          <meshStandardMaterial
            ref={powerConduitRef}
            color="#D95D24"
            emissive="#EA6D32"
            emissiveIntensity={1.5}
          />
        </mesh>

        <pointLight
          position={[0.5, 3.4, -1.5]}
          color="#D95D24"
          intensity={5.5}
          distance={14}
          decay={2}
        />

        <group position={[0, 0.44, 0]}>
          <mesh position={[-1.25, 4.5, 0]} material={sharedMats.weatheredSteel} castShadow>
            <cylinderGeometry args={[0.14, 0.22, 9.0, 6]} />
          </mesh>
          <mesh position={[1.25, 4.5, 0]} material={sharedMats.weatheredSteel} castShadow>
            <cylinderGeometry args={[0.14, 0.22, 9.0, 6]} />
          </mesh>
          <mesh position={[0, 8.7, 0]} material={sharedMats.weatheredSteel} castShadow>
            <boxGeometry args={[4.4, 0.22, 0.24]} />
          </mesh>
        </group>
      </group>

      {/* Secondary North Relay Pylon & Sagging Cables */}
      <group position={[-12.8, 0.15, -10]}>
        <mesh position={[-1.25, 4.4, 0]} material={sharedMats.weatheredSteel} castShadow>
          <cylinderGeometry args={[0.12, 0.18, 8.8, 6]} />
        </mesh>
        <mesh position={[1.25, 4.4, 0]} material={sharedMats.weatheredSteel} castShadow>
          <cylinderGeometry args={[0.12, 0.18, 8.8, 6]} />
        </mesh>
        <mesh position={[0, 8.6, 0]} material={sharedMats.weatheredSteel}>
          <boxGeometry args={[3.8, 0.2, 0.22]} />
        </mesh>
      </group>
      <mesh geometry={cableGeometries.cable1} material={sharedMats.wireCable} />
      <mesh geometry={cableGeometries.cable2} material={sharedMats.wireCable} />

      {/* 4. BROKEN COMMUNICATION TOWER */}
      <group position={[29, 0.15, -17.5]}>
        <mesh position={[0, 0.9, 0]} material={sharedMats.padConcrete} castShadow receiveShadow>
          <boxGeometry args={[5.4, 1.8, 5.4]} />
        </mesh>

        {[
          [-1.4, -1.4],
          [1.4, -1.4],
          [-1.4, 1.4],
          [1.4, 1.4],
        ].map(([lx, lz], idx) => (
          <mesh
            key={`leg-${idx}`}
            position={[lx * 0.72, 7.2, lz * 0.72]}
            rotation={[lz * 0.065, 0, -lx * 0.065]}
            material={sharedMats.weatheredSteel}
            castShadow
          >
            <cylinderGeometry args={[0.13, 0.2, 12.6, 6]} />
          </mesh>
        ))}

        {[4.5, 8.5, 12.2].map((yPos, idx) => {
          const width = 3.1 - idx * 0.55;
          return (
            <mesh
              key={`ring-${idx}`}
              position={[0, yPos, 0]}
              material={sharedMats.darkMetal}
              castShadow
            >
              <boxGeometry args={[width, 0.26, width]} />
            </mesh>
          );
        })}

        <group ref={spireMastRef} position={[0.45, 13.0, -0.25]} rotation={[0.18, 0.22, -0.44]}>
          <mesh position={[0, 4.4, 0]} material={sharedMats.weatheredSteel} castShadow>
            <cylinderGeometry args={[0.12, 0.34, 9.2, 8]} />
          </mesh>
          <mesh
            position={[0.9, 2.2, 0.4]}
            rotation={[0.4, 0.5, -Math.PI / 2]}
            material={sharedMats.weatheredSteel}
            castShadow
          >
            <cylinderGeometry args={[1.05, 0.28, 0.45, 14]} />
          </mesh>
          <mesh
            position={[-0.85, 5.2, -0.4]}
            rotation={[-0.3, -0.4, Math.PI / 2]}
            material={sharedMats.rustAccent}
            castShadow
          >
            <cylinderGeometry args={[0.85, 0.22, 0.4, 14]} />
          </mesh>

          <mesh position={[0, 9.1, 0]}>
            <sphereGeometry args={[0.28, 12, 12]} />
            <meshStandardMaterial
              ref={towerBeaconRef}
              color="#D95D24"
              emissive="#EA6D32"
              emissiveIntensity={2.2}
            />
          </mesh>
          <pointLight
            position={[0, 9.1, 0]}
            color={coreRestored ? '#3BB2A8' : '#EA6D32'}
            intensity={coreRestored ? 6.5 : 4.0}
            distance={22}
            decay={2}
          />
        </group>
      </group>
    </group>
  );
}
