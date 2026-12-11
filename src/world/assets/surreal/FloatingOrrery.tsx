"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { palette } from "@/lib/palette";
import {
  useChampagneMaterial,
  usePastelMarbleMaterial,
} from "@/world/materials/library";

interface FloatingOrreryProps {
  position: [number, number, number];
  scale?: number;
}

/**
 * Surreal orrery: a pastel-marble planet with champagne rings and
 * orbiting moonlets, suspended beside the sanctuary like a Renaissance
 * astronomer's model escaped into the dream.
 */
export function FloatingOrrery({ position, scale = 1 }: FloatingOrreryProps) {
  const groupRef = useRef<THREE.Group>(null);
  const moonsRef = useRef<THREE.Group>(null);
  const pastel = usePastelMarbleMaterial(2);
  const champagne = useChampagneMaterial();

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.position.y = position[1] + Math.sin(t * 0.3) * 0.2;
      groupRef.current.rotation.y += delta * 0.05;
    }
    if (moonsRef.current) moonsRef.current.rotation.y -= delta * 0.22;
  });

  return (
    <group ref={groupRef} position={position} scale={scale}>
      <mesh material={pastel} castShadow receiveShadow>
        <sphereGeometry args={[1.05, 36, 28]} />
      </mesh>
      {/* Meridian + equator rings */}
      <mesh material={champagne} rotation={[Math.PI / 2.25, 0.2, 0]} castShadow>
        <torusGeometry args={[1.45, 0.04, 10, 80]} />
      </mesh>
      <mesh material={champagne} rotation={[0.35, 0, Math.PI / 2.6]} castShadow>
        <torusGeometry args={[1.68, 0.03, 10, 80]} />
      </mesh>
      <mesh material={champagne} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.06, 0.035, 10, 64]} />
      </mesh>
      {/* Axis finials */}
      {([-1, 1] as const).map((side) => (
        <mesh key={side} material={champagne} position={[0, side * 1.28, 0]} castShadow>
          <coneGeometry args={[0.11, 0.34, 14]} />
        </mesh>
      ))}
      {/* Orbiting moonlets */}
      <group ref={moonsRef}>
        {([
          [1.9, 0.35, 0, 0.2, palette.cloudPink],
          [-1.55, -0.5, 0.9, 0.15, palette.powderBlue],
          [0.4, 0.9, -1.75, 0.12, palette.dreamLavender],
        ] as const).map(([x, y, z, r, color], index) => (
          <mesh key={index} position={[x, y, z]} castShadow>
            <sphereGeometry args={[r, 20, 16]} />
            <meshStandardMaterial color={color} roughness={0.55} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
