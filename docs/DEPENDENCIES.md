# Dependencies and licenses

The exact resolved versions are recorded in `package-lock.json`. Run `npm ls --depth=0` to inspect the installed direct packages.

| Package | Purpose | License |
|---|---|---|
| react, react-dom | React components, static rendering and hydration | MIT |
| vite, @vitejs/plugin-react | Development server and production bundling | MIT |
| three | Existing WebGL scene and model loaders | MIT |
| gsap | Existing scroll and interaction animation | Standard No Charge GSAP License |
| typescript | Static type checking | Apache-2.0 |
| @types/react, @types/react-dom, @types/three | TypeScript declarations | MIT |

The migration preserves the existing Three.js and GSAP version pins. All dependencies can be used without a paid hosting or framework subscription. GSAP has its own license rather than MIT terms; retain applicable notices. See https://gsap.com/community/standard-license/ for its terms. Asset attribution remains separate in `public/models/` and `docs/SCENE-ASSETS.md`.

Use `npm ci` for reproducible installation. Check package engine requirements when updating Node.js or dependencies.
