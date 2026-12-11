/**
 * Ethereal Pastel — the single source of truth for colour in The Everdream.
 * CSS mirrors these values as Tailwind theme tokens in globals.css;
 * 3D materials import them from here so the two never drift apart.
 */
export const palette = {
  dreamLavender: "#C9B4E8",
  cloudPink: "#EBC5D8",
  powderBlue: "#BFD8EE",
  ivory: "#F4EBDD",
  champagne: "#D8BD91",
  softLilac: "#E4D9F1",
} as const;

export type PaletteColor = (typeof palette)[keyof typeof palette];
