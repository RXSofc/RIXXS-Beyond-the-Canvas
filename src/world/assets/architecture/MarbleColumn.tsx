"use client";

import { useMemo } from "react";
import {
  useChampagneMaterial,
  useFlutedMarbleMaterial,
  useMarbleMaterial,
  usePastelMarbleMaterial,
} from "@/world/materials/library";

interface MarbleColumnProps {
  position: [number, number, number];
  height?: number;
  radius?: number;
  /** Broken columns end in a jagged shard instead of a capital. */
  broken?: boolean;
  /** Corinthian acanthus-leaf capital (hero columns only; costs meshes). */
  detailed?: boolean;
}

/**
 * Classical column: fluted shaft (bump-mapped grooves), champagne base
 * ring, and — for hero columns — an acanthus-leaf capital.
 */
export function MarbleColumn({
  position,
  height = 3.4,
  radius = 0.32,
  broken = false,
  detailed = false,
}: MarbleColumnProps) {
  const marble = useMarbleMaterial(2);
  const fluted = useFlutedMarbleMaterial();
  const pastel = usePastelMarbleMaterial(1.5);
  const champagne = useChampagneMaterial();
  const shaftHeight = height - 0.42;

  const leaves = useMemo(
    () =>
      Array.from({ length: 8 }, (_, index) => {
        const angle = (index / 8) * Math.PI * 2;
        return {
          position: [
            Math.cos(angle) * radius * 1.02,
            height - 0.34,
            Math.sin(angle) * radius * 1.02,
          ] as [number, number, number],
          rotation: [Math.sin(angle) * 0.55, -angle, -Math.cos(angle) * 0.55] as [
            number,
            number,
            number,
          ],
        };
      }),
    [height, radius],
  );

  return (
    <group position={position}>
      {/* Plinth + base rings */}
      <mesh material={marble} position={[0, 0.09, 0]} castShadow receiveShadow>
        <boxGeometry args={[radius * 2.7, 0.18, radius * 2.7]} />
      </mesh>
      <mesh material={champagne} position={[0, 0.24, 0]} castShadow>
        <cylinderGeometry args={[radius * 1.28, radius * 1.42, 0.12, 28]} />
      </mesh>
      {/* Fluted shaft */}
      <mesh material={fluted} position={[0, 0.3 + shaftHeight / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius * 0.88, radius, shaftHeight, 36]} />
      </mesh>
      {broken ? (
        <mesh
          material={marble}
          position={[0.05, 0.3 + shaftHeight + 0.16, 0]}
          rotation={[0.12, 0.4, -0.18]}
          castShadow
        >
          <coneGeometry args={[radius * 0.82, 0.42, 7]} />
        </mesh>
      ) : (
        <>
          {/* Capital bell */}
          <mesh material={pastel} position={[0, height - 0.2, 0]} castShadow>
            <cylinderGeometry args={[radius * 1.38, radius * 0.92, 0.24, 28]} />
          </mesh>
          {detailed &&
            leaves.map((leaf, index) => (
              <mesh
                key={index}
                material={pastel}
                position={leaf.position}
                rotation={leaf.rotation}
                scale={[0.09, radius * 0.85, 0.035]}
                castShadow
              >
                <sphereGeometry args={[1, 10, 8]} />
              </mesh>
            ))}
          <mesh material={champagne} position={[0, height - 0.1, 0]} castShadow>
            <cylinderGeometry args={[radius * 1.42, radius * 1.42, 0.07, 28]} />
          </mesh>
          <mesh material={marble} position={[0, height - 0.02, 0]} castShadow receiveShadow>
            <boxGeometry args={[radius * 2.7, 0.14, radius * 2.7]} />
          </mesh>
        </>
      )}
    </group>
  );
}
