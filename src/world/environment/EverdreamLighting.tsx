"use client";

import { palette } from "@/lib/palette";

/** Ethereal pastel lighting: golden key sun, lavender sky fill, pink bounce. */
export function EverdreamLighting({
  shadows,
  shadowMapSize = 2048,
}: {
  shadows: boolean;
  shadowMapSize?: number;
}) {
  return (
    <>
      <hemisphereLight args={["#6E7FA8", "#332A44", 0.78]} />
      <ambientLight intensity={0.3} color="#8A94B8" />
      <directionalLight
        position={[20, 7, -10]}
        intensity={3.1}
        color="#FFB37A"
        castShadow={shadows}
        shadow-mapSize={[shadowMapSize, shadowMapSize]}
        shadow-camera-left={-19}
        shadow-camera-right={19}
        shadow-camera-top={19}
        shadow-camera-bottom={-19}
        shadow-camera-near={1}
        shadow-camera-far={60}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-10, 4, 10]} intensity={0.55} color="#7A86B8" />
      <pointLight position={[0, 4.2, 3.5]} intensity={20} distance={22} color={palette.champagne} />
    </>
  );
}
