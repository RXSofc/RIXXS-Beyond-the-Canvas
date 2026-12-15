"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Waterfalls pouring off the floating islands (Ariiq's 2026-12-15
 * reference): curved sheets with a scrolling streak shader, foam
 * brightening at the lip, dissolving into mist at the bottom.
 */
const FALLS: { position: [number, number, number]; width: number; height: number; rotationY: number }[] = [
  { position: [-11.5, -3.5, 6.5], width: 2.6, height: 13, rotationY: 0.5 },
  { position: [12.2, -3, 5.2], width: 2.2, height: 12, rotationY: -0.45 },
  { position: [-15.5, -2.5, -3], width: 1.9, height: 11, rotationY: 1.1 },
  { position: [16, -2, -6], width: 2.4, height: 12.5, rotationY: -1.0 },
  { position: [-6.5, -4.5, 11.5], width: 1.7, height: 10, rotationY: 0.15 },
  { position: [7.5, -4.5, 11], width: 1.8, height: 10.5, rotationY: -0.12 },
  { position: [0, -5, -14.5], width: 3.2, height: 14, rotationY: 0 },
];

export function Waterfalls() {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: { uTime: { value: 0 } },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            vec3 pos = position;
            pos.z += (1.0 - uv.y) * (1.0 - uv.y) * 0.9;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          varying vec2 vUv;
          float hash(float n) { return fract(sin(n) * 43758.5453); }
          void main() {
            float column = floor(vUv.x * 26.0);
            float speed = 0.55 + hash(column) * 0.5;
            float streak = hash(column + floor((vUv.y * 3.0 + uTime * speed) * 4.0));
            float flow = smoothstep(0.25, 0.95, streak);
            float edge = smoothstep(0.0, 0.22, vUv.x) * smoothstep(1.0, 0.78, vUv.x);
            float lip = smoothstep(0.86, 1.0, vUv.y) * 0.5;
            float mist = smoothstep(0.0, 0.34, vUv.y);
            float alpha = edge * mist * (0.22 + flow * 0.5 + lip);
            vec3 color = mix(vec3(0.45, 0.58, 0.78), vec3(0.88, 0.94, 1.0), flow * 0.7 + lip);
            gl_FragColor = vec4(color, alpha * 0.82);
          }
        `,
      }),
    [],
  );
  useFrame((state) => {
    if (materialRef.current) materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
  });
  return (
    <group>
      {FALLS.map((fall, i) => (
        <mesh
          key={i}
          material={material}
          position={fall.position}
          rotation={[0, fall.rotationY, 0]}
          renderOrder={-1}
        >
          <planeGeometry args={[fall.width, fall.height, 1, 12]} />
        </mesh>
      ))}
    </group>
  );
}
