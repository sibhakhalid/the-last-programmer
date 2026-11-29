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
  const touchPoints = navigator.maxTouchPoints > 0;
  const touchEvent = 'ontouchstart' in window;
  return coarse || touchPoints || touchEvent;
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
  const mouseDragRef = useRef({ active: false, lastX: 0, lastY: 0 });
  const lastActivityRef = useRef({ kbdTime: 0, touchTime: 0 });

  const [inputPreference, setInputPreference] = useState<InputDevicePreference>('auto');
  const [hasTouchCapability, setHasTouchCapability] = useState<boolean>(() =>
    detectTouchCapability(),
  );
  const [activeSource, setActiveSource] = useState<ActiveInputSource>(() =>
    detectTouchCapability() ? 'touch' : 'keyboard',
  );
  const [viewport, setViewport] = useState<ViewportMetrics>(() => readViewportMetrics());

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

  const rmbAimRef = useRef(false);
  const toggleAimRef = useRef(false);

  const resetAllInputs = useCallback(() => {
    keysRef.current = {};
    mouseDragRef.current.active = false;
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
  }, []);

  const noteSourceActivity = useCallback((kind: 'keyboard' | 'touch') => {
    const now = performance.now();
    if (kind === 'keyboard') {
      lastActivityRef.current.kbdTime = now;
    } else {
      lastActivityRef.current.touchTime = now;
      setHasTouchCapability(true);
    }

    const kbdRecent = now - lastActivityRef.current.kbdTime < 4500;
    const touchRecent = now - lastActivityRef.current.touchTime < 4500;
    setActiveSource(kbdRecent && touchRecent ? 'hybrid' : kind);
  }, []);

  const setTouchJoystick = useCallback(
    (x: number, y: number) => {
      inputRef.current.touchMoveX = x;
      inputRef.current.touchMoveY = y;
      if (Math.abs(x) > 0.05 || Math.abs(y) > 0.05) {
        noteSourceActivity('touch');
      }
    },
    [noteSourceActivity],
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

  const addCameraLook = useCallback((deltaYaw: number, deltaPitch: number) => {
    inputRef.current.cameraDeltaYaw += deltaYaw;
    inputRef.current.cameraDeltaPitch += deltaPitch;
  }, []);

  const addCameraZoom = useCallback((deltaZoom: number) => {
    inputRef.current.cameraZoomDelta += deltaZoom;
  }, []);

  // Viewport & orientation tracking + coarse pointer listener
  useEffect(() => {
    const handleViewportUpdate = () => {
      setViewport(readViewportMetrics());
      resetAllInputs();
    };

    const media = window.matchMedia?.('(pointer: coarse)');
    const onMediaChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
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
  }, [resetAllInputs]);

  // Prevent browser scroll/overscroll bounce on mobile/tablet while playing
  useEffect(() => {
    if (!active) return;
    const prevOverscroll = document.body.style.overscrollBehavior;
    document.body.style.overscrollBehavior = 'none';
    return () => {
      document.body.style.overscrollBehavior = prevOverscroll;
    };
  }, [active]);

  // Escape pause handler (works anytime in explore mode, paused or active)
  useEffect(() => {
    if (!active) return;

    const onPauseKey = (event: KeyboardEvent) => {
      if (event.code === 'Escape' && !event.repeat) {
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

  // Desktop keyboard, mouse orbit/zoom, and window focus safety
  useEffect(() => {
    if (!active || paused) return;
    const mouseDrag = mouseDragRef.current;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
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

      // Right mouse button = Hold Over-Shoulder Aim
      if (event.button === 2) {
        rmbAimRef.current = true;
        inputRef.current.aiming = true;
        return;
      }

      if (event.button !== 0) return;

      // Left-Click while Aiming = Fire Pulse Carbine; otherwise drag-orbit camera
      if (inputRef.current.aiming) {
        inputRef.current.fireQueued = true;
        inputRef.current.fireHeld = true;
        return;
      }

      mouseDrag.active = true;
      mouseDrag.lastX = event.clientX;
      mouseDrag.lastY = event.clientY;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || !canLookCamera) return;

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
      const dx = event.clientX - mouseDrag.lastX;
      const dy = event.clientY - mouseDrag.lastY;
      mouseDrag.lastX = event.clientX;
      mouseDrag.lastY = event.clientY;

      inputRef.current.cameraDeltaYaw -= dx * 0.0058;
      inputRef.current.cameraDeltaPitch += dy * 0.0046;
    };

    const onPointerUp = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') {
        if (event.button === 2) {
          rmbAimRef.current = false;
          inputRef.current.aiming = toggleAimRef.current;
        }
        if (event.button === 0) {
          mouseDrag.active = false;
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
      inputRef.current.cameraZoomDelta += event.deltaY * 0.005;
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

  const showTouchControls =
    inputPreference === 'touch' || (inputPreference === 'auto' && hasTouchCapability);

  return {
    inputRef,
    inputPreference,
    setInputPreference,
    hasTouchCapability,
    showTouchControls,
    activeSource,
    viewport,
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
