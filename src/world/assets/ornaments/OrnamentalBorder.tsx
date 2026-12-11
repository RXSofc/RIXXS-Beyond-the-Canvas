"use client";

import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { useChampagneMaterial, useMarbleMaterial } from "@/world/materials/library";

interface OrnamentalBorderProps {
  position: [number, number, number];
  length: number;
  rotationY?: number;
  /** Dentils (tooth row under a cornice) or egg-and-dart. */
  style?: "dentil" | "egg-and-dart";
  spacing?: number;
}

/**
 * Classical ornamental border, instanced: one draw call for the whole
 * run, however long the entablature.
 */
export function OrnamentalBorder({
  position,
  length,
  rotationY = 0,
  style = "dentil",
  spacing = 0.34,
}: OrnamentalBorderProps) {
  const marble = useMarbleMaterial(1.5);
  const champagne = useChampagneMaterial();
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = Math.max(2, Math.floor(length / spacing));

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const matrix = new THREE.Matrix4();
    const quaternion = new THREE.Quaternion();
    const scale = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < count; i += 1) {
      const x = -length / 2 + spacing / 2 + i * spacing;
      matrix.compose(new THREE.Vector3(x, 0, 0), quaternion, scale);
      mesh.setMatrixAt(i, matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [count, length, spacing]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Backing band */}
      <mesh material={style === "dentil" ? marble : champagne} position={[0, 0, -0.05]} castShadow>
        <boxGeometry args={[length, style === "dentil" ? 0.3 : 0.24, 0.08]} />
      </mesh>
      <instancedMesh
        ref={meshRef}
        args={[undefined, undefined, count]}
        material={style === "dentil" ? champagne : marble}
        castShadow
        frustumCulled={false}
      >
        {style === "dentil" ? (
          <boxGeometry args={[0.17, 0.24, 0.14]} />
        ) : (
          <sphereGeometry args={[0.11, 14, 12]} />
        )}
      </instancedMesh>
    </group>
  );
}
