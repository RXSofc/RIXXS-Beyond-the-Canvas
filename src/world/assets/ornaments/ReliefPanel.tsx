"use client";

import {
  useChampagneMaterial,
  useMarbleMaterial,
  usePastelMarbleMaterial,
} from "@/world/materials/library";

interface ReliefPanelProps {
  position: [number, number, number];
  rotationY?: number;
  width?: number;
  height?: number;
  motif?: "sunburst" | "waves" | "laurel";
}

/**
 * Carved stone relief: framed panel with raised motif geometry —
 * sunburst rays, ocean waves, or a laurel branch. Real relief depth,
 * readable in raking golden light.
 */
export function ReliefPanel({
  position,
  rotationY = 0,
  width = 1.1,
  height = 2.2,
  motif = "sunburst",
}: ReliefPanelProps) {
  const marble = useMarbleMaterial(1.5);
  const pastel = usePastelMarbleMaterial(1.5);
  const champagne = useChampagneMaterial();

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh material={pastel} castShadow receiveShadow>
        <boxGeometry args={[width, height, 0.14]} />
      </mesh>
      {/* Frame moulding */}
      {([
        [0, height / 2 - 0.07, width, 0.14],
        [0, -height / 2 + 0.07, width, 0.14],
      ] as const).map(([x, y, w, h], index) => (
        <mesh key={index} material={champagne} position={[x, y, 0.1]} castShadow>
          <boxGeometry args={[w, h, 0.08]} />
        </mesh>
      ))}
      {([-1, 1] as const).map((side) => (
        <mesh
          key={side}
          material={champagne}
          position={[side * (width / 2 - 0.07), 0, 0.1]}
          castShadow
        >
          <boxGeometry args={[0.14, height, 0.08]} />
        </mesh>
      ))}

      {motif === "sunburst" && (
        <group position={[0, 0.18, 0.14]}>
          <mesh material={champagne} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.24, 0.1, 28]} />
          </mesh>
          {Array.from({ length: 12 }, (_, index) => {
            const angle = (index / 12) * Math.PI * 2;
            return (
              <mesh
                key={index}
                material={marble}
                position={[Math.cos(angle) * 0.42, Math.sin(angle) * 0.42, 0]}
                rotation={[0, 0, angle - Math.PI / 2]}
                castShadow
              >
                <coneGeometry args={[0.055, 0.34, 8]} />
              </mesh>
            );
          })}
          <mesh material={marble} position={[0, -0.85, 0]} castShadow>
            <boxGeometry args={[width * 0.62, 0.09, 0.08]} />
          </mesh>
        </group>
      )}

      {motif === "waves" && (
        <group position={[0, 0, 0.14]}>
          {[-0.62, -0.22, 0.18, 0.58].map((y, row) => (
            <group key={y} position={[row % 2 === 0 ? -0.12 : 0.12, y, 0]}>
              {[-0.3, 0, 0.3].map((x) => (
                <mesh key={x} material={marble} position={[x, 0, 0]} rotation={[0, 0, 0]} castShadow>
                  <torusGeometry args={[0.16, 0.045, 8, 20, Math.PI]} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      )}

      {motif === "laurel" && (
        <group position={[0, 0, 0.14]}>
          {([-1, 1] as const).map((side) => (
            <group key={side}>
              {Array.from({ length: 6 }, (_, index) => {
                const t = index / 5;
                const angle = -Math.PI / 2 + side * t * Math.PI * 0.92;
                return (
                  <mesh
                    key={index}
                    material={marble}
                    position={[Math.cos(angle) * 0.34, Math.sin(angle) * 0.62, 0]}
                    rotation={[0, 0, angle + side * 0.7]}
                    scale={[0.07, 0.2, 0.04]}
                    castShadow
                  >
                    <sphereGeometry args={[1, 10, 8]} />
                  </mesh>
                );
              })}
            </group>
          ))}
          <mesh material={champagne} position={[0, -0.78, 0]} castShadow>
            <sphereGeometry args={[0.09, 14, 12]} />
          </mesh>
        </group>
      )}
    </group>
  );
}
