"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { palette } from "@/lib/palette";
import { mulberry32, range } from "@/lib/seeded-random";
import { GildedFrame } from "@/world/assets/ornaments/GildedFrame";
import { MarbleColumn } from "@/world/assets/architecture/MarbleColumn";
import { useChampagneMaterial, useMarbleMaterial } from "@/world/materials/library";

/**
 * Foundation set piece for The Awakening: a floating marble fragment
 * proving geometry, materials, light, and depth. It is deliberately
 * NOT the finished location — the next phase grows this into the full
 * entrance (staircase, statues, doorway traversal) without discarding it.
 */
export function FoundationSetPiece() {
  const groupRef = useRef<THREE.Group>(null);
  const shardsRef = useRef<THREE.Group>(null);
  const marble = useMarbleMaterial(3);
  const champagne = useChampagneMaterial();

  const shards = useMemo(() => {
    const random = mulberry32(314159);
    return Array.from({ length: 14 }, () => {
      const angle = random() * Math.PI * 2;
      const radius = range(random, 3.4, 5.6);
      return {
        position: [
          Math.cos(angle) * radius,
          range(random, -0.6, 3.6),
          Math.sin(angle) * radius,
        ] as [number, number, number],
        rotation: [random() * Math.PI, random() * Math.PI, random() * Math.PI] as [
          number,
          number,
          number,
        ],
        scale: range(random, 0.08, 0.3),
        golden: random() > 0.72,
      };
    });
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(t * 0.4) * 0.07;
      groupRef.current.rotation.y = Math.sin(t * 0.08) * 0.02;
    }
    if (shardsRef.current) shardsRef.current.rotation.y += delta * 0.03;
  });

  return (
    <group ref={groupRef}>
      {/* Tiered circular plinth */}
      <mesh material={marble} position={[0, -0.55, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[4.4, 3.1, 0.7, 48]} />
      </mesh>
      <mesh material={marble} position={[0, -0.12, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[3.7, 4.05, 0.34, 48]} />
      </mesh>
      <mesh
        material={champagne}
        position={[0, 0.08, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <torusGeometry args={[3.55, 0.045, 12, 90]} />
      </mesh>
      <mesh material={marble} position={[0, 0.12, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[2.9, 3.3, 0.3, 48]} />
      </mesh>
      {/* Underside taper so the fragment reads as floating rock/marble */}
      <mesh
        material={marble}
        position={[0, -1.45, 0]}
        rotation={[Math.PI, 0, 0]}
        castShadow
      >
        <coneGeometry args={[3.0, 1.25, 9]} />
      </mesh>

      {/* Colonnade fragment */}
      <MarbleColumn position={[-2.45, 0.27, -0.7]} height={3.9} />
      <MarbleColumn position={[2.45, 0.27, -0.7]} height={3.9} />
      <MarbleColumn position={[-2.75, 0.27, 1.15]} height={2.1} broken />
      <MarbleColumn position={[2.75, 0.27, 1.15]} height={2.65} broken />

      {/* Entablature beam resting on the tall columns */}
      <mesh material={marble} position={[0, 4.32, -0.7]} castShadow receiveShadow>
        <boxGeometry args={[5.9, 0.3, 0.95]} />
      </mesh>
      <mesh material={champagne} position={[0, 4.13, -0.7]} castShadow>
        <boxGeometry args={[5.9, 0.08, 1.0]} />
      </mesh>

      <GildedFrame position={[0, 2.45, -0.35]} />

      {/* Orbiting marble / champagne shards */}
      <group ref={shardsRef}>
        {shards.map((shard, index) => (
          <mesh
            key={index}
            material={shard.golden ? champagne : marble}
            position={shard.position}
            rotation={shard.rotation}
            scale={shard.scale}
            castShadow
          >
            <icosahedronGeometry args={[1, 0]} />
          </mesh>
        ))}
      </group>

      {/* Soft lavender glow beneath the fragment */}
      <pointLight position={[0, -1.6, 0]} intensity={10} distance={11} color={palette.dreamLavender} />
    </group>
  );
}
