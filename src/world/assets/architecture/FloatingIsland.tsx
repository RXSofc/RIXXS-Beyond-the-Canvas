"use client";

import { useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { MarbleArch } from "@/world/assets/architecture/MarbleArch";
import { MarbleColumn } from "@/world/assets/architecture/MarbleColumn";
import { Pediment } from "@/world/assets/architecture/Pediment";
import { Topiary } from "@/world/assets/architecture/Topiary";
import { useChampagneMaterial, useMarbleMaterial } from "@/world/materials/library";

export type IslandVariant = "temple" | "arch" | "colonnade" | "garden" | "bare";

interface FloatingIslandProps {
  position: [number, number, number];
  scale?: number;
  rotationY?: number;
  variant?: IslandVariant;
  /** Bob phase/speed so islands never move in sync. */
  phase?: number;
  bobSpeed?: number;
  bobAmount?: number;
  children?: ReactNode;
}

/**
 * A floating marble island: tiered platform, faceted tapered underside,
 * and a small classical structure. Used for midground satellites and
 * distant background silhouettes alike — scale and fog do the rest.
 */
export function FloatingIsland({
  position,
  scale = 1,
  rotationY = 0,
  variant = "temple",
  phase = 0,
  bobSpeed = 0.24,
  bobAmount = 0.22,
  children,
}: FloatingIslandProps) {
  const groupRef = useRef<THREE.Group>(null);
  const marble = useMarbleMaterial(2.5);
  const champagne = useChampagneMaterial();

  useFrame((state) => {
    const group = groupRef.current;
    if (!group) return;
    const t = state.clock.elapsedTime;
    group.position.y = position[1] + Math.sin(t * bobSpeed + phase) * bobAmount;
    group.rotation.y = rotationY + Math.sin(t * bobSpeed * 0.4 + phase) * 0.03;
  });

  return (
    <group ref={groupRef} position={position} scale={scale}>
      {/* Platform tiers */}
      <mesh material={marble} position={[0, -0.32, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[3.1, 2.35, 0.65, 36]} />
      </mesh>
      <mesh material={marble} position={[0, 0.06, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.75, 3.0, 0.24, 36]} />
      </mesh>
      <mesh material={champagne} position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.62, 0.04, 10, 64]} />
      </mesh>
      {/* Faceted underside */}
      <mesh material={marble} position={[0, -1.35, 0]} rotation={[Math.PI, 0.4, 0]} castShadow>
        <coneGeometry args={[2.3, 1.5, 9]} />
      </mesh>
      <mesh material={marble} position={[0.7, -2.35, 0.3]} rotation={[0.4, 0.8, 0.2]} castShadow>
        <icosahedronGeometry args={[0.42, 0]} />
      </mesh>

      {variant === "temple" && (
        <group position={[0, 0.18, -0.3]}>
          {([-1.5, -0.5, 0.5, 1.5] as const).map((x) => (
            <MarbleColumn key={x} position={[x, 0, 0.7]} height={2.5} radius={0.21} />
          ))}
          {([-1.5, 1.5] as const).map((x) => (
            <MarbleColumn key={x} position={[x, 0, -1.1]} height={2.5} radius={0.21} />
          ))}
          <mesh material={marble} position={[0, 2.62, -0.2]} castShadow receiveShadow>
            <boxGeometry args={[4.1, 0.24, 2.5]} />
          </mesh>
          <Pediment position={[0, 2.78, 0.72]} width={4.1} height={0.85} depth={0.55} />
        </group>
      )}

      {variant === "arch" && (
        <group position={[0, 0.18, -0.2]}>
          <MarbleArch width={3.4} height={4.1} depth={0.5} />
          <Topiary position={[-1.9, 0, 0.9]} scale={0.85} variant="cypress" />
          <Topiary position={[1.9, 0, 0.9]} scale={0.85} variant="blossom" />
        </group>
      )}

      {variant === "colonnade" && (
        <group position={[0, 0.18, 0]}>
          <MarbleColumn position={[-1.7, 0, 0]} height={3.1} radius={0.26} />
          <MarbleColumn position={[0, 0, -0.5]} height={2.0} radius={0.26} broken />
          <MarbleColumn position={[1.7, 0, 0]} height={3.1} radius={0.26} />
          <mesh material={marble} position={[0, 3.24, 0]} castShadow receiveShadow>
            <boxGeometry args={[4.4, 0.26, 0.85]} />
          </mesh>
        </group>
      )}

      {variant === "garden" && (
        <group position={[0, 0.18, 0]}>
          <Topiary position={[-1.2, 0, 0.4]} variant="blossom" />
          <Topiary position={[1.15, 0, -0.3]} variant="cypress" />
          <MarbleColumn position={[0.2, 0, -1.2]} height={1.7} radius={0.24} broken />
        </group>
      )}

      {children}
    </group>
  );
}
