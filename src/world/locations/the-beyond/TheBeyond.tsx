"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { palette } from "@/lib/palette";
import { FloatingIsland } from "@/world/assets/architecture/FloatingIsland";
import { MarbleArch } from "@/world/assets/architecture/MarbleArch";
import { MarbleColumn } from "@/world/assets/architecture/MarbleColumn";
import { FlowingFabric } from "@/world/assets/ornaments/FlowingFabric";
import { LaurelWreath } from "@/world/assets/ornaments/LaurelWreath";
import { Statue } from "@/world/assets/sculptures/Statue";

/**
 * THE BEYOND — Contact. A monumental portal north-east of The
 * Awakening: the largest arch in the dream, its opening filled with
 * living pastel light, guarded by an oracle. Connection, made stone.
 */
export function TheBeyond() {
  const portalLightRef = useRef<THREE.Mesh>(null);

  const portalMaterialRef = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      colorA: { value: new THREE.Color(palette.cloudPink) },
      colorB: { value: new THREE.Color(palette.powderBlue) },
      colorC: { value: new THREE.Color(palette.champagne) },
    }),
    [],
  );

  useFrame((state) => {
    if (portalMaterialRef.current) portalMaterialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    if (portalLightRef.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 0.8) * 0.03;
      portalLightRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <group>
      <FloatingIsland
        position={[13, 6.2, -32]}
        scale={1.9}
        rotationY={-0.35}
        variant="bare"
        phase={5.1}
        bobAmount={0.12}
      >
        <Statue position={[-2.1, 0.18, 1.3]} rotationY={0.45} scale={1.1} variant="oracle" />
        <Statue position={[2.1, 0.18, 1.3]} rotationY={-0.45} scale={1.1} variant="veiled" />
      </FloatingIsland>

      {/* The monumental portal */}
      <group position={[13, 6.55, -33.2]} rotation={[0, -0.35, 0]}>
        <MarbleArch width={9.5} height={10.5} depth={1.0} />
        <mesh ref={portalLightRef} position={[0, 4.6, -0.2]}>
          <planeGeometry args={[7.4, 9.2]} />
          <shaderMaterial
            ref={portalMaterialRef}
            transparent
            side={THREE.DoubleSide}
            depthWrite={false}
            uniforms={uniforms}
            vertexShader={PORTAL_VERTEX_SHADER}
            fragmentShader={PORTAL_FRAGMENT_SHADER}
          />
        </mesh>
        <LaurelWreath position={[0, 5.4, 0.75]} radius={3.3} />
        <MarbleColumn position={[-6.2, 0, 1.2]} height={6.4} radius={0.5} detailed />
        <MarbleColumn position={[6.2, 0, 1.2]} height={6.4} radius={0.5} detailed />
        <MarbleColumn position={[-7.6, 0, -0.6]} height={4.2} radius={0.42} broken />
        <MarbleColumn position={[7.6, 0, -0.6]} height={4.2} radius={0.42} broken />
      </group>

      {/* Fabric streaming from the portal columns */}
      <FlowingFabric
        position={[7.2, 11.6, -30.6]}
        rotation={[0, -0.2, 0.1]}
        width={6.5}
        height={0.8}
        color={palette.cloudPink}
        mode="ribbon"
        phase={3.3}
      />
      <FlowingFabric
        position={[18.8, 10.8, -34.5]}
        rotation={[0, 0.5, -0.08]}
        width={5.5}
        height={0.75}
        color={palette.powderBlue}
        mode="ribbon"
        phase={1.4}
      />

      <pointLight position={[13, 10.5, -29.5]} intensity={34} distance={30} color="#FFE3B3" />
    </group>
  );
}

const PORTAL_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PORTAL_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 colorA;
  uniform vec3 colorB;
  uniform vec3 colorC;
  varying vec2 vUv;
  void main() {
    vec2 centred = vUv - 0.5;
    float dist = length(centred * vec2(1.0, 0.72));
    float rings = sin(dist * 26.0 - uTime * 1.1) * 0.5 + 0.5;
    vec3 color = mix(colorA, colorB, smoothstep(0.0, 0.85, vUv.y));
    color = mix(color, colorC, rings * 0.35);
    float alpha = smoothstep(0.52, 0.18, dist) * (0.55 + rings * 0.3);
    gl_FragColor = vec4(color, alpha);
  }
`;
