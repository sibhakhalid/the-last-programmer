export type CharacterAnimState =
  'idle' | 'walk' | 'run' | 'turn' | 'jump' | 'interact' | 'aim' | 'shoot' | 'dodge';

export type WorldControlMode = 'play' | 'freecam';

export type InputDevicePreference = 'auto' | 'desktop' | 'touch';

export type ActiveInputSource = 'keyboard' | 'touch' | 'hybrid';

export interface PlayerStateSnapshot {
  animState: CharacterAnimState;
  speed: number;
  grounded: boolean;
  atBoundary: boolean;
  posX: number;
  posZ: number;
  yaw: number;
  cameraYaw: number;
  energy: number;
  health: number;
  isAiming: boolean;
  isDodging: boolean;
}

export interface CrossDeviceInputState {
  // Desktop keyboard axis (-1..1)
  kbdMoveX: number;
  kbdMoveY: number;
  kbdSprint: boolean;
  // Touch virtual joystick axis (-1..1)
  touchMoveX: number;
  touchMoveY: number;
  touchSprint: boolean;
  // Edge-triggered actions shared across desktop & touch
  jumpQueued: boolean;
  interactQueued: boolean;
  // Combat actions shared across desktop & touch
  aiming: boolean;
  fireQueued: boolean;
  fireHeld: boolean;
  reloadQueued: boolean;
  dodgeQueued: boolean;
  // Smooth cursor-guided look on desktop (-1..1 normalized from screen center)
  pointerNormX: number;
  pointerNormY: number;
  pointerActive: boolean;
  // Accumulated drag/touch camera deltas consumed each frame
  cameraDeltaYaw: number;
  cameraDeltaPitch: number;
  cameraZoomDelta: number;
}
