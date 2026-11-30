import { type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from 'react';
import { ArrowUp, Crosshair, Flame, RefreshCw, ScanLine, Shield, Zap } from 'lucide-react';
import type { ViewportMetrics } from '../../hooks/useCrossDeviceInput';

interface TouchControlsOverlayProps {
  canLookCamera: boolean;
  viewport: ViewportMetrics;
  weaponUnlocked?: boolean;
  needsReload?: boolean;
  isAiming?: boolean;
  onJoystickMove: (x: number, y: number) => void;
  onSprintChange: (pressed: boolean) => void;
  onJump: () => void;
  onInteract: () => void;
  onAimToggle?: (aiming: boolean) => void;
  onFireHeldChange?: (held: boolean) => void;
  onReload?: () => void;
  onDodge?: () => void;
  onCameraLook: (deltaYaw: number, deltaPitch: number) => void;
  onCameraZoom: (deltaZoom: number) => void;
}

export function TouchControlsOverlay({
  canLookCamera,
  viewport,
  weaponUnlocked = false,
  needsReload = false,
  isAiming = false,
  onJoystickMove,
  onSprintChange,
  onJump,
  onInteract,
  onAimToggle,
  onFireHeldChange,
  onReload,
  onDodge,
  onCameraLook,
  onCameraZoom,
}: TouchControlsOverlayProps) {
  const padRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const joyPointerIdRef = useRef<number | null>(null);
  const sprintPointerIdRef = useRef<number | null>(null);
  const cameraPointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchDistRef = useRef<number | null>(null);

  const [joyActive, setJoyActive] = useState(false);
  const [sprintActive, setSprintActive] = useState(false);
  const [jumpPressed, setJumpPressed] = useState(false);
  const [interactPressed, setInteractPressed] = useState(false);
  const [firePressed, setFirePressed] = useState(false);
  const [dodgePressed, setDodgePressed] = useState(false);

  const compactLandscape = viewport.isCompactHeight && viewport.isLandscape;
  const padSize = compactLandscape ? 114 : viewport.isTablet ? 148 : 126;
  const maxRadius = padSize * 0.37;
  const knobSize = compactLandscape ? 46 : viewport.isTablet ? 56 : 50;

  // Flush touch state cleanly if overlay unmounts (e.g., orientation switch, pause, or mode change)
  useEffect(() => {
    const camPointers = cameraPointersRef.current;
    return () => {
      joyPointerIdRef.current = null;
      sprintPointerIdRef.current = null;
      camPointers.clear();
      pinchDistRef.current = null;
      onJoystickMove(0, 0);
      onSprintChange(false);
      onFireHeldChange?.(false);
    };
  }, [onJoystickMove, onSprintChange, onFireHeldChange]);

  const updateJoystickFromPointer = (clientX: number, clientY: number) => {
    const pad = padRef.current;
    if (!pad) return;
    const rect = pad.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const rawDx = clientX - centerX;
    const rawDy = clientY - centerY;
    const dist = Math.hypot(rawDx, rawDy);
    const clampedDist = Math.min(dist, maxRadius);
    const angle = Math.atan2(rawDy, rawDx);

    const clampedX = Math.cos(angle) * clampedDist;
    const clampedY = Math.sin(angle) * clampedDist;
    if (knobRef.current) {
      knobRef.current.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0)`;
    }

    // Pass normalized clamped stick vector directly; useCrossDeviceInput applies
    // authoritative radial deadzone, aim precision curve, and EMA smoothing.
    const outX = clampedX / maxRadius;
    const outY = -clampedY / maxRadius; // Screen up -> forward (+Y)
    onJoystickMove(outX, outY);
  };

  const releaseJoystick = () => {
    joyPointerIdRef.current = null;
    setJoyActive(false);
    if (knobRef.current) {
      knobRef.current.style.transform = 'translate3d(0px, 0px, 0)';
    }
    onJoystickMove(0, 0);
  };

  const handleJoyDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.stopPropagation();
    if (joyPointerIdRef.current !== null) return;
    joyPointerIdRef.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    setJoyActive(true);
    updateJoystickFromPointer(event.clientX, event.clientY);
  };

  const handleJoyMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.stopPropagation();
    if (joyPointerIdRef.current !== event.pointerId) return;
    updateJoystickFromPointer(event.clientX, event.clientY);
  };

  const handleJoyEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.stopPropagation();
    if (joyPointerIdRef.current !== event.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    releaseJoystick();
  };

  // Camera drag & two-finger pinch zoom on open viewport area
  const handleCamDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!canLookCamera || event.pointerType === 'mouse') return;
    event.currentTarget.setPointerCapture(event.pointerId);
    cameraPointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (cameraPointersRef.current.size === 2) {
      const pts = Array.from(cameraPointersRef.current.values());
      pinchDistRef.current = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    }
  };

  const handleCamMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!canLookCamera || event.pointerType === 'mouse') return;
    const prev = cameraPointersRef.current.get(event.pointerId);
    if (!prev) return;

    const dx = Math.max(-65, Math.min(65, event.clientX - prev.x));
    const dy = Math.max(-65, Math.min(65, event.clientY - prev.y));
    cameraPointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (cameraPointersRef.current.size === 1) {
      onCameraLook(-dx * 0.0058, dy * 0.0044);
    } else if (cameraPointersRef.current.size === 2) {
      const pts = Array.from(cameraPointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (pinchDistRef.current !== null) {
        onCameraZoom((pinchDistRef.current - dist) * 0.025);
      }
      pinchDistRef.current = dist;
    }
  };

  const handleCamEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse') return;
    cameraPointersRef.current.delete(event.pointerId);
    if (cameraPointersRef.current.size < 2) {
      pinchDistRef.current = null;
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleSprintDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (sprintPointerIdRef.current !== null) return;
    sprintPointerIdRef.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    setSprintActive(true);
    onSprintChange(true);
  };

  const handleSprintEnd = (event: ReactPointerEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (sprintPointerIdRef.current !== event.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    sprintPointerIdRef.current = null;
    setSprintActive(false);
    onSprintChange(false);
  };

  const btnSizeClass = compactLandscape
    ? 'h-[50px] w-[50px]'
    : viewport.isTablet
      ? 'h-[62px] w-[62px]'
      : 'h-[56px] w-[56px]';

  const primaryActionSizeClass = compactLandscape
    ? 'h-[56px] w-[56px]'
    : viewport.isTablet
      ? 'h-[68px] w-[68px]'
      : 'h-[62px] w-[62px]';

  return (
    <>
      {/* Open-viewport touch camera drag & pinch surface (only intercepts touch; mouse goes straight through) */}
      {canLookCamera && (
        <div
          aria-label="Camera touch look area"
          data-hud-control="true"
          onPointerDown={handleCamDown}
          onPointerMove={handleCamMove}
          onPointerUp={handleCamEnd}
          onPointerCancel={handleCamEnd}
          onLostPointerCapture={handleCamEnd}
          className="gameplay-touch-lock fixed inset-0 z-10 pointer-events-auto"
        />
      )}

      {/* Left Thumb Virtual Joystick */}
      <div
        data-hud-control="true"
        className="gameplay-touch-lock pointer-events-auto fixed z-20"
        style={{
          left: 'max(1.1rem, env(safe-area-inset-left))',
          bottom: compactLandscape
            ? 'max(0.9rem, env(safe-area-inset-bottom))'
            : 'max(1.4rem, env(safe-area-inset-bottom))',
        }}
      >
        <div
          ref={padRef}
          role="application"
          aria-label="Movement virtual joystick"
          onPointerDown={handleJoyDown}
          onPointerMove={handleJoyMove}
          onPointerUp={handleJoyEnd}
          onPointerCancel={handleJoyEnd}
          onLostPointerCapture={handleJoyEnd}
          style={{ width: padSize, height: padSize }}
          className={`relative flex items-center justify-center rounded-full border transition-colors ${
            joyActive ? 'border-[#EA7338] bg-[#0A0C10]/80' : 'border-[#2E3642] bg-[#0A0C10]/65'
          }`}
        >
          {/* Outer sprint threshold ring */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 rounded-full border border-dashed border-[#384252]"
          />
          {/* Crosshair ticks */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-3/4 w-px bg-[#282E38]/70"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-px w-3/4 bg-[#282E38]/70"
          />

          {/* Movable thumb stick (GPU transform updated directly without React re-renders) */}
          <div
            ref={knobRef}
            aria-hidden="true"
            style={{
              width: knobSize,
              height: knobSize,
              transform: 'translate3d(0px, 0px, 0)',
              willChange: 'transform',
            }}
            className={`pointer-events-none flex items-center justify-center rounded-full border shadow-lg transition-colors ${
              joyActive ? 'border-[#EA7338] bg-[#D95D24]/90' : 'border-[#9CA5B4]/60 bg-[#1B2029]/95'
            }`}
          >
            <div className="h-2.5 w-2.5 rounded-full bg-[#DCE2EC]" />
          </div>
        </div>
        <div className="mt-1.5 text-center font-mono-tech text-[10px] tracking-[0.14em] text-[#9CA5B4]">
          MOVE
        </div>
      </div>

      {/* Right Thumb Action & Progressive Combat Cluster */}
      <div
        data-hud-control="true"
        className="gameplay-touch-lock pointer-events-auto fixed z-20 flex flex-col items-end gap-2.5"
        style={{
          right: 'max(1.0rem, env(safe-area-inset-right))',
          bottom: compactLandscape
            ? 'max(0.8rem, env(safe-area-inset-bottom))'
            : 'max(1.3rem, env(safe-area-inset-bottom))',
        }}
      >
        {/* Combat Utility Row (only once Pulse Carbine unlocks) */}
        {weaponUnlocked && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Aim"
              aria-pressed={isAiming}
              onPointerDown={(event) => {
                event.stopPropagation();
                onAimToggle?.(!isAiming);
              }}
              className={`h-[40px] px-2.5 flex items-center justify-center gap-1 rounded-full border transition-transform active:scale-95 ${
                isAiming
                  ? 'border-[#EA7338] bg-[#EA7338] text-[#07080A]'
                  : 'border-[#323B48] bg-[#0A0C10]/85 text-[#DCE2EC]'
              }`}
            >
              <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="font-mono-tech text-[9px] font-semibold tracking-wider">AIM</span>
            </button>

            {needsReload && (
              <button
                type="button"
                aria-label="Reload Weapon"
                onPointerDown={(event) => {
                  event.stopPropagation();
                  onReload?.();
                }}
                className="h-[40px] px-2.5 flex items-center justify-center gap-1 rounded-full border border-[#323B48] bg-[#0A0C10]/85 text-[#DCE2EC] transition-transform active:scale-95"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="font-mono-tech text-[9px] font-semibold tracking-wider">RLD</span>
              </button>
            )}

            <button
              type="button"
              aria-label="Dodge Roll"
              onPointerDown={(event) => {
                event.stopPropagation();
                setDodgePressed(true);
                onDodge?.();
              }}
              onPointerUp={(event) => {
                event.stopPropagation();
                setDodgePressed(false);
              }}
              onPointerCancel={() => setDodgePressed(false)}
              onPointerLeave={() => setDodgePressed(false)}
              className={`h-[40px] px-2.5 flex items-center justify-center gap-1 rounded-full border transition-transform active:scale-95 ${
                dodgePressed
                  ? 'border-[#7FE0D6] bg-[#7FE0D6] text-[#07080A]'
                  : 'border-[#323B48] bg-[#0A0C10]/85 text-[#DCE2EC]'
              }`}
            >
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="font-mono-tech text-[9px] font-semibold tracking-wider">DODGE</span>
            </button>
          </div>
        )}

        {/* Middle Row: Interact + Jump */}
        <div className="flex items-end gap-2.5">
          <button
            type="button"
            aria-label="Interact"
            onPointerDown={(event) => {
              event.stopPropagation();
              setInteractPressed(true);
              onInteract();
            }}
            onPointerUp={(event) => {
              event.stopPropagation();
              setInteractPressed(false);
            }}
            onPointerCancel={() => setInteractPressed(false)}
            onPointerLeave={() => setInteractPressed(false)}
            className={`${btnSizeClass} flex flex-col items-center justify-center gap-0.5 rounded-full border transition-transform active:scale-95 ${
              interactPressed
                ? 'border-[#EA7338] bg-[#D95D24] text-[#07080A]'
                : 'border-[#323B48] bg-[#0A0C10]/80 text-[#DCE2EC]'
            }`}
          >
            <ScanLine className="h-4 w-4" aria-hidden="true" />
            <span className="font-mono-tech text-[9px] font-semibold tracking-wider">USE</span>
          </button>

          <button
            type="button"
            aria-label="Jump"
            onPointerDown={(event) => {
              event.stopPropagation();
              setJumpPressed(true);
              onJump();
            }}
            onPointerUp={(event) => {
              event.stopPropagation();
              setJumpPressed(false);
            }}
            onPointerCancel={() => setJumpPressed(false)}
            onPointerLeave={() => setJumpPressed(false)}
            className={`${btnSizeClass} flex flex-col items-center justify-center gap-0.5 rounded-full border transition-transform active:scale-95 ${
              jumpPressed
                ? 'border-[#EA7338] bg-[#D95D24] text-[#07080A]'
                : 'border-[#323B48] bg-[#0A0C10]/80 text-[#DCE2EC]'
            }`}
          >
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
            <span className="font-mono-tech text-[9px] font-semibold tracking-wider">JUMP</span>
          </button>
        </div>

        {/* Lower Primary Thumb Anchor: Fire (if unlocked) + Sprint/Action */}
        <div className="flex items-center gap-2.5">
          {weaponUnlocked && (
            <button
              type="button"
              aria-label="Fire Pulse Carbine"
              onPointerDown={(event) => {
                event.stopPropagation();
                setFirePressed(true);
                onFireHeldChange?.(true);
              }}
              onPointerUp={(event) => {
                event.stopPropagation();
                setFirePressed(false);
                onFireHeldChange?.(false);
              }}
              onPointerCancel={() => {
                setFirePressed(false);
                onFireHeldChange?.(false);
              }}
              onPointerLeave={() => {
                setFirePressed(false);
                onFireHeldChange?.(false);
              }}
              className={`${primaryActionSizeClass} flex flex-col items-center justify-center gap-0.5 rounded-full border transition-transform active:scale-95 ${
                firePressed
                  ? 'border-[#FFB070] bg-[#EA7338] text-[#07080A]'
                  : 'border-[#EA7338] bg-[#1D120D]/90 text-[#F4F6F9]'
              }`}
            >
              <Flame className="h-5 w-5 text-[#EA7338]" aria-hidden="true" />
              <span className="font-mono-tech text-[9px] font-bold tracking-wider">FIRE</span>
            </button>
          )}

          <button
            type="button"
            aria-label="Action and Sprint"
            aria-pressed={sprintActive}
            onPointerDown={handleSprintDown}
            onPointerUp={handleSprintEnd}
            onPointerCancel={handleSprintEnd}
            onLostPointerCapture={handleSprintEnd}
            className={`${btnSizeClass} flex flex-col items-center justify-center gap-0.5 rounded-full border transition-transform active:scale-95 ${
              sprintActive
                ? 'border-[#F28C54] bg-[#D95D24] text-[#07080A]'
                : 'border-[#323B48] bg-[#14181F]/90 text-[#DCE2EC]'
            }`}
          >
            <Zap className="h-4 w-4" aria-hidden="true" />
            <span className="font-mono-tech text-[9px] font-semibold tracking-wider">RUN</span>
          </button>
        </div>
      </div>
    </>
  );
}
