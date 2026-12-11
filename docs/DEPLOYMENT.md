# Deployment — RIXXS Beyond the Canvas

## Environment variables (all optional)
| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for Open Graph metadata, e.g. `https://rixxs.vercel.app` |
| `STATIC_EXPORT=1` | Build a fully static export in `out/` (GitHub Pages) |
| `NEXT_PUBLIC_BASE_PATH` | Subpath for project Pages, e.g. `/RIXXS-Beyond-the-Canvas` |

No secrets are required. Never add private keys to `NEXT_PUBLIC_*`.

## Option A — Vercel (preferred)
1. Push the project to GitHub.
2. Import the repo in Vercel (framework preset: Next.js, defaults fine).
3. Optionally set `NEXT_PUBLIC_SITE_URL` to the production domain.
4. Deploy. Verify: intro gate, Enter, scroll journey, Free Roam,
   one discovery panel, sound toggle.

## Option B — GitHub Pages (supported)
The app uses no server features, so static export loses nothing.
```bash
STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/<repo-name> npm run build
# publish the generated out/ directory (Actions or gh-pages branch)
```
Custom domain at root: omit `NEXT_PUBLIC_BASE_PATH`.

## Local production check
```bash
npm install
npm run typecheck && npm run lint && npm run build
npm run start        # http://localhost:3000
```
