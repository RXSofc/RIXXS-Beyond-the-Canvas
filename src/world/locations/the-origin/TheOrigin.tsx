"use client";

import { Sparkles } from "@react-three/drei";
import { palette } from "@/lib/palette";
import { FloatingIsland } from "@/world/assets/architecture/FloatingIsland";
import { MarbleColumn } from "@/world/assets/architecture/MarbleColumn";
import { Topiary } from "@/world/assets/architecture/Topiary";
import { FlowingFabric } from "@/world/assets/ornaments/FlowingFabric";
import { Bust } from "@/world/assets/sculptures/Bust";
import { Statue } from "@/world/assets/sculptures/Statue";

/**
 * THE ORIGIN — About. A serene sanctuary west of The Awakening where
 * a winged guardian statue holds the profile discovery. Reached by
 * flying west in Free Roam; the stepping-stone path hints the way.
 */
export function TheOrigin() {
  return (
    <group>
      <FloatingIsland
        position={[-24, 3, -14]}
        scale={1.65}
        rotationY={0.55}
        variant="temple"
        phase={1.7}
        bobAmount={0.14}
      >
        {/* The identity statue, larger than any in The Awakening */}
        <Statue position={[0, 0.18, 0.9]} rotationY={0.1} scale={1.5} variant="guardian" />
        <Bust position={[-1.9, 0.18, 1.5]} rotationY={0.5} scale={0.85} hairstyle="laurel" gaze={0.4} />
        <Bust position={[1.9, 0.18, 1.5]} rotationY={-0.5} scale={0.85} hairstyle="bun" gaze={-0.4} />
        <Topiary position={[-2.2, 0.18, -0.4]} variant="blossom" scale={0.9} />
        <Topiary position={[2.2, 0.18, -0.4]} variant="cypress" scale={0.9} />
      </FloatingIsland>

      {/* Silk banners drifting beside the sanctuary */}
      <FlowingFabric
        position={[-28.6, 6.8, -11.5]}
        rotation={[0, 0.7, 0]}
        width={1.5}
        height={3.4}
        color={palette.cloudPink}
        phase={0.6}
      />
      <FlowingFabric
        position={[-19.8, 6.4, -17.5]}
        rotation={[0, -0.5, 0]}
        width={1.5}
        height={3.4}
        color={palette.softLilac}
        phase={2.8}
      />

      {/* Broken columns floating in attendance */}
      <group position={[-29.5, 4.2, -16]} rotation={[0.3, 0.4, 0.9]}>
        <MarbleColumn position={[0, 0, 0]} height={3} radius={0.3} broken />
      </group>
      <group position={[-18.8, 7.8, -12]} rotation={[-0.2, -0.6, -0.7]}>
        <MarbleColumn position={[0, 0, 0]} height={2.4} radius={0.26} broken />
      </group>

      {/* Warm golden light + local sparkles */}
      <pointLight position={[-24, 7.5, -10.5]} intensity={26} distance={24} color="#FFE3B3" />
      <Sparkles
        count={70}
        scale={[13, 8, 13]}
        position={[-24, 5.5, -14]}
        size={2.4}
        speed={0.18}
        color={palette.champagne}
        opacity={0.7}
      />
    </group>
  );
}
