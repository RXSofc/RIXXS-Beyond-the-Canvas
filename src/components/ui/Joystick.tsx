"use client";

import { useRef, useState } from "react";
import { explorationStore } from "@/state/exploration-store";

const RADIUS = 42;

/**
 * Virtual movement joystick for touch devices. Writes straight into
 * the exploration store; only the knob position is React state.
 */
export function Joystick() {
  const baseRef = useRef<HTMLDivElement>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  const updateFromPointer = (clientX: number, clientY: number) => {
    const base = baseRef.current;
    if (!base) return;
    const rect = base.getBoundingClientRect();
    const centreX = rect.left + rect.width / 2;
    const centreY = rect.top + rect.height / 2;
    let dx = clientX - centreX;
    let dy = clientY - centreY;
    const length = Math.hypot(dx, dy);
    if (length > RADIUS) {
      dx = (dx / length) * RADIUS;
      dy = (dy / length) * RADIUS;
    }
    setKnob({ x: dx, y: dy });
    explorationStore.joystick.x = dx / RADIUS;
    explorationStore.joystick.y = -dy / RADIUS;
  };

  const release = () => {
    pointerIdRef.current = null;
    setKnob({ x: 0, y: 0 });
    setActive(false);
    explorationStore.joystick.x = 0;
    explorationStore.joystick.y = 0;
  };

  return (
    <div
      data-ui
      ref={baseRef}
      role="application"
      aria-label="Movement joystick"
      className={`relative h-32 w-32 touch-none rounded-full border backdrop-blur-md transition-colors ${
        active
          ? "border-white/70 bg-white/35"
          : "border-white/45 bg-white/20"
      }`}
      onPointerDown={(event) => {
        pointerIdRef.current = event.pointerId;
        setActive(true);
        event.currentTarget.setPointerCapture(event.pointerId);
        updateFromPointer(event.clientX, event.clientY);
      }}
      onPointerMove={(event) => {
        if (pointerIdRef.current === event.pointerId) {
          updateFromPointer(event.clientX, event.clientY);
        }
      }}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <div className="absolute inset-0 grid place-items-center">
        <div className="h-16 w-16 rounded-full border border-white/35" />
      </div>
      <div
        className="absolute top-1/2 left-1/2 h-14 w-14 rounded-full border border-white/60 bg-white/55 shadow-[0_6px_24px_rgba(140,110,190,0.35)]"
        style={{
          transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))`,
        }}
      />
    </div>
  );
}
