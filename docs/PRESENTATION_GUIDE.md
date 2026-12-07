# Guide de Soutenance Académique — Portfolio 3D

Ce guide prépare une présentation orale de **10 à 15 minutes** suivie d'une démonstration du code source et d'une session de questions-réponses devant un professeur.

---

## 1. Structure de présentation suggérée (~12 minutes)

| # | Partie | Durée | Fichiers à mentionner | Points clés à expliquer |
| --- | --- | --- | --- | --- |
| 1 | **Introduction** | 1 min | `index.html` | Identité du projet (portfolio d'Aymane, étudiant IA à l'EST Tétouan), objectif : montrer ses compétences et réalisations dans une interface mémorable. |
| 2 | **Contexte & problématique** | 1 min | — | Comment concilier identité visuelle forte (3D *Liquid Glass*) avec accessibilité, rapidité de chargement et maintenabilité sans alourdir l'application par un framework complet ? |
| 3 | **Objectifs du projet** | 45 s | — | 6 sections claires, zéro dépendance superflue, scène 3D interactive réactive au scroll, formulaire fonctionnel et sécurisé. |
| 4 | **Fonctionnalités principales** | 1 min | `index.html` | Navigation fluide, grille de 37 outils, 5 projets interactifs, timeline Parcours, téléchargement CV et formulaire de contact. |
| 5 | **Technologies utilisées** | 1 min | `package.json` | HTML5, CSS3, ES Modules, TypeScript (`src/data/`), Vite, Three.js (`0.169.0`), GSAP/Lenis, Vercel Serverless + Resend. |
| 6 | **Architecture générale** | 1 min 30 | `docs/ARCHITECTURE.md` | Séparation nette en 4 couches : Données (`data/`), Composants (`components/`), Animations (`animations/`), Rendu 3D (`scene/`), orchestrées par `src/main.js`. |
| 7 | **Organisation du code** | 1 min | `src/main.js` | Responsabilité unique par fichier, pas de monolithe de 500 lignes, typage des données en TS. |
| 8 | **Interactions (Projets & Parcours)** | 1 min 30 | `projects.js`, `journey.js` | Pattern WAI-ARIA Tabs, `ResizeObserver` pour aligner la barre bleue au centre exact des marqueurs. |
| 9 | **Rendu 3D et animations** | 1 min 30 | `liquid-glass.js`, `scroll.js` | Géométries procédurales (`LatheGeometry`, `TubeGeometry`), `MeshPhysicalMaterial` (transmission/dispersion), synchronisation Lenis + GSAP + `prefers-reduced-motion`. |
| 10 | **Backend & sécurité** | 1 min | `contact.js`, `api/contact.js` | Validation client + serveur, pot de miel (`website`), limitation de débit, `RESEND_API_KEY` côté serveur, `reply_to`. |
| 11 | **Démonstration live** | 1 min 30 | Navigateur + Terminal | Parcours des 6 sections, bascule des projets, timeline, validation formulaire, `npm run build`. |
| 12 | **Conclusion & perspectives** | 45 s | `docs/PRODUCTION_AUDIT.md` | Bilan : code propre et modulaire ; perspectives identifiées (clé Resend, en-têtes CSP dans `vercel.json`, rate-limit distribué). |

---

## 2. Plan de démonstration du code source (ordre recommandé)

Ouvrir les fichiers dans cet ordre logique devant le professeur :

1. **`package.json`** : Montrer la légèreté des dépendances de production (`three`, `gsap`, `lenis`) et les scripts (`dev`, `build`, `preview`, `icons:generate`).
2. **`index.html`** : Montrer la structure sémantique des 6 sections, les attributs ARIA (`role="tablist"`, `aria-live="polite"`) et le script de repli WebGL (`window.heroVisual`).
3. **`src/main.js`** (lignes 1–85) : Expliquer le rôle d'orchestrateur : il initialise chaque module sans contenir de logique métier.
4. **`src/data/projects.ts`** (lignes 1–45) : Montrer les interfaces TypeScript (`ProjectItem`, `ProjectId`) et comment les données sont séparées du code DOM.
5. **`src/components/projects.js`** (`initProjects`, `selectProject`) : Montrer la mise à jour du DOM, la gestion clavier (`ArrowLeft`/`ArrowRight`) et la timeline GSAP.
6. **`src/components/journey.js`** (`updateJourneyLine`) : Expliquer pourquoi la hauteur du rail bleu est calculée dynamiquement via `getBoundingClientRect()` et `ResizeObserver`.
7. **`src/scene/liquid-glass.js`** (`studioMap`, `glass`, `render`, `dispose`) : Expliquer le rendu procédural *Liquid Glass* (réfraction, dispersion, carte d'environnement générée sur canvas) et la libération GPU.
8. **`src/animations/scroll.js`** (`initSmoothScroll`, `initSectionTriggers`) : Montrer le lien entre `Lenis` et `gsap.ticker` ainsi que le respect de `prefers-reduced-motion`.
9. **`src/components/contact.js`** (`initContact`) : Montrer la validation client, le verrou `contactSubmitting` contre les doubles clics et l'appel `fetch('/api/contact')`.
10. **`api/contact.js`** (`isRateLimited`, `clean`, `handler`) : Expliquer la fonction serverless, le honeypot, la protection CRLF et l'appel sécurisé à Resend.
11. **`vite.config.ts`** : Montrer `manualChunks` qui isole `three` dans `three-vendor`.
12. **`vercel.json`** : Expliquer le déploiement statique + routage automatique de `api/contact.js`.

---

## 3. Concepts clés illustrés par le projet

- **Programmation modulaire & séparation des responsabilités** : `src/main.js` délègue chaque section à `src/components/*.js` et les données à `src/data/*.ts`.
- **Manipulation du DOM pilotée par les données** : `initSkills()` dans `src/components/skills.js` construit les éléments HTML dynamiquement à partir du tableau `categories` sans dupliquer de HTML.
- **Programmation événementielle** : Écouteurs `click`, `keydown`, `scroll`, `resize`, `submit` et `ResizeObserver` dans `projects.js`, `journey.js`, `navigation.js`.
- **Asynchronisme (`Promise`, `async/await`, `fetch`)** :
  - `createLiquidGlassScene(...).then(...).catch(...)` dans `src/main.js`.
  - `const response = await fetch(contactEndpoint, { method: 'POST', ... })` dans `src/components/contact.js`.
- **Architecture client-serveur & Serverless** : Le navigateur exécute le bundle statique ; seul l'envoi d'email transite vers la fonction éphémère `api/contact.js`.
- **Gestion d'état simple** : `lastActive` dans `navigation.js`, `contactSubmitting` dans `contact.js`, `progress` et `project` dans `liquid-glass.js`.
- **Rendu WebGL / 3D** : Caméra perspective (`PerspectiveCamera`), géométries paramétriques (`LatheGeometry`, `TubeGeometry`), matériau physique (`MeshPhysicalMaterial`), boucle `requestAnimationFrame` et `dispose()`.
- **Accessibilité (WCAG) & `prefers-reduced-motion`** : Attributs `aria-selected`, `aria-pressed`, `aria-live`, navigation clavier sur les onglets/timeline, et désactivation des animations si l'utilisateur l'exige.

---

## 4. Questions probables du professeur (30 Q&R)

1. **Pourquoi avoir choisi cette architecture modulaire sans framework ?**
   *Réponse* : Un portfolio éditorial de 6 sections n'a pas besoin d'un DOM virtuel. Le JavaScript modulaire natif avec Vite réduit la taille du bundle, élimine le runtime React/Vue et rend chaque fonctionnalité directement lisible.
2. **Pourquoi utiliser JavaScript et TypeScript dans le même projet ?**
   *Réponse* : TypeScript est utilisé dans `src/data/*.ts` pour garantir la cohérence des structures de données (projets, parcours, compétences) via `tsc --noEmit`, tandis que les modules DOM restent en JS ES Modules simples et rapides à maintenir.
3. **Quelle est la différence entre Vite et Node.js ?**
   *Réponse* : Node.js est l'environnement d'exécution JavaScript côté serveur/machine ; Vite est un outil de build qui s'exécute sur Node.js pour transformer et bundler les fichiers destinés au navigateur.
4. **Pourquoi ne pas utiliser React pour ce portfolio ?**
   *Réponse* : React ajouterait ~140 Ko de runtime (`react`, `react-dom`, `@react-three/fiber`) sans bénéfice fonctionnel, puisque le contenu HTML est déjà sémantique et que seules quelques zones (onglets, timeline, formulaire) sont dynamiques.
5. **Quel est le rôle du fichier `src/main.js` ?**
   *Réponse* : C'est l'orchestrateur unique : il importe les modules, initialise les composants, synchronise la navigation et les projets avec la scène 3D, et gère le repli si WebGL échoue.
6. **Comment fonctionne la manipulation du DOM dans `skills.js` et `projects.js` ?**
   *Réponse* : `skills.js` génère les nœuds via `document.createElement` et `append`. `projects.js` met à jour des nœuds existants par ID (`textContent`, `replaceChildren`, `classList.toggle`, `setAttribute`).
7. **Comment les projets sont-ils affichés dynamiquement ?**
   *Réponse* : Les données sont stockées dans `src/data/projects.ts`. Au clic ou à la touche flèche sur un bouton `[data-project]`, `selectProject()` lit `projectData[id]` et met à jour le panneau et les attributs ARIA.
8. **Comment fonctionne la timeline du parcours (`journey.js`) ?**
   *Réponse* : Chaque étape possède un `.journey-node`. `updateJourneyLine()` mesure la position réelle (`getBoundingClientRect()`) du premier, du dernier et du nœud actif pour définir les variables CSS `--rail-top`, `--rail-height` et `--progress-height`.
9. **Pourquoi utiliser `ResizeObserver` dans `journey.js` et `liquid-glass.js` ?**
   *Réponse* : Contrairement à `window.resize`, `ResizeObserver` détecte tout changement de taille d'un élément spécifique (par exemple après le chargement d'une police web ou un retour à la ligne sur mobile), garantissant un alignement exact.
10. **Quelle est la différence entre Three.js et WebGL ?**
    *Réponse* : WebGL est l'API graphique bas niveau du navigateur (shaders GLSL, buffers GPU) ; Three.js est une bibliothèque qui abstrait WebGL avec des objets de haut niveau (`Scene`, `Camera`, `Mesh`, `Material`).
11. **Comment le rendu *Liquid Glass* est-il obtenu ?**
    *Réponse* : Par un `MeshPhysicalMaterial` configuré avec `transmission: 1`, `ior: 1.45`, `dispersion: 2.2`, `iridescence: 1`, `clearcoat: 0.82`, combiné à une carte d'environnement studio générée sur `<canvas>` via `PMREMGenerator`.
12. **Quel est le rôle de la caméra dans `liquid-glass.js` ?**
    *Réponse* : La `PerspectiveCamera(35, aspect, 0.1, 100)` définit le champ de vision (35°) et le plan de projection 3D vers 2D. Sa distance (`z = 16` sur desktop, `17.5` sur mobile) permet de calculer la zone sûre autour du texte Hero.
13. **Quelle est la différence entre une géométrie et un matériau ?**
    *Réponse* : La géométrie décrit la forme mathématique (sommets, faces, normales), tandis que le matériau décrit l'aspect visuel de la surface (couleur, rugosité, réfraction, reflets).
14. **Comment fonctionne `requestAnimationFrame` ?**
    *Réponse* : Il demande au navigateur d'exécuter `tick()` juste avant le prochain rafraîchissement d'écran (~60 Hz), assurant une animation fluide sans gaspiller de cycles CPU entre deux images.
15. **Pourquoi utiliser GSAP ?**
    *Réponse* : GSAP offre des timelines précises, un contrôle d'écrasement (`overwrite: true`), le nettoyage automatique des styles inline (`clearProps`) et une compatibilité fiable sur tous les navigateurs.
16. **Quel est le rôle de `ScrollTrigger` ?**
    *Réponse* : C'est un plugin GSAP qui déclenche des animations lorsque l'utilisateur atteint une position précise d'une section (`start: 'top 78%', once: true`).
17. **Quelle est la différence entre GSAP et Lenis ?**
    *Réponse* : Lenis gère le défilement fluide à la molette (inertie de la page), tandis que GSAP anime les propriétés CSS/JS des éléments. `lenis.on('scroll', ScrollTrigger.update)` les synchronise.
18. **Comment fonctionne le formulaire de contact ?**
    *Réponse* : `contact.js` intercepte l'événement `submit` (`preventDefault()`), valide les champs, verrouille le bouton, envoie une requête `POST` JSON vers `/api/contact` via `fetch()`, et affiche le résultat dans `#contact-status`.
19. **Quelle est la différence entre validation frontend et backend ?**
    *Réponse* : La validation frontend améliore l'expérience utilisateur (retour immédiat), mais peut être contournée. La validation backend dans `api/contact.js` garantit la sécurité et l'intégrité des données reçues.
20. **Pourquoi utiliser `async/await` ?**
    *Réponse* : Pour écrire du code asynchrone (requête réseau `fetch` et lecture JSON) de manière séquentielle et lisible avec un bloc `try / catch / finally`, sans bloquer l'interface.
21. **Qu'est-ce qu'une fonction serverless ?**
    *Réponse* : C'est une fonction backend (`api/contact.js`) hébergée dans le cloud (Vercel) qui ne s'exécute qu'à la réception d'une requête HTTP, sans serveur actif en permanence.
22. **Pourquoi utiliser Resend ?**
    *Réponse* : Un navigateur ne peut pas envoyer d'email directement via SMTP. Resend fournit une API REST simple et sécurisée pour envoyer des emails transactionnels depuis une fonction Node.js.
23. **Pourquoi les clés API doivent-elles rester côté serveur ?**
    *Réponse* : Tout code frontend est téléchargé et lisible par n'importe quel visiteur dans les DevTools. `RESEND_API_KEY` doit donc rester dans `process.env` côté serveur et ne jamais porter le préfixe `VITE_`.
24. **Comment fonctionne le *rate limiting* actuel et quelle est sa limite ?**
    *Réponse* : `isRateLimited(ip)` conserve les horodatages des requêtes dans un `Map` en mémoire et bloque au-delà de 5 requêtes sur 15 minutes (HTTP 429). En serverless multi-instances, ce `Map` est local à chaque instance ; un store distribué (Redis/Upstash) est recommandé en production.
25. **Comment le projet est-il sécurisé ?**
    *Réponse* : Restriction `POST` uniquement, validation stricte des longueurs/format, suppression des caractères `\r\n\t` contre l'injection d'en-têtes, champ honeypot (`website`), `reply_to` séparé de `from`, et secret serveur isolé.
26. **Comment le site est-il adapté aux mobiles ?**
    *Réponse* : CSS responsive avec media queries (`<= 800px` et `<= 640px`), unités fluides `clamp()`, menu mobile accessible (`aria-expanded`), onglets défilants sur mobile, et repositionnement 3D dédié (`mobileY` et échelle `0.75`).
27. **Comment le projet est-il testé ?**
    *Réponse* : Vérification statique TypeScript (`tsc --noEmit`), build de production (`vite build`), audit de dépendances (`npm audit`), et tests automatisés dans Edge headless via CDP/Playwright sur 6 résolutions (1920×1080 à 320×568) et mode sans WebGL.
28. **Quelle est la différence entre développement et production ?**
    *Réponse* : En développement (`npm run dev`), Vite sert les modules non minifiés avec rechargement à chaud (HMR). En production (`npm run build`), les fichiers sont minifiés, regroupés en chunks optimisés avec hash dans `dist/`.
29. **Comment fonctionne le déploiement sur Vercel ?**
    *Réponse* : Vercel exécute `npm run build`, déploie `dist/` sur son CDN mondial avec les en-têtes `Cache-Control` de `vercel.json`, et expose `api/contact.js` sur `/api/contact`.
30. **Quelles sont les limites actuelles du projet ?**
    *Réponse* : Trois points documentés dans `docs/PRODUCTION_AUDIT.md` : la clé `RESEND_API_KEY` et le domaine expéditeur restent à configurer sur Vercel, le rate-limiting est en mémoire par instance, et les en-têtes de sécurité HTTP (CSP/HSTS) ainsi que les balises Open Graph/domaine final restent à compléter avant mise en ligne publique.

---

## 5. Checklist de démonstration le jour J

- [ ] Ouvrir le terminal dans le projet et lancer `npm run dev`.
- [ ] Ouvrir `http://localhost:5173/` dans le navigateur (F12 prêt si besoin).
- [ ] Montrer la section Hero et les objets 3D *Liquid Glass* (réaction au mouvement de souris).
- [ ] Défiler à travers les 6 sections (`À propos`, `My Techstack`, `Projets`, `Parcours`, `Contact`).
- [ ] Cliquer sur les 5 projets (et montrer le lien externe sur **CVision**).
- [ ] Cliquer sur les 5 étapes du **Parcours** en montrant la barre bleue alignée au centre de chaque cercle.
- [ ] Tester la validation du formulaire de contact (soumission vide -> message d'erreur clair) et préciser honnêtement que l'envoi réel nécessite `RESEND_API_KEY` sur Vercel.
- [ ] Tester le téléchargement du CV (`cv-aymane-khiar.pdf`).
- [ ] Réduire la fenêtre en vue mobile pour montrer l'adaptation responsive et le menu.
- [ ] Lancer `npm run build` dans le terminal pour prouver la compilation TypeScript + Vite sans erreur.
