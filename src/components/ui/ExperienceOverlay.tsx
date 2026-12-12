"use client";

import { useEffect, useRef, useState } from "react";
import { useIntroAnimation } from "@/animations/intro";
import { discoveries, getDiscovery } from "@/data/interactables";
import { locations } from "@/data/locations";
import { useExperience } from "@/state/experience-context";
import { DiscoveryLog, DiscoveryPanel } from "@/components/ui/DiscoveryPanel";
import { Joystick } from "@/components/ui/Joystick";

/**
 * Minimal interface integrated into the dream: logo, location/mode,
 * progress + discoveries, mode switch, contextual prompts and hints.
 * It frames the world; it never becomes a dashboard.
 */
export function ExperienceOverlay() {
  const rootRef = useRef<HTMLDivElement>(null);
  const {
    phase,
    mode,
    activeLocation,
    journeyProgress,
    sequence,
    activeDiscoveryId,
    inspectedId,
    discoveredIds,
    pointerLocked,
    requestFreeRoam,
    requestCinematic,
    inspectActive,
    openLog,
    entered,
    soundOn,
    toggleSound,
    qualityTier,
    cycleQuality,
    logOpen,
  } = useExperience();
  useIntroAnimation(rootRef);

  const [coarsePointer, setCoarsePointer] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(pointer: coarse)").matches,
  );
  useEffect(() => {
    const query = window.matchMedia("(pointer: coarse)");
    const onChange = (event: MediaQueryListEvent) =>
      setCoarsePointer(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  // Chrome fades away while exploring; any pointer movement recalls it.
  const [chromeVisible, setChromeVisible] = useState(true);
  useEffect(() => {
    if (!entered) return;
    let timer = window.setTimeout(() => setChromeVisible(false), 4500);
    const wake = () => {
      setChromeVisible(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setChromeVisible(false), 4500);
    };
    window.addEventListener("pointermove", wake);
    window.addEventListener("touchstart", wake);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointermove", wake);
      window.removeEventListener("touchstart", wake);
    };
  }, [entered]);
  const chromeClass = `transition-opacity duration-700 ${
    chromeVisible || inspectedId || logOpen ? "opacity-100" : "opacity-0"
  }`;

  const transitioning =
    phase === "entering-free-roam" || phase === "returning-to-cinematic";
  const activeDiscovery = activeDiscoveryId
    ? getDiscovery(activeDiscoveryId)
    : undefined;
  const sequencePlace = sequence.includes("—")
    ? sequence.split("—")[1].trim()
    : null;
  const locationTitle =
    mode === "cinematic" && sequencePlace
      ? `The ${sequencePlace.replace(/^The /, "")}`
      : (locations.find((location) => location.id === activeLocation)?.title ??
        "The Everdream");

  return (
    <div
      ref={rootRef}
      className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-5 text-[#E9E1D2] sm:p-8"
      style={{
        paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))",
        paddingTop: "max(1.25rem, env(safe-area-inset-top))",
      }}
    >
      {/* Top bar: logo / location+mode / discoveries */}
      <header className={`flex items-start justify-between gap-4 ${chromeClass}`}>
        <div data-intro>
          <p className="font-display text-xl tracking-[0.42em] sm:text-2xl">RIXXS</p>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.34em] opacity-70">
            Beyond the Canvas
          </p>
        </div>

        <div data-intro className="text-center">
          <p className="font-heading text-base tracking-[0.14em] sm:text-lg">{locationTitle}</p>
          <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.3em] opacity-70">
            {transitioning
              ? "Crossing over…"
              : mode === "cinematic"
                ? `Cinematic · ${sequence}`
                : "Free Roam"}
          </p>
        </div>

        <div data-intro data-ui className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundOn ? "Mute ambience" : "Play ambience"}
            aria-pressed={soundOn}
            className="grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-[#12141F]/60 backdrop-blur-md transition-colors hover:bg-white/25"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M11 5 6 9H3v6h3l5 4z" />
              {soundOn ? (
                <>
                  <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                  <path d="M18.4 5.6a9 9 0 0 1 0 12.8" />
                </>
              ) : (
                <>
                  <path d="m16 9 5 6" />
                  <path d="m21 9-5 6" />
                </>
              )}
            </svg>
          </button>
          <button
            type="button"
            onClick={cycleQuality}
            aria-label={`Visual quality: ${qualityTier}. Activate to change.`}
            className="h-11 rounded-full border border-white/20 bg-[#12141F]/60 px-3.5 font-mono text-[10px] uppercase tracking-[0.2em] backdrop-blur-md transition-colors hover:bg-white/25"
          >
            {qualityTier}
          </button>
        </div>
      </header>

      {/* Centre-bottom: inspection panel + interaction prompt */}
      <div className="flex flex-col items-center gap-3">
        <DiscoveryPanel />
        <DiscoveryLog />

        {activeDiscovery && !inspectedId && (
          <button
            type="button"
            data-ui
            aria-live="polite"
            onClick={inspectActive}
            className="prompt-in pointer-events-auto min-h-11 rounded-full border border-white/20 bg-[#12141F]/60 px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.26em] shadow-[0_8px_32px_rgba(140,110,190,0.2)] backdrop-blur-md transition-colors hover:bg-white/25"
          >
            {coarsePointer
              ? `Tap to ${activeDiscovery.prompt.toLowerCase()} · ${activeDiscovery.title}`
              : `[ E ] ${activeDiscovery.prompt} · ${activeDiscovery.title}`}
          </button>
        )}
      </div>

      {/* Bottom bar: progress/hints / joystick / mode switch */}
      <div className={`flex items-end justify-between gap-4 ${chromeClass}`}>
        <div data-intro className="min-w-40">
          <button
            type="button"
            data-ui
            onClick={openLog}
            aria-label="Open discovery journal"
            className="pointer-events-auto mb-3 flex items-baseline gap-2 text-left"
          >
            <span className="font-display text-lg">
              {discoveredIds.length}
              <span className="opacity-50"> / {discoveries.length}</span>
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.3em] opacity-70 underline decoration-dotted underline-offset-4">
              Journal
            </span>
          </button>
          {mode === "cinematic" ? (
            <>
              <p className="font-mono text-[11px] uppercase tracking-[0.3em] opacity-75">
                {coarsePointer ? "Swipe to journey" : "Scroll to journey"}
              </p>
              <div className="mt-2.5 h-px w-44 bg-[#E9E1D2]/20 sm:w-56">
                <div
                  className="h-px bg-[#E9E1D2]/80 transition-[width] duration-150"
                  style={{ width: `${Math.round(journeyProgress * 100)}%` }}
                />
              </div>
              <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.26em] opacity-60">
                {sequence} · {Math.round(journeyProgress * 100)}%
              </p>
              {journeyProgress > 0.92 && (
                <p className="mt-2 max-w-56 text-[11px] leading-relaxed normal-case tracking-normal opacity-80">
                  The dream continues beyond this path — enter Free Roam
                  and fly west, east, and north to find the other places.
                </p>
              )}
            </>
          ) : (
            <div className="text-[11px] leading-relaxed uppercase tracking-[0.22em] opacity-80">
              {coarsePointer ? (
                <>
                  <p>Joystick to move</p>
                  <p className="opacity-70">Drag to look around</p>
                </>
              ) : (
                <>
                  <p>{pointerLocked ? "WASD move · Shift swift" : "Click the dream to look"}</p>
                  <p className="opacity-70">Space rise · C sink · E inspect</p>
                  <p className="opacity-70">ESC releases the mouse</p>
                </>
              )}
            </div>
          )}
        </div>

        {phase === "free-roam" && coarsePointer && (
          <div className="pointer-events-auto">
            <Joystick />
          </div>
        )}

        <div
          data-intro
          data-ui
          className="pointer-events-auto flex items-center gap-1 rounded-full border border-white/20 bg-[#12141F]/60 p-1 font-mono text-[11px] uppercase tracking-[0.18em] shadow-[0_8px_32px_rgba(140,110,190,0.18)] backdrop-blur-md"
          aria-label="Exploration mode"
        >
          <button
            type="button"
            disabled={transitioning || phase === "cinematic"}
            onClick={requestCinematic}
            className={`rounded-full px-3.5 py-2.5 transition-colors ${
              mode === "cinematic"
                ? "bg-white/20 font-semibold"
                : "opacity-65 hover:bg-white/25"
            } disabled:cursor-default`}
          >
            Cinematic
          </button>
          <button
            type="button"
            disabled={transitioning || phase === "free-roam"}
            onClick={requestFreeRoam}
            className={`rounded-full px-3.5 py-2.5 transition-colors ${
              mode === "free-roam"
                ? "bg-white/20 font-semibold"
                : "opacity-65 hover:bg-white/25"
            } disabled:cursor-default`}
          >
            Free Roam
          </button>
        </div>
      </div>
    </div>
  );
}
