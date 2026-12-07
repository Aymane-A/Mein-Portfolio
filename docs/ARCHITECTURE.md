# Architecture Technique — Portfolio 3D d'Aymane

## 1. Présentation du projet

- **Objectif** : Présenter le profil, les compétences techniques, cinq réalisations majeures et le parcours académique/professionnel d'Aymane (étudiant en Intelligence Artificielle à l'EST Tétouan), tout en offrant un canal de prise de contact direct et un téléchargement de CV.
- **Public cible** : Recruteurs techniques, responsables de stage en IA/développement logiciel, jury académique et collaborateurs potentiels.
- **Fonctionnalités principales** :
  1. Six sections éditoriales (`Accueil`, `À propos`, `My Techstack`, `Projets`, `Parcours`, `Contact`).
  2. Scène 3D WebGL persistante (huit sculptures *Liquid Glass* réagissant au défilement, au projet sélectionné et à la souris), avec repli statique si WebGL est indisponible.
  3. Grille dynamique de 37 outils répartis en 5 catégories.
  4. Sélecteur interactif de 5 projets (navigation souris/clavier, lien externe CVision, dépôt AutoPrepa).
  5. Timeline interactive du parcours avec calcul géométrique du rail de progression.
  6. Formulaire de contact asynchrone relié à une fonction serverless Vercel et à l'API Resend.
- **Identité visuelle** : Typographie éditoriale serif (`Instrument Serif`) associée à `DM Sans` et `DM Mono`, fond papier neutre (`#f8f7f4`), encre sombre (`#171717`), accent bleu cobalt (`#2F55D4`) et esthétique *Liquid Glass*.
- **Périmètre technique** : Application frontend statique multipaneau en HTML5/CSS3/ES Modules + couche de données TypeScript + fonction serverless Node.js unique (`/api/contact`).

---

## 2. Architecture générale

Le projet suit une **architecture modulaire orientée séparation des responsabilités** (*Separation of Concerns*), sans framework SPA lourd (pas de React ni de Vue) :

- **Couche présentation (`index.html`, `src/styles/main.css`)** : Le HTML sémantique porte l'ensemble du contenu textuel et des repères ARIA, ce qui garantit l'accessibilité et l'indexabilité immédiates.
- **Couche données (`src/data/*.ts`)** : Centralise les faits, liens, compétences, projets et étapes du parcours avec typage TypeScript strict (`tsc --noEmit`).
- **Couche composants (`src/components/*.js`)** : Chaque module pilote une section ou un domaine fonctionnel précis (`navigation`, `skills`, `projects`, `journey`, `contact`).
- **Couche animations (`src/animations/scroll.js`)** : Isole la gestion de `Lenis` (défilement fluide) et `GSAP` / `ScrollTrigger` (entrées au scroll).
- **Couche rendu 3D (`src/scene/liquid-glass.js`)** : Encapsule Three.js (géométries procédurales, matériaux physiques, éclairage, boucle `requestAnimationFrame` et libération GPU).
- **Orchestrateur (`src/main.js`)** : Point d'entrée unique qui initialise chaque couche et relie les événements de navigation/projets à la scène 3D.
- **Couche backend serverless (`api/contact.js`)** : Fonction Node.js hébergée sur Vercel, exécutée à la demande sur `POST /api/contact`, chargée de valider les entrées et d'appeler l'API REST Resend.

---

## 3. Arborescence finale

```text
aymane-portfolio-3d/
├── api/
│   └── contact.js                 # Endpoint serverless POST /api/contact (validation, anti-spam, Resend)
├── docs/
│   ├── ARCHITECTURE.md            # Ce document d'architecture technique
│   ├── PRESENTATION_GUIDE.md      # Guide de soutenance académique et Q&R
│   ├── CODEBASE_CLEANUP.md        # Journal du nettoyage du dépôt
│   └── PRODUCTION_AUDIT.md        # Audit technique de mise en production
├── public/
│   ├── img/
│   │   ├── projects/              # Captures d'écran et logo officiel NTT DATA
│   │   ├── journey/               # Logos Enactus, EST Tétouan, Cisco, Lycée
│   │   ├── skills/                # 37 icônes SVG locales générées
│   │   ├── as-signature.png       # Signature personnelle (section À propos)
│   │   └── monolithe-fluid-v1-poster.png # Image de repli si WebGL indisponible
│   ├── cv-aymane-khiar.pdf        # CV téléchargeable (283 Ko)
│   ├── favicon.svg                # Icône d'onglet navigateur
│   ├── robots.txt                 # Directives d'indexation
│   └── sitemap.xml                # Plan de site XML
├── scripts/
│   └── generate-skill-icons.mjs   # Script Node de génération des SVG dans public/img/skills/
├── src/
│   ├── main.js                    # Point d'entrée et orchestrateur principal
│   ├── components/
│   │   ├── navigation.js          # Menu desktop/mobile, section active, retour en haut
│   │   ├── skills.js              # Génération DOM des 5 catégories et 37 outils
│   │   ├── projects.js            # Onglets Projets, panneau détaillé, liens, transitions GSAP
│   │   ├── journey.js             # Timeline Parcours, ResizeObserver, carte sticky
│   │   └── contact.js             # Liens, CV, validation client, appel fetch('/api/contact')
│   ├── animations/
│   │   └── scroll.js              # Lenis + GSAP ScrollTrigger + prefers-reduced-motion
│   ├── scene/
│   │   └── liquid-glass.js        # Scène Three.js 100 % procédurale et nettoyage GPU
│   ├── data/
│   │   ├── content.ts             # Coordonnées publiques et endpoint API
│   │   ├── techstack.ts           # Catégories et compétences
│   │   ├── projects.ts            # Données typées des 5 projets
│   │   └── journey.ts             # Données typées des 5 étapes du parcours
│   └── styles/
│       └── main.css               # Feuille de style unique organisée par sections
├── index.html                     # Document HTML5 sémantique (6 sections)
├── package.json                   # Dépendances et scripts npm
├── package-lock.json              # Verrouillage exact des versions
├── tsconfig.json                  # Configuration TypeScript (`tsc --noEmit`)
├── vite.config.ts                 # Configuration Vite et chunking `three-vendor`
├── vercel.json                    # Build Vercel et en-têtes Cache-Control
├── .env.example                   # Modèle des variables d'environnement
├── .gitignore                     # Fichiers exclus du suivi Git
└── README.md                      # Documentation principale du dépôt
```

---

## 4. Technologies utilisées

| Catégorie | Technologie | Rôle dans le projet | Justification & limites |
| --- | --- | --- | --- |
| **Langage** | HTML5 | Structure sémantique des 6 sections et attributs ARIA | Contenu immédiatement lisible sans JS ; nécessite une rigueur sur les IDs liés au JS. |
| **Langage** | CSS3 | Mise en page (Grid, Flexbox, `sticky`), variables CSS, responsive | Zéro coût runtime par rapport à Tailwind/CSS-in-JS. |
| **Langage** | JavaScript (ES Modules) | Logique d'interaction DOM, animations et scène 3D | Simple, natif navigateur et facilement explicable à l'oral. |
| **Langage** | TypeScript (`5.6.3`) | Typage des fichiers `src/data/*.ts` et vérification `tsc --noEmit` | Prévention des erreurs de structure sans alourdir les modules DOM. |
| **Build Tool** | Vite (`5.4.11`) | Serveur dev HMR et bundler de production (Rollup) | Démarrage quasi instantané et séparation automatique de `three-vendor`. |
| **Bibliothèque 3D** | Three.js (`0.169.0`) | Rendu WebGL procédural *Liquid Glass* | Contrôle fin sur `MeshPhysicalMaterial` ; chunk dédié de 488,72 Ko (122,80 Ko gzip). |
| **Animations** | GSAP (`3.15.1`) + ScrollTrigger | Transitions d'onglets, révélations au scroll | Timelines déterministes et `clearProps` propre. |
| **Scroll** | Lenis (`1.3.30`) | Défilement fluide à la molette synchronisé avec GSAP | Désactivé automatiquement si `prefers-reduced-motion: reduce`. |
| **Runtime & API** | Node.js + Vercel Serverless | Exécution de `api/contact.js` | Pas de serveur permanent à administrer ; stockage en mémoire limité par instance. |
| **Service externe** | Resend API | Acheminement transactionnel des emails | Requiert `RESEND_API_KEY` et domaine vérifié en production. |
| **Tests** | Playwright Core + Edge CDP | Vérification automatisée multi-viewports et captures | Utilisé pour les tests E2E locaux ; nécessite un navigateur Chromium/Edge. |
| **Outils** | Git & npm | Versionnement et gestion des dépendances | Reproductibilité garantie par `package-lock.json`. |

---

## 5. Diagrammes techniques

### 5.1 Architecture système globale

```mermaid
flowchart LR
    U["Visiteur (Navigateur)"] -->|"HTTPS GET /"| V["Vercel CDN (dist/ statique)"]
    U -->|"POST /api/contact (JSON)"| API["Vercel Serverless (api/contact.js)"]
    API -->|"HTTPS POST + Bearer RESEND_API_KEY"| R["API Resend"]
    R -->|"Email + Reply-To visiteur"| M["Boîte de réception (khiaraymane07@hotmail.com)"]
```

### 5.2 Dépendances entre modules frontend

```mermaid
flowchart TD
    HTML["index.html"] --> CSS["src/styles/main.css"]
    HTML --> MAIN["src/main.js"]
    MAIN --> NAV["components/navigation.js"]
    MAIN --> SKILLS["components/skills.js"]
    MAIN --> PROJ["components/projects.js"]
    MAIN --> JOURNEY["components/journey.js"]
    MAIN --> CONTACT["components/contact.js"]
    MAIN --> SCROLL["animations/scroll.js"]
    MAIN --> SCENE["scene/liquid-glass.js"]
    SKILLS --> D_TECH["data/techstack.ts"]
    PROJ --> D_PROJ["data/projects.ts"]
    JOURNEY --> D_JOURNEY["data/journey.ts"]
    CONTACT --> D_CONT["data/content.ts"]
    SCENE --> THREE["three"]
    SCROLL --> GSAP["gsap + ScrollTrigger + lenis"]
```

### 5.3 Initialisation de l'application (`src/main.js`)

```mermaid
sequenceDiagram
    participant B as Navigateur
    participant M as src/main.js
    participant C as Composants DOM
    participant S as animations/scroll.js
    participant W as scene/liquid-glass.js

    B->>M: Chargement module ES
    M->>C: initSkills(), initContact(), initJourney(), initProjects()
    M->>S: initSmoothScroll({ reduceMotion })
    M->>C: initNavigation({ onProgress, onSectionChange })
    M->>W: createLiquidGlassScene({ canvas, reducedMotion })
    alt WebGL disponible
        W-->>M: Promesse résolue (scene)
        M->>B: window.heroVisual.ready()
        M->>S: smoothScroll.initSectionTriggers()
    else WebGL indisponible
        W-->>M: Promesse rejetée
        M->>S: smoothScroll.destroy()
        M->>B: window.heroVisual.fail() (affiche le poster)
    end
```

### 5.4 Séquence de sélection d'un projet

```mermaid
sequenceDiagram
    participant U as Utilisateur
    participant P as components/projects.js
    participant D as data/projects.ts
    participant M as src/main.js
    participant W as scene/liquid-glass.js

    U->>P: Clic ou Flèche sur onglet [data-project]
    P->>D: Lecture projectData[id]
    P->>P: Mise à jour aria-selected, DOM, image, lien externe
    P->>M: onProjectSelect(id)
    M->>W: gsap.to -> activeScene.setProject(0 ou 1)
    P->>P: Timeline GSAP d'apparition du panneau
```

### 5.5 Interaction de la timeline Parcours

```mermaid
sequenceDiagram
    participant U as Utilisateur
    participant J as components/journey.js
    participant D as data/journey.ts
    participant R as ResizeObserver

    U->>J: Clic ou Flèche Haut/Bas sur .journey-entry
    J->>D: Lecture journeyData[id]
    J->>J: Toggle .is-active et aria-pressed
    J->>J: updateJourneyLine() (calcul --rail-top, --rail-height, --progress-height)
    J->>J: Mise à jour carte sticky + transition GSAP
    R-->>J: Redimensionnement ou polices chargées -> updateJourneyLine()
```

### 5.6 Séquence du formulaire de contact

```mermaid
sequenceDiagram
    participant U as Utilisateur
    participant C as components/contact.js
    participant API as api/contact.js
    participant RES as Resend API

    U->>C: Soumission du formulaire
    C->>C: Validation client (nom >= 2, email valide, message >= 10)
    C->>API: fetch('/api/contact', { method: 'POST', body: JSON })
    API->>API: Vérif POST, rate limit IP, honeypot, nettoyage CRLF, validation serveur
    alt RESEND_API_KEY absente
        API-->>C: 503 JSON { error }
    else Clé présente
        API->>RES: POST https://api.resend.com/emails
        RES-->>API: 200 OK
        API-->>C: 200 JSON { ok: true }
    end
    C->>U: Affichage message de statut (succès ou erreur)
```

### 5.7 Cycle de vie du rendu Three.js

```mermaid
stateDiagram-v2
    [*] --> Initialisation: createLiquidGlassScene()
    Initialisation --> Construction: studioMap() + microDetailMaps() + 8 objets
    Construction --> PremierRendu: resize() + placement autour de .hero-copy
    PremierRendu --> BoucleRAF: !reducedMotion
    PremierRendu --> Statique: reducedMotion === true
    BoucleRAF --> BoucleRAF: requestAnimationFrame(tick) + scroll/souris
    BoucleRAF --> Liberation: événement pagehide
    Statique --> Liberation: événement pagehide
    Liberation --> [*]: dispose() (géométries, matériaux, textures, renderer)
```

### 5.8 Workflow de build et déploiement

```mermaid
flowchart LR
    DEV["Développement (npm run dev / Vite)"] --> TSC["Vérification types (tsc --noEmit)"]
    TSC --> BUILD["Bundle production (vite build -> dist/)"]
    BUILD --> VERCEL["Déploiement Vercel"]
    VERCEL --> STATIC["dist/ servi par CDN"]
    VERCEL --> FN["api/contact.js déployé comme Serverless Function"]
```

---

## 6. Flux de données

1. **Données statiques typées (`src/data/*.ts`)** : Compilées/résolues par Vite lors du build. Aucun appel API n'est nécessaire pour afficher les compétences, projets ou étapes du parcours.
2. **Rendu dirigé par les données (*Data-Driven Rendering*)** : `skills.js` crée les nœuds DOM à partir de `categories` ; `projects.js` et `journey.js` injectent le contenu dans des conteneurs HTML préexistants lors des interactions.
3. **État partagé** : Limité au strict nécessaire dans `src/main.js` (`activeScene`, `projectMotion`, `reduceMotion`) afin d'éviter toute complexité superflue.
4. **Flux Contact** : `contact.js` sérialise les champs en JSON, appelle `/api/contact` via `fetch()`, puis met à jour `#contact-status` selon la réponse HTTP.

---

## 7. Sécurité

- **Mesures implémentées** :
  - `RESEND_API_KEY` strictement côté serveur (`api/contact.js`), jamais préfixée par `VITE_`.
  - Validation double (frontend pour l'UX + backend pour la sécurité).
  - Protection contre l'injection d'en-têtes email (`clean()` supprime `\r`, `\n`, `\t`) et contre l'injection HTML (envoi en `text` brut).
  - `reply_to` utilisé avec l'email du visiteur au lieu d'usurper `from`.
  - Champ pot de miel (`website`) et limitation de débit par IP (`5` requêtes / 15 min).
- **Points en attente pour la production** (documentés dans `docs/PRODUCTION_AUDIT.md`) :
  - Configuration de `RESEND_API_KEY` et d'un domaine expéditeur vérifié dans Vercel.
  - Ajout des en-têtes de sécurité HTTP dans `vercel.json` (`CSP`, `HSTS`, `X-Frame-Options`, etc.).
  - Remplacement du `Map` en mémoire par un rate-limiter distribué (ex. Upstash Redis) pour la mise à l'échelle multi-instances.

---

## 8. Performance

- **Bundle de production mesuré** (`npm run build`) :
  - `dist/index.html` : `27,13 Ko` (gzip `7,01 Ko`)
  - `dist/assets/main-*.css` : `37,85 Ko` (gzip `8,21 Ko`)
  - `dist/assets/main-*.js` : `171,83 Ko` (gzip `64,45 Ko`) + entrée `1,94 Ko`
  - `dist/assets/three-vendor-*.js` : `488,72 Ko` (gzip `122,80 Ko`)
  - Total `dist/` : ~`2,06 Mo` (incluant images, icônes SVG et CV PDF).
- **Optimisations en place** : Scène 3D 100 % procédurale (0 `.glb` à télécharger), plafonnement du `devicePixelRatio` (`1.25` sur mobile, `1.6` sur desktop), séparation du chunk `three-vendor`, préchargement des captures projets/logos, et repli statique immédiat si WebGL échoue.

---

## 9. Déploiement

1. **Local** : `npm run dev` lance Vite (`http://localhost:5173/`). Note : `vite` sert uniquement le frontend statique ; pour tester `/api/contact` localement, il faut passer par `vercel dev`.
2. **Build** : `npm run build` exécute `tsc --noEmit && vite build` et génère `dist/`.
3. **Production Vercel** :
   - Framework : Vite (`vercel.json`).
   - Dossier de sortie : `dist`.
   - Routing automatique : `/api/contact` est servi par `api/contact.js`.
   - Variables requises sur Vercel : `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`.
