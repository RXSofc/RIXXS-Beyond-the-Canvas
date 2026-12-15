"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { palette } from "@/lib/palette";
import { useChampagneMaterial, useSilkMaterial } from "@/world/materials/library";

interface FlowingFabricProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
  height?: number;
  color?: string;
  /** Banner hangs from a rod; ribbon streams sideways through the air. */
  mode?: "banner" | "ribbon";
  phase?: number;
}

/**
 * Silk suspended in the dream: a subdivided plane whose vertices ride
 * layered sine waves every frame (no React re-renders, normals
 * recomputed for honest light response).
 */
export function FlowingFabric({
  position,
  rotation = [0, 0, 0],
  width = 1.7,
  height = 3.2,
  color = palette.cloudPink,
  mode = "banner",
  phase = 0,
}: FlowingFabricProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const silk = useSilkMaterial(color, palette.champagne);
  const champagne = useChampagneMaterial();

  const geometry = useMemo(() => {
    const segmentsX = mode === "ribbon" ? 40 : 20;
    const segmentsY = mode === "ribbon" ? 8 : 26;
    return new THREE.PlaneGeometry(width, height, segmentsX, segmentsY);
  }, [width, height, mode]);

  const basePositions = useMemo(
    () => Float32Array.from(geometry.attributes.position.array),
    [geometry],
  );

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    // Mutate through the mesh ref: vertex animation lives outside render.
    const geometry = mesh.geometry as THREE.PlaneGeometry;
    const t = state.clock.elapsedTime * 1.15 + phase;
    const positions = geometry.attributes.position;
    for (let i = 0; i < positions.count; i += 1) {
      const x = basePositions[i * 3];
      const y = basePositions[i * 3 + 1];
      if (mode === "banner") {
        // Fixed at the rod (top), freer toward the hem.
        const freedom = (height / 2 - y) / height;
        positions.setZ(
          i,
          Math.sin(x * 3.1 + t * 1.6) * 0.09 * freedom +
            Math.sin(y * 2.2 - t * 2.1) * 0.13 * freedom,
        );
        positions.setX(i, x + Math.sin(y * 1.4 - t * 1.3) * 0.05 * freedom);
      } else {
        // Ribbon: wave grows toward the trailing end.
        const freedom = (x + width / 2) / width;
        positions.setZ(
          i,
          Math.sin(x * 1.9 - t * 2.4) * 0.34 * freedom +
            Math.sin(y * 4.5 + t * 1.8) * 0.06,
        );
        positions.setY(i, y + Math.sin(x * 1.3 - t * 1.9) * 0.16 * freedom);
      }
    }
    positions.needsUpdate = true;
    if (Math.floor(state.clock.elapsedTime * 20) % 3 === 0) geometry.computeVertexNormals();
  });

  return (
    <group position={position} rotation={rotation}>
      {mode === "banner" && (
        <>
          <mesh material={champagne} position={[0, height / 2 + 0.05, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.035, 0.035, width + 0.5, 12]} />
          </mesh>
          {([-1, 1] as const).map((side) => (
            <mesh
              key={side}
              material={champagne}
              position={[side * (width / 2 + 0.25), height / 2 + 0.05, 0]}
              castShadow
            >
              <sphereGeometry args={[0.075, 14, 12]} />
            </mesh>
          ))}
        </>
      )}
      <mesh ref={meshRef} geometry={geometry} material={silk} castShadow />
    </group>
  );
}
