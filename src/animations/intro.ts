"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";

/**
 * GSAP entrance for the UI overlay: title lines rise like a curtain
 * lifting. Respects prefers-reduced-motion. Scroll-driven cinematic
 * timelines will live beside this file in the next phase.
 */
export function useIntroAnimation(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const context = gsap.context(() => {
      gsap.fromTo(
        "[data-intro]",
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 1.15,
          ease: "power3.out",
          stagger: 0.12,
          delay: 0.25,
        },
      );
    }, root);

    return () => context.revert();
  }, [rootRef]);
}
