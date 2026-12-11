export type Vec3 = readonly [number, number, number];

/** The two exploration modes that coexist in The Everdream. */
export type ExperienceMode = "cinematic" | "free-roam";

/**
 * Exploration phase, including the two transition states. Exactly one
 * system owns the camera in every phase; transitions are owned by the
 * camera rig itself.
 */
export type ExplorationPhase =
  | "cinematic"
  | "entering-free-roam"
  | "free-roam"
  | "returning-to-cinematic";

export type LocationId =
  | "the-awakening"
  | "the-origin"
  | "the-atelier"
  | "the-mindscape"
  | "the-beyond";

export interface CameraPreset {
  position: Vec3;
  lookAt: Vec3;
  fov: number;
}

export interface WorldLocation {
  id: LocationId;
  index: number;
  title: string;
  purpose: string;
  /** Only The Awakening is in scope for the first milestone. */
  status: "active" | "planned";
  camera: CameraPreset;
}

/** Rendering quality tiers; resolved once at startup, adjustable later. */
export type QualityTier = "low" | "medium" | "high";

export interface QualitySettings {
  tier: QualityTier;
  /** Device-pixel-ratio range handed to the R3F canvas. */
  dpr: readonly [number, number];
  shadows: boolean;
  cloudPuffs: number;
  sparkles: number;
}
