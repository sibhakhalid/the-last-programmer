import { type RefObject, useCallback, useEffect, useRef, useState } from 'react';
import type {
  ActiveInputSource,
  CrossDeviceInputState,
  InputDevicePreference,
} from '../types/player';

interface UseCrossDeviceInputOptions {
  active: boolean;
  paused: boolean;
  canLookCamera: boolean;
  onTogglePause: () => void;
}

export interface ViewportMetrics {
  width: number;
  height: number;
  isLandscape: boolean;
  isCompactHeight: boolean;
  isTablet: boolean;
}

export interface CrossDeviceInputController {
  inputRef: RefObject<CrossDeviceInputState>;
  inputPreference: InputDevicePreference;
  setInputPreference: (pref: InputDevicePreference) => void;
  hasTouchCapability: boolean;
  showTouchControls: boolean;
  activeSource: ActiveInputSource;
  viewport: ViewportMetrics;
  isPointerLocked: boolean;
  setTouchJoystick: (x: number, y: number) => void;
  setTouchSprint: (pressed: boolean) => void;
  triggerJump: () => void;
  triggerInteract: () => void;
  setTouchAiming: (aiming: boolean) => void;
  triggerFire: () => void;
  setTouchFireHeld: (held: boolean) => void;
  triggerReload: () => void;
  triggerDodge: () => void;
  addCameraLook: (deltaYaw: number, deltaPitch: number) => void;
  addCameraZoom: (deltaZoom: number) => void;
  resetAllInputs: () => void;
}

export const TOUCH_INPUT_TUNING = {
  joystickDeadzone: 0.12,
  joystickOuterDeadzone: 0.04,
  joystickCurveGamma: 1.32,
  joystickAimCurveGamma: 1.62,
  joystickRiseRate: 20,
  joystickAimRiseRate: 14,
  joystickReleaseRate: 32,
  cameraDeadzoneRad: 0.0011,
  cameraZoomDeadzone: 0.004,
  cameraSmoothRate: 24,
  cameraAimSmoothRate: 19,
  cameraFlickSmoothRate: 32,
  cameraZoomSmoothRate: 22,
} as const;

function clampUnit(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(-1, Math.min(1, value));
}

function applyJoystickDeadzoneAndCurve(
  rawX: number,
  rawY: number,
  aiming: boolean,
): { x: number; y: number } {
  const x = clampUnit(rawX);
  const y = clampUnit(rawY);
  const mag = Math.min(1, Math.hypot(x, y));
  const deadzone = TOUCH_INPUT_TUNING.joystickDeadzone;

  if (!Number.isFinite(mag) || mag <= deadzone) {
    return { x: 0, y: 0 };
  }

  const usableSpan = Math.max(0.001, 1 - TOUCH_INPUT_TUNING.joystickOuterDeadzone - deadzone);
  const normalized = Math.min(1, (mag - deadzone) / usableSpan);
  const gamma = aiming
    ? TOUCH_INPUT_TUNING.joystickAimCurveGamma
    : TOUCH_INPUT_TUNING.joystickCurveGamma;
  const curvedMag = Math.pow(normalized, gamma);

  const dirX = x / mag;
  const dirY = y / mag;
  return {
    x: dirX * curvedMag,
    y: dirY * curvedMag,
  };
}

function createEmptyInputState(): CrossDeviceInputState {
  return {
    kbdMoveX: 0,
    kbdMoveY: 0,
    kbdSprint: false,
    touchMoveX: 0,
    touchMoveY: 0,
    touchSprint: false,
    jumpQueued: false,
    interactQueued: false,
    aiming: false,
    fireQueued: false,
    fireHeld: false,
    reloadQueued: false,
    dodgeQueued: false,
    pointerNormX: 0,
    pointerNormY: 0,
    pointerActive: false,
    cameraDeltaYaw: 0,
    cameraDeltaPitch: 0,
    cameraZoomDelta: 0,
  };
}

function detectTouchCapability(): boolean {
  if (typeof window === 'undefined') return false;
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const fine = window.matchMedia?.('(pointer: fine)').matches ?? false;
  const touchPoints = navigator.maxTouchPoints > 0;
  // Touchscreen laptops report maxTouchPoints > 0 AND pointer: fine; start them in mouse/keyboard
  // mode until an actual touch event arrives. Phones/tablets have coarse pointer and no fine mouse.
  return coarse || (touchPoints && !fine);
}

function readViewportMetrics(): ViewportMetrics {
  if (typeof window === 'undefined') {
    return {
      width: 1280,
      height: 720,
      isLandscape: true,
      isCompactHeight: false,
      isTablet: false,
    };
  }
  const width = window.visualViewport?.width ?? window.innerWidth;
  const height = window.visualViewport?.height ?? window.innerHeight;
  const minDim = Math.min(width, height);
  const maxDim = Math.max(width, height);
  return {
    width,
    height,
    isLandscape: width >= height,
    isCompactHeight: height <= 500,
    isTablet: minDim >= 600 && maxDim >= 820 && maxDim <= 1400,
  };
}

export function useCrossDeviceInput({
  active,
  paused,
  canLookCamera,
  onTogglePause,
}: UseCrossDeviceInputOptions): CrossDeviceInputController {
  const inputRef = useRef<CrossDeviceInputState>(createEmptyInputState());
  const keysRef = useRef<Record<string, boolean>>({});
  const mouseDragRef = useRef({
    active: false,
    button: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    moved: false,
    consumedBy3D: false,
  });
  const lastActivityRef = useRef({ kbdTime: 0, touchTime: 0 });
  const initialTouch = detectTouchCapability();
  const hasTouchRef = useRef<boolean>(initialTouch);
  const activeSourceRef = useRef<ActiveInputSource>(initialTouch ? 'touch' : 'keyboard');
  const rmbAimRef = useRef(false);
  const toggleAimRef = useRef(false);
  const suppressNextEscRef = useRef(false);

  // Touch deadzone + EMA smoothing state (kept purely in refs to guarantee zero extra re-renders)
  const canSmoothRef = useRef(active && !paused);
  const smoothRafRef = useRef<number | null>(null);
  const lastSmoothTimeRef = useRef(0);
  const lastCamEventTimeRef = useRef(0);
  const joyRawRef = useRef({ x: 0, y: 0 });
  const joyTargetRef = useRef({ x: 0, y: 0 });
  const joySmoothRef = useRef({ x: 0, y: 0 });
  const camMicroGateRef = useRef({ yaw: 0, pitch: 0 });
  const camPendingRef = useRef({ yaw: 0, pitch: 0, zoom: 0 });

  const [inputPreference, setInputPreference] = useState<InputDevicePreference>('auto');
  const [hasTouchCapability, setHasTouchCapability] = useState<boolean>(initialTouch);
  const [activeSource, setActiveSource] = useState<ActiveInputSource>(
    initialTouch ? 'touch' : 'keyboard',
  );
  const [viewport, setViewport] = useState<ViewportMetrics>(() => readViewportMetrics());
  const [isPointerLocked, setIsPointerLocked] = useState(false);

  const stopSmoothingLoop = useCallback(() => {
    if (smoothRafRef.current !== null) {
      cancelAnimationFrame(smoothRafRef.current);
      smoothRafRef.current = null;
    }
    lastSmoothTimeRef.current = 0;
  }, []);

  const ensureSmoothingLoop = useCallback(() => {
    if (smoothRafRef.current !== null || !canSmoothRef.current) return;

    const tick = (now: number) => {
      if (!canSmoothRef.current) {
        smoothRafRef.current = null;
        lastSmoothTimeRef.current = 0;
        return;
      }

      const prevTime = lastSmoothTimeRef.current || now;
      lastSmoothTimeRef.current = now;
      const dt = Math.min(0.05, Math.max(1 / 240, (now - prevTime) / 1000));

      const state = inputRef.current;
      const isAiming = state.aiming;

      // 1. Re-evaluate joystick target with current aim curve + EMA smooth toward target
      const joyTarget = applyJoystickDeadzoneAndCurve(
        joyRawRef.current.x,
        joyRawRef.current.y,
        isAiming,
      );
      joyTargetRef.current.x = joyTarget.x;
      joyTargetRef.current.y = joyTarget.y;

      const joySmooth = joySmoothRef.current;
      const targetMag = Math.hypot(joyTarget.x, joyTarget.y);
      const joyRate =
        targetMag <= 0.001
          ? TOUCH_INPUT_TUNING.joystickReleaseRate
          : isAiming
            ? TOUCH_INPUT_TUNING.joystickAimRiseRate
            : TOUCH_INPUT_TUNING.joystickRiseRate;
      const joyAlpha = 1 - Math.exp(-joyRate * dt);

      joySmooth.x += (joyTarget.x - joySmooth.x) * joyAlpha;
      joySmooth.y += (joyTarget.y - joySmooth.y) * joyAlpha;

      if (targetMag <= 0.001 && Math.hypot(joySmooth.x, joySmooth.y) < 0.012) {
        joySmooth.x = 0;
        joySmooth.y = 0;
      }

      state.touchMoveX = joySmooth.x;
      state.touchMoveY = joySmooth.y;

      // 2. Leaky-integrator EMA smoothing for touch camera look & pinch zoom (conserves total angle)
      const camPending = camPendingRef.current;
      const pendingLookMag = Math.hypot(camPending.yaw, camPending.pitch);
      if (pendingLookMag > 0) {
        const camRate =
          pendingLookMag > 0.06
            ? TOUCH_INPUT_TUNING.cameraFlickSmoothRate
            : isAiming
              ? TOUCH_INPUT_TUNING.cameraAimSmoothRate
              : TOUCH_INPUT_TUNING.cameraSmoothRate;
        const camAlpha = 1 - Math.exp(-camRate * dt);

        const stepYaw =
          Math.abs(camPending.yaw) < 0.00008 ? camPending.yaw : camPending.yaw * camAlpha;
        const stepPitch =
          Math.abs(camPending.pitch) < 0.00008 ? camPending.pitch : camPending.pitch * camAlpha;

        camPending.yaw -= stepYaw;
        camPending.pitch -= stepPitch;
        state.cameraDeltaYaw += stepYaw;
        state.cameraDeltaPitch += stepPitch;
      }

      if (Math.abs(camPending.zoom) > 0) {
        const zoomAlpha = 1 - Math.exp(-TOUCH_INPUT_TUNING.cameraZoomSmoothRate * dt);
        const stepZoom =
          Math.abs(camPending.zoom) < 0.0004 ? camPending.zoom : camPending.zoom * zoomAlpha;
        camPending.zoom -= stepZoom;
        state.cameraZoomDelta += stepZoom;
      }

      // 3. Decay idle micro-jitter residual so static thumb buzz never builds up across pauses
      const gate = camMicroGateRef.current;
      if (now - lastCamEventTimeRef.current > 24 && (gate.yaw !== 0 || gate.pitch !== 0)) {
        const gateDecay = Math.exp(-18 * dt);
        gate.yaw *= gateDecay;
        gate.pitch *= gateDecay;
        if (Math.hypot(gate.yaw, gate.pitch) < 0.00002) {
          gate.yaw = 0;
          gate.pitch = 0;
        }
      }

      const hasMoreWork =
        joyTarget.x !== 0 ||
        joyTarget.y !== 0 ||
        joySmooth.x !== 0 ||
        joySmooth.y !== 0 ||
        camPending.yaw !== 0 ||
        camPending.pitch !== 0 ||
        camPending.zoom !== 0 ||
        gate.yaw !== 0 ||
        gate.pitch !== 0;

      if (hasMoreWork) {
        smoothRafRef.current = requestAnimationFrame(tick);
      } else {
        smoothRafRef.current = null;
        lastSmoothTimeRef.current = 0;
      }
    };

    smoothRafRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    canSmoothRef.current = active && !paused;
    if (!canSmoothRef.current) {
      stopSmoothingLoop();
    }
    return () => {
      stopSmoothingLoop();
    };
  }, [active, paused, stopSmoothingLoop]);

  const syncKeyboardAxes = useCallback(() => {
    const keys = keysRef.current;
    const forward =
      Number(Boolean(keys.KeyW || keys.ArrowUp)) - Number(Boolean(keys.KeyS || keys.ArrowDown));
    const right =
      Number(Boolean(keys.KeyD || keys.ArrowRight)) - Number(Boolean(keys.KeyA || keys.ArrowLeft));
    const sprint = Boolean(keys.ShiftLeft || keys.ShiftRight);

    inputRef.current.kbdMoveX = right;
    inputRef.current.kbdMoveY = forward;
    inputRef.current.kbdSprint = sprint;
  }, []);

  const resetAllInputs = useCallback(() => {
    stopSmoothingLoop();
    joyRawRef.current.x = 0;
    joyRawRef.current.y = 0;
    joyTargetRef.current.x = 0;
    joyTargetRef.current.y = 0;
    joySmoothRef.current.x = 0;
    joySmoothRef.current.y = 0;
    camMicroGateRef.current.yaw = 0;
    camMicroGateRef.current.pitch = 0;
    camPendingRef.current.yaw = 0;
    camPendingRef.current.pitch = 0;
    camPendingRef.current.zoom = 0;

    keysRef.current = {};
    mouseDragRef.current.active = false;
    mouseDragRef.current.moved = false;
    mouseDragRef.current.button = -1;
    mouseDragRef.current.consumedBy3D = false;
    rmbAimRef.current = false;
    toggleAimRef.current = false;
    const state = inputRef.current;
    state.kbdMoveX = 0;
    state.kbdMoveY = 0;
    state.kbdSprint = false;
    state.touchMoveX = 0;
    state.touchMoveY = 0;
    state.touchSprint = false;
    state.jumpQueued = false;
    state.interactQueued = false;
    state.aiming = false;
    state.fireQueued = false;
    state.fireHeld = false;
    state.reloadQueued = false;
    state.dodgeQueued = false;
    state.pointerNormX = 0;
    state.pointerNormY = 0;
    state.pointerActive = false;
    state.cameraDeltaYaw = 0;
    state.cameraDeltaPitch = 0;
    state.cameraZoomDelta = 0;
  }, [stopSmoothingLoop]);

  const noteSourceActivity = useCallback((kind: 'keyboard' | 'touch') => {
    const now = performance.now();
    if (kind === 'keyboard') {
      lastActivityRef.current.kbdTime = now;
    } else {
      lastActivityRef.current.touchTime = now;
      if (!hasTouchRef.current) {
        hasTouchRef.current = true;
        setHasTouchCapability(true);
      }
    }

    const kbdRecent = now - lastActivityRef.current.kbdTime < 4500;
    const touchRecent = now - lastActivityRef.current.touchTime < 4500;
    const nextSource: ActiveInputSource = kbdRecent && touchRecent ? 'hybrid' : kind;
    if (activeSourceRef.current !== nextSource) {
      activeSourceRef.current = nextSource;
      setActiveSource(nextSource);
    }
  }, []);

  const setTouchJoystick = useCallback(
    (x: number, y: number) => {
      joyRawRef.current.x = x;
      joyRawRef.current.y = y;

      const shaped = applyJoystickDeadzoneAndCurve(x, y, inputRef.current.aiming);
      joyTargetRef.current.x = shaped.x;
      joyTargetRef.current.y = shaped.y;

      const targetMag = Math.hypot(shaped.x, shaped.y);
      const smooth = joySmoothRef.current;
      const smoothMag = Math.hypot(smooth.x, smooth.y);

      // Zero-latency initial nudge from rest, and crisp zero-snap when released cleanly
      if (targetMag > 0 && smoothMag === 0) {
        smooth.x = shaped.x * 0.35;
        smooth.y = shaped.y * 0.35;
        inputRef.current.touchMoveX = smooth.x;
        inputRef.current.touchMoveY = smooth.y;
      } else if (x === 0 && y === 0 && smoothMag < 0.03) {
        smooth.x = 0;
        smooth.y = 0;
        inputRef.current.touchMoveX = 0;
        inputRef.current.touchMoveY = 0;
      }

      if (targetMag > 0) {
        noteSourceActivity('touch');
      }

      if (targetMag > 0 || smooth.x !== 0 || smooth.y !== 0) {
        ensureSmoothingLoop();
      }
    },
    [ensureSmoothingLoop, noteSourceActivity],
  );

  const setTouchSprint = useCallback(
    (pressed: boolean) => {
      inputRef.current.touchSprint = pressed;
      if (pressed) {
        noteSourceActivity('touch');
      }
    },
    [noteSourceActivity],
  );

  const triggerJump = useCallback(() => {
    inputRef.current.jumpQueued = true;
  }, []);

  const triggerInteract = useCallback(() => {
    inputRef.current.interactQueued = true;
  }, []);

  const setTouchAiming = useCallback(
    (aiming: boolean) => {
      toggleAimRef.current = aiming;
      inputRef.current.aiming = aiming || rmbAimRef.current;
      noteSourceActivity('touch');
    },
    [noteSourceActivity],
  );

  const triggerFire = useCallback(() => {
    inputRef.current.fireQueued = true;
  }, []);

  const setTouchFireHeld = useCallback(
    (held: boolean) => {
      inputRef.current.fireHeld = held;
      if (held) {
        inputRef.current.fireQueued = true;
        noteSourceActivity('touch');
      }
    },
    [noteSourceActivity],
  );

  const triggerReload = useCallback(() => {
    inputRef.current.reloadQueued = true;
  }, []);

  const triggerDodge = useCallback(() => {
    inputRef.current.dodgeQueued = true;
  }, []);

  const addCameraLook = useCallback(
    (deltaYaw: number, deltaPitch: number) => {
      if (!Number.isFinite(deltaYaw) || !Number.isFinite(deltaPitch)) return;
      lastCamEventTimeRef.current = performance.now();

      // 2D radial micro-gate prevents axis-snapping while filtering capacitive finger tremor
      const gate = camMicroGateRef.current;
      gate.yaw += deltaYaw;
      gate.pitch += deltaPitch;

      const mag = Math.hypot(gate.yaw, gate.pitch);
      const deadzone = TOUCH_INPUT_TUNING.cameraDeadzoneRad;
      if (mag <= deadzone) {
        ensureSmoothingLoop();
        return;
      }

      // Soft-knee extraction + speed-adaptive precision curve (finer aim, crisp 180-deg flick)
      const effectiveMag = mag - deadzone * 0.65;
      const dirYaw = gate.yaw / mag;
      const dirPitch = gate.pitch / mag;
      gate.yaw = 0;
      gate.pitch = 0;

      const speedNorm = Math.min(1, effectiveMag / 0.055);
      const isAiming = inputRef.current.aiming;
      const precisionGain = isAiming
        ? 0.62 + 0.3 * Math.pow(speedNorm, 1.35)
        : 0.8 + 0.4 * Math.pow(speedNorm, 1.2);

      const shapedMag = effectiveMag * precisionGain;
      camPendingRef.current.yaw += dirYaw * shapedMag;
      camPendingRef.current.pitch += dirPitch * shapedMag;
      ensureSmoothingLoop();
    },
    [ensureSmoothingLoop],
  );

  const addCameraZoom = useCallback(
    (deltaZoom: number) => {
      if (!Number.isFinite(deltaZoom)) return;
      if (Math.abs(deltaZoom) < TOUCH_INPUT_TUNING.cameraZoomDeadzone) return;
      const sign = Math.sign(deltaZoom);
      const effectiveZoom = (Math.abs(deltaZoom) - TOUCH_INPUT_TUNING.cameraZoomDeadzone) * sign;
      camPendingRef.current.zoom += effectiveZoom;
      ensureSmoothingLoop();
    },
    [ensureSmoothingLoop],
  );

  // Viewport & orientation tracking + coarse pointer listener
  useEffect(() => {
    const handleViewportUpdate = () => {
      setViewport(readViewportMetrics());
    };

    const media = window.matchMedia?.('(pointer: coarse)');
    const onMediaChange = (event: MediaQueryListEvent) => {
      if (event.matches && !hasTouchRef.current) {
        hasTouchRef.current = true;
        setHasTouchCapability(true);
      }
    };

    window.addEventListener('resize', handleViewportUpdate);
    window.addEventListener('orientationchange', handleViewportUpdate);
    window.visualViewport?.addEventListener('resize', handleViewportUpdate);
    media?.addEventListener?.('change', onMediaChange);

    return () => {
      window.removeEventListener('resize', handleViewportUpdate);
      window.removeEventListener('orientationchange', handleViewportUpdate);
      window.visualViewport?.removeEventListener('resize', handleViewportUpdate);
      media?.removeEventListener?.('change', onMediaChange);
    };
  }, []);

  // Track Pointer Lock safely + release pointer lock automatically whenever paused/menus open
  useEffect(() => {
    const onLockChange = () => {
      const locked = Boolean(document.pointerLockElement);
      if (!locked && isPointerLocked) {
        // Browser consumed Esc to unlock pointer; avoid opening Pause menu right after
        suppressNextEscRef.current = true;
        window.setTimeout(() => {
          suppressNextEscRef.current = false;
        }, 120);
      }
      setIsPointerLocked(locked);
    };

    const onLockError = () => {
      setIsPointerLocked(false);
    };

    document.addEventListener('pointerlockchange', onLockChange);
    document.addEventListener('pointerlockerror', onLockError);
    return () => {
      document.removeEventListener('pointerlockchange', onLockChange);
      document.removeEventListener('pointerlockerror', onLockError);
    };
  }, [isPointerLocked]);

  useEffect(() => {
    if ((!active || paused || !canLookCamera) && document.pointerLockElement) {
      try {
        document.exitPointerLock?.();
      } catch {
        // Ignore sandbox restrictions
      }
    }
  }, [active, paused, canLookCamera]);

  // Prevent browser scroll/overscroll bounce on mobile/tablet while playing (never while paused/coding)
  useEffect(() => {
    if (!active || paused) return;
    const prevOverscroll = document.body.style.overscrollBehavior;
    document.body.style.overscrollBehavior = 'none';
    return () => {
      document.body.style.overscrollBehavior = prevOverscroll;
    };
  }, [active, paused]);

  // Escape pause handler (works anytime in explore mode, paused or active)
  useEffect(() => {
    if (!active) return;

    const onPauseKey = (event: KeyboardEvent) => {
      if (event.code === 'Escape' && !event.repeat) {
        if (suppressNextEscRef.current || document.pointerLockElement) {
          suppressNextEscRef.current = false;
          return;
        }
        event.preventDefault();
        resetAllInputs();
        onTogglePause();
      }
    };

    window.addEventListener('keydown', onPauseKey);
    return () => {
      window.removeEventListener('keydown', onPauseKey);
    };
  }, [active, onTogglePause, resetAllInputs]);

  // Flush stuck inputs immediately whenever paused or deactivated
  useEffect(() => {
    if (!active || paused) {
      resetAllInputs();
    }
  }, [active, paused, resetAllInputs]);

  // Desktop keyboard, mouse orbit/pointer-lock/zoom, and window focus safety
  useEffect(() => {
    if (!active || paused) return;
    const mouseDrag = mouseDragRef.current;

    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement ||
        (event.target instanceof HTMLElement && event.target.isContentEditable)
      ) {
        return;
      }

      if (
        event.code === 'ArrowUp' ||
        event.code === 'ArrowDown' ||
        event.code === 'ArrowLeft' ||
        event.code === 'ArrowRight' ||
        event.code === 'Space'
      ) {
        event.preventDefault();
      }

      keysRef.current[event.code] = true;
      syncKeyboardAxes();

      if (
        [
          'KeyW',
          'KeyA',
          'KeyS',
          'KeyD',
          'ArrowUp',
          'ArrowDown',
          'ArrowLeft',
          'ArrowRight',
          'Space',
          'KeyE',
          'KeyF',
          'KeyR',
          'KeyC',
          'KeyV',
          'KeyL',
          'ControlLeft',
          'ShiftLeft',
          'ShiftRight',
        ].includes(event.code)
      ) {
        noteSourceActivity('keyboard');
      }

      if (event.code === 'Space' && !event.repeat) {
        inputRef.current.jumpQueued = true;
      }

      if (event.code === 'KeyE' && !event.repeat) {
        inputRef.current.interactQueued = true;
      }

      if (event.code === 'KeyF') {
        inputRef.current.fireHeld = true;
        if (!event.repeat) {
          inputRef.current.fireQueued = true;
        }
      }

      if (event.code === 'KeyR' && !event.repeat) {
        inputRef.current.reloadQueued = true;
      }

      if ((event.code === 'KeyC' || event.code === 'ControlLeft') && !event.repeat) {
        inputRef.current.dodgeQueued = true;
      }

      if (event.code === 'KeyV' && !event.repeat) {
        toggleAimRef.current = !toggleAimRef.current;
        inputRef.current.aiming = toggleAimRef.current || rmbAimRef.current;
      }

      // Optional L key toggles seamless Pointer-Lock Mouse Look on laptop/desktop
      if (event.code === 'KeyL' && !event.repeat && canLookCamera) {
        if (document.pointerLockElement) {
          document.exitPointerLock?.();
        } else {
          const canvas = document.querySelector('canvas');
          if (canvas && typeof canvas.requestPointerLock === 'function') {
            try {
              const maybePromise = canvas.requestPointerLock() as unknown as Promise<void> | undefined;
              if (maybePromise && typeof maybePromise.catch === 'function') {
                maybePromise.catch(() => {});
              }
            } catch {
              // Sandbox does not allow pointer lock; drag-look remains active
            }
          }
        }
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      keysRef.current[event.code] = false;
      syncKeyboardAxes();
      if (event.code === 'KeyF') {
        inputRef.current.fireHeld = false;
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'touch') {
        noteSourceActivity('touch');
        inputRef.current.pointerActive = false;
        return;
      }

      noteSourceActivity('keyboard');
      if (!canLookCamera) return;
      const target = event.target as HTMLElement | null;
      if (target && target.closest('button, a, input, [data-hud-control="true"]')) return;

      const consumedBy3D = Boolean((event as PointerEvent & { __tlpConsumed?: boolean }).__tlpConsumed);

      // Right mouse button = Hold Aim + allow smooth mouse movement to look/aim simultaneously
      if (event.button === 2) {
        rmbAimRef.current = true;
        inputRef.current.aiming = true;
        mouseDrag.active = true;
        mouseDrag.button = 2;
        mouseDrag.startX = event.clientX;
        mouseDrag.startY = event.clientY;
        mouseDrag.lastX = event.clientX;
        mouseDrag.lastY = event.clientY;
        mouseDrag.moved = false;
        mouseDrag.consumedBy3D = false;
        return;
      }

      if (event.button !== 0) return;

      // In Pointer Lock mode, LMB fires immediately without dragging
      if (document.pointerLockElement) {
        inputRef.current.fireQueued = true;
        inputRef.current.fireHeld = true;
        return;
      }

      // Otherwise track start coordinates: dragging >= 5px smoothly orbits camera;
      // quick click (< 5px) while aiming fires immediately or on release if not a 3D interaction.
      if (inputRef.current.aiming && !consumedBy3D) {
        inputRef.current.fireQueued = true;
        inputRef.current.fireHeld = true;
      }

      mouseDrag.active = true;
      mouseDrag.button = 0;
      mouseDrag.startX = event.clientX;
      mouseDrag.startY = event.clientY;
      mouseDrag.lastX = event.clientX;
      mouseDrag.lastY = event.clientY;
      mouseDrag.moved = false;
      mouseDrag.consumedBy3D = consumedBy3D;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || !canLookCamera) return;

      // Pointer Lock gives silky-smooth raw delta without needing to hold a mouse button
      if (document.pointerLockElement) {
        const dx = Math.max(-90, Math.min(90, event.movementX || 0));
        const dy = Math.max(-90, Math.min(90, event.movementY || 0));
        inputRef.current.cameraDeltaYaw -= dx * 0.0042;
        inputRef.current.cameraDeltaPitch += dy * 0.0034;
        inputRef.current.pointerActive = false;
        return;
      }

      const target = event.target as HTMLElement | null;
      const overHud = Boolean(
        target && target.closest('button, a, input, [data-hud-control="true"]'),
      );

      if (overHud && !mouseDrag.active) {
        inputRef.current.pointerActive = false;
      } else {
        const vw = Math.max(1, window.innerWidth);
        const vh = Math.max(1, window.innerHeight);
        inputRef.current.pointerNormX = Math.max(-1, Math.min(1, (event.clientX / vw - 0.5) * 2));
        inputRef.current.pointerNormY = Math.max(-1, Math.min(1, (event.clientY / vh - 0.5) * 2));
        inputRef.current.pointerActive = true;
      }

      if (!mouseDrag.active) return;

      const totalDrag = Math.hypot(
        event.clientX - mouseDrag.startX,
        event.clientY - mouseDrag.startY,
      );
      if (totalDrag >= 4) {
        mouseDrag.moved = true;
      }

      const dx = Math.max(-60, Math.min(60, event.clientX - mouseDrag.lastX));
      const dy = Math.max(-60, Math.min(60, event.clientY - mouseDrag.lastY));
      mouseDrag.lastX = event.clientX;
      mouseDrag.lastY = event.clientY;

      inputRef.current.cameraDeltaYaw -= dx * 0.0052;
      inputRef.current.cameraDeltaPitch += dy * 0.0042;
    };

    const onPointerUp = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') {
        const consumedBy3D =
          mouseDrag.consumedBy3D ||
          Boolean((event as PointerEvent & { __tlpConsumed?: boolean }).__tlpConsumed);

        if (event.button === 2) {
          rmbAimRef.current = false;
          inputRef.current.aiming = toggleAimRef.current;
          if (mouseDrag.button === 2) {
            mouseDrag.active = false;
          }
        }
        if (event.button === 0) {
          // Quick Left-Click (< 4px drag, not clicking 3D interactable/HUD) fires Pulse Carbine directly!
          if (
            mouseDrag.active &&
            mouseDrag.button === 0 &&
            !mouseDrag.moved &&
            !consumedBy3D &&
            !inputRef.current.aiming &&
            !document.pointerLockElement
          ) {
            const target = event.target as HTMLElement | null;
            if (!target || !target.closest('button, a, input, [data-hud-control="true"]')) {
              inputRef.current.fireQueued = true;
            }
          }
          if (mouseDrag.button === 0 || !rmbAimRef.current) {
            mouseDrag.active = false;
          }
          if (!keysRef.current.KeyF) {
            inputRef.current.fireHeld = false;
          }
        }
      }
    };

    const onContextMenu = (event: MouseEvent) => {
      if (!canLookCamera) return;
      const target = event.target as HTMLElement | null;
      if (target && target.closest('button, a, input, [data-hud-control="true"]')) return;
      event.preventDefault();
    };

    const onMouseLeave = () => {
      inputRef.current.pointerActive = false;
      mouseDrag.active = false;
      rmbAimRef.current = false;
      inputRef.current.aiming = toggleAimRef.current;
      inputRef.current.fireHeld = false;
    };

    const onWheel = (event: WheelEvent) => {
      if (!canLookCamera) return;
      // Trackpad two-finger horizontal swipe rotates camera yaw smoothly; vertical wheel zooms
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY) * 1.2) {
        const clampedX = Math.max(-80, Math.min(80, event.deltaX));
        inputRef.current.cameraDeltaYaw -= clampedX * 0.0032;
        return;
      }
      const clampedY = Math.max(-120, Math.min(120, event.deltaY));
      inputRef.current.cameraZoomDelta += clampedY * 0.0045;
    };

    const onBlurOrHidden = () => {
      resetAllInputs();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('contextmenu', onContextMenu);
    document.addEventListener('mouseleave', onMouseLeave);
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('blur', onBlurOrHidden);
    document.addEventListener('visibilitychange', onBlurOrHidden);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('contextmenu', onContextMenu);
      document.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('blur', onBlurOrHidden);
      document.removeEventListener('visibilitychange', onBlurOrHidden);
      mouseDrag.active = false;
      resetAllInputs();
    };
  }, [active, paused, canLookCamera, syncKeyboardAxes, resetAllInputs, noteSourceActivity]);

  const hasFinePointer =
    typeof window !== 'undefined' && (window.matchMedia?.('(pointer: fine)').matches ?? true);
  const showTouchControls =
    inputPreference === 'touch' ||
    (inputPreference === 'auto' &&
      (activeSource === 'touch' || (hasTouchCapability && !hasFinePointer)));

  return {
    inputRef,
    inputPreference,
    setInputPreference,
    hasTouchCapability,
    showTouchControls,
    activeSource,
    viewport,
    isPointerLocked,
    setTouchJoystick,
    setTouchSprint,
    triggerJump,
    triggerInteract,
    setTouchAiming,
    triggerFire,
    setTouchFireHeld,
    triggerReload,
    triggerDodge,
    addCameraLook,
    addCameraZoom,
    resetAllInputs,
  };
}
