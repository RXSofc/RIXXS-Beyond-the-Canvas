/**
 * Dark Dusk — the single source of truth for colour in The Everdream.
 * Ariiq's 2026-12-11 verdict on the live build: the Ethereal Pastel
 * read too childish, pink especially. Same keys, dusk values: deep
 * indigo sky, slate clouds, aged ivory marble, champagne moonlight.
 * CSS mirrors these as Tailwind tokens in globals.css.
 */
export const palette = {
  dreamLavender: "#3A3358",
  cloudPink: "#4B3F55",
  powderBlue: "#2E3A5C",
  ivory: "#D8CDB8",
  champagne: "#C9A86A",
  softLilac: "#262040",
} as const;

export type PaletteColor = (typeof palette)[keyof typeof palette];
