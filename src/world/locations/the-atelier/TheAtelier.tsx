"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { palette } from "@/lib/palette";
import { FloatingIsland } from "@/world/assets/architecture/FloatingIsland";
import { Topiary } from "@/world/assets/architecture/Topiary";
import { GildedFrame } from "@/world/assets/ornaments/GildedFrame";
import { Statue } from "@/world/assets/sculptures/Statue";
import {
  useChampagneMaterial,
  useMarbleMaterial,
  usePastelMarbleMaterial,
} from "@/world/materials/library";

/**
 * THE ATELIER — Projects. An ethereal studio east of The Awakening:
 * three levitating frames, each with its own artifact and identity —
 * a sunken sphere, a woodland cone, a dream torus-knot.
 */
export function TheAtelier() {
  return (
    <group>
      <FloatingIsland
        position={[24, 4, -12]}
        scale={1.7}
        rotationY={-0.5}
        variant="colonnade"
        phase={3.4}
        bobAmount={0.14}
      >
        <Statue position={[0, 0.18, 1.6]} rotationY={-0.15} scale={1.05} variant="muse" />
        <Topiary position={[-2.3, 0.18, 0.6]} variant="blossom" scale={0.9} />
        <Topiary position={[2.3, 0.18, 0.6]} variant="blossom" scale={0.9} />
      </FloatingIsland>

      {/* Project frames — positions match data/interactables.ts */}
      <ProjectFrame position={[21.2, 6.4, -9.6]} artifact="sphere" phase={0} />
      <ProjectFrame position={[24, 7.2, -13.4]} artifact="cone" phase={2.1} />
      <ProjectFrame position={[26.8, 6.4, -9.6]} artifact="knot" phase={4.2} />

      <pointLight position={[24, 8.5, -8.5]} intensity={24} distance={24} color={palette.cloudPink} />
    </group>
  );
}

function ProjectFrame({
  position,
  artifact,
  phase,
}: {
  position: [number, number, number];
  artifact: "sphere" | "cone" | "knot";
  phase: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const artifactRef = useRef<THREE.Mesh>(null);
  const marble = useMarbleMaterial(2);
  const pastel = usePastelMarbleMaterial(2);
  const champagne = useChampagneMaterial();

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.position.y = position[1] + Math.sin(t * 0.4 + phase) * 0.16;
      groupRef.current.rotation.y = Math.sin(t * 0.16 + phase) * 0.14;
    }
    if (artifactRef.current) artifactRef.current.rotation.y += delta * 0.35;
  });

  return (
    <group ref={groupRef} position={position}>
      <GildedFrame position={[0, 0, -0.55]} scale={0.62} />
      {/* Pedestal beneath the frame */}
      <mesh material={marble} position={[0, -1.65, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.55, 0.72, 0.9, 20]} />
      </mesh>
      <mesh material={champagne} position={[0, -1.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.58, 0.04, 10, 36]} />
      </mesh>
      {/* The artifact itself, turning slowly before its frame */}
      <mesh ref={artifactRef} material={artifact === "knot" ? champagne : pastel} castShadow>
        {artifact === "sphere" && <sphereGeometry args={[0.52, 28, 22]} />}
        {artifact === "cone" && <coneGeometry args={[0.5, 1.25, 24]} />}
        {artifact === "knot" && <torusKnotGeometry args={[0.36, 0.13, 90, 14]} />}
      </mesh>
    </group>
  );
}
