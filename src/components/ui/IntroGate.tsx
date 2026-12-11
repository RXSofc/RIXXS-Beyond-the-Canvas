"use client";

import { useEffect, useState } from "react";
import { useExperience } from "@/state/experience-context";

/**
 * Loading + introduction gate. Progress is honest: it reports real
 * stages (shell → canvas mounted → first frame) and never invents a
 * percentage. Enter (or Skip) fades the gate away into The Awakening;
 * entering is also the user gesture that may start ambience.
 */
export function IntroGate() {
  const { entered, enterExperience, soundOn } = useExperience();
  const [stage, setStage] = useState<"loading" | "ready">("loading");
  const [leaving, setLeaving] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const onReady = () => setStage("ready");
    const onFail = () => setWebglFailed(true);
    window.addEventListener("everdream-ready", onReady);
    window.addEventListener("everdream-webgl-failed", onFail);
    return () => {
      window.removeEventListener("everdream-ready", onReady);
      window.removeEventListener("everdream-webgl-failed", onFail);
    };
  }, []);

  if (entered) return null;

  const enter = () => {
    setLeaving(true);
    window.setTimeout(() => enterExperience(), 650);
  };

  return (
    <div
      data-ui
      className={`absolute inset-0 z-30 grid place-items-center px-6 transition-opacity duration-700 ${
        leaving ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      style={{
        background:
          "linear-gradient(180deg, #141A30 0%, #262040 42%, #3A2F47 74%, #57453A 100%)",
      }}
      role="dialog"
      aria-label="Enter RIXXS — Beyond the Canvas"
    >
      <div className="intro-rise max-w-xl text-center text-[#E9E1D2]">
        <p className="font-mono text-[10px] uppercase tracking-[0.42em] opacity-70">
          The Everdream
        </p>
        <h1 className="font-display mt-3 text-6xl tracking-[0.18em] sm:text-7xl">
          RIXXS
        </h1>
        <p className="font-heading mt-2 text-sm tracking-[0.5em] uppercase sm:text-base">
          Beyond the Canvas
        </p>
        <div aria-hidden className="mx-auto mt-6 flex items-center justify-center gap-3 opacity-70">
          <span className="h-px w-12 bg-[#b89b62]" />
          <span className="inline-block h-1.5 w-1.5 rotate-45 bg-[#b89b62]" />
          <span className="h-px w-12 bg-[#b89b62]" />
        </div>
        <p className="mx-auto mt-6 max-w-md text-sm leading-relaxed sm:text-[15px]">
          A surreal Renaissance dream of marble, cloud, and gilded
          frames — where a portfolio is not read, but discovered.
        </p>

        {webglFailed ? (
          <p className="mx-auto mt-8 max-w-md rounded-3xl border border-white/20 bg-[#12141F]/60 px-5 py-4 text-sm leading-relaxed backdrop-blur">
            This dream needs WebGL, and your browser could not provide
            it. Try a recent Chrome, Edge, Firefox, or Safari with
            hardware acceleration enabled.
          </p>
        ) : stage === "loading" ? (
          <div className="mt-10" aria-live="polite">
            <div
              aria-hidden
              className="mx-auto h-px w-40 overflow-hidden bg-[#E9E1D2]/15"
            >
              <div className="loading-drift h-full w-1/3 bg-[#b89b62]" />
            </div>
            <p className="font-mono mt-4 text-[10px] uppercase tracking-[0.34em] opacity-75">
              Entering the Everdream…
            </p>
            <p className="mt-2 text-xs opacity-60">
              Preparing the canvas and the marble.
            </p>
          </div>
        ) : (
          <div className="mt-10 flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={enter}
              className="rounded-full bg-[#E9E1D2] px-8 py-3.5 font-mono text-[11px] uppercase tracking-[0.3em] text-[#1A1C2A] shadow-[0_14px_36px_rgba(74,63,94,0.35)] transition-transform hover:scale-[1.03]"
            >
              Enter Experience
            </button>
            <button
              type="button"
              onClick={enter}
              className="font-mono text-[10px] uppercase tracking-[0.28em] opacity-70 underline decoration-dotted underline-offset-4 hover:opacity-100"
            >
              Skip introduction
            </button>
            <p className="mt-2 text-xs opacity-60">
              Scroll to journey · Free Roam to wander
              {soundOn ? " · ambience on" : ""}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
