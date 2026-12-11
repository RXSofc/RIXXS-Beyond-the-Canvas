"use client";

import * as THREE from "three";
import { palette } from "@/lib/palette";
import { getFlutingTexture, getMarbleTexture, getSilkTexture } from "@/world/materials/textures";

/**
 * The Everdream material library — Painterly Renaissance Surrealism.
 *
 * Materials are cached module-wide and shared by every mesh that uses
 * them. Hooks keep the Part 1 call-site API (`useMarbleMaterial`,
 * `useChampagneMaterial`) while returning shared instances.
 */

const materialCache = new Map<string, THREE.Material>();

function cached<T extends THREE.Material>(key: string, create: () => T): T {
  const existing = materialCache.get(key) as T | undefined;
  if (existing) return existing;
  const material = create();
  materialCache.set(key, material);
  return material;
}

/** Ivory Marble — warm base, fine imperfections, soft highlights. */
export function useMarbleMaterial(repeat = 1): THREE.MeshStandardMaterial {
  return cached(`ivory-marble-${repeat}`, () => {
    const map = getMarbleTexture("ivory", repeat);
    return new THREE.MeshStandardMaterial({
      map,
      bumpMap: map,
      bumpScale: 0.035,
      roughness: 0.38,
      metalness: 0.04,
      envMapIntensity: 0.7,
    });
  });
}

/** Pastel Marble — lavender / pink / powder-blue undertones. */
export function usePastelMarbleMaterial(repeat = 1): THREE.MeshStandardMaterial {
  return cached(`pastel-marble-${repeat}`, () => {
    const map = getMarbleTexture("pastel", repeat);
    return new THREE.MeshStandardMaterial({
      map,
      bumpMap: map,
      bumpScale: 0.03,
      roughness: 0.34,
      metalness: 0.05,
      envMapIntensity: 0.8,
    });
  });
}

/** Aged Stone — rougher, more veined, for undersides and ruins. */
export function useAgedStoneMaterial(repeat = 1): THREE.MeshStandardMaterial {
  return cached(`aged-stone-${repeat}`, () => {
    const map = getMarbleTexture("aged", repeat);
    return new THREE.MeshStandardMaterial({
      map,
      bumpMap: map,
      bumpScale: 0.09,
      roughness: 0.72,
      metalness: 0.02,
      envMapIntensity: 0.45,
    });
  });
}

/** Fluted marble for column shafts (bump-mapped grooves). */
export function useFlutedMarbleMaterial(): THREE.MeshStandardMaterial {
  return cached("fluted-marble", () => {
    const map = getMarbleTexture("ivory", 1);
    return new THREE.MeshStandardMaterial({
      map,
      bumpMap: getFlutingTexture(3),
      bumpScale: 0.14,
      roughness: 0.4,
      metalness: 0.04,
      envMapIntensity: 0.7,
    });
  });
}

/** Champagne Gold — soft metallic, never brash yellow. */
export function useChampagneMaterial(): THREE.MeshStandardMaterial {
  return cached("champagne-gold", () =>
    new THREE.MeshStandardMaterial({
      color: palette.champagne,
      roughness: 0.27,
      metalness: 0.88,
      envMapIntensity: 1.15,
    }),
  );
}

/** Silk — physical sheen so banners glow at grazing angles. */
export function useSilkMaterial(
  base: string = palette.cloudPink,
  stripe: string = palette.champagne,
): THREE.MeshPhysicalMaterial {
  return cached(`silk-${base}-${stripe}`, () =>
    new THREE.MeshPhysicalMaterial({
      map: getSilkTexture(base, stripe),
      roughness: 0.62,
      metalness: 0,
      sheen: 1,
      sheenRoughness: 0.45,
      sheenColor: new THREE.Color(palette.ivory),
      side: THREE.DoubleSide,
      envMapIntensity: 0.6,
    }),
  );
}

/** Translucent veil silk for draped figures. */
export function useVeilMaterial(): THREE.MeshPhysicalMaterial {
  return cached("veil-silk", () =>
    new THREE.MeshPhysicalMaterial({
      color: palette.softLilac,
      roughness: 0.55,
      metalness: 0,
      sheen: 1,
      sheenRoughness: 0.4,
      sheenColor: new THREE.Color(palette.cloudPink),
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
}
