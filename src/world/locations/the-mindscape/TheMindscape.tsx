"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { palette } from "@/lib/palette";
import { mulberry32, range } from "@/lib/seeded-random";
import { Staircase } from "@/world/assets/architecture/Staircase";
import {
  useChampagneMaterial,
  useMarbleMaterial,
  usePastelMarbleMaterial,
} from "@/world/materials/library";

/**
 * THE MINDSCAPE — Interests & Ideas. The most abstract place in the
 * dream: suspended books, geometric sculptures, an impossible stair,
 * and glowing fragments orbiting a marble torus-knot of pure curiosity.
 */
export function TheMindscape() {
  const orbitRef = useRef<THREE.Group>(null);
  const knotRef = useRef<THREE.Mesh>(null);
  const marble = useMarbleMaterial(2);
  const pastel = usePastelMarbleMaterial(2);
  const champagne = useChampagneMaterial();

  const books = useMemo(() => {
    const random = mulberry32(555);
    const covers = [palette.dreamLavender, palette.cloudPink, palette.powderBlue, palette.champagne];
    return Array.from({ length: 14 }, (_, index) => {
      const angle = (index / 14) * Math.PI * 2 + range(random, -0.2, 0.2);
      const radius = range(random, 3.2, 6.4);
      return {
        position: [
          -13 + Math.cos(angle) * radius,
          12.4 + range(random, -2.4, 2.8),
          -29 + Math.sin(angle) * radius * 0.8,
        ] as [number, number, number],
        rotation: [range(random, -0.7, 0.7), random() * Math.PI, range(random, -0.5, 0.5)] as [
          number,
          number,
          number,
        ],
        cover: covers[index % covers.length],
        scale: range(random, 0.8, 1.5),
      };
    });
  }, []);

  const shards = useMemo(() => {
    const random = mulberry32(999);
    return Array.from({ length: 18 }, () => {
      const angle = random() * Math.PI * 2;
      const radius = range(random, 2.2, 7.5);
      return {
        position: [
          Math.cos(angle) * radius,
          range(random, -3, 3.4),
          Math.sin(angle) * radius * 0.8,
        ] as [number, number, number],
        rotation: [random() * Math.PI, random() * Math.PI, random() * Math.PI] as [
          number,
          number,
          number,
        ],
        scale: range(random, 0.14, 0.5),
        golden: random() > 0.65,
      };
    });
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (orbitRef.current) {
      orbitRef.current.rotation.y += delta * 0.07;
      orbitRef.current.position.y = Math.sin(t * 0.22) * 0.25;
    }
    if (knotRef.current) {
      knotRef.current.rotation.y += delta * 0.12;
      knotRef.current.rotation.x = Math.sin(t * 0.18) * 0.25;
    }
  });

  return (
    <group position={[-13, 12.4, -29]}>
      {/* Central knot of curiosity */}
      <mesh ref={knotRef} material={pastel} castShadow>
        <torusKnotGeometry args={[1.35, 0.42, 140, 20]} />
      </mesh>
      <mesh material={champagne} rotation={[Math.PI / 2.3, 0.4, 0]}>
        <torusGeometry args={[2.6, 0.045, 10, 90]} />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.42, 24, 18]} />
        <meshStandardMaterial
          color={palette.ivory}
          emissive={palette.dreamLavender}
          emissiveIntensity={1.2}
          roughness={0.3}
        />
      </mesh>
      <pointLight intensity={20} distance={22} color={palette.dreamLavender} />

      {/* Orbiting fragments + geometry */}
      <group ref={orbitRef}>
        {shards.map((shard, index) => (
          <mesh
            key={index}
            material={shard.golden ? champagne : marble}
            position={shard.position}
            rotation={shard.rotation}
            scale={shard.scale}
            castShadow
          >
            {index % 3 === 0 ? (
              <octahedronGeometry args={[1, 0]} />
            ) : (
              <icosahedronGeometry args={[1, 0]} />
            )}
          </mesh>
        ))}
        <mesh material={pastel} position={[5.4, 1.8, -2]} castShadow>
          <torusGeometry args={[0.9, 0.3, 16, 40]} />
        </mesh>
        <mesh material={marble} position={[-5.8, -1.4, 1.5]} rotation={[0.4, 0.8, 0]} castShadow>
          <coneGeometry args={[0.85, 2.1, 7]} />
        </mesh>
      </group>

      {/* Impossible stair, climbing into nothing */}
      <group position={[3.8, -3.6, 3.4]} rotation={[0.15, -0.8, 0.5]} scale={0.62}>
        <Staircase steps={10} width={3} rise={0.26} run={0.55} railings={false} />
      </group>

      {/* Suspended books (world-space positions) */}
      {books.map((book, index) => (
        <group
          key={index}
          position={[
            book.position[0] + 13,
            book.position[1] - 12.4,
            book.position[2] + 29,
          ]}
          rotation={book.rotation}
          scale={book.scale}
        >
          <mesh castShadow>
            <boxGeometry args={[0.62, 0.86, 0.14]} />
            <meshStandardMaterial color={book.cover} roughness={0.65} />
          </mesh>
          <mesh position={[0.03, 0, 0.045]} castShadow>
            <boxGeometry args={[0.54, 0.78, 0.06]} />
            <meshStandardMaterial color={palette.ivory} roughness={0.9} />
          </mesh>
          <mesh material={champagne} position={[-0.28, 0, 0.02]}>
            <boxGeometry args={[0.07, 0.86, 0.16]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
