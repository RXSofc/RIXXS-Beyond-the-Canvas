"use client";

import { useEffect, useRef } from "react";
import { nudgeScroll } from "@/controls/cinematic-scroll";
import { useExperience } from "@/state/experience-context";
import { clearInput, explorationStore } from "@/state/exploration-store";

const LOOK_SENSITIVITY = 0.0021;
const TOUCH_LOOK_SENSITIVITY = 0.0042;

/**
 * All DOM input for both modes, in one place with full cleanup:
 *  cinematic  wheel / trackpad / touch-swipe / page keys -> GSAP scroll
 *  free-roam  WASD + arrows + Shift + Space/C, pointer-lock mouse look
 *             (drag fallback), touch-drag look, E to inspect, ESC exits
 * Handlers check the phase so the two systems never fight.
 */
export function ExplorationInput() {
  const {
    phase,
    inspectActive,
    closeInspection,
    requestCinematic,
    setPointerLocked,
  } = useExperience();
  const phaseRef = useRef(phase);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    const store = explorationStore;
    const isUiTarget = (target: EventTarget | null) =>
      target instanceof Element && target.closest("[data-ui]") !== null;

    // ---- Cinematic scroll input ----
    const onWheel = (event: WheelEvent) => {
      if (phaseRef.current !== "cinematic" || isUiTarget(event.target)) return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 33 : 1; // lines -> pixels
      const pinch = event.ctrlKey ? 3.2 : 1; // trackpad pinch-zoom gesture
      nudgeScroll(event.deltaY * unit * pinch * 0.0002);
    };

    // ---- Keyboard ----
    const onKeyDown = (event: KeyboardEvent) => {
      const currentPhase = phaseRef.current;
      if (
        ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(
          event.code,
        )
      ) {
        event.preventDefault();
      }
      if (currentPhase === "cinematic") {
        if (event.code === "PageDown" || event.code === "ArrowDown" || event.code === "Space") {
          nudgeScroll(0.055);
        } else if (event.code === "PageUp" || event.code === "ArrowUp") {
          nudgeScroll(-0.055);
        } else if (event.code === "KeyE") {
          inspectActive();
        }
        return;
      }
      if (currentPhase === "free-roam") {
        store.keys.add(event.code);
        if (event.code === "KeyE") inspectActive();
        if (event.code === "Escape" && !store.pointerLocked) {
          requestCinematic();
        }
      }
    };
    const onKeyUp = (event: KeyboardEvent) => {
      store.keys.delete(event.code);
    };

    // ---- Mouse look: pointer lock, with drag fallback ----
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    const onPointerDown = (event: PointerEvent) => {
      if (phaseRef.current !== "free-roam" || isUiTarget(event.target)) return;
      if (event.pointerType !== "mouse") return;
      if (!store.pointerLocked) {
        const canvas = document.querySelector("canvas");
        canvas?.requestPointerLock?.();
      }
      dragging = true;
      lastX = event.clientX;
      lastY = event.clientY;
    };
    const onPointerMove = (event: PointerEvent) => {
      if (phaseRef.current !== "free-roam") return;
      if (store.pointerLocked) {
        store.lookDelta.x += event.movementX * LOOK_SENSITIVITY;
        store.lookDelta.y += event.movementY * LOOK_SENSITIVITY;
      } else if (dragging) {
        store.lookDelta.x += (event.clientX - lastX) * LOOK_SENSITIVITY * 1.4;
        store.lookDelta.y += (event.clientY - lastY) * LOOK_SENSITIVITY * 1.4;
        lastX = event.clientX;
        lastY = event.clientY;
      }
    };
    const onPointerUp = () => {
      dragging = false;
    };
    const onPointerLockChange = () => {
      store.pointerLocked = document.pointerLockElement !== null;
      setPointerLocked(store.pointerLocked);
      if (!store.pointerLocked) clearInput();
    };

    // ---- Touch: swipe = cinematic scroll / drag = free-roam look ----
    let touchId: number | null = null;
    let touchX = 0;
    let touchY = 0;
    let touchVelocity = 0;
    let lastTouchTime = 0;
    const onTouchStart = (event: TouchEvent) => {
      if (isUiTarget(event.target) || touchId !== null) return;
      const touch = event.changedTouches[0];
      touchId = touch.identifier;
      touchX = touch.clientX;
      touchY = touch.clientY;
      touchVelocity = 0;
      lastTouchTime = performance.now();
    };
    const onTouchMove = (event: TouchEvent) => {
      if (touchId === null) return;
      const touch = Array.from(event.changedTouches).find(
        (entry) => entry.identifier === touchId,
      );
      if (!touch) return;
      const dx = touch.clientX - touchX;
      const dy = touch.clientY - touchY;
      touchX = touch.clientX;
      touchY = touch.clientY;
      if (phaseRef.current === "cinematic") {
        event.preventDefault();
        const now = performance.now();
        const elapsed = Math.max(1, now - lastTouchTime);
        touchVelocity = (-dy / elapsed) * 16.7;
        lastTouchTime = now;
        nudgeScroll(-dy * 0.00085);
      } else if (phaseRef.current === "free-roam") {
        event.preventDefault();
        store.lookDelta.x += dx * TOUCH_LOOK_SENSITIVITY;
        store.lookDelta.y += dy * TOUCH_LOOK_SENSITIVITY;
      }
    };
    const onTouchEnd = (event: TouchEvent) => {
      if (
        Array.from(event.changedTouches).some(
          (entry) => entry.identifier === touchId,
        )
      ) {
        if (phaseRef.current === "cinematic" && Math.abs(touchVelocity) > 2) {
          nudgeScroll(touchVelocity * 0.00085 * 14);
        }
        touchVelocity = 0;
        touchId = null;
      }
    };

    const onBlur = () => clearInput();
    const onVisibility = () => {
      if (document.hidden) clearInput();
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    document.addEventListener("pointerlockchange", onPointerLockChange);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("touchcancel", onTouchEnd);
    window.addEventListener("blur", onBlur);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("pointerlockchange", onPointerLockChange);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("visibilitychange", onVisibility);
      clearInput();
    };
  }, [inspectActive, requestCinematic, setPointerLocked]);

  // Leaving free roam releases pointer lock and held keys.
  useEffect(() => {
    if (phase !== "free-roam") {
      clearInput();
      if (document.pointerLockElement) document.exitPointerLock();
      closeInspection();
    }
  }, [phase, closeInspection]);

  return null;
}
