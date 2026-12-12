"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mulberry32, range } from "@/lib/seeded-random";

interface CloudFieldProps {
  puffCount: number;
}

/**
 * Dusk clouds as camera-facing billboards with procedural fbm noise
 * eroding the alpha — soft, wispy edges and internal billow detail
 * instead of solid geometry lobes, which read as balloons up close.
 * One instanced draw call; per-instance seed gives every cloud its
 * own shape. Colour is baked dusk shading: slate base, pale top,
 * faint amber where the low sun catches the upper edge.
 */
export function CloudField({ puffCount }: CloudFieldProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const groupRef = useRef<THREE.Group>(null);

  const clouds = useMemo(() => {
    const random = mulberry32(112358);
    return Array.from({ length: puffCount }, (_, index) => {
      const angle = random() * Math.PI * 2;
      const radius = range(random, 17, 48);
      const below = index % 3 !== 0;
      return {
        position: new THREE.Vector3(
          Math.cos(angle) * radius,
          below ? range(random, -11, -5.5) : range(random, 7, 14),
          Math.sin(angle) * radius - 8,
        ),
        width: range(random, 9, 19),
        height: range(random, 3.6, 7),
        seed: random(),
      };
    });
  }, [puffCount]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          shadowColor: { value: new THREE.Color("#343A4E") },
          midColor: { value: new THREE.Color("#5E657E") },
          litColor: { value: new THREE.Color("#A8A4B8") },
          rimColor: { value: new THREE.Color("#D89A70") },
          fogColor: { value: new THREE.Color("#262040") },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          varying float vSeed;
          varying float vDistance;
          void main() {
            vUv = uv;
            #ifdef USE_INSTANCING_COLOR
              vSeed = instanceColor.r;
            #else
              vSeed = 0.5;
            #endif
            vec3 centre = vec3(instanceMatrix[3]);
            float width = length(vec3(instanceMatrix[0]));
            float height = length(vec3(instanceMatrix[1]));
            vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
            vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
            vec3 worldPos = centre
              + right * position.x * width
              + up * position.y * height;
            vec4 mvPosition = viewMatrix * vec4(worldPos, 1.0);
            vDistance = -mvPosition.z;
            gl_Position = projectionMatrix * mvPosition;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 shadowColor;
          uniform vec3 midColor;
          uniform vec3 litColor;
          uniform vec3 rimColor;
          uniform vec3 fogColor;
          varying vec2 vUv;
          varying float vSeed;
          varying float vDistance;

          float hash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
          }
          float noise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            vec2 u = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
              mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
              u.y
            );
          }
          float fbm(vec2 p) {
            float value = 0.0;
            float amplitude = 0.55;
            for (int i = 0; i < 5; i++) {
              value += amplitude * noise(p);
              p = p * 2.03 + vec2(17.3, 9.1);
              amplitude *= 0.52;
            }
            return value;
          }

          void main() {
            vec2 uv = vUv;
            vec2 centred = uv - 0.5;
            // Elliptical falloff, eroded by noise so edges wisp away.
            float shape = 1.0 - smoothstep(0.08, 0.5, length(centred * vec2(1.0, 1.9)));
            float billow = fbm(uv * vec2(5.0, 3.2) + vSeed * 43.7);
            float detail = fbm(uv * vec2(11.0, 7.0) - vSeed * 21.3);
            float density = shape * smoothstep(0.28, 0.78, billow * 0.72 + detail * 0.42);
            float alpha = density * 0.62;
            if (alpha < 0.004) discard;

            float topLight = clamp(uv.y * 0.75 + billow * 0.45, 0.0, 1.0);
            vec3 color = mix(shadowColor, midColor, smoothstep(0.15, 0.6, topLight));
            color = mix(color, litColor, smoothstep(0.62, 0.98, topLight) * 0.7);
            color += rimColor * smoothstep(0.78, 1.0, uv.y) * density * 0.22;
            // Melt into the dusk fog with distance.
            float fogFactor = smoothstep(30.0, 95.0, vDistance);
            color = mix(color, fogColor, fogFactor * 0.75);
            alpha *= 1.0 - fogFactor * 0.45;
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
    clouds.forEach((cloud, index) => {
      matrix.compose(
        cloud.position,
        quaternion,
        new THREE.Vector3(cloud.width, cloud.height, 1),
      );
      mesh.setMatrixAt(index, matrix);
      color.setRGB(cloud.seed, cloud.seed, cloud.seed);
      mesh.setColorAt(index, color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [clouds]);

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
        material={material}
        frustumCulled={false}
        renderOrder={-2}
      >
        <planeGeometry args={[1, 1]} />
      </instancedMesh>
    </group>
  );
}
