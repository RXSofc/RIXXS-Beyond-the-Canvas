"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { palette } from "@/lib/palette";
import {
  useChampagneMaterial,
  useMarbleMaterial,
  usePastelMarbleMaterial,
  useVeilMaterial,
} from "@/world/materials/library";

export type StatueVariant = "guardian" | "muse" | "veiled" | "oracle" | "draped";

interface StatueProps {
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  /** Each variant has its own silhouette and story. */
  variant?: StatueVariant;
  /** @deprecated Use variant="guardian". Kept for Part 2 call sites. */
  winged?: boolean;
  pedestal?: boolean;
}

/**
 * Draped classical figure from a lathe profile — the silhouette of a
 * robed statue without pretending to be a sculpted GLB. Authored statue
 * assets can replace this component behind the same props later.
 */
export function Statue({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  variant,
  winged = false,
  pedestal = true,
}: StatueProps) {
  const resolvedVariant: StatueVariant = variant ?? (winged ? "guardian" : "draped");
  const marble = useMarbleMaterial(1.5);
  const pastel = usePastelMarbleMaterial(1.5);
  const champagne = useChampagneMaterial();
  const veil = useVeilMaterial();

  const bodyGeometry = useMemo(() => {
    // Radius/height profile: hem, drape folds, waist, chest, shoulders, neck.
    const profile: [number, number][] = [
      [0.02, 0],
      [0.46, 0],
      [0.44, 0.07],
      [0.34, 0.34],
      [0.27, 0.72],
      [0.23, 1.05],
      [0.29, 1.32],
      [0.27, 1.5],
      [0.17, 1.66],
      [0.09, 1.74],
      [0.02, 1.78],
    ];
    const points = profile.map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(points, 28);
  }, []);

  const pedestalHeight = pedestal ? 0.92 : 0;

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {pedestal && (
        <>
          <mesh material={marble} position={[0, 0.1, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.05, 0.2, 1.05]} />
          </mesh>
          <mesh material={marble} position={[0, 0.52, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.78, 0.66, 0.78]} />
          </mesh>
          <mesh material={champagne} position={[0, 0.88, 0]} castShadow>
            <boxGeometry args={[0.96, 0.09, 0.96]} />
          </mesh>
        </>
      )}

      <group position={[0, pedestalHeight, 0]}>
        <mesh geometry={bodyGeometry} material={resolvedVariant === "muse" || resolvedVariant === "veiled" ? pastel : marble} castShadow receiveShadow />
        {/* Diagonal drape sash */}
        <mesh
          material={champagne}
          position={[0, 1.24, 0.1]}
          rotation={[0.5, 0, -0.72]}
          scale={[1, 1, 0.55]}
          castShadow
        >
          <torusGeometry args={[0.3, 0.055, 10, 28]} />
        </mesh>
        {/* Head + hair bun */}
        <mesh material={marble} position={[0, 1.93, 0]} castShadow>
          <sphereGeometry args={[0.165, 22, 18]} />
        </mesh>
        <mesh material={marble} position={[0, 2.04, -0.11]} castShadow>
          <sphereGeometry args={[0.095, 16, 12]} />
        </mesh>
        {/* Laurel circlet */}
        <mesh material={champagne} position={[0, 2.0, 0]} rotation={[Math.PI / 2.25, 0, 0]} castShadow>
          <torusGeometry args={[0.16, 0.028, 8, 24]} />
        </mesh>

        {resolvedVariant === "guardian" &&
          ([-1, 1] as const).map((side) => (
            <group key={side} position={[side * 0.14, 1.52, -0.16]}>
              {[0, 1, 2, 3, 4].map((feather) => (
                <mesh
                  key={feather}
                  material={marble}
                  position={[
                    side * (0.22 + feather * 0.17),
                    0.34 - feather * 0.13,
                    -0.05 - feather * 0.03,
                  ]}
                  rotation={[0.15, side * -0.25, side * (0.95 - feather * 0.22)]}
                  scale={[0.16, 0.85 - feather * 0.09, 0.05]}
                  castShadow
                >
                  <sphereGeometry args={[1, 14, 10]} />
                </mesh>
              ))}
            </group>
          ))}

        {resolvedVariant === "muse" && (
          <>
            {/* Arms cradling a champagne orb */}
            <Limb from={[-0.24, 1.48, 0.05]} to={[-0.3, 1.12, 0.28]} radius={0.07} material={pastel} />
            <Limb from={[0.24, 1.48, 0.05]} to={[0.3, 1.12, 0.28]} radius={0.07} material={pastel} />
            <Limb from={[-0.3, 1.12, 0.28]} to={[-0.1, 1.02, 0.46]} radius={0.06} material={pastel} />
            <Limb from={[0.3, 1.12, 0.28]} to={[0.1, 1.02, 0.46]} radius={0.06} material={pastel} />
            <mesh material={champagne} position={[0, 1.18, 0.48]} castShadow>
              <sphereGeometry args={[0.21, 24, 18]} />
            </mesh>
            <mesh material={champagne} position={[0, 1.18, 0.48]} rotation={[Math.PI / 2.4, 0.3, 0]}>
              <torusGeometry args={[0.3, 0.025, 8, 36]} />
            </mesh>
          </>
        )}

        {resolvedVariant === "oracle" && (
          <>
            {/* One arm raised, holding a small gilded ring to the sky */}
            <Limb from={[0.24, 1.5, 0.02]} to={[0.48, 1.86, 0.1]} radius={0.07} material={marble} />
            <Limb from={[0.48, 1.86, 0.1]} to={[0.52, 2.24, 0.14]} radius={0.06} material={marble} />
            <Limb from={[-0.24, 1.5, 0.02]} to={[-0.36, 1.08, 0.16]} radius={0.07} material={marble} />
            <mesh material={champagne} position={[0.52, 2.48, 0.14]} castShadow>
              <torusGeometry args={[0.2, 0.035, 10, 32]} />
            </mesh>
          </>
        )}

        {resolvedVariant === "veiled" && (
          <>
            {/* Translucent silk veil falling from the head over the shoulders */}
            <mesh material={veil} position={[0, 1.62, -0.04]}>
              <coneGeometry args={[0.52, 1.05, 28, 1, true]} />
            </mesh>
            {/* Hands pressed together in prayer */}
            <Limb from={[-0.24, 1.46, 0.06]} to={[-0.05, 1.28, 0.34]} radius={0.065} material={pastel} />
            <Limb from={[0.24, 1.46, 0.06]} to={[0.05, 1.28, 0.34]} radius={0.065} material={pastel} />
          </>
        )}

        {/* Soft halo disc behind the head — Renaissance gold-ground echo */}
        <mesh position={[0, 1.95, -0.24]}>
          <circleGeometry args={[0.34, 32]} />
          <meshStandardMaterial
            color={palette.champagne}
            emissive={palette.champagne}
            emissiveIntensity={0.35}
            roughness={0.4}
            metalness={0.6}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  );
}

/** Tapered limb segment between two points (arms without a rig). */
export function Limb({
  from,
  to,
  radius,
  material,
}: {
  from: [number, number, number];
  to: [number, number, number];
  radius: number;
  material: THREE.Material;
}) {
  const { position, quaternion, length } = useMemo(() => {
    const start = new THREE.Vector3(...from);
    const end = new THREE.Vector3(...to);
    const direction = end.clone().sub(start);
    const len = direction.length();
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.normalize(),
    );
    return {
      position: start.add(end).multiplyScalar(0.5),
      quaternion: quat,
      length: len,
    };
  }, [from, to]);

  return (
    <group>
      <mesh material={material} position={position} quaternion={quaternion} castShadow>
        <cylinderGeometry args={[radius * 0.78, radius, length, 14]} />
      </mesh>
      <mesh material={material} position={to} castShadow>
        <sphereGeometry args={[radius * 0.92, 14, 12]} />
      </mesh>
    </group>
  );
}
