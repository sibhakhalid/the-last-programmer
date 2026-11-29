import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { GraphicsQuality } from '../../types/game';
import type { AtmosphereConfig } from '../../types/world';

interface SkyAndAtmosphereProps {
  atmosphere: AtmosphereConfig;
  isSoftwareGl: boolean;
  graphicsQuality: GraphicsQuality;
}

const MAX_ASH_COUNT = 320;
const SKYLINE_COUNT = 44;
const _dummy = new THREE.Object3D();

function createSeededRand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export function SkyAndAtmosphere({
  atmosphere,
  isSoftwareGl,
  graphicsQuality,
}: SkyAndAtmosphereProps) {
  const skyMatRef = useRef<THREE.ShaderMaterial>(null);
  const ashPointsRef = useRef<THREE.Points>(null);
  const skylineRef = useRef<THREE.InstancedMesh>(null);

  const activeAshCount = graphicsQuality === 'low' ? 90 : graphicsQuality === 'medium' ? 200 : 320;
  const shadowSize = graphicsQuality === 'high' ? 1536 : 1024;
  const enableShadows = !isSoftwareGl && graphicsQuality !== 'low';

  const skyShader = useMemo(
    () => ({
      uniforms: {
        uTopColor: { value: new THREE.Color(atmosphere.skyTop) },
        uHorizonColor: { value: new THREE.Color(atmosphere.skyHorizon) },
        uSunColor: { value: new THREE.Color(atmosphere.sunColor) },
        uSunDir: { value: new THREE.Vector3(...atmosphere.sunPosition).normalize() },
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec3 vWorldDir;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldDir = normalize(worldPosition.xyz);
          gl_Position = projectionMatrix * viewMatrix * worldPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uTopColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uSunColor;
        uniform vec3 uSunDir;
        uniform float uTime;
        varying vec3 vWorldDir;

        void main() {
          float h = vWorldDir.y;
          float horizonBlend = smoothstep(-0.05, 0.45, h);
          vec3 sky = mix(uHorizonColor, uTopColor, horizonBlend);

          float sunDot = max(dot(vWorldDir, normalize(uSunDir)), 0.0);
          float sunHalo = pow(sunDot, 14.0) * 0.42;
          float sunCore = pow(sunDot, 220.0) * 0.85;
          sky += uSunColor * (sunHalo + sunCore);

          float streak = sin(vWorldDir.x * 9.0 + uTime * 0.04) * cos(vWorldDir.z * 7.0 - uTime * 0.03);
          float cloudBand = smoothstep(0.02, 0.35, h) * (1.0 - smoothstep(0.35, 0.78, h));
          sky += uHorizonColor * max(0.0, streak) * cloudBand * 0.14;

          gl_FragColor = vec4(sky, 1.0);
        }
      `,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const ashGeometry = useMemo(() => {
    const rand = createSeededRand(55109);
    const positions = new Float32Array(MAX_ASH_COUNT * 3);
    for (let i = 0; i < MAX_ASH_COUNT; i++) {
      positions[i * 3] = (rand() - 0.5) * 80;
      positions[i * 3 + 1] = 0.6 + rand() * 24;
      positions[i * 3 + 2] = (rand() - 0.5) * 80;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  const skylineGeo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const skylineMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#101319',
        roughness: 0.9,
        metalness: 0.15,
      }),
    [],
  );

  useEffect(() => {
    ashGeometry.setDrawRange(0, activeAshCount);
  }, [ashGeometry, activeAshCount]);

  useEffect(() => {
    const mesh = skylineRef.current;
    if (!mesh) return;
    const rand = createSeededRand(99201);
    for (let i = 0; i < SKYLINE_COUNT; i++) {
      const angle = (i / SKYLINE_COUNT) * Math.PI * 2 + (rand() - 0.5) * 0.08;
      const dist = 68 + rand() * 34;
      const width = 7 + rand() * 9;
      const depth = 7 + rand() * 9;
      const height = 18 + rand() * 44;
      _dummy.position.set(Math.cos(angle) * dist, height / 2 - 1, Math.sin(angle) * dist);
      _dummy.rotation.set((rand() - 0.5) * 0.04, rand() * Math.PI, (rand() - 0.5) * 0.05);
      _dummy.scale.set(width, height, depth);
      _dummy.updateMatrix();
      mesh.setMatrixAt(i, _dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, []);

  useEffect(() => {
    if (skyMatRef.current) {
      skyMatRef.current.uniforms.uTopColor.value.set(atmosphere.skyTop);
      skyMatRef.current.uniforms.uHorizonColor.value.set(atmosphere.skyHorizon);
      skyMatRef.current.uniforms.uSunColor.value.set(atmosphere.sunColor);
      skyMatRef.current.uniforms.uSunDir.value.set(...atmosphere.sunPosition).normalize();
    }
  }, [atmosphere]);

  useEffect(() => {
    return () => {
      ashGeometry.dispose();
      skylineGeo.dispose();
      skylineMat.dispose();
    };
  }, [ashGeometry, skylineGeo, skylineMat]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (skyMatRef.current) {
      skyMatRef.current.uniforms.uTime.value = t;
    }

    const points = ashPointsRef.current;
    if (!points) return;
    const clamped = Math.min(delta, 0.05);
    const attr = points.geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;

    for (let i = 0; i < activeAshCount; i++) {
      const idx = i * 3;
      arr[idx] += Math.sin(t * 0.4 + i) * clamped * 0.45;
      arr[idx + 1] -= clamped * (0.35 + (i % 4) * 0.1);
      if (arr[idx + 1] < 0.3) {
        arr[idx + 1] = 22.0;
      }
    }
    attr.needsUpdate = true;
  });

  return (
    <>
      <color attach="background" args={[atmosphere.fogColor]} />
      <fogExp2 attach="fog" args={[atmosphere.fogColor, atmosphere.fogDensity]} />

      {/* Atmospheric Shader Sky Dome */}
      <mesh scale={175}>
        <sphereGeometry args={[1, 28, 18]} />
        <shaderMaterial
          ref={skyMatRef}
          side={THREE.BackSide}
          depthWrite={false}
          uniforms={skyShader.uniforms}
          vertexShader={skyShader.vertexShader}
          fragmentShader={skyShader.fragmentShader}
        />
      </mesh>

      {/* Distant Ruined Megacity Skyline Silhouette */}
      <instancedMesh ref={skylineRef} args={[skylineGeo, skylineMat, SKYLINE_COUNT]} />

      {/* Balanced Warm/Cool Dynamic Lighting */}
      <hemisphereLight
        args={[atmosphere.hemiSky, atmosphere.hemiGround, atmosphere.hemiIntensity]}
      />
      <directionalLight
        position={atmosphere.sunPosition}
        intensity={atmosphere.sunIntensity}
        color={atmosphere.sunColor}
        castShadow={enableShadows}
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-camera-near={2}
        shadow-camera-far={130}
        shadow-camera-left={-48}
        shadow-camera-right={48}
        shadow-camera-top={48}
        shadow-camera-bottom={-48}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
      />
      <directionalLight position={[-32, 18, 28]} intensity={0.62} color="#7F92AB" />

      {/* Airborne Ash & Ember Dust */}
      <points ref={ashPointsRef} geometry={ashGeometry} frustumCulled={false}>
        <pointsMaterial
          color="#C9A286"
          size={0.14}
          transparent
          opacity={0.55}
          depthWrite={false}
          sizeAttenuation
        />
      </points>
    </>
  );
}
