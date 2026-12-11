"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { palette } from "@/lib/palette";

/**
 * Gradient sky dome (powder blue -> cloud pink -> dream lavender) with a
 * soft golden sun glow baked into the shader. Real geometry, so parallax
 * and fog behave spatially instead of like a flat backdrop image.
 */
export function SkyDome() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          topColor: { value: new THREE.Color(palette.powderBlue) },
          midColor: { value: new THREE.Color(palette.cloudPink) },
          bottomColor: { value: new THREE.Color(palette.dreamLavender) },
          sunColor: { value: new THREE.Color(palette.champagne) },
          sunDirection: { value: new THREE.Vector3(0.55, 0.38, -0.4).normalize() },
        },
        vertexShader: /* glsl */ `
          varying vec3 vWorldDirection;
          void main() {
            vWorldDirection = normalize(position);
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            gl_Position = projectionMatrix * mvPosition;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 topColor;
          uniform vec3 midColor;
          uniform vec3 bottomColor;
          uniform vec3 sunColor;
          uniform vec3 sunDirection;
          varying vec3 vWorldDirection;
          void main() {
            float h = normalize(vWorldDirection).y;
            vec3 color = h > 0.08
              ? mix(midColor, topColor, smoothstep(0.08, 0.75, h))
              : mix(bottomColor, midColor, smoothstep(-0.55, 0.08, h));
            float sunAmount = max(dot(normalize(vWorldDirection), sunDirection), 0.0);
            color += sunColor * pow(sunAmount, 18.0) * 0.45;
            color += sunColor * pow(sunAmount, 220.0) * 0.8;
            gl_FragColor = vec4(color, 1.0);
          }
        `,
      }),
    [],
  );

  return (
    <mesh material={material} renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[90, 32, 20]} />
    </mesh>
  );
}
