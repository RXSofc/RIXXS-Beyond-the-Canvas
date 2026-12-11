# Part 8 Audit — 2026-12-11

## Architecture
Next.js 16 App Router, React 19, TypeScript, R3F + drei, Three.js,
GSAP (scroll smoothing + intro), Tailwind 4. One route (`/`), static
prerender. Three.js lazy-loaded client-only; UI shell paints first.

## Dependencies
7 runtime deps, all used (drei: AdaptiveDpr/ContactShadows/Sparkles).
No unused or duplicate components found; compatibility re-exports
(FoundationScene, marble.ts) intentionally retained. `npm audit`
could not run in the build environment (registry policy blocked the
audit endpoint) — run it before public launch.

## Rendering
ACES tone mapping, soft shadows (2048 high / 1024 medium), adaptive
DPR (low 1–1.25, medium 1–1.5, high 1–1.75), lavender fog, no
post-processing (CSS colour grade instead). Instancing: columns'
balusters, dentils, laurel leaves, cloud puffs, staircase steps.
Materials/textures cached module-wide; all geometry procedural,
zero external assets to fail or leak. Render loop pauses when the
tab is hidden. Known cost: the Three.js chunk (~972 KB raw) loads
once behind the intro gate; `.next/static` totals ~2.3 MB.

## Memory / leaks
Listeners cleaned on unmount (input, pointer lock, visibility,
chrome idle). Audio graph created once, suspended on mute. No
per-frame React state; exploration state lives in a mutable store.

## Security
No env secrets, no API keys in frontend. External links use
`target=_blank rel="noopener noreferrer"`. Only configured contact
link is the public GitHub profile. Production error boundary added.

## Known limitations
- No visual/device testing yet (screenshot approval pending since
  Part 1): composition, pointer lock, joystick, audio feel unverified
  on real hardware.
- Biography/philosophy are marked placeholders in portfolio data.
- All sculpture is procedural; no GLB assets (licensing decision).
- Cinematic path covers The Awakening; other locations are Free
  Roam destinations (by design, hinted in UI/journal).
