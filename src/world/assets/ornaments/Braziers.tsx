"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useChampagneMaterial, useMarbleMaterial } from "@/world/materials/library";

/** Lit braziers lining the podium and stair (reference image). */
const SPOTS: [number, number, number][] = [
  [-3.4, 0.6, 3.4], [3.4, 0.6, 3.4],
  [-5.9, 0.6, 0.9], [5.9, 0.6, 0.9],
  [-2.9, -1.4, 10.6], [2.9, -1.4, 10.6],
  [-2.9, -3.3, 13.6], [2.9, -3.3, 13.6],
];

export function Braziers() {
  const marble = useMarbleMaterial(1);
  const champagne = useChampagneMaterial();
  const flamesRef = useRef<THREE.Group>(null);
  const flameMaterialRef = useRef<THREE.ShaderMaterial>(null);
  const flameMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: { uTime: { value: 0 } },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          varying vec2 vUv;
          void main() {
            vec2 c = vUv - vec2(0.5, 0.32);
            float flicker = sin(uTime * 11.0 + vUv.y * 9.0) * 0.035;
            float d = length(c * vec2(2.6, 1.55)) + flicker;
            float body = smoothstep(0.5, 0.05, d);
            vec3 color = mix(vec3(0.85, 0.32, 0.05), vec3(1.0, 0.72, 0.25), body);
            color = mix(color, vec3(1.0, 0.95, 0.75), smoothstep(0.45, 0.9, body));
            gl_FragColor = vec4(color, body * 0.9);
          }
        `,
      }),
    [],
  );
  useFrame((state) => {
    if (flameMaterialRef.current) flameMaterialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    const group = flamesRef.current;
    if (group) {
      group.children.forEach((child, i) => {
        child.rotation.y = Math.atan2(
          state.camera.position.x - child.getWorldPosition(new THREE.Vector3()).x,
          state.camera.position.z - child.getWorldPosition(new THREE.Vector3()).z,
        );
        const s = 1 + Math.sin(state.clock.elapsedTime * 9 + i * 1.7) * 0.08;
        child.scale.set(s, 2 - s, 1);
      });
    }
  });
  return (
    <group>
      {SPOTS.map((spot, i) => (
        <group key={i} position={spot}>
          <mesh material={marble} position={[0, 0.42, 0]} castShadow>
            <cylinderGeometry args={[0.13, 0.3, 0.84, 10]} />
          </mesh>
          <mesh material={champagne} position={[0, 0.92, 0]} castShadow>
            <cylinderGeometry args={[0.42, 0.2, 0.26, 14]} />
          </mesh>
          {i % 2 === 0 && (
            <pointLight position={[0, 1.5, 0]} intensity={7} distance={9} color="#FF9A4D" />
          )}
        </group>
      ))}
      <group ref={flamesRef}>
        {SPOTS.map((spot, i) => (
          <mesh key={i} position={[spot[0], spot[1] + 1.45, spot[2]]}>
            <planeGeometry args={[0.62, 0.95]} />
            <primitive attach="material" object={flameMaterial} ref={flameMaterialRef} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
