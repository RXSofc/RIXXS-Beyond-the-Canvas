"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { palette } from "@/lib/palette";
import { mulberry32, range } from "@/lib/seeded-random";

interface CloudFieldProps {
  puffCount: number;
}

/**
 * Volumetric-looking clouds from instanced, flattened spheres with a
 * soft matte material — one draw call, real depth, gentle drift.
 * True volumetrics can replace this behind the same component later.
 */
export function CloudField({ puffCount }: CloudFieldProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const groupRef = useRef<THREE.Group>(null);

  const puffs = useMemo(() => {
    const random = mulberry32(112358);
    return Array.from({ length: puffCount }, (_, index) => {
      // Ring the set piece, denser below it like a sea of cloud.
      const angle = random() * Math.PI * 2;
      const radius = range(random, 14, 44);
      const below = index % 3 !== 0;
      return {
        position: new THREE.Vector3(
          Math.cos(angle) * radius,
          below ? range(random, -9.5, -4.2) : range(random, 6, 13),
          Math.sin(angle) * radius - 8,
        ),
        scale: new THREE.Vector3(
          range(random, 2.2, 5.2),
          range(random, 0.7, 1.35),
          range(random, 1.6, 3.4),
        ),
        rotationY: random() * Math.PI,
        tint: random(),
      };
    });
  }, [puffCount]);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const matrix = new THREE.Matrix4();
    const quaternion = new THREE.Quaternion();
    const euler = new THREE.Euler();
    const ivory = new THREE.Color(palette.ivory);
    const pink = new THREE.Color(palette.cloudPink);
    const lilac = new THREE.Color(palette.softLilac);
    const color = new THREE.Color();

    puffs.forEach((puff, index) => {
      euler.set(0, puff.rotationY, 0);
      quaternion.setFromEuler(euler);
      matrix.compose(puff.position, quaternion, puff.scale);
      mesh.setMatrixAt(index, matrix);
      color.copy(ivory).lerp(puff.tint > 0.5 ? pink : lilac, puff.tint * 0.55);
      mesh.setColorAt(index, color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [puffs]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;
    group.rotation.y += delta * 0.0045;
    group.position.y = Math.sin(state.clock.elapsedTime * 0.12) * 0.18;
  });

  return (
    <group ref={groupRef}>
      <instancedMesh
        ref={meshRef}
        args={[undefined, undefined, puffCount]}
        frustumCulled={false}
      >
        <sphereGeometry args={[1, 20, 14]} />
        <meshStandardMaterial roughness={1} metalness={0} transparent opacity={0.92} />
      </instancedMesh>
    </group>
  );
}
