"use client";

import { FloatingIsland, type IslandVariant } from "@/world/assets/architecture/FloatingIsland";

interface DistantIslandSpec {
  position: [number, number, number];
  scale: number;
  rotationY: number;
  variant: IslandVariant;
  phase: number;
}

/**
 * Background layer: classical silhouettes at three depths. Fog and the
 * pastel sky do the atmospheric perspective; these only need to read
 * as architecture, not detail.
 */
const ISLANDS: readonly DistantIslandSpec[] = [
  { position: [-25, 5.5, -33], scale: 1.5, rotationY: 0.5, variant: "temple", phase: 0.4 },
  { position: [24, 8.5, -39], scale: 1.8, rotationY: -0.4, variant: "arch", phase: 2.1 },
  { position: [-15, -2.5, -47], scale: 2.1, rotationY: 0.25, variant: "colonnade", phase: 4.0 },
  { position: [15, 0.5, -54], scale: 2.4, rotationY: -0.2, variant: "temple", phase: 1.2 },
  { position: [-2, 13.5, -63], scale: 2.8, rotationY: 0.1, variant: "arch", phase: 5.3 },
  { position: [-35, 11, -21], scale: 1.15, rotationY: 0.8, variant: "garden", phase: 3.1 },
  { position: [34, 2.5, -19], scale: 1.25, rotationY: -0.7, variant: "temple", phase: 0.9 },
  { position: [4, -6.5, -42], scale: 1.6, rotationY: 0.35, variant: "garden", phase: 2.7 },
] as const;

export function DistantIslands() {
  return (
    <group>
      {ISLANDS.map((island, index) => (
        <FloatingIsland
          key={index}
          position={island.position}
          scale={island.scale}
          rotationY={island.rotationY}
          variant={island.variant}
          phase={island.phase}
          bobSpeed={0.13 + (index % 3) * 0.035}
          bobAmount={0.3}
        />
      ))}
    </group>
  );
}
