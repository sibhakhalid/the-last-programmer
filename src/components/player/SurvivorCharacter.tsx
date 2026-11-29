import { type RefObject, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CharacterAnimState } from '../../types/player';

interface SurvivorCharacterProps {
  animState: CharacterAnimState;
  moveSpeedRatioRef: RefObject<number>;
  turnDeltaRef: RefObject<number>;
  muzzleFlashRef?: RefObject<number>;
  weaponUnlocked?: boolean;
}

export function SurvivorCharacter({
  animState,
  moveSpeedRatioRef,
  turnDeltaRef,
  muzzleFlashRef,
  weaponUnlocked = false,
}: SurvivorCharacterProps) {
  const hipsRef = useRef<THREE.Group>(null);
  const spineRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);

  const leftShoulderRef = useRef<THREE.Group>(null);
  const leftElbowRef = useRef<THREE.Group>(null);
  const rightShoulderRef = useRef<THREE.Group>(null);
  const rightElbowRef = useRef<THREE.Group>(null);

  const leftHipRef = useRef<THREE.Group>(null);
  const leftKneeRef = useRef<THREE.Group>(null);
  const leftAnkleRef = useRef<THREE.Group>(null);

  const rightHipRef = useRef<THREE.Group>(null);
  const rightKneeRef = useRef<THREE.Group>(null);
  const rightAnkleRef = useRef<THREE.Group>(null);

  const wristPulseMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const muzzleMeshRef = useRef<THREE.Mesh>(null);
  const stridePhaseRef = useRef(0);

  const materials = useMemo(() => {
    const jacketMat = new THREE.MeshStandardMaterial({
      color: '#1D222B',
      roughness: 0.78,
      metalness: 0.14,
    });
    const pantsMat = new THREE.MeshStandardMaterial({
      color: '#262C35',
      roughness: 0.86,
      metalness: 0.08,
    });
    const silverArmorMat = new THREE.MeshStandardMaterial({
      color: '#9BA5B5',
      roughness: 0.28,
      metalness: 0.86,
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: '#13161C',
      roughness: 0.42,
      metalness: 0.72,
    });
    const bootMat = new THREE.MeshStandardMaterial({
      color: '#141518',
      roughness: 0.88,
      metalness: 0.12,
    });
    const skinMat = new THREE.MeshStandardMaterial({
      color: '#C79B82',
      roughness: 0.72,
      metalness: 0.02,
    });
    const hairMat = new THREE.MeshStandardMaterial({
      color: '#181412',
      roughness: 0.85,
      metalness: 0.05,
    });
    const visorMat = new THREE.MeshStandardMaterial({
      color: '#0D131C',
      roughness: 0.14,
      metalness: 0.55,
    });
    const emberMat = new THREE.MeshStandardMaterial({
      color: '#D95D24',
      emissive: '#EA6D32',
      emissiveIntensity: 1.5,
      roughness: 0.35,
      metalness: 0.2,
    });
    const packMat = new THREE.MeshStandardMaterial({
      color: '#343B46',
      roughness: 0.8,
      metalness: 0.18,
    });

    return {
      jacketMat,
      pantsMat,
      silverArmorMat,
      darkMetalMat,
      bootMat,
      skinMat,
      hairMat,
      visorMat,
      emberMat,
      packMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const dampRate = 12;
    const moveSpeedRatio = moveSpeedRatioRef.current;
    const turnDelta = turnDeltaRef.current;

    // Advance stride clock proportional to movement speed
    if (animState === 'run') {
      stridePhaseRef.current += dt * (9.5 + moveSpeedRatio * 2.5);
    } else if (animState === 'walk') {
      stridePhaseRef.current += dt * (6.2 + moveSpeedRatio * 1.5);
    } else if (animState === 'turn') {
      stridePhaseRef.current += dt * 4.5;
    }

    const phase = stridePhaseRef.current;
    const s = Math.sin(phase);
    const c = Math.cos(phase);

    // Target joint angles
    let hipY = 0.9;
    let hipRotY = 0;
    let spineRotX = 0;
    let spineRotY = 0;
    let spineRotZ = 0;
    let headRotX = 0;
    let headRotY = 0;

    let lHipX = 0;
    let lKneeX = 0;
    let lAnkleX = 0;
    let rHipX = 0;
    let rKneeX = 0;
    let rAnkleX = 0;

    let lShX = 0;
    let lShZ = 0.1;
    let lElbX = -0.18;
    let rShX = 0;
    let rShZ = -0.1;
    let rElbX = -0.18;

    let wristGlow = 0.9;

    if (animState === 'idle') {
      hipY = 0.9 + Math.sin(t * 2.1) * 0.012;
      spineRotX = 0.03 + Math.sin(t * 2.1) * 0.018;
      headRotY = Math.sin(t * 0.75) * 0.14;
      headRotX = Math.sin(t * 1.4) * 0.04;
      lShX = Math.sin(t * 2.1) * 0.03;
      rShX = -Math.sin(t * 2.1) * 0.03;
      lElbX = -0.22;
      rElbX = -0.22;
    } else if (animState === 'walk') {
      hipY = 0.89 + Math.abs(c) * 0.032;
      hipRotY = s * 0.08;
      spineRotX = 0.09;
      spineRotY = -s * 0.09;

      lHipX = s * 0.52;
      rHipX = -s * 0.52;
      lKneeX = Math.max(0, -c) * 0.62 + 0.08;
      rKneeX = Math.max(0, c) * 0.62 + 0.08;
      lAnkleX = -lHipX * 0.35 - lKneeX * 0.3;
      rAnkleX = -rHipX * 0.35 - rKneeX * 0.3;

      lShX = -s * 0.45;
      rShX = s * 0.45;
      lElbX = -0.35 - Math.max(0, -s) * 0.25;
      rElbX = -0.35 - Math.max(0, s) * 0.25;
    } else if (animState === 'run') {
      hipY = 0.86 + Math.abs(c) * 0.055;
      hipRotY = s * 0.13;
      spineRotX = 0.28;
      spineRotY = -s * 0.16;
      headRotX = -0.14;

      lHipX = s * 0.88;
      rHipX = -s * 0.88;
      lKneeX = Math.max(0, -c) * 1.05 + 0.14;
      rKneeX = Math.max(0, c) * 1.05 + 0.14;
      lAnkleX = -lHipX * 0.32 - lKneeX * 0.28;
      rAnkleX = -rHipX * 0.32 - rKneeX * 0.28;

      lShX = -s * 0.85;
      rShX = s * 0.85;
      lElbX = -0.95;
      rElbX = -0.95;
    } else if (animState === 'turn') {
      hipY = 0.89 + Math.abs(s) * 0.02;
      spineRotZ = THREE.MathUtils.clamp(turnDelta * 0.22, -0.18, 0.18);
      lHipX = s * 0.22;
      rHipX = -s * 0.22;
      lKneeX = 0.14 + Math.max(0, -s) * 0.2;
      rKneeX = 0.14 + Math.max(0, s) * 0.2;
      lElbX = -0.35;
      rElbX = -0.35;
    } else if (animState === 'jump') {
      hipY = 0.94;
      spineRotX = 0.14;
      lHipX = -0.58;
      lKneeX = 0.88;
      lAnkleX = -0.25;
      rHipX = -0.32;
      rKneeX = 0.55;
      rAnkleX = -0.15;
      lShX = -0.55;
      lShZ = 0.35;
      lElbX = -0.65;
      rShX = -0.45;
      rShZ = -0.35;
      rElbX = -0.65;
    } else if (animState === 'interact') {
      hipY = 0.88;
      spineRotX = 0.12;
      spineRotY = -0.18;
      headRotX = 0.18;
      headRotY = -0.12;
      lShX = 0.08;
      lElbX = -0.3;
      // Raise right arm to scan wrist terminal
      rShX = -1.05;
      rShZ = 0.22;
      rElbX = -0.85;
      wristGlow = 3.2 + Math.sin(t * 14) * 0.8;
    } else if (animState === 'aim' || animState === 'shoot') {
      const moving = moveSpeedRatio > 0.08;
      hipY = moving ? 0.87 + Math.abs(c) * 0.03 : 0.88;
      spineRotX = 0.08;
      spineRotY = 0.16;
      headRotY = -0.14;

      if (moving) {
        lHipX = s * 0.42;
        rHipX = -s * 0.42;
        lKneeX = Math.max(0, -c) * 0.52 + 0.12;
        rKneeX = Math.max(0, c) * 0.52 + 0.12;
      } else {
        lHipX = -0.14;
        rHipX = 0.16;
        lKneeX = 0.18;
        rKneeX = 0.14;
      }

      // Left brace arm + Right firing shoulder raised forward
      lShX = -1.02;
      lShZ = -0.36;
      lElbX = -0.78;
      const recoil = animState === 'shoot' ? -0.18 : 0;
      rShX = -1.45 + recoil;
      rShZ = 0.06;
      rElbX = -0.16;
      wristGlow = animState === 'shoot' ? 3.8 : 2.1;
    } else if (animState === 'dodge') {
      hipY = 0.68;
      spineRotX = 0.62;
      headRotX = -0.35;
      lHipX = -0.85;
      lKneeX = 1.25;
      rHipX = 0.42;
      rKneeX = 0.75;
      lShX = 0.45;
      lElbX = -0.9;
      rShX = -0.55;
      rElbX = -0.85;
      wristGlow = 2.8;
    }

    // Apply smooth exponential damping to all joints
    if (hipsRef.current) {
      hipsRef.current.position.y = THREE.MathUtils.damp(
        hipsRef.current.position.y,
        hipY,
        dampRate,
        dt,
      );
      hipsRef.current.rotation.y = THREE.MathUtils.damp(
        hipsRef.current.rotation.y,
        hipRotY,
        dampRate,
        dt,
      );
    }
    if (spineRef.current) {
      spineRef.current.rotation.x = THREE.MathUtils.damp(
        spineRef.current.rotation.x,
        spineRotX,
        dampRate,
        dt,
      );
      spineRef.current.rotation.y = THREE.MathUtils.damp(
        spineRef.current.rotation.y,
        spineRotY,
        dampRate,
        dt,
      );
      spineRef.current.rotation.z = THREE.MathUtils.damp(
        spineRef.current.rotation.z,
        spineRotZ,
        dampRate,
        dt,
      );
    }
    if (headRef.current) {
      headRef.current.rotation.x = THREE.MathUtils.damp(
        headRef.current.rotation.x,
        headRotX,
        dampRate,
        dt,
      );
      headRef.current.rotation.y = THREE.MathUtils.damp(
        headRef.current.rotation.y,
        headRotY,
        dampRate,
        dt,
      );
    }

    if (leftHipRef.current) {
      leftHipRef.current.rotation.x = THREE.MathUtils.damp(
        leftHipRef.current.rotation.x,
        lHipX,
        dampRate,
        dt,
      );
    }
    if (leftKneeRef.current) {
      leftKneeRef.current.rotation.x = THREE.MathUtils.damp(
        leftKneeRef.current.rotation.x,
        lKneeX,
        dampRate,
        dt,
      );
    }
    if (leftAnkleRef.current) {
      leftAnkleRef.current.rotation.x = THREE.MathUtils.damp(
        leftAnkleRef.current.rotation.x,
        lAnkleX,
        dampRate,
        dt,
      );
    }

    if (rightHipRef.current) {
      rightHipRef.current.rotation.x = THREE.MathUtils.damp(
        rightHipRef.current.rotation.x,
        rHipX,
        dampRate,
        dt,
      );
    }
    if (rightKneeRef.current) {
      rightKneeRef.current.rotation.x = THREE.MathUtils.damp(
        rightKneeRef.current.rotation.x,
        rKneeX,
        dampRate,
        dt,
      );
    }
    if (rightAnkleRef.current) {
      rightAnkleRef.current.rotation.x = THREE.MathUtils.damp(
        rightAnkleRef.current.rotation.x,
        rAnkleX,
        dampRate,
        dt,
      );
    }

    if (leftShoulderRef.current) {
      leftShoulderRef.current.rotation.x = THREE.MathUtils.damp(
        leftShoulderRef.current.rotation.x,
        lShX,
        dampRate,
        dt,
      );
      leftShoulderRef.current.rotation.z = THREE.MathUtils.damp(
        leftShoulderRef.current.rotation.z,
        lShZ,
        dampRate,
        dt,
      );
    }
    if (leftElbowRef.current) {
      leftElbowRef.current.rotation.x = THREE.MathUtils.damp(
        leftElbowRef.current.rotation.x,
        lElbX,
        dampRate,
        dt,
      );
    }

    if (rightShoulderRef.current) {
      rightShoulderRef.current.rotation.x = THREE.MathUtils.damp(
        rightShoulderRef.current.rotation.x,
        rShX,
        dampRate,
        dt,
      );
      rightShoulderRef.current.rotation.z = THREE.MathUtils.damp(
        rightShoulderRef.current.rotation.z,
        rShZ,
        dampRate,
        dt,
      );
    }
    if (rightElbowRef.current) {
      rightElbowRef.current.rotation.x = THREE.MathUtils.damp(
        rightElbowRef.current.rotation.x,
        rElbX,
        dampRate,
        dt,
      );
    }

    if (wristPulseMatRef.current) {
      wristPulseMatRef.current.emissiveIntensity = THREE.MathUtils.damp(
        wristPulseMatRef.current.emissiveIntensity,
        wristGlow,
        10,
        dt,
      );
    }

    if (muzzleMeshRef.current) {
      const flash = muzzleFlashRef ? muzzleFlashRef.current : 0;
      const visible = flash > 0.01;
      muzzleMeshRef.current.visible = visible;
      if (visible) {
        const pulseScale = 0.7 + flash * 3.5;
        muzzleMeshRef.current.scale.set(pulseScale, pulseScale, pulseScale * 1.4);
      }
    }
  });

  return (
    <group>
      {/* Root Hips Joint (y = 0.90m above boot soles) */}
      <group ref={hipsRef} position={[0, 0.9, 0]}>
        {/* Pelvis Core */}
        <mesh material={materials.pantsMat} castShadow>
          <boxGeometry args={[0.36, 0.16, 0.22]} />
        </mesh>

        {/* Utility Belt + Buckle + Tactical Pouches */}
        <group position={[0, 0.04, 0]}>
          <mesh material={materials.darkMetalMat} castShadow>
            <boxGeometry args={[0.39, 0.075, 0.25]} />
          </mesh>
          {/* Front Burnt-Orange Buckle */}
          <mesh position={[0, 0, 0.13]} material={materials.emberMat}>
            <boxGeometry args={[0.08, 0.055, 0.025]} />
          </mesh>
          {/* Left & Right Side Pouches */}
          <mesh position={[-0.21, -0.02, 0.02]} material={materials.packMat} castShadow>
            <boxGeometry args={[0.07, 0.11, 0.12]} />
          </mesh>
          <mesh position={[0.21, -0.02, -0.02]} material={materials.packMat} castShadow>
            <boxGeometry args={[0.07, 0.11, 0.13]} />
          </mesh>
          {/* Rear Capsule Pouch */}
          <mesh position={[0.1, -0.01, -0.14]} material={materials.silverArmorMat}>
            <boxGeometry args={[0.1, 0.09, 0.06]} />
          </mesh>
        </group>

        {/* Spine & Upper Torso */}
        <group ref={spineRef} position={[0, 0.08, 0]}>
          {/* Lower Jacket Waist */}
          <mesh position={[0, 0.14, 0]} material={materials.jacketMat} castShadow>
            <boxGeometry args={[0.34, 0.26, 0.21]} />
          </mesh>
          {/* Upper Chest Armor & Collar */}
          <mesh position={[0, 0.34, 0.01]} material={materials.jacketMat} castShadow>
            <boxGeometry args={[0.41, 0.24, 0.24]} />
          </mesh>
          {/* Asymmetric High Tactical Collar */}
          <mesh position={[0, 0.48, -0.01]} material={materials.silverArmorMat} castShadow>
            <cylinderGeometry args={[0.12, 0.14, 0.09, 10]} />
          </mesh>
          {/* Burnt-Orange Chest Spine Conduit */}
          <mesh position={[0, 0.27, 0.132]} material={materials.emberMat}>
            <boxGeometry args={[0.04, 0.26, 0.015]} />
          </mesh>

          {/* Survival Backpack Mounted on Upper Back */}
          <group position={[0, 0.27, -0.19]}>
            {/* Main Pack Chassis */}
            <mesh material={materials.packMat} castShadow>
              <boxGeometry args={[0.32, 0.38, 0.16]} />
            </mesh>
            {/* Brushed Silver Frame Rails */}
            <mesh position={[-0.14, 0, -0.07]} material={materials.silverArmorMat}>
              <boxGeometry args={[0.03, 0.4, 0.03]} />
            </mesh>
            <mesh position={[0.14, 0, -0.07]} material={materials.silverArmorMat}>
              <boxGeometry args={[0.03, 0.4, 0.03]} />
            </mesh>
            {/* Bottom Bedroll Cylinder */}
            <mesh
              position={[0, -0.21, 0]}
              rotation={[0, 0, Math.PI / 2]}
              material={materials.darkMetalMat}
              castShadow
            >
              <cylinderGeometry args={[0.065, 0.065, 0.34, 10]} />
            </mesh>
            {/* Vertical Burnt-Orange Power Cell Bar */}
            <mesh position={[0, 0.04, -0.085]} material={materials.emberMat}>
              <boxGeometry args={[0.045, 0.2, 0.02]} />
            </mesh>
            {/* Relay Antenna Rod */}
            <mesh position={[0.12, 0.32, -0.02]} material={materials.silverArmorMat}>
              <cylinderGeometry args={[0.01, 0.015, 0.32, 6]} />
            </mesh>
            <mesh position={[0.12, 0.49, -0.02]} material={materials.emberMat}>
              <sphereGeometry args={[0.022, 8, 8]} />
            </mesh>
          </group>

          {/* Neck & Head + Sci-Fi Visor */}
          <group ref={headRef} position={[0, 0.52, 0]}>
            <mesh position={[0, 0.03, 0]} material={materials.skinMat}>
              <cylinderGeometry args={[0.055, 0.065, 0.09, 8]} />
            </mesh>
            {/* Head */}
            <mesh position={[0, 0.15, 0.01]} material={materials.skinMat} castShadow>
              <boxGeometry args={[0.19, 0.22, 0.2]} />
            </mesh>
            {/* Hair Crown */}
            <mesh position={[0, 0.23, -0.01]} material={materials.hairMat} castShadow>
              <boxGeometry args={[0.205, 0.1, 0.22]} />
            </mesh>
            <mesh position={[0, 0.17, -0.09]} material={materials.hairMat}>
              <boxGeometry args={[0.2, 0.15, 0.06]} />
            </mesh>
            {/* Futuristic Visor */}
            <mesh position={[0, 0.16, 0.115]} material={materials.visorMat}>
              <boxGeometry args={[0.18, 0.065, 0.03]} />
            </mesh>
            <mesh position={[0.075, 0.16, 0.115]} material={materials.emberMat}>
              <boxGeometry args={[0.025, 0.02, 0.035]} />
            </mesh>
          </group>

          {/* Left Arm */}
          <group ref={leftShoulderRef} position={[-0.26, 0.42, 0]}>
            {/* Silver Shoulder Armor Pad */}
            <mesh position={[-0.02, 0.01, 0]} material={materials.silverArmorMat} castShadow>
              <boxGeometry args={[0.12, 0.11, 0.14]} />
            </mesh>
            {/* Upper Arm */}
            <mesh position={[0, -0.14, 0]} material={materials.jacketMat} castShadow>
              <boxGeometry args={[0.095, 0.25, 0.1]} />
            </mesh>
            {/* Forearm */}
            <group ref={leftElbowRef} position={[0, -0.27, 0]}>
              <mesh position={[0, -0.13, 0]} material={materials.darkMetalMat} castShadow>
                <boxGeometry args={[0.085, 0.24, 0.09]} />
              </mesh>
              <mesh position={[0, -0.27, 0]} material={materials.skinMat}>
                <boxGeometry args={[0.07, 0.07, 0.07]} />
              </mesh>
            </group>
          </group>

          {/* Right Arm + Wrist Scanner Terminal */}
          <group ref={rightShoulderRef} position={[0.26, 0.42, 0]}>
            <mesh position={[0.02, 0.01, 0]} material={materials.silverArmorMat} castShadow>
              <boxGeometry args={[0.12, 0.11, 0.14]} />
            </mesh>
            <mesh position={[0, -0.14, 0]} material={materials.jacketMat} castShadow>
              <boxGeometry args={[0.095, 0.25, 0.1]} />
            </mesh>
            <group ref={rightElbowRef} position={[0, -0.27, 0]}>
              <mesh position={[0, -0.13, 0]} material={materials.darkMetalMat} castShadow>
                <boxGeometry args={[0.085, 0.24, 0.09]} />
              </mesh>
              {/* Wrist Programmer Band */}
              <mesh position={[0, -0.18, 0.048]}>
                <boxGeometry args={[0.075, 0.08, 0.02]} />
                <meshStandardMaterial
                  ref={wristPulseMatRef}
                  color="#D95D24"
                  emissive="#EA6D32"
                  emissiveIntensity={0.9}
                />
              </mesh>
              <mesh position={[0, -0.27, 0]} material={materials.skinMat}>
                <boxGeometry args={[0.07, 0.07, 0.07]} />
              </mesh>

              {/* Tactical Pulse Carbine mounted cleanly to Right Hand once unlocked */}
              <group
                position={[0.01, -0.3, 0.11]}
                rotation={[-Math.PI / 2, 0, 0]}
                visible={weaponUnlocked}
              >
                {/* Charcoal Receiver */}
                <mesh position={[0, 0.03, 0.06]} material={materials.darkMetalMat} castShadow>
                  <boxGeometry args={[0.065, 0.095, 0.28]} />
                </mesh>
                {/* Brushed Silver Barrel Shroud */}
                <mesh position={[0, 0.055, 0.23]} material={materials.silverArmorMat} castShadow>
                  <boxGeometry args={[0.045, 0.05, 0.22]} />
                </mesh>
                {/* Burnt-Orange Energy Core Conduit */}
                <mesh position={[0, 0.055, 0.13]} material={materials.emberMat}>
                  <boxGeometry args={[0.072, 0.028, 0.14]} />
                </mesh>
                {/* Grip */}
                <mesh
                  position={[0, -0.045, -0.02]}
                  rotation={[0.25, 0, 0]}
                  material={materials.bootMat}
                >
                  <boxGeometry args={[0.045, 0.09, 0.05]} />
                </mesh>
                {/* Dynamic Muzzle Flash Sphere */}
                <mesh ref={muzzleMeshRef} position={[0, 0.055, 0.37]} visible={false}>
                  <octahedronGeometry args={[0.06, 0]} />
                  <meshBasicMaterial color="#FFB070" />
                </mesh>
              </group>
            </group>
          </group>
        </group>

        {/* Left Leg Chain (Total height from hip 0.90 down to boot sole 0.00) */}
        <group ref={leftHipRef} position={[-0.115, 0, 0]}>
          <mesh position={[0, -0.21, 0]} material={materials.pantsMat} castShadow>
            <boxGeometry args={[0.14, 0.42, 0.15]} />
          </mesh>
          {/* Knee Armor Guard */}
          <mesh position={[0, -0.4, 0.075]} material={materials.silverArmorMat} castShadow>
            <boxGeometry args={[0.11, 0.09, 0.04]} />
          </mesh>
          <group ref={leftKneeRef} position={[0, -0.42, 0]}>
            <mesh position={[0, -0.19, 0]} material={materials.pantsMat} castShadow>
              <boxGeometry args={[0.12, 0.38, 0.13]} />
            </mesh>
            {/* Practical Heavy Boot */}
            <group ref={leftAnkleRef} position={[0, -0.38, 0]}>
              <mesh position={[0, -0.02, 0.025]} material={materials.bootMat} castShadow>
                <boxGeometry args={[0.13, 0.12, 0.23]} />
              </mesh>
              <mesh position={[0, -0.09, 0.025]} material={materials.darkMetalMat}>
                <boxGeometry args={[0.135, 0.02, 0.24]} />
              </mesh>
              <mesh position={[0, -0.045, 0.125]} material={materials.silverArmorMat}>
                <boxGeometry args={[0.11, 0.05, 0.035]} />
              </mesh>
            </group>
          </group>
        </group>

        {/* Right Leg Chain */}
        <group ref={rightHipRef} position={[0.115, 0, 0]}>
          <mesh position={[0, -0.21, 0]} material={materials.pantsMat} castShadow>
            <boxGeometry args={[0.14, 0.42, 0.15]} />
          </mesh>
          <mesh position={[0, -0.4, 0.075]} material={materials.silverArmorMat} castShadow>
            <boxGeometry args={[0.11, 0.09, 0.04]} />
          </mesh>
          <group ref={rightKneeRef} position={[0, -0.42, 0]}>
            <mesh position={[0, -0.19, 0]} material={materials.pantsMat} castShadow>
              <boxGeometry args={[0.12, 0.38, 0.13]} />
            </mesh>
            <group ref={rightAnkleRef} position={[0, -0.38, 0]}>
              <mesh position={[0, -0.02, 0.025]} material={materials.bootMat} castShadow>
                <boxGeometry args={[0.13, 0.12, 0.23]} />
              </mesh>
              <mesh position={[0, -0.09, 0.025]} material={materials.darkMetalMat}>
                <boxGeometry args={[0.135, 0.02, 0.24]} />
              </mesh>
              <mesh position={[0, -0.045, 0.125]} material={materials.silverArmorMat}>
                <boxGeometry args={[0.11, 0.05, 0.035]} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
