# Codebase Cleanup Report

## Executive Summary

The repository for Aymane's 3D portfolio has been cleaned down to the single, final approved implementation (`index.html`, `src/pearl/style.css`, `src/pearl/scene.js`, `src/monolithe/main.js`, `src/data/content.ts`, `src/data/techstack.ts`, and `api/contact.js`).

All obsolete design iterations (paper robot legacy HTML, React Three Fiber V2, superseded `src/monolithe/scene.js` / `style.css` / `techstack.js` / `journey.js` / `crystal-shapes.js`), unused `.glb` 3D models, unused Blender/verification scripts, 11 unused npm packages (197 transitive packages), and 23.82 GB of temporary Edge browser profiles (`.taste-skill/`) were safely removed without altering the visual appearance, typography, Liquid Glass 3D scene, or interactive behavior of any of the six sections.

---

## Initial vs. Final Repository Structure

### Initial Repository Footprint (Before Cleanup)
- Multiple entry points: `index.html`, `monolithe.html`, `legacy/index-paper-robot.html`
- Multiple frontend stacks: active procedural Pearl/Monolithe hybrid + unused React/R3F V2 (`src/main.tsx`, `src/v2/`) + unused `src/monolithe/` modules
- Empty source directories: `src/components/`, `src/lib/`, `src/scene/`, `src/sections/`, `public/screenshots/`
- Unused 3D models & previews: `public/models/` (5 `.glb` files), `public/robot-preview-front.png`, `public/og-image.svg`, `public/img/techstack/` (7 SVGs), `public/img/*-placeholder.svg`
- Accumulated review/build artifacts: `.taste-skill/` (81,556 files / 23.82 GB), `phase-0/` (334 files / 68.46 MB), `artifacts/` (12 files / 4.91 MB), `visual-previews/` (5 files / 3.11 MB), `references/` (2.14 MB), `blender/` (835 KB), `blender-skills/` (607 files / 2.43 MB), `hero-final-desktop-1777x781.png` (871 KB)

### Final Repository Structure (After Cleanup)
```text
.
├── .env.example
├── .gitignore
├── .github/skills/              # Workspace agent skills (ignored by git)
├── .vscode/mcp.json             # Local editor MCP config (ignored by git)
├── api/
│   └── contact.js               # Vercel serverless contact endpoint (Resend)
├── docs/
│   ├── CODEBASE_CLEANUP.md
│   └── PRODUCTION_AUDIT.md
├── public/
│   ├── cv-aymane-khiar.pdf      # Downloadable CV (283 KB)
│   ├── favicon.svg              # Site icon (AS.)
│   ├── img/
│   │   ├── as-signature.png
│   │   ├── monolithe-fluid-v1-poster.png
│   │   ├── journey/             # cisco.svg, enactus.png, est-tetouan.png, lycee.svg
│   │   ├── projects/            # atlasquant.jpg, autoprepa.jpg, cvision.png, medical-chatbot.jpg, ntt-data-logo.svg
│   │   └── skills/              # 37 local SVG icons
│   ├── robots.txt
│   └── sitemap.xml
├── scripts/
│   └── generate-skill-icons.mjs # Regenerates public/img/skills/*.svg
├── src/
│   ├── data/
│   │   ├── content.ts           # Contact & external URL config
│   │   └── techstack.ts         # 37 skills across 5 categories
│   ├── monolithe/
│   │   └── main.js              # App bootstrap, GSAP, Lenis, Projects, Parcours, Contact
│   └── pearl/
│       ├── scene.js             # Procedural Three.js Liquid Glass scene
│       └── style.css            # Final editorial stylesheet
├── index.html                   # Single production HTML entry (6 sections)
├── package.json
├── package-lock.json
├── README.md
├── tsconfig.json
└── vercel.json
```

---

## Deleted Files and Directories

| Item | Reason for Deletion |
| --- | --- |
| `monolithe.html` | Duplicate review HTML entry; `index.html` is the sole production entry |
| `legacy/` (`index-paper-robot.html`, `README-paper-robot.md`) | Superseded paper-robot portfolio version |
| `src/main.tsx`, `src/v2/` | Superseded React Three Fiber V2 portfolio implementation |
| `src/monolithe/style.css` | Superseded stylesheet; `index.html` links `./src/pearl/style.css` |
| `src/monolithe/scene.js` | Superseded GLB-loading scene; `src/monolithe/main.js` imports `../pearl/scene.js` |
| `src/monolithe/techstack.js`, `crystal-shapes.js`, `journey.js` | Unused modules not imported anywhere in the active graph |
| `src/components/`, `src/lib/`, `src/scene/`, `src/sections/`, `public/screenshots/` | Empty leftover directories |
| `public/env/.gitkeep` | Empty placeholder from removed HDRI pipeline |
| `public/models/` (5 `.glb` files) | Unused 3D models; `src/pearl/scene.js` is 100% procedural |
| `public/img/techstack/` (7 SVGs) | Used only by deleted `src/monolithe/techstack.js` |
| `public/img/atlasquant-screenshot-placeholder.svg`, `cvision-screenshot-placeholder.svg` | Temporary placeholders replaced by `.jpg`/`.png` captures |
| `public/robot-preview-front.png`, `public/og-image.svg` | Legacy porcelain robot assets not referenced by `index.html` |
| `.taste-skill/` | 81,556 temporary Edge browser profile files (23.82 GB) |
| `phase-0/`, `artifacts/`, `visual-previews/`, `references/`, `hero-final-desktop-1777x781.png` | Historical review screenshots, reports, and reference images |
| `blender/`, `blender-skills/`, `apply_realism.py`, `credits.json`, `ASSET-MANIFEST.md` | Legacy Blender build assets and manifests for removed `.glb` models |
| `scripts/build_*.py`, `scripts/test_monolithe_bake_512.py`, `scripts/capture-skills.mjs`, `scripts/verify_monolithe_hero.mjs` | Obsolete Blender and phase-0 verification scripts |
| `tailwind.config.js`, `postcss.config.js` | Unused Tailwind/PostCSS config (not used by `src/pearl/style.css`) |

---

## Removed & Reorganized Dependencies

### Removed Packages (`npm uninstall`, 197 packages removed from `node_modules`)
- Production dependencies removed: `@react-three/drei`, `@react-three/fiber`, `react`, `react-dom`
- Dev dependencies removed: `@types/react`, `@types/react-dom`, `@types/three`, `@vitejs/plugin-react`, `autoprefixer`, `postcss`, `tailwindcss`

### Reclassified Dependencies
- Moved `devicon`, `lucide-static`, and `simple-icons` from `dependencies` to `devDependencies`, because they are used solely at development time by `scripts/generate-skill-icons.mjs` and never imported in runtime client code.

### Remaining Production Dependencies
- `gsap` (`3.15.1`), `lenis` (`1.3.30`), `three` (`0.169.0`)

---

## Updated References & Code Hygiene

- [vite.config.ts](file:///c:/Users/khiar/Downloads/aymane-portfolio-3d/vite.config.ts): Removed `@vitejs/plugin-react`, `monolithe` and `legacy` Rollup inputs, `fiber-vendor`/`drei-vendor` chunks, and deleted directory watch exclusions.
- [src/data/content.ts](file:///c:/Users/khiar/Downloads/aymane-portfolio-3d/src/data/content.ts): Removed unused V2 exports (`person`, `skills`, `projects`, `journey`), retaining only `contactEmail`, `githubUrl`, `linkedinUrl`, `cvUrl`, and `contactEndpoint`.
- [.gitignore](file:///c:/Users/khiar/Downloads/aymane-portfolio-3d/.gitignore): Added `.taste-skill/`.
- [README.md](file:///c:/Users/khiar/Downloads/aymane-portfolio-3d/README.md): Updated to accurately document the cleaned architecture, run commands, and Vercel deployment requirements.

---

## Retained Files & Uncertain References

- `public/robots.txt` and `public/sitemap.xml`: Retained as SEO infrastructure; both still contain the placeholder `https://YOUR-DOMAIN.vercel.app/` and require the real production domain before launch.
- `.github/skills/` and `.vscode/mcp.json`: Retained outside Git tracking (`.gitignore`) as local workspace tooling.

---

## Size & Bundle Comparison (Before vs. After)

| Category | Before Cleanup | After Cleanup | Delta |
| --- | --- | --- | --- |
| Workspace non-dependency/non-git files | ~83.4 MB (excl. `.taste-skill`) | **~1.50 MB** | **-98.2%** |
| Temporary `.taste-skill/` profiles | 23,817.65 MB (81,556 files) | **0 MB** | **-23.82 GB** |
| `public/` assets | 7,084.61 KB (69 files) | **1,349.87 KB (52 files)** | **-80.9%** |
| `src/` source files | 183.28 KB (14 files) | **86.24 KB (5 files)** | **-53.0%** |
| `node_modules/` | 595.51 MB (28,629 files) | **461.73 MB (19,419 files)** | **-22.5%** |
| `dist/` build output | 8,364.18 KB (84 files) | **2,058.09 KB (57 files)** | **-75.4%** |
| `three-vendor` JS chunk | 728.80 kB (gzip 189.00 kB) | **488.72 kB (gzip 122.80 kB)** | **-32.9%** |
| `.git/` history | 642.95 MB (untouched) | 642.95 MB (untouched) | 0% |

---

## Build, Visual Regression & Verification Results

- `tsc --noEmit && vite build`: **PASS** (16 modules transformed in 6.05s, zero TypeScript errors, zero Vite chunk-size warnings).
- Headless Edge CDP verification on `dist/`:
  - `webglReady`: `true`
  - `consoleErrors`: `[]`
  - `failedRequests`: `[]`
  - All 6 sections (`accueil`, `about`, `skills`, `projects`, `journey`, `contact`) visually verified against baseline screenshots with zero layout or styling regressions.

---

## Remaining Cleanup Recommendations (Non-Destructive)

1. Once `src/pearl/` and `src/monolithe/main.js` are finalized long-term, optionally rename `src/pearl/` and `src/monolithe/` into `src/scene/` and `src/styles/` if desired for naming clarity (skipped now to avoid unnecessary cosmetic moves).
2. Add a new `public/og-image.png` matching the Liquid Glass Monolithe aesthetic to replace the deleted legacy robot `og-image.svg`.
