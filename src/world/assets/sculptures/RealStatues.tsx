"use client";

import { Suspense } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

/**
 * Real scanned sculptures (Poly Haven, CC0 — researched 2026-12-15):
 * Gothic Statue by Benny Weimer and Marble Bust 01 by Rico Cilliers.
 * Loaded from Poly Haven's CDN (CORS-open) so the repo stays light;
 * procedural statues remain elsewhere as fallback composition.
 */
const GOTHIC =
  "https://dl.polyhaven.org/file/ph-assets/Models/gltf/1k/gothic_statue/gothic_statue_1k.gltf";
const BUST =
  "https://dl.polyhaven.org/file/ph-assets/Models/gltf/1k/marble_bust_01/marble_bust_01_1k.gltf";

function Model({
  url,
  position,
  rotationY = 0,
  scale = 1,
}: {
  url: string;
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
}) {
  const { scene } = useGLTF(url);
  const clone = scene.clone(true);
  clone.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  return (
    <primitive
      object={clone}
      position={position}
      rotation={[0, rotationY, 0]}
      scale={scale}
    />
  );
}

export function RealStatues() {
  return (
    <Suspense fallback={null}>
      {/* Gothic queens flanking the great arch */}
      <Model url={GOTHIC} position={[-4.9, 0.6, -3.2]} rotationY={0.35} scale={1.55} />
      <Model url={GOTHIC} position={[4.9, 0.6, -3.2]} rotationY={-0.35} scale={1.55} />
      {/* Renaissance busts at the stair foot */}
      <Model url={BUST} position={[-3.9, -3.55, 13.4]} rotationY={0.3} scale={2.1} />
      <Model url={BUST} position={[3.9, -3.55, 13.4]} rotationY={-0.3} scale={2.1} />
    </Suspense>
  );
}

useGLTF.preload(GOTHIC);
useGLTF.preload(BUST);
