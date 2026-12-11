import type { WorldLocation } from "@/types/experience";

/**
 * The five locations of The Everdream, in journey order.
 * Camera presets are placeholders that the cinematic system will refine
 * as each location is built — they exist now so mode/location state,
 * UI, and the camera rig already speak the same language.
 */
export const locations: readonly WorldLocation[] = [
  {
    id: "the-awakening",
    index: 1,
    title: "The Awakening",
    purpose: "Introduction and entrance",
    status: "active",
    camera: { position: [8.5, 4.8, 20.5], lookAt: [0, 2.8, -2], fov: 40 },
  },
  {
    id: "the-origin",
    index: 2,
    title: "The Origin",
    purpose: "About Me",
    status: "active",
    camera: { position: [-16, 6, -6], lookAt: [-24, 5, -14], fov: 42 },
  },
  {
    id: "the-atelier",
    index: 3,
    title: "The Atelier",
    purpose: "Projects",
    status: "active",
    camera: { position: [16, 7, -4], lookAt: [24, 6, -12], fov: 42 },
  },
  {
    id: "the-mindscape",
    index: 4,
    title: "The Mindscape",
    purpose: "Interests, ideas, and experiments",
    status: "active",
    camera: { position: [-6, 13, -20], lookAt: [-13, 12.4, -29], fov: 46 },
  },
  {
    id: "the-beyond",
    index: 5,
    title: "The Beyond",
    purpose: "Contact and final destination",
    status: "active",
    camera: { position: [7, 10, -22], lookAt: [13, 9.5, -32], fov: 40 },
  },
] as const;

export function getLocation(id: WorldLocation["id"]): WorldLocation {
  const location = locations.find((entry) => entry.id === id);
  if (!location) throw new Error(`Unknown location: ${id}`);
  return location;
}
