"use client";

import * as THREE from "three";
import { palette } from "@/lib/palette";
import { mulberry32 } from "@/lib/seeded-random";

/**
 * Procedural painterly textures, generated once and cached module-wide.
 * Every material in the library shares these canvases — the scene pays
 * for a handful of 512px textures, not one per mesh.
 */

export type MarbleTint = "ivory" | "pastel" | "aged";

const textureCache = new Map<string, THREE.CanvasTexture>();

function makeCanvas(size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");
  return { canvas, ctx };
}

function toTexture(canvas: HTMLCanvasElement, repeat: number): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeat, repeat);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/**
 * Painterly marble: warm base, broad pastel washes, short curved brush
 * dabs, wandering veins, and fine speckle imperfections. The same
 * canvas doubles as bump/roughness variation in the material library.
 */
export function getMarbleTexture(tint: MarbleTint, repeat = 1): THREE.CanvasTexture {
  const key = `marble-${tint}-${repeat}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 1024;
  const { canvas, ctx } = makeCanvas(size);
  const random = mulberry32(tint === "ivory" ? 20261211 : tint === "pastel" ? 112358 : 314159);

  ctx.fillStyle =
    tint === "ivory" ? palette.ivory : tint === "pastel" ? "#F1E6F2" : "#E9DFCE";
  ctx.fillRect(0, 0, size, size);

  // Broad tonal washes.
  // Washes stay light stone tints regardless of the dusk palette —
  // dark palette colours here turned the marble into a checkerboard.
  const washes =
    tint === "pastel"
      ? ["#CFC4E4", "#D8C9D9", "#BCCBDD", "#C9BDD8"]
      : ["#D9CFBE", "#CFC2B2", "#D8BD91"];
  for (let i = 0; i < 52; i += 1) {
    const x = random() * size;
    const y = random() * size;
    const radius = 42 + random() * 160;
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    const color = washes[Math.floor(random() * washes.length)];
    gradient.addColorStop(0, `${color}${tint === "pastel" ? "38" : "2e"}`);
    gradient.addColorStop(1, `${color}00`);
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Brush dabs: short curved strokes that break up digital flatness.
  ctx.lineCap = "round";
  for (let i = 0; i < 260; i += 1) {
    const x = random() * size;
    const y = random() * size;
    const length = 14 + random() * 42;
    const angle = random() * Math.PI * 2;
    const color = washes[Math.floor(random() * washes.length)];
    ctx.strokeStyle = `${color}${random() > 0.5 ? "1c" : "12"}`;
    ctx.lineWidth = 2.5 + random() * 5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(
      x + Math.cos(angle) * length * 0.5,
      y + Math.sin(angle) * length * 0.5 + (random() - 0.5) * 12,
      x + Math.cos(angle) * length,
      y + Math.sin(angle) * length,
    );
    ctx.stroke();
  }

  // Wandering veins.
  for (let i = 0; i < (tint === "aged" ? 36 : 26); i += 1) {
    let x = random() * size;
    let y = random() * size;
    ctx.strokeStyle =
      random() > 0.35
        ? `rgba(150,138,168,${tint === "aged" ? 0.42 : 0.32})`
        : "rgba(190,160,110,0.38)";
    ctx.lineWidth = 0.6 + random() * 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    const steps = 24 + Math.floor(random() * 30);
    for (let step = 0; step < steps; step += 1) {
      x += (random() - 0.42) * 26;
      y += (random() - 0.5) * 26;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Fine speckle imperfections.
  for (let i = 0; i < 900; i += 1) {
    const alpha = 0.04 + random() * 0.1;
    ctx.fillStyle = random() > 0.5 ? `rgba(120,105,140,${alpha})` : `rgba(255,250,240,${alpha})`;
    ctx.fillRect(random() * size, random() * size, 1 + random() * 2, 1 + random() * 2);
  }

  const texture = toTexture(canvas, repeat);
  textureCache.set(key, texture);
  return texture;
}

/** Vertical fluting stripes, used as a bump map on column shafts. */
export function getFlutingTexture(repeatX = 3): THREE.CanvasTexture {
  const key = `fluting-${repeatX}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 256;
  const { canvas, ctx } = makeCanvas(size);
  const flutes = 8;
  const fluteWidth = size / flutes;
  for (let i = 0; i < flutes; i += 1) {
    const gradient = ctx.createLinearGradient(i * fluteWidth, 0, (i + 1) * fluteWidth, 0);
    gradient.addColorStop(0, "#5a5a5a");
    gradient.addColorStop(0.5, "#d8d8d8");
    gradient.addColorStop(1, "#5a5a5a");
    ctx.fillStyle = gradient;
    ctx.fillRect(i * fluteWidth, 0, fluteWidth, size);
  }
  const texture = toTexture(canvas, 1);
  texture.repeat.set(repeatX, 1);
  texture.colorSpace = THREE.NoColorSpace;
  textureCache.set(key, texture);
  return texture;
}

/** Soft woven stripes for silk banners. */
export function getSilkTexture(base: string, stripe: string): THREE.CanvasTexture {
  const key = `silk-${base}-${stripe}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 256;
  const { canvas, ctx } = makeCanvas(size);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
  const random = mulberry32(777);
  for (let x = 0; x < size; x += 3) {
    ctx.fillStyle = `rgba(255,255,255,${0.03 + random() * 0.05})`;
    ctx.fillRect(x, 0, 1, size);
  }
  ctx.fillStyle = stripe;
  ctx.fillRect(0, size - 26, size, 7);
  ctx.fillRect(0, size - 14, size, 3);
  const texture = toTexture(canvas, 1);
  textureCache.set(key, texture);
  return texture;
}
