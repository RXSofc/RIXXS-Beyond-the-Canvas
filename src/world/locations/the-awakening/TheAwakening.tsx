"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { palette } from "@/lib/palette";
import { mulberry32, range } from "@/lib/seeded-random";
import { FloatingIsland } from "@/world/assets/architecture/FloatingIsland";
import { GildedFrame } from "@/world/assets/ornaments/GildedFrame";
import { MarbleArch } from "@/world/assets/architecture/MarbleArch";
import { MarbleColumn } from "@/world/assets/architecture/MarbleColumn";
import { Pediment } from "@/world/assets/architecture/Pediment";
import { Grandeur } from "@/world/assets/architecture/Grandeur";
import { Waterfalls } from "@/world/assets/surreal/Waterfalls";
import { Braziers } from "@/world/assets/ornaments/Braziers";
import { RealStatues } from "@/world/assets/sculptures/RealStatues";
import { Staircase } from "@/world/assets/architecture/Staircase";
import { Statue } from "@/world/assets/sculptures/Statue";
import { Topiary } from "@/world/assets/architecture/Topiary";
import { FlowingFabric } from "@/world/assets/ornaments/FlowingFabric";
import { LaurelWreath } from "@/world/assets/ornaments/LaurelWreath";
import { OrnamentalBorder } from "@/world/assets/ornaments/OrnamentalBorder";
import { ReliefPanel } from "@/world/assets/ornaments/ReliefPanel";
import { Bust } from "@/world/assets/sculptures/Bust";
import { FloatingOrrery } from "@/world/assets/surreal/FloatingOrrery";
import { SculpturalHand } from "@/world/assets/surreal/SculpturalHand";
import { FoundationSetPiece } from "@/world/locations/the-awakening/FoundationSetPiece";
import {
  useAgedStoneMaterial,
  useChampagneMaterial,
  useMarbleMaterial,
} from "@/world/materials/library";

/**
 * THE AWAKENING — first location of The Everdream.
 *
 * Composition (camera looks toward -Z):
 *  foreground  grand staircase descending toward the visitor, statues
 *  focal       colonnaded sanctuary, pediment, great arch, gilded frame
 *  satellites  smaller floating islands + the Part 1 foundation fragment
 *  background  DistantIslands + cloud sea (composed in the scene)
 */
export function TheAwakening() {
  const sanctuaryRef = useRef<THREE.Group>(null);
  const ringsRef = useRef<THREE.Group>(null);
  const orbsRef = useRef<THREE.Group>(null);
  const marble = useMarbleMaterial(3);
  const agedStone = useAgedStoneMaterial(3);
  const champagne = useChampagneMaterial();

  const orbs = useMemo(() => {
    const random = mulberry32(424242);
    return Array.from({ length: 9 }, (_, index) => {
      const angle = (index / 9) * Math.PI * 2 + range(random, -0.2, 0.2);
      const radius = range(random, 8.5, 11.5);
      return {
        position: [
          Math.cos(angle) * radius,
          range(random, 1.2, 6.8),
          Math.sin(angle) * radius * 0.72 - 2,
        ] as [number, number, number],
        radius: range(random, 0.13, 0.26),
      };
    });
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (sanctuaryRef.current) {
      // The main island barely breathes; satellites move more.
      sanctuaryRef.current.position.y = Math.sin(t * 0.22) * 0.06;
    }
    if (ringsRef.current) {
      ringsRef.current.rotation.y += delta * 0.045;
      ringsRef.current.rotation.z = Math.sin(t * 0.1) * 0.06;
    }
    if (orbsRef.current) {
      orbsRef.current.rotation.y -= delta * 0.02;
      orbsRef.current.position.y = Math.sin(t * 0.35) * 0.18;
    }
  });

  const frontColumns = [-6.5, -4.4, -2.3, 2.3, 4.4, 6.5] as const;

  return (
    <group>
      <group ref={sanctuaryRef}>
        {/* ---- Floating island base (elliptical) ---- */}
        <group scale={[1.3, 1, 1]}>
          <mesh material={marble} position={[0, -0.2, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[7.4, 7.9, 0.42, 56]} />
          </mesh>
          <mesh material={marble} position={[0, -0.82, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[8.0, 7.0, 0.85, 56]} />
          </mesh>
          <mesh material={agedStone} position={[0, -2.75, 0]} rotation={[Math.PI, 0.3, 0]} castShadow>
            <coneGeometry args={[6.7, 3.1, 11]} />
          </mesh>
        </group>
        <mesh material={champagne} position={[0, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.3, 1, 1]}>
          <torusGeometry args={[7.15, 0.05, 10, 96]} />
        </mesh>
        {/* Rocks calving off the underside */}
        {([
          [-3.4, -4.6, 1.2, 0.85],
          [2.8, -5.4, -0.6, 0.65],
          [0.4, -6.4, 0.8, 0.5],
          [5.2, -4.1, 2.0, 0.45],
        ] as const).map(([x, y, z, s], index) => (
          <mesh
            key={index}
            material={agedStone}
            position={[x, y, z]}
            rotation={[index * 0.7, index * 1.1, index * 0.4]}
            scale={s}
            castShadow
          >
            <icosahedronGeometry args={[1, 0]} />
          </mesh>
        ))}

        {/* ---- Temple podium ---- */}
        <mesh material={marble} position={[0, 0.3, -2.6]} castShadow receiveShadow>
          <boxGeometry args={[14.2, 0.6, 6.2]} />
        </mesh>
        <mesh material={champagne} position={[0, 0.62, 0.52]} castShadow>
          <boxGeometry args={[14.2, 0.07, 0.1]} />
        </mesh>
        {/* Podium front steps */}
        {[0, 1, 2].map((step) => (
          <mesh
            key={step}
            material={marble}
            position={[0, 0.42 - step * 0.19, 0.95 + step * 0.42]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[5.4 - step * 0.0, 0.19, 0.46]} />
          </mesh>
        ))}
        {/* Relief medallions on the podium face */}
        {([-4.9, 4.9] as const).map((x) => (
          <group key={x} position={[x, 0.3, 0.54]}>
            <mesh material={champagne} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.4, 0.4, 0.09, 28]} />
            </mesh>
            <mesh material={marble} position={[0, 0, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.26, 0.26, 0.05, 28]} />
            </mesh>
          </group>
        ))}

        {/* ---- Colonnade ---- */}
        {frontColumns.map((x) => (
          <MarbleColumn key={`front-${x}`} position={[x, 0.6, 0.2]} height={5.2} radius={0.42} detailed />
        ))}
        {([-6.5, -4.4, 4.4, 6.5] as const).map((x) => (
          <MarbleColumn key={`back-${x}`} position={[x, 0.6, -5.3]} height={5.2} radius={0.42} />
        ))}
        {([-6.5, 6.5] as const).map((x) => (
          <MarbleColumn key={`side-${x}`} position={[x, 0.6, -2.55]} height={5.2} radius={0.42} />
        ))}

        {/* Entablature beams */}
        <mesh material={marble} position={[0, 6.02, 0.2]} castShadow receiveShadow>
          <boxGeometry args={[14.4, 0.46, 1.05]} />
        </mesh>
        <mesh material={marble} position={[0, 6.02, -5.3]} castShadow receiveShadow>
          <boxGeometry args={[14.4, 0.46, 1.05]} />
        </mesh>
        {([-6.5, 6.5] as const).map((x) => (
          <mesh key={x} material={marble} position={[x, 6.02, -2.55]} castShadow receiveShadow>
            <boxGeometry args={[1.05, 0.46, 6.6]} />
          </mesh>
        ))}
        <mesh material={champagne} position={[0, 5.76, 0.2]} castShadow>
          <boxGeometry args={[14.4, 0.08, 1.12]} />
        </mesh>

        {/* Pediment crowning the front */}
        <Pediment position={[0, 6.28, 0.2]} width={13.6} height={2.0} depth={1.0} />
        <Grandeur />
        <Waterfalls />
        <Braziers />
        <RealStatues />

        {/* Ornamental borders: dentils under the cornice, egg-and-dart on the podium */}
        <OrnamentalBorder position={[0, 5.62, 0.78]} length={13.8} style="dentil" />
        <OrnamentalBorder position={[0, 0.34, 0.56]} length={13.6} style="egg-and-dart" spacing={0.42} />

        {/* Silk banners hanging between the front columns */}
        <FlowingFabric position={[-3.35, 4.05, 0.72]} width={1.65} height={3.1} color={palette.cloudPink} phase={0} />
        <FlowingFabric position={[3.35, 4.05, 0.72]} width={1.65} height={3.1} color={palette.softLilac} phase={2.2} />

        {/* ---- Great arch + gilded frame (the focal point) ---- */}
        <MarbleArch position={[0, 0.6, -4.1]} width={8.6} height={9.0} depth={0.8} />
        {/* Laurel wreath encircling the frame inside the arch opening */}
        <LaurelWreath position={[0, 4.55, -3.55]} radius={2.95} />
        <GildedFrame position={[0, 3.75, -2.3]} scale={1.5} />
        {/* Relief panels carved into the arch legs */}
        <ReliefPanel position={[-3.82, 2.5, -3.62]} width={0.82} height={2.3} motif="sunburst" />
        <ReliefPanel position={[3.82, 2.5, -3.62]} width={0.82} height={2.3} motif="waves" />
        {/* A silk ribbon streaming from the arch toward the hand */}
        <FlowingFabric
          position={[-6.4, 7.6, -1.6]}
          rotation={[0, 0.35, 0.12]}
          width={7.5}
          height={0.85}
          color={palette.dreamLavender}
          mode="ribbon"
          phase={1.1}
        />

        {/* Armillary rings turning slowly around the arch */}
        <group ref={ringsRef} position={[0, 4.6, -3.1]}>
          <mesh material={champagne} rotation={[Math.PI / 2.35, 0.3, 0]}>
            <torusGeometry args={[5.9, 0.035, 10, 110]} />
          </mesh>
          <mesh material={champagne} rotation={[Math.PI / 1.85, -0.45, 0.2]}>
            <torusGeometry args={[6.55, 0.028, 10, 110]} />
          </mesh>
        </group>

        {/* ---- Guardian statues + garden ---- */}
        <Statue position={[-6.3, 0.6, 1.9]} rotationY={0.16} scale={1.45} winged />
        <Statue position={[6.3, 0.6, 1.9]} rotationY={-0.16} scale={1.45} winged />
        <Statue position={[-3.35, 0.6, -4.6]} rotationY={0.35} scale={0.95} variant="muse" />
        <Statue position={[3.35, 0.6, -4.6]} rotationY={-0.35} scale={0.95} variant="oracle" />
        <Statue position={[-8.7, 0, 3.6]} rotationY={0.55} scale={1.05} variant="veiled" />
        <Statue position={[8.7, 0, 3.6]} rotationY={-0.55} scale={1.05} variant="muse" />
        <Topiary position={[-4.7, 0, 2.6]} variant="blossom" />
        <Topiary position={[4.7, 0, 2.6]} variant="blossom" />
        <Topiary position={[-8.1, 0, -0.6]} variant="cypress" scale={1.15} />
        <Topiary position={[8.1, 0, -0.6]} variant="cypress" scale={1.15} />

        {/* ---- Balustrade along the front rim (gap at the stair) ---- */}
        <FrontBalustrade />

        {/* ---- Grand staircase descending toward the visitor ---- */}
        <Staircase position={[0, 0, 6.4]} steps={16} width={5} rise={0.26} run={0.55} />

        {/* Stepping-stone paths toward the satellite islands */}
        <SteppingStones from={[-9.2, 0.1, 2.4]} to={[-12.6, 1.5, 4.2]} count={5} />
        <SteppingStones from={[9.2, 0.1, -1.2]} to={[12.7, 2.2, -2.6]} count={5} />
      </group>

      {/* ---- Satellite islands (midground) ---- */}
      <FloatingIsland position={[-14.8, 1.7, 4.6]} scale={0.88} rotationY={0.6} variant="garden" phase={1.1}>
        <Statue position={[0.4, 0.18, 1.1]} rotationY={0.4} scale={0.8} variant="oracle" pedestal={false} />
      </FloatingIsland>
      <FloatingIsland position={[14.9, 2.5, -3.0]} scale={0.92} rotationY={-0.5} variant="arch" phase={2.6}>
        <Bust position={[0, 0.18, 0.6]} rotationY={-0.2} scale={0.85} hairstyle="bun" gaze={-0.45} />
      </FloatingIsland>
      <FloatingIsland position={[-13.2, -2.0, -9.5]} scale={0.72} rotationY={0.9} variant="colonnade" phase={4.2} />
      <FloatingIsland position={[13.6, -1.1, 7.8]} scale={0.68} rotationY={-0.85} variant="temple" phase={0.3} />

      {/* The Part 1 foundation fragment, kept as a satellite relic */}
      <group position={[-16.2, 5.6, -6.5]} rotation={[0, 0.55, 0]} scale={0.42}>
        <FoundationSetPiece />
      </group>

      {/* Busts guarding the foot of the grand staircase */}
      <Bust position={[-3.9, -3.55, 13.4]} rotationY={0.3} scale={1.15} hairstyle="laurel" gaze={0.35} />
      <Bust position={[3.9, -3.55, 13.4]} rotationY={-0.3} scale={1.15} hairstyle="curls" gaze={-0.3} />
      <Bust position={[-7.6, 0, 5.6]} rotationY={0.7} scale={0.95} hairstyle="bun" gaze={0.5} />

      {/* Surreal landmarks: the colossal hand and the escaped orrery */}
      <SculpturalHand position={[-12.4, 4.4, 7.6]} rotation={[0.1, 0.55, -0.28]} scale={1.35} />
      <FloatingOrrery position={[12.2, 6.4, 6.2]} scale={1.15} />

      {/* Impossible staircase fragment, inverted in the distance */}
      <group position={[-19.5, 9.5, -13]} rotation={[0.2, 0.7, 2.85]} scale={0.72}>
        <Staircase steps={11} width={3.4} rise={0.26} run={0.55} />
      </group>

      {/* ---- Orbiting lantern orbs ---- */}
      <group ref={orbsRef}>
        {orbs.map((orb, index) => (
          <mesh key={index} position={orb.position} castShadow>
            <sphereGeometry args={[orb.radius, 18, 14]} />
            <meshStandardMaterial
              color={palette.ivory}
              emissive={palette.champagne}
              emissiveIntensity={0.9}
              roughness={0.35}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** Instanced balusters + curved handrails following the elliptical rim. */
function FrontBalustrade() {
  const marble = useMarbleMaterial(2);
  const balustersRef = useRef<THREE.InstancedMesh>(null);

  const { positions, railGeometries } = useMemo(() => {
    const rx = 9.25;
    const rz = 6.95;
    const pts: THREE.Vector3[] = [];
    // Front arc only (sin > 0), leaving a centre gap for the staircase.
    for (let i = 0; i <= 56; i += 1) {
      const angle = (i / 56) * Math.PI; // 0..PI sweeps the front rim
      const x = Math.cos(angle) * rx;
      const z = Math.sin(angle) * rz;
      if (Math.abs(x) < 3.1 && z > 5.4) continue;
      pts.push(new THREE.Vector3(x, 0.36, z));
    }
    const left = pts.filter((p) => p.x < 0).map((p) => new THREE.Vector3(p.x, 0.78, p.z));
    const right = pts.filter((p) => p.x >= 0).map((p) => new THREE.Vector3(p.x, 0.78, p.z));
    const makeRail = (points: THREE.Vector3[]) =>
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 48, 0.07, 10, false);
    return { positions: pts, railGeometries: [makeRail(left), makeRail(right)] };
  }, []);

  useLayoutEffect(() => {
    const mesh = balustersRef.current;
    if (!mesh) return;
    const matrix = new THREE.Matrix4();
    const quaternion = new THREE.Quaternion();
    const scale = new THREE.Vector3(1, 1, 1);
    positions.forEach((point, index) => {
      matrix.compose(point, quaternion, scale);
      mesh.setMatrixAt(index, matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [positions]);

  return (
    <group>
      <instancedMesh
        ref={balustersRef}
        args={[undefined, undefined, positions.length]}
        material={marble}
        castShadow
        frustumCulled={false}
      >
        <cylinderGeometry args={[0.05, 0.075, 0.72, 10]} />
      </instancedMesh>
      {railGeometries.map((geometry, index) => (
        <mesh key={index} geometry={geometry} material={marble} castShadow receiveShadow />
      ))}
    </group>
  );
}

/** Floating slabs arcing between two points — a path that trusts the dream. */
function SteppingStones({
  from,
  to,
  count,
}: {
  from: [number, number, number];
  to: [number, number, number];
  count: number;
}) {
  const marble = useMarbleMaterial(1.5);
  const champagne = useChampagneMaterial();
  const groupRef = useRef<THREE.Group>(null);

  const stones = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => {
        const t = (index + 1) / (count + 1);
        return {
          position: [
            THREE.MathUtils.lerp(from[0], to[0], t),
            THREE.MathUtils.lerp(from[1], to[1], t) + Math.sin(t * Math.PI) * 0.35,
            THREE.MathUtils.lerp(from[2], to[2], t),
          ] as [number, number, number],
          rotationY: t * 0.9 - 0.45,
          scale: 1 - t * 0.25,
        };
      }),
    [from, to, count],
  );

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.09;
  });

  return (
    <group ref={groupRef}>
      {stones.map((stone, index) => (
        <group key={index} position={stone.position} rotation={[0, stone.rotationY, 0]} scale={stone.scale}>
          <mesh material={marble} castShadow receiveShadow>
            <cylinderGeometry args={[0.85, 0.62, 0.24, 7]} />
          </mesh>
          <mesh material={champagne} position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.68, 0.03, 8, 7]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
