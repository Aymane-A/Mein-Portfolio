# Aymane — AI student & software developer

React 18 · TypeScript · Vite · Three.js · React Three Fiber · Drei

## Run locally

```text
npm install
npm run dev
npm run build
```

## V2 experience

The approved V2 art direction is a character-free, scroll-driven 3D exhibition. Native scrolling
travels the camera through six distinct compositions; one persistent WebGL canvas keeps the
experience continuous. The page uses the supplied palette and verified profile, project, skills
and education data. The contact form opens a prefilled email draft.

- `src/v2/PortfolioV2.tsx`: accessible navigation, exhibition content and contact behavior.
- `src/v2/ExperienceScene.tsx`: scroll-linked camera, interactive 3D skill instrument and other forms.
- `src/v2/v2.css`: V2 visual system, responsive layout and reduced-motion behavior.
- `src/data/content.ts`: verified profile, skills, projects, journey and configurable contact email.
- `public/models/portfolio-sculpture.glb`: Blender-authored hero sculpture.
- `visual-previews/portfolio-sculpture.png`: sculpture render created before integration.
- `public/models/skill-instrument.glb`: Blender-modeled skill instrument with nine labeled keys.
- `visual-previews/skill-instrument.png`: instrument render created before integration.
- `visual-previews/v1-hero-1440x900.jpg` and `visual-previews/v2-hero-1440x900.jpg`: matched first-screen comparison.

The original implementation is preserved on the `portfolio-v1-backup` branch.

## Assets and publishing

See [ASSET-MANIFEST.md](./ASSET-MANIFEST.md) for missing client assets and tool limitations. The
reference video, project screenshots, CV Analyzer details, public project URLs and real contact
destination were not supplied. `hello@aymane.example` is only a placeholder; set `VITE_CONTACT_EMAIL`
to a real address or endpoint before publishing. Replace the example canonical domain in
`robots.txt` and `sitemap.xml` once the production domain is known.
