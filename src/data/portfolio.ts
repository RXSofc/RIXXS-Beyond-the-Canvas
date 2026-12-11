/**
 * Central portfolio content for The Everdream.
 *
 * EDIT THIS FILE to change what visitors discover — no scene component
 * hardcodes personal information. Entries marked PLACEHOLDER are
 * intentionally generic until RIXXS supplies the real words; nothing
 * here invents personal facts, links, or completed work. Projects and
 * the GitHub link below are the real, already-existing ones.
 */

export interface Profile {
  name: string;
  /** PLACEHOLDER role line — replace with the real one. */
  role: string;
  introduction: string;
  /** PLACEHOLDER biography — replace with the real story. */
  biography: string;
  skills: readonly string[];
  interests: readonly string[];
  /** PLACEHOLDER creative philosophy — replace with the real one. */
  philosophy: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  technologies: readonly string[];
  status: string;
  repository: string;
  liveUrl: string;
  image: string;
}

export interface Interest {
  id: string;
  title: string;
  description: string;
}

export interface ContactLink {
  label: string;
  href: string;
}

export const profile: Profile = {
  name: "RIXXS",
  role: "Builder of immersive interactive worlds",
  introduction:
    "RIXXS builds explorable 3D worlds on the web — places you enter, " +
    "wander, and discover, instead of pages you scroll past.",
  biography:
    "Placeholder biography. The real story belongs here: where the " +
    "obsession with impossible places began, and why every portfolio " +
    "deserves to be a world instead of a document.",
  skills: [
    "Three.js & WebGPU worlds",
    "React Three Fiber",
    "Next.js & TypeScript",
    "Creative coding & shaders",
    "Interactive portfolio design",
  ],
  interests: [
    "Surreal 3D environments",
    "Procedural art",
    "Cinematic colour",
    "Music interfaces",
  ],
  philosophy:
    "Placeholder philosophy. A statue represents identity, an atelier " +
    "represents creation, a surreal landscape represents imagination, " +
    "and a portal represents connection.",
};

export const projects: readonly Project[] = [
  {
    id: "beneath-the-surface",
    title: "RIXXS — Beneath the Surface",
    description:
      "An open-world underwater interactive portfolio built on a real " +
      "WebGPU ocean engine: swim between sunken ruins, a signal tower, " +
      "and discovery landmarks that reveal the portfolio piece by piece.",
    technologies: ["WebGPU", "WGSL", "JavaScript"],
    status: "Playable prototype, still growing",
    repository: "https://github.com/RXSofc/OCEANNN",
    liveUrl: "",
    image: "",
  },
  {
    id: "above-the-surface",
    title: "RIXXS — Above the Surface",
    description:
      "A realistic land open-world portfolio: one woodland biome with " +
      "instanced hero trees, god rays, morning fog, and a procedural " +
      "cottage by the water, explored through discovery monoliths.",
    technologies: ["Three.js", "WebGPU", "JavaScript"],
    status: "Live, in active development",
    repository: "https://github.com/RXSofc/RIXXS-Above-the-Surface",
    liveUrl: "https://rxsofc.github.io/RIXXS-Above-the-Surface/",
    image: "",
  },
  {
    id: "beyond-the-canvas",
    title: "RIXXS — Beyond the Canvas",
    description:
      "This world. A surreal Renaissance dream of marble, cloud, and " +
      "gilded frames, explored cinematically by scroll or freely on foot.",
    technologies: ["Next.js", "TypeScript", "React Three Fiber", "GSAP"],
    status: "In development — you are inside it",
    repository: "",
    liveUrl: "",
    image: "",
  },
] as const;

export const interests: readonly Interest[] = [
  {
    id: "dense-ascii",
    title: "Dense 3D ASCII",
    description:
      "Parametric ASCII creatures — a sea-dragon coiled around a pearl, " +
      "a great wave, a fire-breathing dragon — rendered as living text.",
  },
  {
    id: "colour-looks",
    title: "Cinematic Colour",
    description:
      "Custom LUTs and film looks, including Apple Log 2 conversions " +
      "and a Fallen Angels-inspired grade, tuned by eye frame by frame.",
  },
  {
    id: "music-interfaces",
    title: "Music Interfaces",
    description:
      "Custom player modules and visualisers — the listening " +
      "experience treated as a place, not a list.",
  },
  {
    id: "impossible-places",
    title: "Impossible Places",
    description:
      "Floating islands, sunken temples, dream architecture: " +
      "environments that could only exist where physics is optional.",
  },
] as const;

/**
 * Only explicitly provided contact links are listed. Add email or
 * social profiles here when they exist — the panel renders whatever
 * this array contains, and nothing it does not.
 */
export const contactLinks: readonly ContactLink[] = [
  { label: "GitHub — RXSofc", href: "https://github.com/RXSofc" },
] as const;

export function getProject(id: string): Project | undefined {
  return projects.find((project) => project.id === id);
}
