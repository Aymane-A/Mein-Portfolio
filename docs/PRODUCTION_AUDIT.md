# Production Readiness Audit Report

## Executive Summary

**Final Verdict: NOT READY — REMEDIATION REQUIRED** (with external Resend & production domain configuration also pending).

The cleaned portfolio (`index.html`, `src/pearl/scene.js`, `src/pearl/style.css`, `src/monolithe/main.js`, `api/contact.js`) builds cleanly (`tsc --noEmit && vite build` in 6.05s, 0 console errors, 0 failed asset requests) and preserves all six sections, project interactions, Parcours timeline synchronization, and the Liquid Glass 3D aesthetic. However, several **High** and **Medium** issues in security headers, serverless rate-limiting/CORS, SEO metadata, WCAG 2.2 AA accessibility (touch targets, `role="img"` wrapper on CVision link, contrast), and WebGL lifecycle (`visibilitychange` / context loss) should be addressed before public launch.

---

## Architecture Overview

- **Frontend**: Static HTML5 (`index.html`), modular CSS (`src/pearl/style.css`), vanilla ES modules (`src/monolithe/main.js`), and TypeScript data modules (`src/data/content.ts`, `src/data/techstack.ts`). Smooth scroll via `lenis` (`1.3.30`) and scroll/UI choreography via `gsap` (`3.15.1`).
- **Three.js Rendering (`src/pearl/scene.js`)**: 100% procedural WebGL scene (`WebGLRenderer` with `ACESFilmicToneMapping`, canvas-generated equirectangular `PMREMGenerator` studio map, procedural `256x256` roughness/normal micro-detail maps, 8 Glass/Chrome `MeshPhysicalMaterial` objects with transmission/dispersion/iridescence). No external `.glb` or texture files are fetched at runtime.
- **Serverless API (`api/contact.js`)**: Vercel Node.js serverless function (`POST /api/contact`) validating form fields, checking a honeypot (`website`), applying per-instance in-memory rate limiting, and forwarding emails via the Resend REST API (`https://api.resend.com/emails`).
- **Deployment (`vercel.json`)**: Vite build (`npm run build` -> `dist/`), immutable caching on `/assets/(.*)` and 7-day caching on `/(models|screenshots)/(.*)` (legacy rule).

---

## Findings

### AUD-001 — Missing HTTP Security Headers in `vercel.json`
- **Severity**: High
- **Category**: Security
- **Affected Files**: [vercel.json](file:///c:/Users/khiar/Downloads/aymane-portfolio-3d/vercel.json#L1)
- **Description**: `vercel.json` configures `Cache-Control` headers only and omits `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, and `X-Frame-Options`.
- **Root Cause**: Deployment config was created for static asset caching without security hardening.
- **Technical Evidence**: Inspected `vercel.json` (single-line JSON, no security headers defined).
- **Potential Impact**: Increased exposure to clickjacking, MIME-sniffing, and XSS if a third-party script or font origin is compromised.
- **Recommended Solution**: Add security headers for `/(.*)` in `vercel.json` compatible with Google Fonts, inline JSON-LD/bootstrap scripts (or move inline script to module), and `/api/contact`.
- **Estimated Effort**: Low (30 min).
- **Verification Method**: Inspect response headers with `curl -I https://<domain>/` after Vercel deployment.

### AUD-002 — In-Memory Rate Limiting Is Non-Distributed in Serverless Runtime
- **Severity**: High
- **Category**: Security
- **Affected Files**: [api/contact.js](file:///c:/Users/khiar/Downloads/aymane-portfolio-3d/api/contact.js#L1-L15)
- **Description**: `rateStore` is a module-level `Map()` inside a Vercel serverless function.
- **Root Cause**: Serverless functions scale horizontally across isolated ephemeral instances and cold-start frequently.
- **Technical Evidence**: `const rateStore = new Map()` at `api/contact.js:3`.
- **Potential Impact**: Attackers can bypass the 5-requests/15-min limit across concurrent instances or cold starts, exhausting Resend quota.
- **Recommended Solution**: Back rate limiting with a distributed store (e.g., Upstash Redis / Vercel KV) or Vercel WAF rate-limiting rules, and add Origin/Referer validation.
- **Estimated Effort**: Medium (1–2 hours).
- **Verification Method**: Send >5 concurrent `POST /api/contact` requests across cold starts and verify HTTP 429.

### AUD-003 — Resend API Key & Verified Sender Domain Not Configured
- **Severity**: High (Deployment Blocker for Contact Form)
- **Category**: Deployment / External Configuration
- **Affected Files**: [api/contact.js](file:///c:/Users/khiar/Downloads/aymane-portfolio-3d/api/contact.js#L64-L72), [.env.example](file:///c:/Users/khiar/Downloads/aymane-portfolio-3d/.env.example#L1-L4)
- **Description**: `RESEND_API_KEY` is unset locally and `CONTACT_FROM_EMAIL` defaults to `Portfolio <onboarding@resend.dev>`.
- **Root Cause**: External Resend credentials and verified sending domain are not yet provisioned in Vercel environment variables.
- **Technical Evidence**: `.env` is absent; `.env.example` has empty `RESEND_API_KEY=`. Resend's `onboarding@resend.dev` sender only delivers to the Resend account owner's email unless a custom domain is verified.
- **Potential Impact**: `POST /api/contact` returns HTTP 503 (`"Le service d'envoi d'emails n'est pas encore configuré sur le serveur."`).
- **Recommended Solution**: Provision `RESEND_API_KEY`, verify a sender domain in Resend, and set `CONTACT_FROM_EMAIL` and `CONTACT_TO_EMAIL=khiaraymane07@hotmail.com` in Vercel Production Environment Variables.
- **Estimated Effort**: Low (external config, 15 min).
- **Verification Method**: Submit a real test message on deployed Vercel preview and confirm delivery to `khiaraymane07@hotmail.com` with `Reply-To` set to visitor email.

### AUD-004 — `role="img"` Wraps Interactive Link in Projects Preview
- **Severity**: High
- **Category**: Accessibility (WCAG 2.2 AA — 4.1.2 Name, Role, Value)
- **Affected Files**: [index.html](file:///c:/Users/khiar/Downloads/aymane-portfolio-3d/index.html#L124-L130)
- **Description**: `<div class="project-preview is-screenshot" id="project-preview" role="img" ...>` wraps `<a id="project-preview-link">` (used for CVision's clickable screenshot).
- **Root Cause**: `role="img"` was placed on the outer container instead of relying on `<img alt="...">`.
- **Technical Evidence**: `index.html:124` sets `role="img"` on `#project-preview`, while `main.js:304-309` sets `href` and `aria-label` on `#project-preview-link` inside it.
- **Potential Impact**: Assistive technologies treat children of `role="img"` as presentational, hiding the CVision external link from screen reader users.
- **Recommended Solution**: Remove `role="img"` and `aria-label` from `#project-preview` (or use `role="group"` / `<figure>`), letting `#project-preview-image` and `#project-preview-link` expose their own semantics.
- **Estimated Effort**: Low (10 min).
- **Verification Method**: Inspect Accessibility Tree in Chrome/Edge DevTools with CVision tab active.

### AUD-005 — Touch Target Sizes Below WCAG 2.2 AA 24×24 px Minimum
- **Severity**: Medium
- **Category**: Accessibility (WCAG 2.2 AA — 2.5.8 Target Size Minimum)
- **Affected Files**: [src/pearl/style.css](file:///c:/Users/khiar/Downloads/aymane-portfolio-3d/src/pearl/style.css#L4-L6)
- **Description**: Measured interactive targets have heights under 24 px: `.site-nav a` (`14–17 px` high across 1920–768 px viewports), `"Défiler pour explorer ↓"` (`10–20 px` high), and `#footer-top` (`10–13 px` high).
- **Root Cause**: Inline anchor links lack vertical padding (`min-height: 24px` or `padding-block: 6px`).
- **Technical Evidence**: Automated CDP measurement across all 6 viewports (`run_full_audit.mjs`).
- **Potential Impact**: Reduced usability for touch/motor-impaired users.
- **Recommended Solution**: Add `min-height: 24px; display: inline-flex; align-items: center;` (or `padding: 6px 4px`) to `.site-nav a`, `.hero-foot a`, and `.footer-top` without altering visual layout.
- **Estimated Effort**: Low (15 min).
- **Verification Method**: Re-run CDP bounding-box audit across all 6 viewports.

### AUD-006 — Incomplete SEO Metadata & Placeholder Domain in `robots.txt` / `sitemap.xml`
- **Severity**: Medium
- **Category**: Technical SEO
- **Affected Files**: [index.html](file:///c:/Users/khiar/Downloads/aymane-portfolio-3d/index.html#L1-L14), [public/robots.txt](file:///c:/Users/khiar/Downloads/aymane-portfolio-3d/public/robots.txt#L1-L3), [public/sitemap.xml](file:///c:/Users/khiar/Downloads/aymane-portfolio-3d/public/sitemap.xml#L1-L2)
- **Description**: `index.html` lacks `<link rel="canonical">`, Open Graph (`og:title`, `og:description`, `og:type`, `og:url`, `og:image`), Twitter Card tags, and `Person` JSON-LD structured data. `robots.txt` and `sitemap.xml` still reference `https://YOUR-DOMAIN.vercel.app/`.
- **Root Cause**: Production domain has not been assigned yet.
- **Technical Evidence**: `seo` check returned `canonical: null, ogTitle: null, ogImage: null, jsonLd: 0`.
- **Potential Impact**: Suboptimal social link previews (LinkedIn/X/Slack) and incomplete search engine indexing.
- **Recommended Solution**: Once production domain is known, update `robots.txt`, `sitemap.xml`, add canonical + Open Graph + `Person` JSON-LD using verified details only, and create a matching `public/og-image.png`.
- **Estimated Effort**: Low (30 min).
- **Verification Method**: Validate with Google Rich Results Test and Open Graph debugger after deployment.

### AUD-007 — Three.js Render Loop Does Not Pause on Hidden Tab or Handle Context Loss
- **Severity**: Medium
- **Category**: Performance & WebGL Reliability
- **Affected Files**: [src/pearl/scene.js](file:///c:/Users/khiar/Downloads/aymane-portfolio-3d/src/pearl/scene.js#L424-L431)
- **Description**: `tick()` runs `requestAnimationFrame(tick)` continuously when `!reducedMotion`, without pausing on `document.hidden` (`visibilitychange`), IntersectionObserver, or handling `webglcontextlost`.
- **Root Cause**: Continuous animation loop was implemented without visibility or context-loss listeners.
- **Technical Evidence**: Inspected `src/pearl/scene.js:424-449`; no `visibilitychange` or `webglcontextlost` handlers exist.
- **Potential Impact**: Unnecessary GPU/battery usage in background tabs; unrecovered blank canvas if GPU context is lost on mobile/low-memory devices.
- **Recommended Solution**: Pause `raf` when `document.hidden` is true and resume on `visibilitychange`; listen for `webglcontextlost` (`preventDefault()` + stop `raf`) and `webglcontextrestored` (or trigger `window.heroVisual.fail()`).
- **Estimated Effort**: Low (30 min).
- **Verification Method**: Test tab switching and `WEBGL_lose_context` extension in DevTools.

### AUD-008 — Render-Blocking `@import` for Google Fonts & Minor Contrast on `.hero-foot`
- **Severity**: Low
- **Category**: Frontend Performance / Accessibility
- **Affected Files**: [src/pearl/style.css](file:///c:/Users/khiar/Downloads/aymane-portfolio-3d/src/pearl/style.css#L1-L6)
- **Description**: `src/pearl/style.css:1` uses `@import url('https://fonts.googleapis.com/...')` inside the CSS bundle, delaying font discovery until CSS is parsed. `.hero-foot` uses `#777` on `#f8f7f4` (~4.18:1 contrast, slightly below 4.5:1 for small text).
- **Root Cause**: External font stylesheet imported in CSS instead of HTML `<head>` with `preconnect`.
- **Technical Evidence**: `src/pearl/style.css:1,6`.
- **Potential Impact**: Slightly slower First Contentful Paint / font swap; minor WCAG AA contrast shortfall on `.hero-foot`.
- **Recommended Solution**: Move Google Fonts `<link rel="preconnect">` and `<link rel="stylesheet">` into `index.html` `<head>`, and darken `.hero-foot` from `#777` to `#66666b` (≥4.8:1 contrast).
- **Estimated Effort**: Low (15 min).
- **Verification Method**: Check network waterfall and contrast ratio in DevTools.

### AUD-009 — Development Dependency Vulnerabilities (`vite`, `esbuild`, `postcss`)
- **Severity**: Low (Dev-only; 0 production dependency vulnerabilities)
- **Category**: Dependency Security
- **Affected Files**: [package.json](file:///c:/Users/khiar/Downloads/aymane-portfolio-3d/package.json), [package-lock.json](file:///c:/Users/khiar/Downloads/aymane-portfolio-3d/package-lock.json)
- **Description**: `npm audit --json` reports 3 vulnerabilities (2 High: `postcss`, `vite`; 1 Moderate: `esbuild`), all confined to `devDependencies` (local dev server / build tooling).
- **Root Cause**: `vite@5.4.11` and its transitive `esbuild`/`postcss` versions.
- **Technical Evidence**: `npm audit --json` (`metadata.vulnerabilities`: `critical: 0, high: 2, moderate: 1, low: 0`, `prod: 4` with 0 vulnerabilities).
- **Potential Impact**: Affects local development server only; does not affect the static production bundle or Vercel serverless function.
- **Recommended Solution**: Update `vite` within `5.x` (`npm update vite`, e.g., `5.4.21+`) after approval.
- **Estimated Effort**: Low (10 min).
- **Verification Method**: Re-run `npm audit` and `npm run build`.

### AUD-010 — Legacy `vercel.json` Cache Rule & Missing Request Body Size Guard in `api/contact.js`
- **Severity**: Low
- **Category**: Deployment / Security Hygiene
- **Affected Files**: [vercel.json](file:///c:/Users/khiar/Downloads/aymane-portfolio-3d/vercel.json#L1), [api/contact.js](file:///c:/Users/khiar/Downloads/aymane-portfolio-3d/api/contact.js#L32-L42)
- **Description**: `vercel.json` still caches `/(models|screenshots)/(.*)` even though those directories were removed; `api/contact.js` does not reject oversized raw string bodies before `JSON.parse`.
- **Root Cause**: `vercel.json` predates cleanup; `api/contact.js` relies on Vercel's default 4.5 MB limit.
- **Recommended Solution**: Update `vercel.json` cache rule to `/img/(.*)` and `/cv-aymane-khiar.pdf`, and add a body length guard (e.g., 16 KB) in `api/contact.js`.
- **Estimated Effort**: Low (15 min).

---

## Performance Report

- **Production Bundle (`npm run build`)**:
  - `dist/index.html`: `25.10 kB` (gzip `6.44 kB`)
  - `dist/assets/main-*.css`: `37.85 kB` (gzip `8.21 kB`)
  - `dist/assets/main-*.js`: `171.30 kB` (gzip `63.73 kB`) + `1.94 kB` entry
  - `dist/assets/three-vendor-*.js`: `488.72 kB` (gzip `122.80 kB`)
  - Total `dist/` size (including all `public/` images & PDF): `2,058.09 KB` (57 files)
- **Laboratory Measurements (Headless Edge CDP + SwiftShader software WebGL at `1440x900`)**:
  - **WebGL enabled**: `FCP = 900 ms`, `domInteractive = 359 ms`, `loadEventEnd = 3,234 ms`, `54` resources, `1,815,503` bytes transferred locally.
  - **WebGL disabled (`--disable-webgl`)**: `FCP = 512 ms`, `domInteractive = 418 ms`, `loadEventEnd = 668 ms`, fallback status `"Mode illustré · scène indisponible"`.
  - **Lighthouse CLI**: `NOT TESTED` (Lighthouse CLI is not installed in the local environment; lab timing above was measured directly via Edge CDP Performance API and does not represent real-user hardware FPS or production network traffic).

---

## Security Report

- **Secrets & Environment**: `RESEND_API_KEY` is strictly server-side (`api/contact.js`), never prefixed with `VITE_`, and no `.env` file or secret is committed to Git.
- **Contact API (`api/contact.js`)**: Enforces `POST` only (405), honeypot spam check, server-side length/email regex validation, CRLF stripping (`clean()`), `reply_to` set to visitor email (not `from`), and plain-text email body (no HTML injection). Gaps: non-distributed in-memory rate limit (AUD-002) and missing Origin/body-size guard (AUD-010).
- **Security Headers**: Missing in `vercel.json` (AUD-001).
- **Dependencies**: 0 production vulnerabilities; 3 dev-only vulnerabilities under `vite` (AUD-009).

---

## Responsive Report (All 6 Viewports × 6 Sections)

Tested via headless Edge CDP across `1920x1080`, `1440x900`, `1024x768`, `768x1024`, `390x844`, and `320x568`:
- **Horizontal overflow (`scrollWidth > innerWidth`)**: **0 occurrences** across all 6 viewports (`PASS`).
- **Touch targets `< 24×24 px`**: Flagged on `.site-nav a` (desktop/tablet), `.hero-foot a`, and `.footer-top` (AUD-005).
- **Mobile navigation (`390x844`, `320x568`)**: Menu toggle button renders cleanly with `aria-expanded` state.

---

## Accessibility Report (WCAG 2.2 AA)

- **Passes**: `lang="fr"`, skip link (`Aller au contenu`), semantic landmarks (`header`, `nav`, `main`, `section`, `aside`, `footer`), 0 `<img>` elements without `alt`, keyboard navigation (`ArrowLeft/Right/Home/End` on project tabs, `ArrowUp/Down/Home/End` on Parcours), `prefers-reduced-motion` support in CSS + JS + Three.js, `focus-visible` outlines, `aria-live="polite"` status regions, and `pointer-events: none` on decorative `.world-sculpture` canvas.
- **Issues**: `role="img"` wrapping `#project-preview-link` (AUD-004), anchor touch targets `< 24 px` (AUD-005), `.hero-foot` contrast `#777` ~4.18:1 (AUD-008). Note: Automated DOM checks do not replace full manual screen-reader (NVDA/VoiceOver) testing.

---

## SEO & Deployment Report

- **SEO**: Good `<title>`, `<meta name="description">`, `lang="fr"`, heading hierarchy (`h1` -> `h2` -> `h3`), and favicon. Missing canonical URL, Open Graph image/tags, `Person` JSON-LD, and real domain in `robots.txt` / `sitemap.xml` (AUD-006).
- **Deployment**: `vercel.json` build (`npm run build` -> `dist`) and `api/contact.js` serverless function are structurally compatible with Vercel. Blocked on external configuration: `RESEND_API_KEY`, verified `CONTACT_FROM_EMAIL` domain, and production domain URL.

---

## Final Testing Summary

| Check | Status | Evidence |
| --- | --- | --- |
| TypeScript (`tsc --noEmit`) | **PASS** | 0 errors during `npm run build` |
| Production build (`vite build`) | **PASS** | 16 modules, `dist/` 2,058 KB, 0 warnings |
| Browser console & network | **PASS** | 0 console errors, 0 failed requests |
| All 5 Projects + CVision link + 37 Skill icons + 5 Parcours + Timeline sync | **PASS** | `diffPx: 0` on all 5 Parcours nodes; all images `naturalWidth > 0`; CVision `href` verified |
| CV PDF download | **PASS** | HTTP 200, `application/pdf`, 283,279 bytes |
| Responsive overflow (6 viewports) | **PASS** | `overflowX: false` at all 6 viewports |
| WebGL fallback (`--disable-webgl`) | **PASS** | `.sculpture.is-failed`, `"Mode illustré · scène indisponible"` |
| Dependency audit (`npm audit`) | **WARNING** | 0 prod vulns; 3 dev-only vulns (`vite`/`esbuild`/`postcss`) |
| Contact API live email delivery | **BLOCKED BY CONFIGURATION** | `RESEND_API_KEY` not configured; local static server has no `/api/contact` runtime |
| Lighthouse CLI | **NOT TESTED** | Lighthouse CLI not installed; CDP lab metrics recorded instead |

---

## Prioritized Remediation Roadmap

- **P0 — Production Blockers**:
  1. Provision `RESEND_API_KEY`, verified sender domain (`CONTACT_FROM_EMAIL`), and `CONTACT_TO_EMAIL` in Vercel (AUD-003).
  2. Configure production domain in `public/robots.txt`, `public/sitemap.xml`, and canonical URL (AUD-006).
- **P1 — High-Priority Security & Accessibility**:
  3. Add HTTP security headers (`CSP`, `HSTS`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`) to `vercel.json` (AUD-001).
  4. Replace in-memory rate limiting in `api/contact.js` with distributed rate limiting (Upstash/Vercel KV) + Origin/body-size guards (AUD-002, AUD-010).
  5. Remove `role="img"` from `#project-preview` so CVision's link is accessible to screen readers (AUD-004).
- **P2 — Performance, Accessibility & SEO**:
  6. Increase touch-target height to `≥ 24 px` on `.site-nav a`, `.hero-foot a`, and `.footer-top` (AUD-005).
  7. Pause Three.js `requestAnimationFrame` on `visibilitychange` and handle `webglcontextlost` (AUD-007).
  8. Add Open Graph tags, `Person` JSON-LD, and Liquid Glass `og-image.png` (AUD-006).
  9. Replace CSS `@import` for Google Fonts with `<link rel="preconnect">` in `index.html`, and darken `.hero-foot` to `#66666b` (AUD-008).
- **P3 — Maintenance**:
  10. Update `vite` within `5.x` (`npm update vite`) and clean up `vercel.json` cache rules (AUD-009, AUD-010).

---

## Final Deployment Checklist

- [x] Obsolete design versions, unused `.glb` models, and temporary files removed
- [x] `tsc --noEmit && vite build` passes cleanly with 0 errors
- [x] All 6 sections, 5 projects, 5 Parcours items, and 37 skill icons verified in browser
- [x] `public/cv-aymane-khiar.pdf` verified (283 KB, `application/pdf`)
- [ ] Configure `RESEND_API_KEY` and verified `CONTACT_FROM_EMAIL` in Vercel
- [ ] Add security headers and distributed rate limiting (P1)
- [ ] Fix `#project-preview` `role="img"` and `< 24px` touch targets (P1/P2)
- [ ] Set production domain in `robots.txt`, `sitemap.xml`, canonical, and OG metadata (P0/P2)
