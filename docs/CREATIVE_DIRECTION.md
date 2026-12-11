# Creative Direction — The Everdream

## Concept

A surreal 3D world combining Renaissance and Baroque influence,
Surrealist impossible architecture, classical marble sculpture, floating
structures, dreamlike clouds, and ethereal painterly light. Artistic,
elegant, mysterious, immersive — never dark, frightening, or cluttered.

## Palette — Ethereal Pastel

| Name           | Hex       | Role                                  |
| -------------- | --------- | ------------------------------------- |
| Dream Lavender | `#C9B4E8` | Depth, fog shadows, lower sky         |
| Cloud Pink     | `#EBC5D8` | Horizon warmth, bounce light          |
| Powder Blue    | `#BFD8EE` | Upper sky, sky fill light             |
| Ivory          | `#F4EBDD` | Marble base, cloud tops               |
| Champagne      | `#D8BD91` | Gilding, sunlight, accents            |
| Soft Lilac     | `#E4D9F1` | Fog, washes, UI glass                 |

Single source of truth: `src/lib/palette.ts` (3D) mirrored in
`src/app/globals.css` (Tailwind theme). Change both together.

## Rendering — Painterly 3D

- Real geometry, depth, lighting, shadows, spatial composition.
  Never a flat image pretending to be a world.
- Marble and stone with procedural painterly veining
  (`src/world/materials/marble.ts`); authored GLB pieces adopt the same
  material language when they arrive.
- Soft atmospheric lighting: golden key sun, lavender fill, pink bounce.
- Clouds are instanced geometry with matte material (volumetric-looking,
  one draw call). True volumetrics may replace them behind the same
  component if a later phase justifies the cost.
- ACES filmic tone mapping, soft shadows, gentle fog for depth.

## Camera — Smooth Cinematic

Fluid, intentional, eased. No jumps, no shake, no gratuitous motion.
One `CameraRig` owns the camera; Cinematic presets and Free Roam poses
both feed through it so mode transitions never snap.

## Typography & UI

Cormorant Garamond (display, italic accents) + Manrope (UI text).
The overlay frames the world with translucent ivory glass; it must
never grow into a dashboard or grid gallery.

## The emblem

The levitating empty gilded frame — the canvas the visitor will step
through in The Awakening. It appears from the foundation onward so the
project's identity is present in every phase.
