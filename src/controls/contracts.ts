import type { Vec3 } from "@/types/experience";

/**
 * Control contracts, defined in the foundation phase so Cinematic Mode
 * and Free Roam Mode can be implemented independently later and hand
 * control to each other through the camera rig — never directly.
 */

export interface CinematicControls {
  /** Scroll position mapped to 0..1 across the whole journey. */
  progress: number;
  /** Smoothed progress actually driving the camera. */
  smoothedProgress: number;
}

export interface FreeRoamInput {
  /** Normalised movement intent: x = strafe, z = forward. */
  move: readonly [number, number];
  /** Pointer/touch look delta in radians. */
  lookDelta: readonly [number, number];
  source: "keyboard-mouse" | "touch-joystick";
}

export interface PlayerPose {
  position: Vec3;
  yaw: number;
  pitch: number;
}
