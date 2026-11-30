import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { WorldImpactSignal } from '../../config/cameraFocusConfig';

interface WorldImpactEffect3DProps {
  signal: WorldImpactSignal | null;
}

const PARTICLE_COUNT = 26;
const EFFECT_DURATION = 2.25;

const _dummy = new THREE.Object3D();

interface ParticleSeed {
  angle: number;
  speedXZ: number;
  speedY: number;
  scale: number;
  spin: number;
}

function createParticleSeeds(): ParticleSeed[] {
  return Array.from({ length: PARTICLE_COUNT }, (_, idx) => {
    const t = idx / PARTICLE_COUNT;
    return {
      angle: t * Math.PI * 2 + (idx % 3) * 0.27,
      speedXZ: 2.2 + ((idx * 17) % 10) * 0.34,
      speedY: 4.0 + ((idx * 13) % 9) * 0.55,
      scale: 0.7 + ((idx * 7) % 5) * 0.16,
      spin: (idx % 2 === 0 ? 1 : -1) * (3.2 + (idx % 4) * 1.1),
    };
  });
}

export function WorldImpactEffect3D({ signal }: WorldImpactEffect3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const shockRingRef = useRef<THREE.Mesh>(null);
  const secondaryRingRef = useRef<THREE.Mesh>(null);
  const beamRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.InstancedMesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);

  const ringMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const secondaryRingMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const beamMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const sparkMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const animRef = useRef({
    active: false,
    age: 0,
    lastSeq: 0,
  });

  const particleSeeds = useMemo(() => createParticleSeeds(), []);

  useEffect(() => {
    if (!signal || signal.seq === animRef.current.lastSeq) return;
    animRef.current.lastSeq = signal.seq;
    animRef.current.active = true;
    animRef.current.age = 0;

    if (groupRef.current) {
      groupRef.current.position.set(...signal.position);
      groupRef.current.visible = true;
    }
  }, [signal]);

  useFrame((_, delta) => {
    const state = animRef.current;
    const grp = groupRef.current;
    if (!grp) return;

    if (!state.active) {
      if (grp.visible) grp.visible = false;
      return;
    }

    const dt = Math.min(delta, 0.05);
    state.age += dt;
    const p = Math.min(1, state.age / EFFECT_DURATION);

    if (p >= 1) {
      state.active = false;
      grp.visible = false;
      if (lightRef.current) lightRef.current.intensity = 0;
      return;
    }

    const easeOutCubic = 1 - Math.pow(1 - p, 3);
    const fadeOut = Math.pow(1 - p, 1.45);

    // 1. Primary expanding cyan shockwave ring
    if (shockRingRef.current) {
      const ringScale = 0.65 + easeOutCubic * 8.4;
      shockRingRef.current.scale.set(ringScale, ringScale, 1);
      if (ringMatRef.current) {
        ringMatRef.current.opacity = 0.88 * fadeOut;
      }
    }

    // 2. Secondary warm gold/amber pulse ring rising upward
    if (secondaryRingRef.current) {
      const ring2Scale = 0.55 + easeOutCubic * 5.2;
      secondaryRingRef.current.scale.set(ring2Scale, ring2Scale, ring2Scale);
      secondaryRingRef.current.position.y = 0.35 + easeOutCubic * 2.8;
      if (secondaryRingMatRef.current) {
        secondaryRingMatRef.current.opacity = 0.72 * Math.pow(1 - p, 1.7);
      }
    }

    // 3. Vertical skyward energy pulse column
    if (beamRef.current) {
      const beamRadiusScale = 1.4 - easeOutCubic * 0.95;
      beamRef.current.scale.set(beamRadiusScale, 0.5 + easeOutCubic * 0.9, beamRadiusScale);
      beamRef.current.rotation.y = state.age * 2.4;
      if (beamMatRef.current) {
        beamMatRef.current.opacity = 0.58 * Math.pow(1 - p, 1.35);
      }
    }

    // 4. Dynamic impact flash light illuminating surrounding architecture
    if (lightRef.current) {
      lightRef.current.intensity = 14 * Math.pow(1 - p, 1.8);
    }

    // 5. Instanced energy spark eruption (zero heap allocations)
    const mesh = particlesRef.current;
    if (mesh) {
      const t = state.age;
      const gravity = -5.6;
      const sparkScaleFade = Math.max(0.05, 1 - p * 0.85);
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const seed = particleSeeds[i];
        const radialDist = seed.speedXZ * (t - 0.14 * t * t);
        const px = Math.cos(seed.angle) * radialDist;
        const pz = Math.sin(seed.angle) * radialDist;
        const py = Math.max(0.06, 0.35 + seed.speedY * t + 0.5 * gravity * t * t);

        _dummy.position.set(px, py, pz);
        _dummy.rotation.set(t * seed.spin, t * seed.spin * 0.7, 0);
        _dummy.scale.setScalar(seed.scale * sparkScaleFade);
        _dummy.updateMatrix();
        mesh.setMatrixAt(i, _dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      if (sparkMatRef.current) {
        sparkMatRef.current.opacity = 0.95 * fadeOut;
      }
    }
  });

  return (
    <group ref={groupRef} visible={false}>
      <mesh ref={shockRingRef} position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.7, 1.05, 40]} />
        <meshBasicMaterial
          ref={ringMatRef}
          color="#5EEAD4"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh ref={secondaryRingRef} position={[0, 0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.9, 0.045, 8, 36]} />
        <meshBasicMaterial
          ref={secondaryRingMatRef}
          color="#FFB070"
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh ref={beamRef} position={[0, 7.0, 0]}>
        <cylinderGeometry args={[0.45, 0.9, 14, 16, 1, true]} />
        <meshBasicMaterial
          ref={beamMatRef}
          color="#3BB2A8"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <instancedMesh
        ref={particlesRef}
        args={[undefined, undefined, PARTICLE_COUNT]}
        frustumCulled={false}
      >
        <octahedronGeometry args={[0.12, 0]} />
        <meshBasicMaterial
          ref={sparkMatRef}
          color="#7FFFD4"
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </instancedMesh>
      <pointLight
        ref={lightRef}
        position={[0, 2.4, 0]}
        color="#5EEAD4"
        intensity={0}
        distance={26}
        decay={1.8}
      />
    </group>
  );
}
