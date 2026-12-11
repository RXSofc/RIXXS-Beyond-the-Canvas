# Roadmap — phased, in order

Each phase extends the previous one. Nothing is rebuilt or removed
without a strong technical reason.

## Part 1 — Foundation ✅ (this phase)

Project configuration, dependencies, folder architecture, global
styling, application entry, initial 3D rendering (sky, clouds, marble
fragment, gilded frame), camera rig, experience state, quality tiers,
and the contracts for both exploration modes.

## Part 2 — The Awakening ✅ (built 2026-12-11)

Goal: the entrance location as a complete, beautiful first scene.

Built: full floating-island sanctuary (colonnade, pediment, great arch,
gilded frame focal point), grand staircase, winged statues (lathe-profile
procedural figures; GLB statues can replace them behind the same props),
topiary, balustrade, satellite + distant islands, foreground drift,
cloud sea, portrait-aware cinematic camera with idle breathing dolly.
Still open from the original list: stepping through the frame, GSAP
cinematic intro, scroll-driven progression (Part 4), and a real-phone
performance pass once Ariiq tests it.

## Part 3 — Cinematic journey

Camera path through all five locations, environmental storytelling,
discovery moments, location title cards.

## Part 4 — Free Roam

WASD/arrows + mouse look on desktop; virtual joystick + touch look on
mobile. Collision-lite (bounds + ground height per island). Smooth
hand-off to/from Cinematic through `CameraRig`.

## Part 5 — Locations & content

The Origin (About), The Atelier (Projects), The Mindscape (Interests),
The Beyond (Contact) — each with interactables revealing portfolio
panels, content from `src/data/portfolio.ts`.

## Part 6 — Polish & deployment

Asset optimization audit, loading experience, accessibility pass,
metadata/OG, deployment target decision (static export vs. hosted
Next.js), final performance verification on desktop and mobile.

## Part 6 — Immersive Portfolio Integration (done 2026-12-11)
- The Origin (west, About), The Atelier (east, 3 project frames),
  The Mindscape (north-west high, interests), The Beyond (north-east
  portal, contact) built as real places in the same world.
- Central content in `src/data/portfolio.ts`; discovery metadata in
  `src/data/interactables.ts` (10 discoveries). Real projects + GitHub
  only; biography/philosophy are marked placeholders.
- Discovery log with revisit + Return to The Awakening; location
  indicator follows nearest place; cinematic end hint points outward.

## Part 7 — UI, Interaction & Experience Polish (done 2026-12-11)
- Typography: Cormorant display, Cinzel headings, Inter body, Space Mono micro labels.
- Honest loading/intro gate (real stages, no fake %), WebGL fallback, skip option.
- Generative WebAudio ambience (pad chords + wind + discovery chime), off by default.
- Chrome idle-fades while exploring; sound + quality controls upper-right,
  discovery journal lower-left with prev/next revisit; safe-area + 44px targets;
  focus-visible gold outline, aria labels/live prompt, reduced-motion support.

## Part 8 — Final Optimization, QA & Deployment Prep (done 2026-12-11)
- Audit in docs/AUDIT.md; deployment guide in docs/DEPLOYMENT.md.
- Shadow map by tier, render loop pauses on hidden tab, error boundary.
- SEO/OG/Twitter metadata, generated OG image, SVG favicon.
- Vercel default; GitHub Pages static export verified (STATIC_EXPORT=1).
- Status: ready for deployment with known limitations (no device test yet).
