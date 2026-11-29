import { useEffect, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { CameraPreset } from '../../types/world';

interface WorldCameraRigProps {
  activePreset: CameraPreset;
  transitionTrigger: number;
  isSoftwareGl: boolean;
  interactive: boolean;
  paused: boolean;
}

const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _move = new THREE.Vector3();
const _targetGoal = new THREE.Vector3();
const _posGoal = new THREE.Vector3();

export function WorldCameraRig({
  activePreset,
  transitionTrigger,
  isSoftwareGl,
  interactive,
  paused,
}: WorldCameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const keysRef = useRef<Record<string, boolean>>({});
  const transitioningRef = useRef(true);

  useEffect(() => {
    transitioningRef.current = true;
  }, [activePreset, transitionTrigger, interactive]);

  useEffect(() => {
    if (!interactive || paused) {
      keysRef.current = {};
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
      }
      keysRef.current[event.code] = true;
      if (
        [
          'KeyW',
          'KeyA',
          'KeyS',
          'KeyD',
          'KeyQ',
          'KeyE',
          'ArrowUp',
          'ArrowDown',
          'ArrowLeft',
          'ArrowRight',
        ].includes(event.code)
      ) {
        transitioningRef.current = false;
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      keysRef.current[event.code] = false;
    };

    const onBlur = () => {
      keysRef.current = {};
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      keysRef.current = {};
    };
  }, [interactive, paused]);

  useFrame((state, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const cam = state.camera;
    const clampedDelta = Math.min(delta, 0.05);

    if (!interactive) {
      // Gentle cinematic title-screen framing over the ruined boulevard
      const t = state.clock.elapsedTime;
      _posGoal.set(
        22 + Math.sin(t * 0.08) * 5,
        12.5 + Math.cos(t * 0.06) * 1.4,
        28 + Math.cos(t * 0.08) * 4,
      );
      _targetGoal.set(-2, 4.2, -6);

      cam.position.x = THREE.MathUtils.damp(cam.position.x, _posGoal.x, 1.8, clampedDelta);
      cam.position.y = THREE.MathUtils.damp(cam.position.y, _posGoal.y, 1.8, clampedDelta);
      cam.position.z = THREE.MathUtils.damp(cam.position.z, _posGoal.z, 1.8, clampedDelta);

      controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetGoal.x, 2.2, clampedDelta);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetGoal.y, 2.2, clampedDelta);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetGoal.z, 2.2, clampedDelta);
      controls.update();
      return;
    }

    if (paused && interactive) {
      controls.update();
      return;
    }

    // 1. Smoothly damp to selected Camera Preset unless user took manual control
    if (transitioningRef.current) {
      _posGoal.set(...activePreset.position);
      _targetGoal.set(...activePreset.target);

      cam.position.x = THREE.MathUtils.damp(cam.position.x, _posGoal.x, 4.5, clampedDelta);
      cam.position.y = THREE.MathUtils.damp(cam.position.y, _posGoal.y, 4.5, clampedDelta);
      cam.position.z = THREE.MathUtils.damp(cam.position.z, _posGoal.z, 4.5, clampedDelta);

      controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetGoal.x, 4.5, clampedDelta);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetGoal.y, 4.5, clampedDelta);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetGoal.z, 4.5, clampedDelta);

      if (
        cam.position.distanceTo(_posGoal) < 0.08 &&
        controls.target.distanceTo(_targetGoal) < 0.08
      ) {
        transitioningRef.current = false;
      }
    }

    // 2. WASD / Arrow / Q-E Free-Fly Drone Navigation
    const keys = keysRef.current;
    const forwardInput =
      Number(Boolean(keys.KeyW || keys.ArrowUp)) - Number(Boolean(keys.KeyS || keys.ArrowDown));
    const strafeInput =
      Number(Boolean(keys.KeyD || keys.ArrowRight)) - Number(Boolean(keys.KeyA || keys.ArrowLeft));
    const liftInput = Number(Boolean(keys.KeyE)) - Number(Boolean(keys.KeyQ));

    if (forwardInput !== 0 || strafeInput !== 0 || liftInput !== 0) {
      cam.getWorldDirection(_forward);
      _forward.y = 0;
      if (_forward.lengthSq() > 0.0001) _forward.normalize();

      _right.crossVectors(_forward, cam.up).normalize();
      _move.set(0, 0, 0);
      _move.addScaledVector(_forward, forwardInput);
      _move.addScaledVector(_right, strafeInput);
      if (_move.lengthSq() > 1) _move.normalize();

      const speed = 18 * clampedDelta;
      _move.multiplyScalar(speed);
      _move.y = liftInput * speed * 0.75;

      cam.position.add(_move);
      controls.target.add(_move);

      cam.position.x = THREE.MathUtils.clamp(cam.position.x, -56, 56);
      cam.position.z = THREE.MathUtils.clamp(cam.position.z, -56, 56);
      cam.position.y = THREE.MathUtils.clamp(cam.position.y, 1.35, 48);
      controls.target.y = THREE.MathUtils.clamp(controls.target.y, 0.4, 38);
    }

    controls.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={interactive && !paused}
      enableDamping={!isSoftwareGl}
      dampingFactor={0.07}
      minDistance={3.5}
      maxDistance={78}
      maxPolarAngle={Math.PI * 0.482}
      onStart={() => {
        transitioningRef.current = false;
      }}
    />
  );
}
