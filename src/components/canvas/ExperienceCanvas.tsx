"use client";

import { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { AdaptiveDpr, Environment } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import { loadRealMarble } from "@/world/materials/library";
import * as THREE from "three";
import { sampleCinematicPath } from "@/camera/cinematic-path";
import { detectQuality, qualityForTier } from "@/lib/quality";
import { useExperience } from "@/state/experience-context";
import type { QualitySettings } from "@/types/experience";
import { EverdreamScene } from "@/world/scenes/EverdreamScene";

/**
 * Client-only WebGL entry. Loaded via dynamic import (ssr: false) from
 * the page so Three.js never blocks first paint of the UI shell.
 */
export default function ExperienceCanvas() {
  // Client-only component (dynamic import, ssr: false), so quality can
  // be resolved in the initializer — no effect, no extra render.
  const { qualityTier } = useExperience();
  const [autoQuality] = useState<QualitySettings>(() => detectQuality());
  const quality =
    qualityTier === "auto" ? autoQuality : qualityForTier(qualityTier);

  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const onChange = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);

  // Honest WebGL check so the intro gate can show a graceful fallback.
  const [webglOk] = useState(() => {
    try {
      const canvas = document.createElement("canvas");
      return Boolean(
        canvas.getContext("webgl2") ?? canvas.getContext("webgl"),
      );
    } catch {
      return false;
    }
  });
  if (!webglOk) {
    window.dispatchEvent(new Event("everdream-webgl-failed"));
    return null;
  }

  const opening = sampleCinematicPath("the-awakening", 0);

  return (
    <Canvas
      frameloop={visible ? "always" : "never"}
      shadows={quality.shadows ? "soft" : false}
      dpr={quality.dpr as unknown as [number, number]}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.04,
      }}
      camera={{
        position: opening.position.toArray(),
        fov: opening.fov,
        near: 0.1,
        far: 220,
      }}
      onCreated={({ camera }) => {
        loadRealMarble();
        camera.lookAt(opening.lookAt);
        // First real frame is on its way; the intro gate may open.
        requestAnimationFrame(() =>
          window.dispatchEvent(new Event("everdream-ready")),
        );
      }}
      aria-label="The Everdream — a surreal Renaissance dream world"
      role="img"
    >
      <EverdreamScene quality={quality} />
      {/* Real sunset HDRI (Poly Haven belfast_sunset, CC0) for PBR
          reflections; background stays our dusk sky. */}
      <Environment
        files="https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/belfast_sunset_1k.hdr"
        environmentIntensity={0.55}
      />
      {quality.shadows && (
        <EffectComposer multisampling={0}>
          <Bloom
            intensity={0.85}
            luminanceThreshold={0.55}
            luminanceSmoothing={0.25}
            mipmapBlur
          />
          <Vignette darkness={0.42} offset={0.22} />
        </EffectComposer>
      )}
      {/* Drops resolution under load instead of dropping frames. */}
      <AdaptiveDpr pixelated={false} />
    </Canvas>
  );
}
