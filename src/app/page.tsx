"use client";

import dynamic from "next/dynamic";
import { ExperienceOverlay } from "@/components/ui/ExperienceOverlay";
import { ExplorationInput } from "@/components/ui/ExplorationInput";
import { IntroGate } from "@/components/ui/IntroGate";
import { ExperienceProvider } from "@/state/experience-context";

// Three.js loads lazily on the client; the UI shell paints first.
const ExperienceCanvas = dynamic(
  () => import("@/components/canvas/ExperienceCanvas"),
  {
    ssr: false,
    loading: () => null,
  },
);

export default function HomePage() {
  return (
    <ExperienceProvider>
      <main className="relative h-dvh w-full overflow-hidden">
        <div className="absolute inset-0">
          <ExperienceCanvas />
        </div>
        {/* Painterly colour grade: warm horizon glow + soft lavender vignette.
            CSS only — no post-processing cost on mobile GPUs. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[5]"
          style={{
            background:
              "radial-gradient(ellipse 90% 70% at 50% 42%, transparent 55%, rgba(150,120,195,0.20) 100%), linear-gradient(180deg, rgba(216,189,145,0.10) 0%, transparent 32%, rgba(201,180,232,0.12) 100%)",
          }}
        />
        <ExperienceOverlay />
        <IntroGate />
        <ExplorationInput />
      </main>
    </ExperienceProvider>
  );
}
