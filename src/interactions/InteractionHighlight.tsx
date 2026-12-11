"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getDiscovery } from "@/data/interactables";
import { palette } from "@/lib/palette";
import { useExperience } from "@/state/experience-context";

/**
 * Subtle emphasis for the discovery in range: a breathing champagne
 * ring that always faces the visitor, with a faint beam of light.
 */
export function InteractionHighlight() {
  const { activeDiscoveryId, discoveredIds } = useExperience();
  const groupRef = useRef<THREE.Group>(null);
  const discovery = activeDiscoveryId ? getDiscovery(activeDiscoveryId) : undefined;

  useFrame((state) => {
    const group = groupRef.current;
    if (!group || !discovery) return;
    const t = state.clock.elapsedTime;
    group.position.set(...discovery.position);
    group.quaternion.copy(state.camera.quaternion);
    const pulse = 1 + Math.sin(t * 2.4) * 0.07;
    group.scale.setScalar(pulse);
  });

  if (!discovery) return null;
  const alreadyDiscovered = discoveredIds.includes(discovery.id);

  return (
    <group ref={groupRef} position={discovery.position}>
      <mesh>
        <torusGeometry args={[0.85, 0.03, 10, 48]} />
        <meshStandardMaterial
          color={palette.champagne}
          emissive={palette.champagne}
          emissiveIntensity={alreadyDiscovered ? 0.45 : 1.1}
          roughness={0.3}
          metalness={0.6}
          transparent
          opacity={0.9}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.4]}>
        <cylinderGeometry args={[0.02, 0.34, 1.6, 16, 1, true]} />
        <meshBasicMaterial
          color={palette.champagne}
          transparent
          opacity={0.14}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
