"use client";

import { explorationStore } from "@/state/exploration-store";

/**
 * Cinematic scroll state. Input only moves the TARGET; the camera rig
 * integrates the smoothed value toward it every frame with
 * frame-rate-independent damping. (The previous GSAP tween-per-notch
 * restarted its ease on every wheel event, which made the journey
 * feel like it oscillated in place instead of travelling.)
 */
export function nudgeScroll(delta: number) {
  explorationStore.scrollTarget = Math.min(
    1,
    Math.max(0, explorationStore.scrollTarget + delta),
  );
}

/** Instantly synchronise scroll to a progress (returning from Free Roam). */
export function syncScroll(progress: number) {
  const clamped = Math.min(1, Math.max(0, progress));
  explorationStore.scrollTarget = clamped;
  explorationStore.scrollSmoothed = clamped;
}

/** Journey scroll to a progress; rig damping provides the easing. */
export function scrollToProgress(progress: number) {
  explorationStore.scrollTarget = Math.min(1, Math.max(0, progress));
}
