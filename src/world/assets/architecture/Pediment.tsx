"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { useChampagneMaterial, usePastelMarbleMaterial } from "@/world/materials/library";

interface PedimentProps {
  position?: [number, number, number];
  rotationY?: number;
  width?: number;
  height?: number;
  depth?: number;
}

/** Triangular classical pediment with a champagne tympanum medallion. */
export function Pediment({
  position = [0, 0, 0],
  rotationY = 0,
  width = 7,
  height = 1.25,
  depth = 0.9,
}: PedimentProps) {
  const marble = usePastelMarbleMaterial(2);
  const champagne = useChampagneMaterial();

  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-width / 2, 0);
    shape.lineTo(width / 2, 0);
    shape.lineTo(0, height);
    shape.lineTo(-width / 2, 0);
    const extruded = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 2,
    });
    extruded.translate(0, 0, -depth / 2);
    return extruded;
  }, [width, height, depth]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh geometry={geometry} material={marble} castShadow receiveShadow />
      {/* Cornice line under the triangle */}
      <mesh material={champagne} position={[0, -0.05, 0]} castShadow>
        <boxGeometry args={[width + 0.24, 0.11, depth + 0.18]} />
      </mesh>
      {/* Tympanum medallion */}
      <mesh
        material={champagne}
        position={[0, height * 0.34, depth / 2 + 0.06]}
        rotation={[Math.PI / 2, 0, 0]}
        castShadow
      >
        <cylinderGeometry args={[height * 0.24, height * 0.24, 0.08, 28]} />
      </mesh>
      {/* Apex acroterion */}
      <mesh material={champagne} position={[0, height + 0.16, 0]} castShadow>
        <sphereGeometry args={[0.17, 18, 14]} />
      </mesh>
    </group>
  );
}
