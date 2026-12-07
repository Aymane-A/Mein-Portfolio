/**
 * Module : Timeline interactive du parcours
 *
 * Responsabilité :
 * Gérer la sélection des cinq étapes du parcours (NTT DATA, Enactus, EST Tétouan,
 * Cisco, Lycée Charif El Idrissi), la mise à jour de la carte latérale sticky et
 * le calcul exact de la ligne de progression verticale bleue.
 *
 * Fonctionnement :
 * Les données détaillées de la carte latérale proviennent de `src/data/journey.ts`.
 * Un `ResizeObserver` recalcule la position des marqueurs dès que la hauteur
 * de la liste change (chargement des polices, redimensionnement ou passage mobile).
 *
 * Dépendances principales :
 * - GSAP : transition douce du logo et du texte de la carte latérale.
 * - `src/data/journey.ts` : métadonnées et logos des étapes.
 */

import gsap from 'gsap'
import { journeyData } from '../data/journey.ts'

/**
 * Initialise la timeline du parcours et ses écouteurs d'événements.
 *
 * @param {object} options
 * @param {boolean} options.reduceMotion Indique si les animations doivent être désactivées.
 * @returns {void}
 */
export function initJourney({ reduceMotion }) {
  const journeyPath = document.querySelector('.journey-path')
  const journeyItems = [...document.querySelectorAll('.journey-path li[data-journey]')]

  /**
   * Met à jour la ligne de progression du parcours.
   *
   * La hauteur est calculée à partir de la position réelle des marqueurs
   * (`.journey-node`) dans le DOM afin de gérer les éléments ayant des hauteurs
   * différentes. Cette méthode évite les erreurs d'alignement causées par une
   * progression basée uniquement sur un pourcentage fixe.
   *
   * @returns {void}
   */
  function updateJourneyLine() {
    if (!journeyPath || !journeyItems.length) return

    const pathRect = journeyPath.getBoundingClientRect()
    const firstNode = journeyItems[0].querySelector('.journey-node')
    const lastNode = journeyItems[journeyItems.length - 1].querySelector('.journey-node')
    const activeItem = journeyItems.find((li) => li.classList.contains('is-active')) || journeyItems[0]
    const activeNode = activeItem.querySelector('.journey-node')
    if (!firstNode || !lastNode || !activeNode) return

    const firstCenter =
      firstNode.getBoundingClientRect().top + firstNode.getBoundingClientRect().height / 2 - pathRect.top
    const lastCenter =
      lastNode.getBoundingClientRect().top + lastNode.getBoundingClientRect().height / 2 - pathRect.top
    const activeCenter =
      activeNode.getBoundingClientRect().top + activeNode.getBoundingClientRect().height / 2 - pathRect.top

    journeyPath.style.setProperty('--rail-top', `${firstCenter.toFixed(1)}px`)
    journeyPath.style.setProperty('--rail-height', `${Math.max(0, lastCenter - firstCenter).toFixed(1)}px`)
    journeyPath.style.setProperty(
      '--progress-height',
      `${Math.max(0, activeCenter - firstCenter).toFixed(1)}px`,
    )
  }

  /**
   * Active une étape du parcours, met à jour la carte latérale et recalcule le rail.
   *
   * @param {HTMLElement} item Élément `<li>` correspondant à l'étape choisie.
   * @param {boolean} [animate=true] Active ou non la transition GSAP.
   * @returns {void}
   */
  function selectJourney(item, animate = true) {
    const entry = journeyData[item.dataset.journey]
    if (!entry) return

    journeyItems.forEach((li) => {
      const active = li === item
      li.classList.toggle('is-active', active)
      li.querySelector('.journey-entry')?.setAttribute('aria-pressed', String(active))
    })

    updateJourneyLine()

    document.getElementById('journey-showcase-index').textContent = entry.index
    document.getElementById('journey-showcase-category').textContent = entry.category
    document.getElementById('journey-showcase-date').textContent = entry.date
    document.getElementById('journey-showcase-org').textContent = entry.org
    document.getElementById('journey-showcase-role').textContent = entry.role

    const img = document.getElementById('journey-showcase-img')
    if (img) {
      img.src = `${import.meta.env.BASE_URL}${entry.logo}`
      img.alt = entry.alt
    }

    if (animate && !reduceMotion) {
      const tl = gsap.timeline({
        defaults: { ease: 'power2.out', overwrite: true, clearProps: 'transform,opacity' },
      })
      tl.fromTo('.journey-showcase-logo', { opacity: 0.25, y: 6 }, { opacity: 1, y: 0, duration: 0.38 }, 0)
        .fromTo('.journey-showcase-body', { opacity: 0.3, y: 8 }, { opacity: 1, y: 0, duration: 0.36 }, 0.04)
    }
  }

  // Préchargement des logos des organisations pour une transition instantanée.
  for (const entry of Object.values(journeyData)) {
    if (!entry.logo) continue
    const preload = new Image()
    preload.src = `${import.meta.env.BASE_URL}${entry.logo}`
    preload.decode?.().catch(() => {})
  }

  // Synchronisation automatique du rail lors du redimensionnement ou du chargement des polices.
  if (journeyPath) {
    new ResizeObserver(updateJourneyLine).observe(journeyPath)
    window.addEventListener('resize', updateJourneyLine)
    document.fonts?.ready.then(updateJourneyLine)
    updateJourneyLine()
  }

  // Navigation souris et clavier (Flèches Haut/Bas, Début, Fin).
  journeyItems.forEach((item, index) => {
    const btn = item.querySelector('.journey-entry')
    btn?.addEventListener('click', () => selectJourney(item))
    btn?.addEventListener('keydown', (event) => {
      if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return
      event.preventDefault()
      const next =
        event.key === 'Home'
          ? 0
          : event.key === 'End'
            ? journeyItems.length - 1
            : (index + (event.key === 'ArrowDown' ? 1 : -1) + journeyItems.length) %
              journeyItems.length
      journeyItems[next].querySelector('.journey-entry')?.focus()
      selectJourney(journeyItems[next])
    })
  })
}
