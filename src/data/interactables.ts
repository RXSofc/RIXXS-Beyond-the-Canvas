import type { Interactable } from "@/interactions/contracts";
import type { LocationId, Vec3 } from "@/types/experience";

export type DiscoveryKind =
  | "profile"
  | "project"
  | "interests"
  | "contact"
  | "landmark";

/**
 * Central discovery metadata. Content itself lives in portfolio.ts;
 * each discovery points at it through contentKey. Positions match the
 * physical objects placed in the world location components.
 */
export interface Discovery extends Interactable {
  kind: DiscoveryKind;
  description: string;
}

/** World centres of each location, for the location indicator. */
export const locationCentres: Record<LocationId, Vec3> = {
  "the-awakening": [0, 3, 0],
  "the-origin": [-24, 4, -14],
  "the-atelier": [24, 5, -12],
  "the-mindscape": [-13, 12, -29],
  "the-beyond": [13, 9, -32],
};

export const discoveries: readonly Discovery[] = [
  // ---- The Origin — About ----
  {
    id: "the-origin",
    location: "the-origin",
    kind: "profile",
    title: "The Origin",
    position: [-24, 5.2, -14],
    activationRadius: 9,
    contentKey: "profile",
    prompt: "DISCOVER THE ORIGIN",
    description: "The statue at the heart of the sanctuary.",
  },
  // ---- The Atelier — Projects ----
  {
    id: "project-beneath",
    location: "the-atelier",
    kind: "project",
    title: "Beneath the Surface",
    position: [21.2, 6.4, -9.6],
    activationRadius: 6.5,
    contentKey: "beneath-the-surface",
    prompt: "EXPLORE PROJECT",
    description: "A sunken frame, still dripping dream-water.",
  },
  {
    id: "project-above",
    location: "the-atelier",
    kind: "project",
    title: "Above the Surface",
    position: [24, 7.2, -13.4],
    activationRadius: 6.5,
    contentKey: "above-the-surface",
    prompt: "EXPLORE PROJECT",
    description: "A woodland frame breathing morning fog.",
  },
  {
    id: "project-beyond",
    location: "the-atelier",
    kind: "project",
    title: "Beyond the Canvas",
    position: [26.8, 6.4, -9.6],
    activationRadius: 6.5,
    contentKey: "beyond-the-canvas",
    prompt: "EXPLORE PROJECT",
    description: "A frame containing the world that contains the frame.",
  },
  // ---- The Mindscape — Interests ----
  {
    id: "the-mindscape",
    location: "the-mindscape",
    kind: "interests",
    title: "The Mindscape",
    position: [-13, 12.6, -29],
    activationRadius: 9,
    contentKey: "interests",
    prompt: "ENTER THE MINDSCAPE",
    description: "Books, geometry, and curiosity, suspended.",
  },
  // ---- The Beyond — Contact ----
  {
    id: "the-beyond",
    location: "the-beyond",
    kind: "contact",
    title: "The Beyond",
    position: [13, 9.5, -32],
    activationRadius: 10,
    contentKey: "contact",
    prompt: "ENTER THE BEYOND",
    description: "A portal between visitor and creator.",
  },
  // ---- Landmarks of The Awakening ----
  {
    id: "gilded-frame",
    location: "the-awakening",
    kind: "landmark",
    title: "The Gilded Frame",
    position: [0, 3.75, -2.3],
    activationRadius: 6.5,
    contentKey: "frame",
    prompt: "DISCOVER",
    description:
      "An empty canvas, levitating inside a laurel wreath. Whatever RIXXS paints next will appear here first.",
  },
  {
    id: "sculptural-hand",
    location: "the-awakening",
    kind: "landmark",
    title: "The Guardian Hand",
    position: [-12.4, 5.2, 7.6],
    activationRadius: 7,
    contentKey: "hand",
    prompt: "INSPECT",
    description:
      "A colossal marble hand, calved from a statue too large for the dream to hold, curled around a small captive sun.",
  },
  {
    id: "floating-orrery",
    location: "the-awakening",
    kind: "landmark",
    title: "The Escaped Orrery",
    position: [12.2, 6.4, 6.2],
    activationRadius: 6.5,
    contentKey: "orrery",
    prompt: "INSPECT",
    description:
      "A Renaissance astronomer's model that slipped its table and kept orbiting out of habit.",
  },
  {
    id: "guardian-statues",
    location: "the-awakening",
    kind: "landmark",
    title: "The Winged Guardians",
    position: [-6.3, 2.4, 1.9],
    activationRadius: 5,
    contentKey: "guardians",
    prompt: "INSPECT",
    description:
      "Two winged figures watch the entrance. They have never blinked, and the dream has never asked them to.",
  },
] as const;

export function getDiscovery(id: string): Discovery | undefined {
  return discoveries.find((discovery) => discovery.id === id);
}
