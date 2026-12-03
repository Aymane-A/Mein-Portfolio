# Aymane — AI student & software developer

React 18 · TypeScript · Vite · Three.js / React Three Fiber / Drei · GSAP ScrollTrigger · Framer Motion · Lenis

## Run

```text
npm install
npm run dev
npm run build
```

## Asset requirements

See [ASSET-MANIFEST.md](./ASSET-MANIFEST.md) for the audited inventory and missing client assets.
The interface does not substitute a procedural human or fake project screenshots. It identifies
missing portrait and project media until approved assets are supplied.

- `public/models/avatar.glb`: professionally modeled and textured personal avatar.
- `public/screenshots/atlasquant.jpg`, `cv-analyzer.jpg`: genuine project screenshots.
- `src/data/content.ts`: add verified project descriptions and public repository/demo links.
- `.env`: set `VITE_CONTACT_EMAIL` to direct the contact form's email draft.
- `public/models/keyboard.glb`, `contact-sculpture.glb` and `public/environments/studio.hdr`: assets
  for the planned 3D skill and contact scenes.

## Architecture

- `src/App.tsx`: Lenis smooth scrolling, GSAP ScrollTrigger progress and reduced-motion handling.
- `src/sections`: editorial sections, interactive skill keys, project cards and contact form.
- `src/components/Nav.tsx`: responsive navigation and current-section state.
- `src/data/content.ts`: personal, skills, project and journey content currently on file.
- `src/lib/quality.ts`: reduced-motion preference detection.

## Deploy

This is a Vite application and can be deployed to Vercel. Configure `VITE_CONTACT_EMAIL` in the
deployment environment and replace the example canonical domain in `robots.txt` and `sitemap.xml`
when a production domain is available.
