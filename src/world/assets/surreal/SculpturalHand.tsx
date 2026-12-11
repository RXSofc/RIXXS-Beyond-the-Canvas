"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { palette } from "@/lib/palette";
import { Limb } from "@/world/assets/sculptures/Statue";
import {
  useAgedStoneMaterial,
  useChampagneMaterial,
  usePastelMarbleMaterial,
} from "@/world/materials/library";

interface SculpturalHandProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}

/**
 * A colossal marble hand drifting in the dream, fingers curled around
 * a glowing orb — the surreal landmark of The Awakening. The wrist
 * ends in a broken fragment, as if calved from a statue too large
 * for the world to hold.
 */
export function SculpturalHand({ position, rotation = [0, 0, 0], scale = 1 }: SculpturalHandProps) {
  const groupRef = useRef<THREE.Group>(null);
  const marble = usePastelMarbleMaterial(2);
  const aged = useAgedStoneMaterial(2);
  const champagne = useChampagneMaterial();

  useFrame((state) => {
    const group = groupRef.current;
    if (!group) return;
    const t = state.clock.elapsedTime;
    group.position.y = position[1] + Math.sin(t * 0.28) * 0.22;
    group.rotation.z = rotation[2] + Math.sin(t * 0.14) * 0.035;
    group.rotation.y = rotation[1] + Math.sin(t * 0.1) * 0.05;
  });

  // Finger chains: knuckle -> mid -> tip, curled around the orb.
  const fingers: { base: [number, number, number]; joints: [number, number, number][]; radius: number }[] = [
    { base: [-0.62, 0.55, 0.1], joints: [[-0.78, 1.25, 0.28], [-0.55, 1.78, 0.55], [-0.12, 1.92, 0.62]], radius: 0.17 },
    { base: [-0.22, 0.68, 0.14], joints: [[-0.26, 1.48, 0.34], [-0.02, 2.02, 0.6], [0.38, 2.02, 0.58]], radius: 0.18 },
    { base: [0.2, 0.66, 0.14], joints: [[0.3, 1.42, 0.34], [0.58, 1.9, 0.56], [0.92, 1.82, 0.44]], radius: 0.17 },
    { base: [0.58, 0.52, 0.08], joints: [[0.82, 1.18, 0.26], [1.12, 1.52, 0.42], [1.38, 1.4, 0.3]], radius: 0.15 },
  ];

  return (
    <group ref={groupRef} position={position} rotation={rotation} scale={scale}>
      {/* Palm */}
      <mesh material={marble} position={[0, 0, 0]} scale={[0.95, 1.05, 0.42]} castShadow receiveShadow>
        <sphereGeometry args={[1, 30, 24]} />
      </mesh>
      {/* Wrist + broken fragment */}
      <Limb from={[0, -0.7, -0.05]} to={[-0.12, -1.7, -0.15]} radius={0.52} material={marble} />
      <mesh material={aged} position={[-0.16, -2.05, -0.18]} rotation={[0.3, 0.7, -0.2]} castShadow>
        <coneGeometry args={[0.62, 0.85, 8]} />
      </mesh>
      {/* Thumb reaching across the palm */}
      <Limb from={[-0.85, -0.25, 0.18]} to={[-1.25, 0.45, 0.42]} radius={0.2} material={marble} />
      <Limb from={[-1.25, 0.45, 0.42]} to={[-0.95, 1.05, 0.66]} radius={0.17} material={marble} />

      {fingers.map((finger, index) => (
        <group key={index}>
          <Limb from={finger.base} to={finger.joints[0]} radius={finger.radius} material={marble} />
          <Limb from={finger.joints[0]} to={finger.joints[1]} radius={finger.radius * 0.88} material={marble} />
          <Limb from={finger.joints[1]} to={finger.joints[2]} radius={finger.radius * 0.76} material={marble} />
          {/* Champagne ring on the middle finger */}
          {index === 1 && (
            <mesh
              material={champagne}
              position={[-0.14, 1.72, 0.47]}
              rotation={[0.9, 0.2, 0.15]}
              castShadow
            >
              <torusGeometry args={[0.2, 0.045, 10, 24]} />
            </mesh>
          )}
        </group>
      ))}

      {/* The orb it guards */}
      <mesh position={[0.25, 1.55, 0.72]} castShadow>
        <sphereGeometry args={[0.42, 28, 22]} />
        <meshStandardMaterial
          color={palette.ivory}
          emissive={palette.champagne}
          emissiveIntensity={1.15}
          roughness={0.3}
        />
      </mesh>
      <pointLight position={[0.25, 1.55, 1.1]} intensity={7} distance={7} color={palette.champagne} />
    </group>
  );
}
