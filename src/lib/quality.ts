import type { QualitySettings, QualityTier } from "@/types/experience";

const PRESETS: Record<QualityTier, QualitySettings> = {
  low: { tier: "low", dpr: [1, 1.25], shadows: false, cloudPuffs: 48, sparkles: 60 },
  medium: { tier: "medium", dpr: [1, 1.5], shadows: true, cloudPuffs: 84, sparkles: 120 },
  high: { tier: "high", dpr: [1, 1.75], shadows: true, cloudPuffs: 128, sparkles: 200 },
};

/**
 * Cheap, honest heuristics only — no GPU database. Coarse pointers and
 * small screens start at medium so phones stay fluid; the tier can be
 * raised later from settings once real locations exist to measure.
 */
export function detectQuality(): QualitySettings {
  if (typeof window === "undefined") return PRESETS.medium;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const small = Math.min(window.innerWidth, window.innerHeight) < 720;
  const fewCores = (navigator.hardwareConcurrency ?? 8) <= 4;
  if (coarse && small && fewCores) return PRESETS.low;
  if (coarse || small) return PRESETS.medium;
  return PRESETS.high;
}

export function qualityForTier(tier: QualityTier): QualitySettings {
  return PRESETS[tier];
}
