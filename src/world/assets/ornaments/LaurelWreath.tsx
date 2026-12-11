"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useChampagneMaterial, usePastelMarbleMaterial } from "@/world/materials/library";

interface LaurelWreathProps {
  position: [number, number, number];
  radius?: number;
}

/**
 * Oversized laurel wreath of instanced marble leaves on a champagne
 * ring — a classical ornament scaled up to surreal landmark size.
 */
export function LaurelWreath({ position, radius = 2.9 }: LaurelWreathProps) {
  const groupRef = useRef<THREE.Group>(null);
  const leavesRef = useRef<THREE.InstancedMesh>(null);
  const pastel = usePastelMarbleMaterial(1.5);
  const champagne = useChampagneMaterial();
  const leafCount = 56;

  const leaves = useMemo(
    () =>
      Array.from({ length: leafCount }, (_, index) => {
        const angle = (index / leafCount) * Math.PI * 2;
        const side = index % 2 === 0 ? 1 : -1;
        return {
          position: new THREE.Vector3(
            Math.cos(angle) * radius,
            Math.sin(angle) * radius,
            side * 0.09,
          ),
          rotationZ: angle + side * 0.62,
        };
      }),
    [radius],
  );

  useLayoutEffect(() => {
    const mesh = leavesRef.current;
    if (!mesh) return;
    const matrix = new THREE.Matrix4();
    const scale = new THREE.Vector3(0.13, 0.42, 0.05);
    leaves.forEach((leaf, index) => {
      const quaternion = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(0, 0, leaf.rotationZ),
      );
      matrix.compose(leaf.position, quaternion, scale);
      mesh.setMatrixAt(index, matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [leaves]);

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.06) * 0.05;
  });

  return (
    <group ref={groupRef} position={position}>
      <mesh material={champagne}>
        <torusGeometry args={[radius, 0.045, 10, 96]} />
      </mesh>
      <instancedMesh
        ref={leavesRef}
        args={[undefined, undefined, leafCount]}
        material={pastel}
        castShadow
        frustumCulled={false}
      >
        <sphereGeometry args={[1, 12, 10]} />
      </instancedMesh>
      {/* Ribbon knot at the base */}
      <mesh material={champagne} position={[0, -radius - 0.08, 0]} castShadow>
        <sphereGeometry args={[0.17, 16, 12]} />
      </mesh>
      {([-1, 1] as const).map((side) => (
        <mesh
          key={side}
          material={champagne}
          position={[side * 0.24, -radius - 0.42, 0]}
          rotation={[0, 0, side * 0.35]}
          castShadow
        >
          <boxGeometry args={[0.16, 0.62, 0.05]} />
        </mesh>
      ))}
    </group>
  );
}
