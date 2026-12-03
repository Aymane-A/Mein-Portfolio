# Portfolio asset manifest

## V2 presentation

The approved V2 direction is a character-free, cinematic digital exhibition. The reference video,
personal portrait and project screenshots were not supplied. Blender MCP's model generators,
asset libraries, HDRI sources and image generation were disabled; its safe `bpy` execution and
export were available.

| Asset | Target path | Status | Notes |
| --- | --- | --- | --- |
| Interwoven metal sculpture | `public/models/portfolio-sculpture.glb` | Produced and exported | Custom 8,640-vertex Blender mesh, satin-titanium PBR material, Eevee-rendered studio preview. |
| Sculpture preview | `visual-previews/portfolio-sculpture.png` | Rendered before integration | 1280 × 840 PNG; navy studio, area-light rig and AgX color management. |
| Skill instrument | `public/models/skill-instrument.glb` | Produced and exported | Blender-modeled 44-part pad with nine labeled, clickable keycaps mapped to verified skills. |
| Instrument preview | `visual-previews/skill-instrument.png` | Rendered before integration | 1280 × 840 PNG; PBR materials, beveled keycaps, studio area lights and AgX color management. |
| Other exhibition forms | `src/v2/ExperienceScene.tsx` | Built in scene code | Original parametric contours, project artifact, journey path and contact sculpture; one persistent R3F canvas follows native page scroll. |
| Before/after hero captures | `visual-previews/v1-hero-1440x900.jpg`, `visual-previews/v2-hero-1440x900.jpg` | Captured at matching viewport | Both 1440 × 900 pixels; V1 and V2 first-screen comparison. |

The V2 page does not load the previous V1 models, layouts, components or stylesheet. The V1 source
and assets are preserved on the `portfolio-v1-backup` branch.

## Tool usage

| Tool | Verified state | Contribution |
| --- | --- | --- |
| Blender MCP 5.3 | Connected; code execution/export available | Created and rendered the interwoven metal sculpture. Model generators, libraries, HDRI worlds and image generation were disabled. |
| React Three Fiber 8.17.10 / Drei | Installed | One scroll-driven 3D scene, pointer camera movement, and interactive skill visualization. |
| React Three Rapier | Removed | Not needed; the exhibition uses no physics simulation. |
| Manim 0.22.1 / Librosa | Available | Not used; no approved mathematical animation or audio asset was supplied. |
| FFmpeg / Remotion | Unavailable | No video was produced. |

## Assets and details still needed

| Asset or detail | Target | Status | Notes |
| --- | --- | --- | --- |
| Personal avatar | `public/models/avatar.glb` | Not created | Requires a user-provided photograph or a properly licensed human model; the approved V2 direction is character-free. |
| AtlasQuant AI screenshots | `public/screenshots/atlasquant.*` | Missing | Real product captures only; none are simulated. |
| CV Analyzer details and screenshots | `src/data/content.ts`, `public/screenshots/` | Missing | Verified summary, stack, screenshots and links are not available. |
| Project URLs | `src/data/content.ts` | Missing | Add verified repository/demo links only. |
| Contact destination | `.env` (`VITE_CONTACT_EMAIL`) | Example fallback | `hello@aymane.example` is a placeholder; configure a real address or endpoint before publishing. |
| Social profile URLs | `src/data/content.ts` | Missing | Add verified profile links only. |
| CV document | `public/cv.pdf` | Missing | Do not show a download link until supplied. |
| Education / certification dates | `src/data/content.ts` | Missing | Add only verified dates and certification details. |
| HDRI environment | `public/environments/` | Unavailable | Blender asset-library/HDRI sources are disabled; the authored asset uses a studio area-light rig. |

## Verified content

- Name: Aymane.
- Role: AI student and software developer.
- School: École Supérieure de Technologie de Tétouan (EST Tétouan).
- Skills: Python, RAG, Gaussian HMM, React, Vite, Node.js, Express, PostgreSQL, and DevOps coursework.
- Projects: AtlasQuant AI and CV Analyzer. The verified AtlasQuant AI summary describes a full-stack
  quantitative trading SaaS using React/Vite, Node/Express and PostgreSQL. No CV Analyzer summary
  is treated as verified project detail.
- Involvement: Enactus Tétouan / EST Tétouan chapter.
- No dates, certifications, social accounts, project URLs or real contact details are present.
