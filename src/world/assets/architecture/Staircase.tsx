"use client";

import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { palette } from "@/lib/palette";
import { useChampagneMaterial, useMarbleMaterial } from "@/world/materials/library";

interface StaircaseProps {
  /** Top step centre; the stair descends toward +Z in local space. */
  position?: [number, number, number];
  rotationY?: number;
  steps?: number;
  width?: number;
  rise?: number;
  run?: number;
  railings?: boolean;
}

/**
 * Grand floating staircase. Steps and balusters are instanced
 * (two draw calls total); sloped handrails and newel orbs finish it.
 */
export function Staircase({
  position = [0, 0, 0],
  rotationY = 0,
  steps = 14,
  width = 4.6,
  rise = 0.24,
  run = 0.52,
  railings = true,
}: StaircaseProps) {
  const marble = useMarbleMaterial(2);
  const champagne = useChampagneMaterial();
  const stepsRef = useRef<THREE.InstancedMesh>(null);
  const balustersRef = useRef<THREE.InstancedMesh>(null);

  const totalRun = steps * run;
  const totalRise = steps * rise;
  const balustersPerSide = steps;

  useLayoutEffect(() => {
    const matrix = new THREE.Matrix4();
    const quaternion = new THREE.Quaternion();
    const scale = new THREE.Vector3(1, 1, 1);

    const stepMesh = stepsRef.current;
    if (stepMesh) {
      for (let i = 0; i < steps; i += 1) {
        matrix.compose(
          new THREE.Vector3(0, -i * rise - rise / 2, i * run + run / 2),
          quaternion,
          scale,
        );
        stepMesh.setMatrixAt(i, matrix);
      }
      stepMesh.instanceMatrix.needsUpdate = true;
    }

    const balusterMesh = balustersRef.current;
    if (balusterMesh && railings) {
      let index = 0;
      for (const side of [-1, 1] as const) {
        for (let i = 0; i < balustersPerSide; i += 1) {
          matrix.compose(
            new THREE.Vector3(
              side * (width / 2 - 0.14),
              -i * rise + 0.34,
              i * run + run / 2,
            ),
            quaternion,
            scale,
          );
          balusterMesh.setMatrixAt(index, matrix);
          index += 1;
        }
      }
      balusterMesh.instanceMatrix.needsUpdate = true;
    }
  }, [steps, width, rise, run, railings, balustersPerSide]);

  const railLength = Math.hypot(totalRun, totalRise);
  const railAngle = Math.atan2(totalRise, totalRun);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <instancedMesh
        ref={stepsRef}
        args={[undefined, undefined, steps]}
        material={marble}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <boxGeometry args={[width, rise, run + 0.06]} />
      </instancedMesh>

      {/* Champagne nosing line on the top step */}
      <mesh material={champagne} position={[0, -0.02, 0.04]} castShadow>
        <boxGeometry args={[width, 0.05, 0.08]} />
      </mesh>

      {railings && (
        <>
          <instancedMesh
            ref={balustersRef}
            args={[undefined, undefined, balustersPerSide * 2]}
            material={marble}
            castShadow
            frustumCulled={false}
          >
            <cylinderGeometry args={[0.045, 0.065, 0.68, 10]} />
          </instancedMesh>
          {([-1, 1] as const).map((side) => (
            <group key={side}>
              {/* Sloped handrail */}
              <mesh
                material={marble}
                position={[
                  side * (width / 2 - 0.14),
                  -totalRise / 2 + 0.74,
                  totalRun / 2,
                ]}
                rotation={[railAngle, 0, 0]}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[0.16, 0.09, railLength + 0.3]} />
              </mesh>
              {/* Newel pedestal + glowing orb at the foot */}
              <mesh
                material={marble}
                position={[side * (width / 2 - 0.14), -totalRise + 0.42, totalRun + 0.32]}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[0.42, 0.95, 0.42]} />
              </mesh>
              <mesh
                position={[side * (width / 2 - 0.14), -totalRise + 1.12, totalRun + 0.32]}
                castShadow
              >
                <sphereGeometry args={[0.19, 20, 16]} />
                <meshStandardMaterial
                  color={palette.ivory}
                  emissive={palette.champagne}
                  emissiveIntensity={0.85}
                  roughness={0.35}
                />
              </mesh>
            </group>
          ))}
        </>
      )}

      {/* Tapered underside so the stair reads as carved floating stone */}
      <mesh
        material={marble}
        position={[0, -totalRise / 2 - 0.55, totalRun / 2]}
        rotation={[railAngle, 0, 0]}
        castShadow
      >
        <boxGeometry args={[width * 0.62, 0.5, railLength * 0.92]} />
      </mesh>
    </group>
  );
}
