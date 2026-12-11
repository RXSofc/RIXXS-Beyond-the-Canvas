"use client";

import gsap from "gsap";
import { explorationStore } from "@/state/exploration-store";

/**
 * GSAP-smoothed cinematic scroll. Input nudges the target; GSAP eases
 * a proxy toward it with controlled acceleration/deceleration, and
 * the camera rig reads the smoothed value each frame. No React state
 * is touched by scrolling.
 */
const proxy = { value: 0 };

export function nudgeScroll(delta: number) {
  const target = Math.min(
    1,
    Math.max(0, explorationStore.scrollTarget + delta),
  );
  explorationStore.scrollTarget = target;
  gsap.to(proxy, {
    value: target,
    duration: 1.15,
    ease: "power3.out",
    overwrite: true,
    onUpdate: () => {
      explorationStore.scrollSmoothed = proxy.value;
    },
  });
}

/** Instantly synchronise scroll to a progress (returning from Free Roam). */
export function syncScroll(progress: number) {
  gsap.killTweensOf(proxy);
  const clamped = Math.min(1, Math.max(0, progress));
  proxy.value = clamped;
  explorationStore.scrollTarget = clamped;
  explorationStore.scrollSmoothed = clamped;
}

/** Smoothly journey scroll to a progress (e.g. back to The Awakening). */
export function scrollToProgress(progress: number, duration = 2.4) {
  const target = Math.min(1, Math.max(0, progress));
  explorationStore.scrollTarget = target;
  gsap.to(proxy, {
    value: target,
    duration,
    ease: "power2.inOut",
    overwrite: true,
    onUpdate: () => {
      explorationStore.scrollSmoothed = proxy.value;
    },
  });
}
