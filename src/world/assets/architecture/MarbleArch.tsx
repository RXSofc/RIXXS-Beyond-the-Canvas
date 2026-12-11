"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { useChampagneMaterial, usePastelMarbleMaterial } from "@/world/materials/library";

interface MarbleArchProps {
  position?: [number, number, number];
  rotationY?: number;
  width?: number;
  height?: number;
  depth?: number;
  /** Champagne keystone + medallion at the crown. */
  ornament?: boolean;
}

/**
 * Classical arch extruded from a 2D profile with a real opening —
 * visitors will eventually walk through arches like this, so the hole
 * is geometry, not texture.
 */
export function MarbleArch({
  position = [0, 0, 0],
  rotationY = 0,
  width = 7,
  height = 8,
  depth = 0.7,
  ornament = true,
}: MarbleArchProps) {
  const marble = usePastelMarbleMaterial(2);
  const champagne = useChampagneMaterial();

  const geometry = useMemo(() => {
    const w = width / 2;
    const springY = height - w; // where the curve begins
    const shape = new THREE.Shape();
    shape.moveTo(-w, 0);
    shape.lineTo(-w, springY);
    shape.absarc(0, springY, w, Math.PI, 0, true);
    shape.lineTo(w, 0);
    shape.lineTo(-w, 0);

    const innerW = w - Math.min(0.95, width * 0.16);
    const innerSpringY = springY + (w - innerW) * 0.35;
    const hole = new THREE.Path();
    hole.moveTo(-innerW, 0);
    hole.lineTo(-innerW, innerSpringY);
    hole.absarc(0, innerSpringY, innerW, Math.PI, 0, true);
    hole.lineTo(innerW, 0);
    hole.lineTo(-innerW, 0);
    shape.holes.push(hole);

    const extruded = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 2,
      curveSegments: 36,
    });
    extruded.translate(0, 0, -depth / 2);
    return extruded;
  }, [width, height, depth]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh geometry={geometry} material={marble} castShadow receiveShadow />
      {ornament && (
        <>
          {/* Keystone */}
          <mesh material={champagne} position={[0, height - 0.42, 0]} castShadow>
            <boxGeometry args={[0.52, 1.05, depth + 0.22]} />
          </mesh>
          {/* Crown medallion */}
          <mesh
            material={champagne}
            position={[0, height - 0.42, depth / 2 + 0.14]}
            rotation={[Math.PI / 2, 0, 0]}
            castShadow
          >
            <cylinderGeometry args={[0.3, 0.3, 0.09, 28]} />
          </mesh>
          {/* Impost blocks where the curve springs */}
          {([-1, 1] as const).map((side) => (
            <mesh
              key={side}
              material={marble}
              position={[side * (width / 2 - 0.45), height - width / 2, 0]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[1.05, 0.34, depth + 0.24]} />
            </mesh>
          ))}
        </>
      )}
    </group>
  );
}
