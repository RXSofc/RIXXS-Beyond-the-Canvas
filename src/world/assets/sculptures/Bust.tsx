"use client";

import { useMemo } from "react";
import * as THREE from "three";
import {
  useChampagneMaterial,
  useMarbleMaterial,
  usePastelMarbleMaterial,
} from "@/world/materials/library";

interface BustProps {
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  /** Hair identity: laurel-crowned, curled, or veiled bun. */
  hairstyle?: "laurel" | "curls" | "bun";
  /** Head tilt in radians — each bust gazes somewhere different. */
  gaze?: number;
  pedestal?: boolean;
}

/**
 * Classical portrait bust: truncated draped torso on a turned pedestal,
 * with distinct hair and gaze per instance so no two read as copies.
 */
export function Bust({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  hairstyle = "laurel",
  gaze = 0,
  pedestal = true,
}: BustProps) {
  const marble = useMarbleMaterial(1.5);
  const pastel = usePastelMarbleMaterial(1.5);
  const champagne = useChampagneMaterial();
  const bodyMaterial = hairstyle === "curls" ? pastel : marble;

  const torsoGeometry = useMemo(() => {
    const profile: [number, number][] = [
      [0.02, 0],
      [0.4, 0],
      [0.42, 0.06],
      [0.34, 0.22],
      [0.38, 0.48],
      [0.44, 0.68],
      [0.4, 0.84],
      [0.24, 0.98],
      [0.13, 1.06],
      [0.11, 1.16],
      [0.02, 1.2],
    ];
    return new THREE.LatheGeometry(
      profile.map(([x, y]) => new THREE.Vector2(x, y)),
      30,
    );
  }, []);

  const pedestalHeight = pedestal ? 1.05 : 0;

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {pedestal && (
        <>
          <mesh material={marble} position={[0, 0.09, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.92, 0.18, 0.92]} />
          </mesh>
          <mesh material={marble} position={[0, 0.56, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.3, 0.38, 0.78, 24]} />
          </mesh>
          <mesh material={champagne} position={[0, 0.99, 0]} castShadow>
            <cylinderGeometry args={[0.46, 0.4, 0.1, 24]} />
          </mesh>
        </>
      )}

      <group position={[0, pedestalHeight, 0]}>
        <mesh geometry={torsoGeometry} material={bodyMaterial} castShadow receiveShadow />
        {/* Drape sash across the chest */}
        <mesh
          material={champagne}
          position={[0, 0.72, 0.16]}
          rotation={[0.55, 0, -0.8]}
          scale={[1.15, 1, 0.5]}
          castShadow
        >
          <torusGeometry args={[0.34, 0.05, 10, 30]} />
        </mesh>

        <group position={[0, 1.32, 0]} rotation={[0.06, gaze, gaze * 0.25]}>
          {/* Head, nose, brow */}
          <mesh material={bodyMaterial} castShadow>
            <sphereGeometry args={[0.21, 26, 20]} />
          </mesh>
          <mesh material={bodyMaterial} position={[0, -0.03, 0.2]} rotation={[1.25, 0, 0]} castShadow>
            <coneGeometry args={[0.045, 0.16, 12]} />
          </mesh>
          <mesh material={bodyMaterial} position={[0, 0.07, 0.17]} rotation={[0.3, 0, 0]} castShadow>
            <boxGeometry args={[0.24, 0.05, 0.07]} />
          </mesh>

          {hairstyle === "laurel" && (
            <>
              <mesh material={bodyMaterial} position={[0, 0.1, -0.06]} scale={[1, 0.82, 1]} castShadow>
                <sphereGeometry args={[0.215, 24, 18]} />
              </mesh>
              <mesh material={champagne} position={[0, 0.13, 0.02]} rotation={[Math.PI / 2.3, 0, 0]} castShadow>
                <torusGeometry args={[0.2, 0.032, 8, 28]} />
              </mesh>
            </>
          )}
          {hairstyle === "curls" &&
            Array.from({ length: 9 }, (_, index) => {
              const angle = (index / 9) * Math.PI * 2;
              return (
                <mesh
                  key={index}
                  material={bodyMaterial}
                  position={[
                    Math.cos(angle) * 0.17,
                    0.12 + Math.sin(index * 2.3) * 0.05,
                    Math.sin(angle) * 0.17 - 0.02,
                  ]}
                  castShadow
                >
                  <sphereGeometry args={[0.085, 14, 12]} />
                </mesh>
              );
            })}
          {hairstyle === "bun" && (
            <>
              <mesh material={bodyMaterial} position={[0, 0.09, -0.07]} scale={[1, 0.85, 1]} castShadow>
                <sphereGeometry args={[0.21, 24, 18]} />
              </mesh>
              <mesh material={bodyMaterial} position={[0, 0.22, -0.16]} castShadow>
                <sphereGeometry args={[0.11, 16, 12]} />
              </mesh>
              <mesh material={champagne} position={[0, 0.22, -0.16]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.11, 0.022, 8, 20]} />
              </mesh>
            </>
          )}
        </group>
      </group>
    </group>
  );
}
