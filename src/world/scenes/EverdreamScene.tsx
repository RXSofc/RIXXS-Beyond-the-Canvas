"use client";

import { Suspense } from "react";
import { ContactShadows, Sparkles } from "@react-three/drei";
import { CameraRig } from "@/camera/CameraRig";
import { palette } from "@/lib/palette";
import type { QualitySettings } from "@/types/experience";
import { CloudField } from "@/world/environment/CloudField";
import { DistantIslands } from "@/world/environment/DistantIslands";
import { EverdreamLighting } from "@/world/environment/EverdreamLighting";
import { ForegroundDrift } from "@/world/environment/ForegroundDrift";
import { SkyDome } from "@/world/environment/SkyDome";
import { InteractionHighlight } from "@/interactions/InteractionHighlight";
import { InteractionSystem } from "@/interactions/InteractionSystem";
import { TheAtelier } from "@/world/locations/the-atelier/TheAtelier";
import { TheAwakening } from "@/world/locations/the-awakening/TheAwakening";
import { TheBeyond } from "@/world/locations/the-beyond/TheBeyond";
import { TheMindscape } from "@/world/locations/the-mindscape/TheMindscape";
import { TheOrigin } from "@/world/locations/the-origin/TheOrigin";

/**
 * The Everdream, composed in spatial layers:
 * sky -> distant islands -> The Awakening -> cloud sea -> foreground drift.
 * Future locations mount here lazily so the whole world never loads at once.
 */
export function EverdreamScene({ quality }: { quality: QualitySettings }) {
  return (
    <>
      <fog attach="fog" args={["#1B1830", 38, 145]} />
      <SkyDome />
      <EverdreamLighting
        shadows={quality.shadows}
        shadowMapSize={quality.tier === "high" ? 2048 : 1024}
      />
      <DistantIslands />
      <Suspense fallback={null}>
        <TheAwakening />
        <TheOrigin />
        <TheAtelier />
        <TheMindscape />
        <TheBeyond />
      </Suspense>
      <CloudField puffCount={quality.cloudPuffs} />
      <ForegroundDrift />
      <Sparkles
        count={quality.sparkles}
        scale={[34, 15, 34]}
        position={[0, 3.2, -4]}
        size={2.6}
        speed={0.2}
        color={palette.champagne}
        opacity={0.7}
      />
      <ContactShadows
        frames={1}
        resolution={256}
        position={[0, -5.6, 0]}
        opacity={0.2}
        scale={34}
        blur={3.2}
        far={7}
        color={palette.dreamLavender}
      />
      <InteractionSystem />
      <InteractionHighlight />
      <CameraRig />
    </>
  );
}
