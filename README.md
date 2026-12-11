# RIXXS — Beyond the Canvas

An immersive 3D personal portfolio inside **The Everdream**: a surreal
Renaissance-inspired dream world of marble, cloud, floating architecture,
and a gilded frame waiting to be stepped through.

This is not a landing page, dashboard, or grid gallery. It is a place.

## Status — Part 6: Dual Exploration System

Part 1 foundation, Part 2 The Awakening, Part 3 asset/material pass,
Part 6+5 dual exploration. Implemented and verified so far:

- Next.js (App Router) + TypeScript + React Three Fiber + Three.js +
  @react-three/drei + GSAP + Tailwind CSS v4.
- Modular architecture (see below) built to grow location by location.
- Ethereal Pastel palette as a single source of truth
  (`src/lib/palette.ts`, mirrored as Tailwind theme tokens).
- Initial 3D rendering: gradient sky dome with golden sun glow, instanced
  cloud field (one draw call), procedural painterly marble, soft shadows,
  ACES tone mapping, champagne sparkles, lavender fog.
- **The Awakening** (`world/locations/the-awakening/TheAwakening.tsx`):
  elliptical floating island, colonnaded sanctuary (10 columns,
  entablature, pediment), great extruded marble arch framing the
  levitating gilded canvas at 1.5x, armillary rings, winged guardian
  statues, topiary garden, elliptical balustrade, a 16-step grand
  staircase descending toward the visitor, stepping-stone paths,
  satellite islands, orbiting lantern orbs — plus foreground drift
  (broken column, arch fragment, passing clouds) and eight distant
  background islands. The Part 1 foundation fragment survives as a
  satellite relic.
- Reusable assets: `MarbleColumn`, `MarbleArch`, `Pediment`, `Statue`,
  `Staircase` (instanced steps/balusters), `Topiary`, `FloatingIsland`,
  `GildedFrame`.
- Portrait-aware camera (pull-back + wider FOV on phones) and
  `AdaptiveDpr` so resolution yields before frame rate does.
- **Material library** (`world/materials/library.ts` + `textures.ts`):
  ivory marble, pastel marble, aged stone, fluted marble (bump-mapped
  column grooves), champagne gold, silk (physical sheen), veil silk.
  Procedural painterly textures (washes, brush dabs, veins, speckle)
  generated once and cached/shared module-wide.
- **Sculptures with distinct identities**: guardian (winged), muse
  (cradling an orb), oracle (raised arm + ring), veiled (silk veil,
  prayer hands), plus portrait busts (laurel/curls/bun, different gazes)
  guarding the stair foot and riding satellite islands.
- **Surreal landmarks**: colossal marble hand curled around a glowing
  orb, floating orrery with orbiting moonlets, inverted impossible
  staircase, oversized laurel wreath encircling the gilded frame.
- **Architectural detail**: Corinthian acanthus capitals on hero
  columns, dentil + egg-and-dart ornamental borders (instanced),
  relief panels (sunburst/waves/laurel) on the arch legs, silk banners
  between columns and a ribbon streaming from the arch (vertex-wave
  fabric, no re-renders), CSS painterly colour grade (zero GPU cost).
- Assets reorganised: `world/assets/{architecture,sculptures,ornaments,surreal}`,
  `public/models/{sculptures,architecture,ornaments,surreal-objects}`,
  `public/textures/{marble,stone,fabric,surface-details}`.
- Cinematic camera rig: eased movement toward per-location presets with
  subtle pointer parallax. One rig owns the camera for both modes.
- Experience state (mode, active location, journey progress) and the
  control/interaction contracts both exploration modes will implement.
- Quality tiers (low/medium/high) detected at startup: DPR caps, shadow
  toggle, cloud/sparkle counts — phones start fluid, desktops start rich.
- GSAP overlay entrance that respects `prefers-reduced-motion`.

- **Dual Exploration System**:
  - Cinematic Mode: GSAP-smoothed scroll (wheel/trackpad/touch/keys)
    along configurable Catmull-Rom waypoints (`camera/cinematic-path.ts`)
    through Sequences A Arrival -> B Approach -> C Discovery -> D Overview.
  - Free Roam: WASD/arrows + Shift sprint + Space/C rise/sink,
    pointer-lock mouse look (drag fallback), mobile virtual joystick +
    touch-drag look, velocity-damped movement, analytic collision
    (cylinders/spheres/boxes) and ground heights for island, podium,
    staircase, and satellites. No physics dependency.
  - Seamless transitions both ways through one camera rig and a
    four-phase state machine; returning syncs scroll to the nearest
    path point. The world never resets.
  - Interaction framework: 7 discoveries with proximity detection,
    highlight ring, [E]/tap prompts, inspection panels, discovery count.
    Portfolio content plugs in via contentKey in Part 6.

Deliberately **not** built yet (later phases, in order):

- Stepping through the gilded frame; cinematic paths for future locations.
- The Origin, The Atelier, The Mindscape, The Beyond.
- GLB/GLTF statue assets and real portfolio content (Part 6).

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run typecheck
npm run lint
```

## Architecture

```
src/
  app/               Routing, layout, global styles (Tailwind theme)
  components/
    canvas/          WebGL entry (lazy, client-only)
    ui/              Overlay shell — frames the world, never a dashboard
  world/
    scenes/          Scene composition; locations mount lazily here
    locations/       One folder per location (the-awakening/, …)
    environment/     Sky, clouds, lighting — shared atmosphere
    assets/          architecture/ sculptures/ ornaments/ surreal/
    materials/       Material library + procedural painterly textures
  camera/            CameraRig — the single owner of the camera
  controls/          Cinematic / Free Roam contracts
  interactions/      Interactable contract for portfolio reveals
  animations/        GSAP timelines (intro now, scroll journey later)
  state/             ExperienceProvider (mode, location, progress)
  data/              Locations + portfolio content (separate from scene)
  lib/               Palette, quality detection, seeded random
  types/             Shared experience types
public/
  models/            Optimized GLB/GLTF assets, loaded per location
docs/
  CREATIVE_DIRECTION.md
  ROADMAP.md
```

## Rules that govern every phase

1. Build in phases; never everything at once.
2. Preserve the architecture and existing functionality.
3. Modular, reusable components.
4. Visual quality and performance together — quality tiers, instancing,
   lazy-loaded locations and assets, capped DPR.
5. Desktop and mobile browsers from the start.
6. Consistent Ethereal Pastel / painterly identity.
7. Never claim a feature works unless it is implemented and tested.

See `docs/CREATIVE_DIRECTION.md` for the visual bible and
`docs/ROADMAP.md` for the phase plan, including The Awakening.
