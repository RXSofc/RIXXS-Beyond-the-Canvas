"use client";

import { palette } from "@/lib/palette";
import { useChampagneMaterial, useMarbleMaterial } from "@/world/materials/library";

interface TopiaryProps {
  position?: [number, number, number];
  scale?: number;
  /** Blossom-pink spheres or lavender cypress cones. */
  variant?: "blossom" | "cypress";
}

/** Renaissance garden topiary in dream colours, in a marble planter. */
export function Topiary({ position = [0, 0, 0], scale = 1, variant = "blossom" }: TopiaryProps) {
  const marble = useMarbleMaterial(1.5);
  const champagne = useChampagneMaterial();

  return (
    <group position={position} scale={scale}>
      <mesh material={marble} position={[0, 0.26, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.52, 0.38, 0.52, 20]} />
      </mesh>
      <mesh material={champagne} position={[0, 0.54, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.5, 0.045, 10, 28]} />
      </mesh>
      <mesh material={marble} position={[0, 0.78, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.1, 0.55, 10]} />
      </mesh>
      {variant === "blossom" ? (
        <>
          {([
            [0, 1.42, 0, 0.62],
            [-0.42, 1.14, 0.12, 0.42],
            [0.44, 1.18, -0.1, 0.46],
            [0.05, 1.78, -0.14, 0.4],
          ] as const).map(([x, y, z, r], index) => (
            <mesh key={index} position={[x, y, z]} castShadow>
              <sphereGeometry args={[r, 20, 16]} />
              <meshStandardMaterial
                color={index % 2 === 0 ? palette.cloudPink : palette.softLilac}
                roughness={0.95}
              />
            </mesh>
          ))}
        </>
      ) : (
        <mesh position={[0, 1.55, 0]} castShadow>
          <coneGeometry args={[0.42, 1.9, 18]} />
          <meshStandardMaterial color={palette.dreamLavender} roughness={0.95} />
        </mesh>
      )}
    </group>
  );
}
