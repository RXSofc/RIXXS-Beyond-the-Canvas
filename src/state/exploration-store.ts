/**
 * Mutable exploration store — the high-frequency half of exploration
 * state. Scroll progress, input, and the free-roam pose change every
 * frame, so they live outside React; the context only carries the
 * low-frequency facts UI needs (phase, progress readout, discoveries).
 * One singleton, written by input handlers, read by the camera rig.
 */
export interface FreeRoamPose {
  position: { x: number; y: number; z: number };
  yaw: number;
  pitch: number;
  velocity: { x: number; y: number; z: number };
}

export const explorationStore = {
  /** Cinematic scroll: target set by input, smoothed by GSAP. */
  scrollTarget: 0,
  scrollSmoothed: 0,

  /** Free-roam pose, initialised from the cinematic camera on entry. */
  pose: {
    position: { x: 8.5, y: 4.8, z: 20.5 },
    yaw: 0.4,
    pitch: -0.08,
    velocity: { x: 0, y: 0, z: 0 },
  } as FreeRoamPose,

  /** Currently held keys (KeyboardEvent.code). */
  keys: new Set<string>(),
  /** Virtual joystick vector: x = strafe, y = forward, each -1..1. */
  joystick: { x: 0, y: 0 },
  /** Accumulated look delta in radians, consumed by the rig each frame. */
  lookDelta: { x: 0, y: 0 },
  pointerLocked: false,
  /** When set, returning to cinematic targets this progress instead of nearest. */
  returnProgress: null as number | null,
};

export function clearInput() {
  explorationStore.keys.clear();
  explorationStore.joystick.x = 0;
  explorationStore.joystick.y = 0;
  explorationStore.lookDelta.x = 0;
  explorationStore.lookDelta.y = 0;
}
