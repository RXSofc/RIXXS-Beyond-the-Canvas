import * as THREE from "three";
import type { LocationId, Vec3 } from "../types/experience";

export interface CinematicWaypoint {
  /** Sequence this waypoint belongs to, e.g. "A — Arrival". */
  sequence: string;
  position: Vec3;
  lookAt: Vec3;
  fov: number;
}

/**
 * Configurable cinematic journeys, one waypoint list per location.
 * Future locations add an entry here; the rig, scroll system, and
 * nearest-waypoint return all work unchanged.
 */
export const cinematicPaths: Partial<Record<LocationId, readonly CinematicWaypoint[]>> = {
  "the-awakening": [
    // Sequence A — Arrival: the floating world from afar.
    { sequence: "A — Arrival", position: [17, 9.5, 31], lookAt: [0, 3, -4], fov: 40 },
    { sequence: "A — Arrival", position: [11.5, 6.8, 24.5], lookAt: [0, 3.2, -3], fov: 40 },
    // Sequence B — The Approach: descending the stair axis toward the sanctuary.
    { sequence: "B — The Approach", position: [5.5, 3.4, 17.5], lookAt: [0, 3.6, -2.5], fov: 41 },
    { sequence: "B — The Approach", position: [1.6, 2.4, 11.5], lookAt: [0, 3.8, -2.5], fov: 42 },
    // Sequence C — The Discovery: the colossal hand, then the gilded frame.
    { sequence: "C — The Discovery", position: [-5.8, 5.0, 13.5], lookAt: [-12.4, 5.4, 7.6], fov: 42 },
    { sequence: "C — The Discovery", position: [-2.9, 3.5, 5.2], lookAt: [0, 3.9, -2.4], fov: 43 },
    // Sequence D — The Overview: pull wide, then leave the sanctuary.
    { sequence: "D — The Overview", position: [9.5, 8.0, 13.5], lookAt: [0, 3, -3], fov: 41 },
    { sequence: "D — The Overview", position: [13.5, 10.5, 22.5], lookAt: [0, 3, -4], fov: 40 },
    // Sequence E — The Origin (west): who built this place.
    { sequence: "E — The Origin", position: [-11, 8.5, 3], lookAt: [-24, 5.5, -14], fov: 41 },
    { sequence: "E — The Origin", position: [-18.5, 7.5, -6], lookAt: [-24, 5.5, -14], fov: 42 },
    // Sequence F — The Atelier (east): the three worlds on display.
    { sequence: "F — The Atelier", position: [11, 9.5, 4], lookAt: [24, 6.5, -12], fov: 41 },
    { sequence: "F — The Atelier", position: [18.5, 8.5, -4], lookAt: [24, 6.5, -12], fov: 42 },
    // Sequence G — The Mindscape (high north-west): ideas in orbit.
    { sequence: "G — The Mindscape", position: [-3, 15, -15], lookAt: [-13, 12.5, -29], fov: 42 },
    { sequence: "G — The Mindscape", position: [-8.5, 13.5, -21.5], lookAt: [-13, 12.5, -29], fov: 43 },
    // Sequence H — The Beyond (north-east): the portal, then farewell.
    { sequence: "H — The Beyond", position: [3, 12, -17], lookAt: [13, 9.5, -32], fov: 42 },
    { sequence: "H — The Beyond", position: [8.5, 10.5, -23.5], lookAt: [13, 9.5, -32], fov: 43 },
    { sequence: "H — The Beyond", position: [0, 17, 36], lookAt: [0, 4, -12], fov: 40 },
  ],
};

export interface CinematicSample {
  position: THREE.Vector3;
  lookAt: THREE.Vector3;
  fov: number;
  sequence: string;
}

interface BuiltPath {
  positionCurve: THREE.CatmullRomCurve3;
  lookCurve: THREE.CatmullRomCurve3;
  waypoints: readonly CinematicWaypoint[];
}

const builtPaths = new Map<LocationId, BuiltPath>();

function buildPath(location: LocationId): BuiltPath {
  const cached = builtPaths.get(location);
  if (cached) return cached;
  // The tour lives under "the-awakening" and visits every location;
  // any other location id falls back to it instead of throwing inside
  // the render loop (which froze the journey at 41% when the nearest
  // island centre flipped to The Origin mid-tour).
  const waypoints =
    cinematicPaths[location] ?? cinematicPaths["the-awakening"];
  if (!waypoints || waypoints.length < 2) {
    throw new Error(`No cinematic path defined for ${location}`);
  }
  const built: BuiltPath = {
    waypoints,
    positionCurve: new THREE.CatmullRomCurve3(
      waypoints.map((w) => new THREE.Vector3(...w.position)),
      false,
      "centripetal",
      0.5,
    ),
    lookCurve: new THREE.CatmullRomCurve3(
      waypoints.map((w) => new THREE.Vector3(...w.lookAt)),
      false,
      "centripetal",
      0.5,
    ),
  };
  builtPaths.set(location, built);
  return built;
}

/** Sample the journey at progress 0..1 (segment parameterised, so
 * progress, sequence labels and waypoints stay in step). */
export function sampleCinematicPath(
  location: LocationId,
  progress: number,
  out?: CinematicSample,
): CinematicSample {
  const path = buildPath(location);
  const t = THREE.MathUtils.clamp(progress, 0, 1);
  const sample: CinematicSample = out ?? {
    position: new THREE.Vector3(),
    lookAt: new THREE.Vector3(),
    fov: 40,
    sequence: "",
  };
  path.positionCurve.getPoint(t, sample.position);
  path.lookCurve.getPoint(t, sample.lookAt);

  // FOV + sequence from the surrounding waypoint segment.
  const segments = path.waypoints.length - 1;
  const scaled = t * segments;
  const index = Math.min(segments - 1, Math.floor(scaled));
  const local = scaled - index;
  const a = path.waypoints[index];
  const b = path.waypoints[index + 1];
  sample.fov = THREE.MathUtils.lerp(a.fov, b.fov, local);
  sample.sequence = local < 0.5 ? a.sequence : b.sequence;
  return sample;
}

/**
 * Progress of the path point nearest to a world position — used when
 * returning from Free Roam so scroll syncs to where the visitor is.
 */
export function nearestPathProgress(
  location: LocationId,
  position: { x: number; y: number; z: number },
): number {
  const path = buildPath(location);
  const samples = 160;
  const point = new THREE.Vector3();
  let bestT = 0;
  let bestDistance = Infinity;
  for (let i = 0; i <= samples; i += 1) {
    const t = i / samples;
    path.positionCurve.getPoint(t, point);
    const distance =
      (point.x - position.x) ** 2 + (point.y - position.y) ** 2 + (point.z - position.z) ** 2;
    if (distance < bestDistance) {
      bestDistance = distance;
      bestT = t;
    }
  }
  return bestT;
}
