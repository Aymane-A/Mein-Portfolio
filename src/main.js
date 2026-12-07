/**
 * Point d'entrée principal de l'application (`src/main.js`)
 *
 * Responsabilité :
 * Orchestrer l'initialisation des six sections du portfolio, coordonner l'état
 * partagé entre le défilement, la sélection de projet et la scène 3D WebGL,
 * et assurer le repli statique si WebGL est indisponible.
 *
 * Architecture :
 * Ce fichier ne contient aucune logique métier détaillée ; il délègue chaque
 * domaine fonctionnel à un module dédié (`components/`, `animations/`, `scene/`).
 */

import gsap from 'gsap'
import { initNavigation } from './components/navigation.js'
import { initSkills } from './components/skills.js'
import { initProjects } from './components/projects.js'
import { initJourney } from './components/journey.js'
import { initContact } from './components/contact.js'
import { initSmoothScroll } from './animations/scroll.js'
import { createLiquidGlassScene } from './scene/liquid-glass.js'

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const projectMotion = { value: 0 }
let activeScene = null

/**
 * Interpole la pose 3D associée au projet sélectionné (ex. rotation spécifique
 * pour CVision) sans bloquer le thread principal.
 *
 * @param {string} projectId Identifiant du projet actif (`atlas`, `cv`, etc.).
 * @returns {void}
 */
function setProjectPose(projectId) {
  const target = projectId === 'cv' ? 1 : 0
  if (reduceMotion) {
    projectMotion.value = target
    activeScene?.setProject(target)
    return
  }
  gsap.to(projectMotion, {
    value: target,
    duration: 0.8,
    ease: 'power2.inOut',
    overwrite: true,
    onUpdate: () => activeScene?.setProject(projectMotion.value),
  })
}

// 1. Initialisation des sections interactives et statiques du DOM.
initSkills()
initContact()
initJourney({ reduceMotion })

const projectsController = initProjects({
  reduceMotion,
  onProjectSelect: setProjectPose,
})

// 2. Initialisation du défilement fluide (Lenis) et des animations ScrollTrigger.
const smoothScroll = initSmoothScroll({ reduceMotion })

// 3. Initialisation de la navigation et synchronisation avec la scène 3D.
const navigation = initNavigation({
  reduceMotion,
  onProgress: (progress) => activeScene?.setProgress(progress),
  onSectionChange: (active, previous) => {
    if (active === 'projects') setProjectPose(projectsController.getActiveProjectId())
    else if (previous === 'projects') setProjectPose('atlas')
  },
  onScrollTop: (event) => {
    if (!smoothScroll.scrollTo('#accueil', reduceMotion)) return
    event.preventDefault()
  },
})

// 4. Démarrage asynchrone de la scène Three.js Liquid Glass avec repli si WebGL échoue.
createLiquidGlassScene({
  canvas: document.getElementById('sculpture-canvas'),
  reducedMotion: reduceMotion,
})
  .then((scene) => {
    activeScene = scene
    if (location.hash) {
      smoothScroll.scrollTo(location.hash, true)
    }
    navigation.update()
    window.heroVisual.ready()
    smoothScroll.initSectionTriggers()
    window.addEventListener('pagehide', scene.dispose, { once: true })
  })
  .catch((error) => {
    console.error('Scène WebGL indisponible :', error)
    smoothScroll.destroy()
    window.heroVisual.fail()
  })
