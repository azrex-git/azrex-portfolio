# Akashjeet Dutta — portfolio

A React + TypeScript portfolio with a Three.js desk scene, a continuous laptop-to-hero transition, and GSAP motion. Production HTML is pre-rendered at build time and hydrated in the browser. Cloudflare serves the static `dist/` directory; no application server is required.

## Develop

Use Node.js 22.12 or newer and the committed npm lockfile.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:4321. Stop the server with Ctrl+C.

```sh
npm run check
npm run build
npm run preview
```

The production preview uses http://127.0.0.1:4322. Building does not publish.

## Maintain

- Edit content in `src/data/portfolio.ts` and page markup in `src/App.tsx`.
- Edit search/social metadata in `index.html`; the preview image is `public/social-preview.jpg`.
- CSS remains in `src/styles/`. The existing Three.js and GSAP modules remain in `src/scripts/`.
- `mountExperience()` initializes after React mounts and returns a full cleanup function. It owns animated styles and temporarily projects the same hero DOM surface into the desk, restoring its original parent before unmount. Keep animation state in the controller, not per-frame React updates.
- Vite fingerprints imported models and environment assets under `dist/assets/`; `_headers` caches these immutable URLs. HTML and unversioned public files revalidate normally.
- `scripts/prerender.mjs` renders the same React app into the built HTML so content and metadata are available before JavaScript runs.

Keep existing DOM nesting, IDs and classes when changing components: the animation controller and CSS depend on them. Retain native dialog focus/Escape behavior, reduced-motion fallback, desktop-only prop hovering and cancellation during rapid mode changes.

Asset licenses and attribution remain in `docs/SCENE-ASSETS.md` and `public/models/`. See `docs/CLOUDFLARE.md` for publishing and `docs/CONTENT-GUIDE.md` for adding content.
