"use client";

import { MarbleArch } from "@/world/assets/architecture/MarbleArch";
import { MarbleColumn } from "@/world/assets/architecture/MarbleColumn";
import {
  useAgedStoneMaterial,
  useChampagneMaterial,
  useMarbleMaterial,
  usePastelMarbleMaterial,
} from "@/world/materials/library";

/**
 * Monumental layer for The Awakening (Ariiq, 2026-12-15: "lebih megah
 * dan wah"): a ribbed Renaissance dome with lantern and spire rising
 * behind the great arch, twin campanile towers flanking the
 * sanctuary, obelisks on the stair axis, and a row of gilded finials
 * crowning the entablature. All procedural, shared materials.
 */
export function Grandeur() {
  const marble = useMarbleMaterial(2);
  const pastel = usePastelMarbleMaterial(2);
  const agedStone = useAgedStoneMaterial(2);
  const champagne = useChampagneMaterial();

  return (
    <group>
      {/* ---- The dome: drum, ribbed cupola, lantern, spire ---- */}
      <group position={[0, 0, -8.6]}>
        <mesh material={marble} position={[0, 3.4, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[4.6, 4.9, 6.8, 24]} />
        </mesh>
        <mesh material={champagne} position={[0, 6.85, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[4.65, 0.14, 10, 40]} />
        </mesh>
        {Array.from({ length: 12 }, (_, i) => {
          const angle = (i / 12) * Math.PI * 2;
          return (
            <MarbleColumn
              key={i}
              position={[Math.cos(angle) * 4.85, 0.4, Math.sin(angle) * 4.85]}
              height={6.2}
              radius={0.3}
            />
          );
        })}
        <mesh material={pastel} position={[0, 6.8, 0]} castShadow>
          <sphereGeometry args={[4.7, 36, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        {[0.32, 0.58, 0.82].map((t) => (
          <mesh
            key={t}
            material={champagne}
            position={[0, 6.8 + Math.cos(t * Math.PI * 0.5) * 4.7, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <torusGeometry args={[Math.sin(t * Math.PI * 0.5) * 4.72, 0.07, 8, 44]} />
          </mesh>
        ))}
        <mesh material={marble} position={[0, 11.9, 0]} castShadow>
          <cylinderGeometry args={[0.85, 1.05, 1.1, 16]} />
        </mesh>
        <mesh material={pastel} position={[0, 12.45, 0]} castShadow>
          <coneGeometry args={[1.15, 1.7, 16]} />
        </mesh>
        <mesh material={champagne} position={[0, 13.75, 0]}>
          <sphereGeometry args={[0.34, 18, 14]} />
        </mesh>
        <pointLight position={[0, 13.8, 0]} intensity={26} distance={30} color="#FFC98A" />
      </group>

      {/* ---- Twin campanile towers ---- */}
      {[-10.6, 10.6].map((x) => (
        <group key={x} position={[x, 0, -3.4]}>
          <mesh material={agedStone} position={[0, -1.6, 0]} rotation={[Math.PI, 0.4, 0]} castShadow>
            <coneGeometry args={[2.3, 3.6, 7]} />
          </mesh>
          <mesh material={marble} position={[0, 3.6, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.5, 7.2, 2.5]} />
          </mesh>
          <mesh material={champagne} position={[0, 7.3, 0]} castShadow>
            <boxGeometry args={[2.9, 0.28, 2.9]} />
          </mesh>
          <MarbleArch position={[0, 7.45, 0]} width={2.3} height={3.1} depth={2.2} />
          <mesh material={pastel} position={[0, 11.6, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[2.15, 2.6, 4]} />
          </mesh>
          <mesh material={champagne} position={[0, 13.25, 0]}>
            <sphereGeometry args={[0.3, 16, 12]} />
          </mesh>
          <pointLight position={[0, 9.2, 0]} intensity={12} distance={16} color="#FFC98A" />
        </group>
      ))}

      {/* ---- Obelisks flanking the stair axis ---- */}
      {[-5.6, 5.6].map((x) => (
        <group key={x} position={[x, 0, 8.6]}>
          <mesh material={marble} position={[0, 0.55, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.15, 1.1, 1.15]} />
          </mesh>
          <mesh material={pastel} position={[0, 3.6, 0]} castShadow>
            <cylinderGeometry args={[0.3, 0.52, 5.0, 4]} />
          </mesh>
          <mesh material={champagne} position={[0, 6.45, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[0.42, 0.75, 4]} />
          </mesh>
        </group>
      ))}

      {/* ---- Arched bridges to the satellite islands ---- */}
      {[
        { position: [-11.2, 1.1, 2.6] as const, rotation: [0, 0.62, 0] as const },
        { position: [11.4, 1.5, 1.2] as const, rotation: [0, -0.72, 0] as const },
        { position: [-10.4, 0.2, -6.4] as const, rotation: [0, 1.15, 0] as const },
        { position: [10.6, 0.5, -7.2] as const, rotation: [0, -1.2, 0] as const },
      ].map((bridge, i) => (
        <group key={i} position={[...bridge.position]} rotation={[...bridge.rotation]}>
          <mesh material={marble} castShadow receiveShadow>
            <boxGeometry args={[6.4, 0.28, 1.5]} />
          </mesh>
          <mesh material={champagne} position={[0, 0.52, 0.72]}>
            <boxGeometry args={[6.4, 0.09, 0.09]} />
          </mesh>
          <mesh material={champagne} position={[0, 0.52, -0.72]}>
            <boxGeometry args={[6.4, 0.09, 0.09]} />
          </mesh>
          {[-2.6, -1.3, 0, 1.3, 2.6].map((x) => (
            <mesh key={x} material={marble} position={[x, 0.26, 0.72]}>
              <cylinderGeometry args={[0.05, 0.05, 0.52, 8]} />
            </mesh>
          ))}
          {[-2.6, -1.3, 0, 1.3, 2.6].map((x) => (
            <mesh key={x} material={marble} position={[x, 0.26, -0.72]}>
              <cylinderGeometry args={[0.05, 0.05, 0.52, 8]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* ---- Gilded finials crowning the entablature ---- */}
      {[-6.5, -4.4, -2.3, 0, 2.3, 4.4, 6.5].map((x) => (
        <group key={x} position={[x, 6.35, 0.2]}>
          <mesh material={marble} position={[0, 0.28, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.16, 0.56, 10]} />
          </mesh>
          <mesh material={champagne} position={[0, 0.78, 0]}>
            <sphereGeometry args={[x === 0 ? 0.3 : 0.21, 16, 12]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
