"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { palette } from "@/lib/palette";
import { useChampagneMaterial } from "@/world/materials/library";

/**
 * The empty gilded canvas — the project's emblem. It levitates and
 * breathes slowly; in The Awakening it becomes the doorway the visitor
 * passes through. The inner surface is a living pastel gradient, not
 * a flat image.
 */
export function GildedFrame({
  position = [0, 2.55, 0],
  scale = 1,
}: {
  position?: [number, number, number];
  scale?: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const champagne = useChampagneMaterial();

  const innerMaterialRef = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      colorA: { value: new THREE.Color(palette.softLilac) },
      colorB: { value: new THREE.Color(palette.cloudPink) },
      colorC: { value: new THREE.Color(palette.powderBlue) },
    }),
    [],
  );

  useFrame((state) => {
    const group = groupRef.current;
    if (!group) return;
    const t = state.clock.elapsedTime;
    group.position.y = position[1] + Math.sin(t * 0.55) * 0.09;
    group.rotation.y = Math.sin(t * 0.22) * 0.05;
    if (innerMaterialRef.current) innerMaterialRef.current.uniforms.uTime.value = t;
  });

  const width = 2.1;
  const height = 2.9;
  const bar = 0.16;
  const depth = 0.14;

  return (
    <group ref={groupRef} position={position} scale={scale}>
      {/* Outer frame */}
      <mesh material={champagne} position={[0, height / 2, 0]} castShadow>
        <boxGeometry args={[width + bar * 2, bar, depth]} />
      </mesh>
      <mesh material={champagne} position={[0, -height / 2, 0]} castShadow>
        <boxGeometry args={[width + bar * 2, bar, depth]} />
      </mesh>
      <mesh material={champagne} position={[-width / 2 - bar / 2, 0, 0]} castShadow>
        <boxGeometry args={[bar, height, depth]} />
      </mesh>
      <mesh material={champagne} position={[width / 2 + bar / 2, 0, 0]} castShadow>
        <boxGeometry args={[bar, height, depth]} />
      </mesh>
      {/* Corner ornaments */}
      {([
        [-width / 2 - bar / 2, height / 2],
        [width / 2 + bar / 2, height / 2],
        [-width / 2 - bar / 2, -height / 2],
        [width / 2 + bar / 2, -height / 2],
      ] as const).map(([x, y]) => (
        <mesh key={`${x}-${y}`} material={champagne} position={[x, y, 0]} castShadow>
          <sphereGeometry args={[0.15, 18, 14]} />
        </mesh>
      ))}
      {/* Living canvas surface */}
      <mesh>
        <planeGeometry args={[width, height]} />
        <shaderMaterial
          ref={innerMaterialRef}
          transparent
          side={THREE.DoubleSide}
          uniforms={uniforms}
          vertexShader={INNER_VERTEX_SHADER}
          fragmentShader={INNER_FRAGMENT_SHADER}
        />
      </mesh>
    </group>
  );
}

const INNER_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const INNER_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 colorA;
  uniform vec3 colorB;
  uniform vec3 colorC;
  varying vec2 vUv;
  void main() {
    float wave = sin((vUv.x + vUv.y) * 5.0 + uTime * 0.35) * 0.5 + 0.5;
    vec3 color = mix(colorA, colorB, smoothstep(0.0, 0.75, vUv.y));
    color = mix(color, colorC, wave * 0.45);
    float edge = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x)
               * smoothstep(0.0, 0.16, vUv.y) * smoothstep(1.0, 0.84, vUv.y);
    gl_FragColor = vec4(color, 0.32 + edge * 0.5);
  }
`;
