# Portfolio asset manifest

## Audit

The existing project is a React 18, TypeScript, Vite application. It already includes Three.js,
React Three Fiber, Drei, GSAP ScrollTrigger, Lenis and Framer Motion. The existing navigation and
content data are reusable; the current workstation, procedural bust, project-screen placeholders
and dotted globe are not.

The `public` directory contains `robots.txt`, `sitemap.xml`, and the new local `favicon.svg` and
`og-image.svg`. The `models` and `screenshots` directories are empty.

## Produced assets

| Asset | Target path | Status | Notes |
| --- | --- | --- | --- |
| Mechanical macropad | `public/models/keyboard.glb` | Produced and exported | 56,336 bytes; Blender 5.3 Eevee, PBR materials, 12 modeled key assemblies, switch deck and screws. |
| Fragmented contact sculpture | `public/models/contact-sculpture.glb` | Produced and exported | 151,744 bytes; Blender 5.3 Eevee, brushed metallic/dark-core PBR materials and fragmented geometry. |

## Skill Usage Matrix

| Skill | Audited workflow | Actual project contribution | Status |
| --- | --- | --- | --- |
| Lemo-Opuscar | Short-film treatments, scene blocking and cinematic motion workflows | Not used for a film because no approved project footage, final hero/avatar, audio, or shot list is supplied | Documented limitation |
| Video-Shotcraft | Remotion shot cards and product-promo sequences | Not used because Remotion/FFmpeg are unavailable and verified project captures are missing | Documented limitation |
| PixelFX | Sprite and pixel-effect generation/export | No forced decorative pixel assets; available for a later meaningful UI or project transition once art direction is approved | Available but not used |

## Tool Usage Matrix

| Tool | Verified state | Usage |
| --- | --- | --- |
| Blender MCP 5.3 | Connected, protocol 17, code execution and export available | Produced and visually inspected both modeled GLB assets |
| React Three Fiber 8.17.10 | Installed | Loads and animates the exported macropad and sculpture |
| React Three Rapier 1.5.0 | Compatible peer dependencies; installed | Not used because the macropad interaction is intentionally smooth and deterministic rather than physically simulated |
| Manim 0.22.1 | Installed | Available but not used without a verified technical concept/shot requiring a mathematical visualization |
| Librosa | Available in Python | Available for future beat analysis; no approved audio asset exists |
| FFmpeg | Not found on PATH | Video encoding unavailable |
| Remotion | Not installed | Promotional video production unavailable |

## Required supplied assets

| Asset | Target path | Status | Notes |
| --- | --- | --- | --- |
| Rigged personal avatar | `public/models/avatar.glb` | Missing | Professionally modeled and textured human; facial or idle animation preferred. Do not replace with procedural geometry. |
| Developer portrait | `public/images/aymane-portrait.webp` | Missing | Optional editorial portrait for the About section; use only a real, approved photograph. |
| AtlasQuant AI screenshots | `public/screenshots/atlasquant.jpg` | Missing | Actual product interface capture; a wide desktop view and a mobile view are preferred. |
| CV Analyzer screenshots | `public/screenshots/cv-analyzer.jpg` | Missing | Actual product interface capture; a wide desktop view and a mobile view are preferred. |
| AtlasQuant AI links | `src/data/content.ts` | Missing | Verified GitHub repository and live demo URLs, if public. |
| CV Analyzer details and links | `src/data/content.ts` | Missing | Verified project summary, technology list, GitHub repository and live demo URLs, if public. |
| Mechanical keyboard/macropad model | `public/models/keyboard.glb` | Missing | Professionally modeled, optimized GLB with PBR materials; technology labels remain live UI. |
| Contact sculpture model | `public/models/contact-sculpture.glb` | Missing | Professionally modeled metallic sculpture with suitable roughness/metalness maps. |
| Studio HDR environment | `public/environments/studio.hdr` | Missing | Licensed HDRI for realistic reflections and image-based lighting. |
| Contact destination | `.env` (`VITE_CONTACT_EMAIL`) | Missing | A real address or configured form endpoint is required to send messages. |
| Social profile URLs | `src/data/content.ts` | Missing | Verified professional profile links only. |
| CV document | `public/cv.pdf` | Missing | A verified, current CV; do not show a download link until supplied. |
| Education / certification dates | `src/data/content.ts` | Missing | Supply only if dates and certification details should appear. |

## Verified content currently in the project

- Name: Aymane.
- Role: AI student and software developer.
- School: École Supérieure de Technologie de Tétouan (EST Tétouan).
- Skills: Python, RAG, Gaussian HMM, React, Vite, Node.js, Express, PostgreSQL, and DevOps coursework.
- Projects: AtlasQuant AI and CV Analyzer. The existing AtlasQuant AI summary describes a full-stack
  quantitative trading SaaS using React/Vite, Node/Express and PostgreSQL. The existing CV Analyzer
  description is explicitly marked for replacement and is not treated as verified project detail.
- Involvement: Enactus Tétouan / EST Tétouan chapter.
- No dates, certifications, social accounts, project URLs or contact details are present.
