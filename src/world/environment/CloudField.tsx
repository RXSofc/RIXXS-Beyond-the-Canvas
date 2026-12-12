"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mulberry32, range } from "@/lib/seeded-random";

interface CloudFieldProps {
  puffCount: number;
}

const LOBES_PER_CLOUD = 7;

/**
 * Dusk clouds built the way real cumulus reads: every cloud is a
 * cluster of overlapping lobes (flat-ish base, domed top), rendered
 * in ONE instanced draw with a soft shader — fresnel edge fade so
 * silhouettes dissolve instead of ending in a hard pancake rim,
 * slate shadow underneath, amber rim where the low sun catches it.
 */
export function CloudField({ puffCount }: CloudFieldProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const total = puffCount * LOBES_PER_CLOUD;

  const lobes = useMemo(() => {
    const random = mulberry32(112358);
    const result: {
      position: THREE.Vector3;
      scale: THREE.Vector3;
      tint: number;
    }[] = [];
    for (let cloud = 0; cloud < puffCount; cloud += 1) {
      const angle = random() * Math.PI * 2;
      const radius = range(random, 15, 46);
      const below = cloud % 3 !== 0;
      const centre = new THREE.Vector3(
        Math.cos(angle) * radius,
        below ? range(random, -10.5, -5) : range(random, 6.5, 13.5),
        Math.sin(angle) * radius - 8,
      );
      const cloudScale = range(random, 1.6, 3.4);
      for (let lobe = 0; lobe < LOBES_PER_CLOUD; lobe += 1) {
        const isCore = lobe === 0;
        const spread = isCore ? 0 : range(random, 0.55, 1.5) * cloudScale;
        const theta = random() * Math.PI * 2;
        const lobeRadius =
          cloudScale * (isCore ? range(random, 0.95, 1.25) : range(random, 0.45, 0.85));
        result.push({
          position: new THREE.Vector3(
            centre.x + Math.cos(theta) * spread,
            centre.y +
              (isCore
                ? lobeRadius * 0.34
                : range(random, -0.12, 0.3) * cloudScale),
            centre.z + Math.sin(theta) * spread * 0.72,
          ),
          scale: new THREE.Vector3(
            lobeRadius * range(random, 1.05, 1.4),
            lobeRadius * range(random, 0.62, 0.85),
            lobeRadius * range(random, 0.85, 1.15),
          ),
          tint: random(),
        });
      }
    }
    return result;
  }, [puffCount]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          sunDirection: {
            value: new THREE.Vector3(0.72, 0.25, -0.36).normalize(),
          },
          shadowColor: { value: new THREE.Color("#3C4258") },
          midColor: { value: new THREE.Color("#6E7690") },
          litColor: { value: new THREE.Color("#B9B4C4") },
          rimColor: { value: new THREE.Color("#E8A878") },
        },
        vertexShader: /* glsl */ `
          varying vec3 vNormal;
          varying vec3 vWorldPos;
          varying float vTint;
          void main() {
            #ifdef USE_INSTANCING_COLOR
              vTint = instanceColor.r;
            #else
              vTint = 0.5;
            #endif
            vec4 worldPos = modelMatrix * instanceMatrix * vec4(position, 1.0);
            vWorldPos = worldPos.xyz;
            vNormal = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
            gl_Position = projectionMatrix * viewMatrix * worldPos;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 sunDirection;
          uniform vec3 shadowColor;
          uniform vec3 midColor;
          uniform vec3 litColor;
          uniform vec3 rimColor;
          varying vec3 vNormal;
          varying vec3 vWorldPos;
          varying float vTint;
          void main() {
            vec3 normal = normalize(vNormal);
            vec3 viewDir = normalize(cameraPosition - vWorldPos);
            float facing = abs(dot(viewDir, normal));
            float alpha = smoothstep(0.0, 0.55, facing) * 0.94;
            float diffuse = clamp(dot(normal, sunDirection) * 0.5 + 0.5, 0.0, 1.0);
            vec3 color = mix(shadowColor, midColor, smoothstep(0.15, 0.65, diffuse));
            color = mix(color, litColor, smoothstep(0.62, 0.95, diffuse) * 0.75);
            float rim = pow(1.0 - facing, 2.6) * diffuse;
            color += rimColor * rim * 0.55;
            color *= 0.92 + vTint * 0.16;
            gl_FragColor = vec4(color, alpha);
          }
        `,
      }),
    [],
  );

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const matrix = new THREE.Matrix4();
    const quaternion = new THREE.Quaternion();
    const color = new THREE.Color();
    lobes.forEach((lobe, index) => {
      matrix.compose(lobe.position, quaternion, lobe.scale);
      mesh.setMatrixAt(index, matrix);
      color.setRGB(lobe.tint, lobe.tint, lobe.tint);
      mesh.setColorAt(index, color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [lobes]);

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
        args={[undefined, undefined, total]}
        material={material}
        frustumCulled={false}
        renderOrder={-2}
      >
        <sphereGeometry args={[1, 24, 18]} />
      </instancedMesh>
    </group>
  );
}
