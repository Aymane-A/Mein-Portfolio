# Mein Portfolio

**Personal 3D Portfolio — Artificial Intelligence & Software Development**

An editorial French-language portfolio built for an Artificial Intelligence student at EST Tétouan, pairing a semantic HTML5 layout with a persistent, 100% procedural Three.js *Liquid Glass* WebGL scene.

---

## Project Overview

This application presents technical skills, five AI and software engineering projects, an interactive academic/professional timeline, and a serverless contact workflow. Instead of relying on a heavy frontend framework, it uses modular ES JavaScript, a TypeScript-typed data layer, GSAP + Lenis scroll choreography, and procedural Three.js rendering.

## Features

- **Home (`#accueil`)** — Editorial serif hero framing eight procedural *Liquid Glass* 3D sculptures with mouse parallax and a static poster fallback when WebGL is unavailable.
- **About (`#about`)** — Profile summary, structured background facts, engineering approach, and animated personal signature.
- **Skills (`#skills`)** — Data-driven rendering of 37 tools across 5 categories (`Langages`, `IA & Données`, `Interfaces`, `Systèmes`, `DevOps & Cloud`) with local SVG icons.
- **Projects (`#projects`)** — Interactive tabbed showcase of 5 projects (**AtlasQuant AI**, **CVision**, **Chatbot médical**, **NTT DATA**, **AutoPrepa**) with keyboard navigation, technology tags, live external link to CVision, and repository link to AutoPrepa.
- **Journey (`#journey`)** — Interactive 5-step timeline (**NTT DATA**, **Enactus EST Tétouan**, **EST Tétouan**, **Cisco Networking Academy**, **Lycée Charif El Idrissi**) with `ResizeObserver`-synchronized progress rail and sticky detail card.
- **Contact (`#contact`)** — Direct contact channels (Email, LinkedIn, GitHub), downloadable PDF CV (`public/cv-aymane-khiar.pdf`), client-validated form, and Vercel serverless email delivery.

## Technology Stack

**Frontend**
HTML5, CSS3, JavaScript (ES Modules), TypeScript (`src/data/*.ts`)

**Build Tooling**
Vite (`5.4.11`), TypeScript (`5.6.3`)

**3D Rendering**
Three.js (`0.169.0`), WebGL (procedural `LatheGeometry`, `TubeGeometry`, `MeshPhysicalMaterial`, `PMREMGenerator`)

**Animations**
GSAP (`3.15.1`), ScrollTrigger, Lenis (`1.3.30`)

**Backend**
Node.js runtime, Vercel Serverless Functions (`api/contact.js`)

**Email**
Resend REST API (configured via server-side environment variables)

**Testing**
Playwright Core (`playwright-core`) / Edge CDP verification scripts, `tsc --noEmit`

**Deployment**
Vercel (`vercel.json`)

## Screenshots

| Hero — Liquid Glass 3D Scene | Interactive Projects Showcase |
| :---: | :---: |
| ![Hero Preview](docs/assets/hero-preview.png) | ![Projects Preview](docs/assets/projects-preview.png) |

## Project Architecture

```text
Mein-Portfolio/
├── api/
│   └── contact.js              # Vercel serverless endpoint (POST /api/contact)
├── docs/
│   ├── assets/                 # README preview screenshots
│   ├── ARCHITECTURE.md         # Full technical architecture & Mermaid diagrams (FR)
│   ├── PRESENTATION_GUIDE.md   # Academic presentation guide & 30 Q&A (FR)
│   ├── CODEBASE_CLEANUP.md     # Repository cleanup report
│   ├── PRODUCTION_AUDIT.md     # Production readiness & security audit
│   └── FINAL_AUDIT.md          # Pre-release file & secret audit
├── public/
│   ├── img/                    # Project captures, journey logos, 37 skill SVGs, WebGL fallback poster
│   ├── cv-aymane-khiar.pdf     # Downloadable CV
│   ├── favicon.svg             # Browser tab icon
│   ├── robots.txt              # Crawler directives
│   └── sitemap.xml             # XML sitemap
├── scripts/
│   └── generate-skill-icons.mjs # Regenerates local skill SVGs from devicon/simple-icons/lucide
├── src/
│   ├── main.js                 # Application entry point & module orchestrator
│   ├── components/             # navigation.js, skills.js, projects.js, journey.js, contact.js
│   ├── animations/             # scroll.js (Lenis + GSAP ScrollTrigger + reduced-motion)
│   ├── scene/                  # liquid-glass.js (procedural Three.js scene & GPU disposal)
│   ├── data/                   # content.ts, techstack.ts, projects.ts, journey.ts
│   └── styles/                 # main.css (editorial tokens, layout, responsive, accessibility)
├── index.html                  # Semantic 6-section document
├── package.json                # Scripts and dependencies
├── tsconfig.json               # TypeScript check configuration
├── vite.config.ts              # Vite bundler & three-vendor chunking
└── vercel.json                 # Vercel build & Cache-Control headers
```

## Installation

```bash
git clone https://github.com/Aymane-A/Mein-Portfolio.git
cd Mein-Portfolio
npm ci
npm run dev
```

Open the local URL printed by Vite (by default `http://localhost:5173/`). Do not open `index.html` directly over `file:///`, as ES module imports require the Vite dev or preview server.

To regenerate the local skill SVG icons from `devDependencies`:

```bash
npm run icons:generate
```

## Production Build

```bash
npm run build
npm run preview
```

`npm run build` runs TypeScript type checking (`tsc --noEmit`) followed by `vite build`, outputting the optimized static bundle into `dist/` (with Three.js split into a dedicated `three-vendor` chunk).

## Environment Configuration

Copy `.env.example` to `.env` for local serverless testing (e.g., via `vercel dev`), or set these variables in your Vercel project settings:

```env
# Server-side only (never prefix with VITE_)
RESEND_API_KEY=
CONTACT_TO_EMAIL=khiaraymane07@hotmail.com
CONTACT_FROM_EMAIL=Portfolio <onboarding@resend.dev>

# Optional frontend overrides
VITE_CONTACT_EMAIL=khiaraymane07@hotmail.com
VITE_LINKEDIN_URL=https://www.linkedin.com/in/aymane-k-9791a8318
VITE_GITHUB_URL=https://github.com/Aymane-A
VITE_CV_URL=cv-aymane-khiar.pdf
```

> **Note**: Real email delivery requires provisioning a valid `RESEND_API_KEY` and a verified sender domain (`CONTACT_FROM_EMAIL`) in Resend/Vercel.

## Contact Form Architecture

```text
Browser (src/components/contact.js)
  └─ POST /api/contact (JSON)
       └─ Vercel Serverless Function (api/contact.js)
            ├─ Method check (POST only), honeypot trap, per-instance IP rate limit
            ├─ Server-side validation & CRLF header-injection sanitization
            └─ Resend REST API (Bearer RESEND_API_KEY, reply_to = visitor email)
```

While the frontend validation, loading/error states, and serverless handler are implemented in the repository, live email delivery is pending external Resend credentials and verified sender domain configuration in production.

## Performance, Accessibility and Security

- **Performance**: 100% procedural Three.js scene (zero `.glb` model downloads), capped device pixel ratio (`1.25` mobile / `1.6` desktop), `three-vendor` chunk splitting (`488.72 kB` / `122.80 kB` gzip), and automatic static poster fallback (`monolithe-fluid-v1-poster.png`) when WebGL is unavailable.
- **Accessibility**: Semantic landmarks, skip link, WAI-ARIA tablist and pressed states, full keyboard navigation for Projects and Journey, `aria-live="polite"` status updates, and `prefers-reduced-motion` support across CSS, GSAP, Lenis, and Three.js.
- **Security**: Server-only `RESEND_API_KEY`, CRLF stripping (`clean()`), plain-text email payload, `reply_to` separation, honeypot field, and `0` production dependency vulnerabilities (`npm audit`). Remaining hardening items (HTTP security headers in `vercel.json`, distributed rate limiting) are tracked in `docs/PRODUCTION_AUDIT.md`.

## Documentation

- [Technical Architecture (French, with Mermaid diagrams)](docs/ARCHITECTURE.md)
- [Academic Presentation Guide & 30 Q&A (French)](docs/PRESENTATION_GUIDE.md)
- [Final Repository & Security Audit](docs/FINAL_AUDIT.md)
- [Production Readiness Audit](docs/PRODUCTION_AUDIT.md)

## Author

**Aymane** — Artificial Intelligence Student (DUT Intelligence Artificielle, EST Tétouan)

- GitHub: [https://github.com/Aymane-A](https://github.com/Aymane-A)
- LinkedIn: [https://www.linkedin.com/in/aymane-k-9791a8318](https://www.linkedin.com/in/aymane-k-9791a8318)
