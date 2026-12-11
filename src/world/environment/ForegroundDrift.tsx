"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { palette } from "@/lib/palette";
import { mulberry32, range } from "@/lib/seeded-random";
import { MarbleColumn } from "@/world/assets/architecture/MarbleColumn";
import { useChampagneMaterial, useMarbleMaterial } from "@/world/materials/library";

/**
 * Foreground layer: drifting marble fragments at the frame edges and
 * soft cloud puffs passing low through the field of view. Everything
 * stays off-centre so the sanctuary composition is never blocked.
 */
export function ForegroundDrift() {
  const groupRef = useRef<THREE.Group>(null);
  const cloudsRef = useRef<THREE.InstancedMesh>(null);
  const marble = useMarbleMaterial(2);
  const champagne = useChampagneMaterial();

  const shards = useMemo(() => {
    const random = mulberry32(271828);
    return Array.from({ length: 16 }, (_, index) => {
      const side = index % 2 === 0 ? -1 : 1;
      return {
        position: [
          side * range(random, 6.5, 11.5),
          range(random, -1.5, 7.5),
          range(random, 6, 12),
        ] as [number, number, number],
        rotation: [random() * Math.PI, random() * Math.PI, random() * Math.PI] as [
          number,
          number,
          number,
        ],
        scale: range(random, 0.1, 0.34),
        golden: random() > 0.7,
      };
    });
  }, []);

  const cloudPuffs = useMemo(() => {
    const random = mulberry32(161803);
    return Array.from({ length: 12 }, () => ({
      position: new THREE.Vector3(
        range(random, -13, 13),
        range(random, -4.6, -2.4),
        range(random, 9, 15),
      ),
      scale: new THREE.Vector3(range(random, 2.4, 4.6), range(random, 0.65, 1.1), range(random, 1.6, 2.8)),
    }));
  }, []);

  useLayoutEffect(() => {
    const mesh = cloudsRef.current;
    if (!mesh) return;
    const matrix = new THREE.Matrix4();
    const quaternion = new THREE.Quaternion();
    cloudPuffs.forEach((puff, index) => {
      matrix.compose(puff.position, quaternion, puff.scale);
      mesh.setMatrixAt(index, matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [cloudPuffs]);

  useFrame((state) => {
    const group = groupRef.current;
    if (!group) return;
    const t = state.clock.elapsedTime;
    group.position.x = Math.sin(t * 0.05) * 0.7;
    group.position.y = Math.sin(t * 0.16) * 0.16;
  });

  return (
    <group ref={groupRef}>
      {/* Broken column drifting at the upper-left edge */}
      <group position={[-8.6, 6.4, 8.5]} rotation={[0.35, 0.4, 1.15]}>
        <MarbleColumn position={[0, 0, 0]} height={3.2} radius={0.34} broken />
      </group>
      {/* Arch fragment at the right edge */}
      <mesh material={marble} position={[9.4, 1.2, 9.5]} rotation={[0.2, -0.5, 0.9]} castShadow>
        <torusGeometry args={[1.5, 0.34, 14, 32, Math.PI * 0.85]} />
      </mesh>
      <mesh material={champagne} position={[9.4, 1.2, 9.5]} rotation={[0.2, -0.5, 0.9]}>
        <torusGeometry args={[1.92, 0.06, 10, 32, Math.PI * 0.85]} />
      </mesh>

      {shards.map((shard, index) => (
        <mesh
          key={index}
          material={shard.golden ? champagne : marble}
          position={shard.position}
          rotation={shard.rotation}
          scale={shard.scale}
          castShadow
        >
          <icosahedronGeometry args={[1, 0]} />
        </mesh>
      ))}

      {/* Low passing clouds */}
      <instancedMesh
        ref={cloudsRef}
        args={[undefined, undefined, cloudPuffs.length]}
        frustumCulled={false}
      >
        <sphereGeometry args={[1, 18, 12]} />
        <meshStandardMaterial
          color={palette.ivory}
          roughness={1}
          transparent
          opacity={0.62}
          depthWrite={false}
        />
      </instancedMesh>
    </group>
  );
}
