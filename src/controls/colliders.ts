/**
 * Lightweight collision for Free Roam: analytic colliders (cylinders,
 * spheres, boxes) matching the sanctuary's architecture, plus a ground
 * height function for the island, podium, staircase, and satellites.
 * No physics dependency; resolution is a positional push-out, which is
 * exactly as much as a dream needs.
 */

export interface Vec3Like {
  x: number;
  y: number;
  z: number;
}

export type Collider =
  | { kind: "cylinder"; x: number; z: number; radius: number; yMin: number; yMax: number }
  | { kind: "sphere"; center: Vec3Like; radius: number }
  | { kind: "box"; min: Vec3Like; max: Vec3Like };

const column = (x: number, z: number): Collider => ({
  kind: "cylinder",
  x,
  z,
  radius: 0.62,
  yMin: 0,
  yMax: 6.4,
});

/** Colliders for The Awakening's main island and landmarks. */
export const awakeningColliders: readonly Collider[] = [
  // Sanctuary columns (front, back, sides)
  ...[-6.5, -4.4, -2.3, 2.3, 4.4, 6.5].map((x) => column(x, 0.2)),
  ...[-6.5, -4.4, 4.4, 6.5].map((x) => column(x, -5.3)),
  column(-6.5, -2.55),
  column(6.5, -2.55),
  // Great arch legs
  { kind: "box", min: { x: -4.45, y: 0.4, z: -4.6 }, max: { x: -3.25, y: 9.4, z: -3.6 } },
  { kind: "box", min: { x: 3.25, y: 0.4, z: -4.6 }, max: { x: 4.45, y: 9.4, z: -3.6 } },
  // Gilded frame (you may look, not yet step through)
  { kind: "box", min: { x: -1.9, y: 1.2, z: -2.75 }, max: { x: 1.9, y: 6.3, z: -1.85 } },
  // Entablature + pediment mass
  { kind: "box", min: { x: -7.3, y: 5.7, z: -0.45 }, max: { x: 7.3, y: 8.6, z: 0.85 } },
  // Guardian + garden statues
  { kind: "sphere", center: { x: -6.3, y: 2.2, z: 1.9 }, radius: 1.05 },
  { kind: "sphere", center: { x: 6.3, y: 2.2, z: 1.9 }, radius: 1.05 },
  { kind: "sphere", center: { x: -8.7, y: 1.6, z: 3.6 }, radius: 0.95 },
  { kind: "sphere", center: { x: 8.7, y: 1.6, z: 3.6 }, radius: 0.95 },
  // Topiary planters
  { kind: "cylinder", x: -4.7, z: 2.6, radius: 0.85, yMin: 0, yMax: 2.2 },
  { kind: "cylinder", x: 4.7, z: 2.6, radius: 0.85, yMin: 0, yMax: 2.2 },
  { kind: "cylinder", x: -8.1, z: -0.6, radius: 0.8, yMin: 0, yMax: 2.8 },
  { kind: "cylinder", x: 8.1, z: -0.6, radius: 0.8, yMin: 0, yMax: 2.8 },
  // Busts at the stair foot
  { kind: "cylinder", x: -3.9, z: 13.4, radius: 0.75, yMin: -3.8, yMax: -0.6 },
  { kind: "cylinder", x: 3.9, z: 13.4, radius: 0.75, yMin: -3.8, yMax: -0.6 },
  // Surreal landmarks
  { kind: "sphere", center: { x: -12.4, y: 4.6, z: 7.6 }, radius: 2.6 },
  { kind: "sphere", center: { x: 12.2, y: 6.4, z: 6.2 }, radius: 2.1 },
  // The Origin statue + The Atelier frames + Mindscape knot + Beyond portal
  { kind: "sphere", center: { x: -24, y: 5.2, z: -14 }, radius: 2.2 },
  { kind: "sphere", center: { x: 21.2, y: 6.4, z: -9.6 }, radius: 1.3 },
  { kind: "sphere", center: { x: 24, y: 7.2, z: -13.4 }, radius: 1.3 },
  { kind: "sphere", center: { x: 26.8, y: 6.4, z: -9.6 }, radius: 1.3 },
  { kind: "sphere", center: { x: -13, y: 12.4, z: -29 }, radius: 2.4 },
  { kind: "box", min: { x: 8.2, y: 6.2, z: -34.6 }, max: { x: 17.8, y: 17.2, z: -31.8 } },
];

/**
 * Walkable ground height at (x, z), or null over open cloud.
 * The explorer floats in a dream, so null simply means "no floor to
 * land on" rather than a fall.
 */
export function groundHeightAt(x: number, z: number): number | null {
  // Temple podium
  if (x >= -7.1 && x <= 7.1 && z >= -5.7 && z <= 0.5) return 0.6;
  // Podium steps
  if (Math.abs(x) <= 2.7 && z > 0.5 && z <= 1.9) return 0.45 - (z - 0.5) * 0.3;
  // Grand staircase slope
  if (Math.abs(x) <= 2.5 && z >= 6.4 && z <= 15.4) {
    return -((z - 6.4) / 0.55) * 0.26;
  }
  // Main island ellipse
  if ((x / 9.7) ** 2 + (z / 7.5) ** 2 <= 1) return 0;
  // Satellite islands (centre, radius, top height)
  const satellites: [number, number, number, number][] = [
    [-14.8, 4.6, 2.6, 1.9],
    [14.9, -3.0, 2.7, 2.7],
    [-13.2, -9.5, 2.1, -1.8],
    [13.6, 7.8, 2.0, -0.9],
    // Portfolio locations
    [-24, -14, 4.6, 3.4],
    [24, -12, 4.8, 4.4],
    [13, -32, 5.4, 6.6],
  ];
  for (const [cx, cz, radius, top] of satellites) {
    if ((x - cx) ** 2 + (z - cz) ** 2 <= radius ** 2) return top;
  }
  return null;
}

/**
 * Push a position (with body radius) out of every collider it
 * penetrates. Mutates and returns the position.
 */
export function resolveCollisions(
  position: Vec3Like,
  bodyRadius: number,
  colliders: readonly Collider[] = awakeningColliders,
): Vec3Like {
  for (const collider of colliders) {
    if (collider.kind === "cylinder") {
      if (position.y < collider.yMin || position.y > collider.yMax) continue;
      const dx = position.x - collider.x;
      const dz = position.z - collider.z;
      const minDistance = collider.radius + bodyRadius;
      const distanceSq = dx * dx + dz * dz;
      if (distanceSq < minDistance ** 2 && distanceSq > 1e-8) {
        const distance = Math.sqrt(distanceSq);
        position.x = collider.x + (dx / distance) * minDistance;
        position.z = collider.z + (dz / distance) * minDistance;
      }
    } else if (collider.kind === "sphere") {
      const dx = position.x - collider.center.x;
      const dy = position.y - collider.center.y;
      const dz = position.z - collider.center.z;
      const minDistance = collider.radius + bodyRadius;
      const distanceSq = dx * dx + dy * dy + dz * dz;
      if (distanceSq < minDistance ** 2 && distanceSq > 1e-8) {
        const distance = Math.sqrt(distanceSq);
        const scale = minDistance / distance;
        position.x = collider.center.x + dx * scale;
        position.y = collider.center.y + dy * scale;
        position.z = collider.center.z + dz * scale;
      }
    } else {
      // Box: push out along the smallest penetration axis.
      const { min, max } = collider;
      if (
        position.x > min.x - bodyRadius &&
        position.x < max.x + bodyRadius &&
        position.y > min.y - bodyRadius &&
        position.y < max.y + bodyRadius &&
        position.z > min.z - bodyRadius &&
        position.z < max.z + bodyRadius
      ) {
        const pushLeft = position.x - (min.x - bodyRadius);
        const pushRight = max.x + bodyRadius - position.x;
        const pushDown = position.y - (min.y - bodyRadius);
        const pushUp = max.y + bodyRadius - position.y;
        const pushBack = position.z - (min.z - bodyRadius);
        const pushFront = max.z + bodyRadius - position.z;
        const smallest = Math.min(pushLeft, pushRight, pushDown, pushUp, pushBack, pushFront);
        if (smallest === pushLeft) position.x = min.x - bodyRadius;
        else if (smallest === pushRight) position.x = max.x + bodyRadius;
        else if (smallest === pushDown) position.y = min.y - bodyRadius;
        else if (smallest === pushUp) position.y = max.y + bodyRadius;
        else if (smallest === pushBack) position.z = min.z - bodyRadius;
        else position.z = max.z + bodyRadius;
      }
    }
  }
  return position;
}
