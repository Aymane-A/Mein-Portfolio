/**
 * Module : Gestion interactive des projets
 *
 * Responsabilité :
 * Gérer la sélection des cinq projets (AtlasQuant AI, CVision, Chatbot médical,
 * NTT DATA, AutoPrepa), la mise à jour du panneau détaillé, les liens externes
 * (notamment CVision et le dépôt AutoPrepa), la navigation clavier et les
 * transitions GSAP.
 *
 * Fonctionnement :
 * Les données proviennent de `src/data/projects.ts`. Lors d'un changement
 * d'onglet, ce module synchronise les attributs ARIA (`aria-selected`,
 * `aria-labelledby`), met à jour le DOM et déclenche la pose 3D associée.
 *
 * Dépendances principales :
 * - GSAP : animation fluide d'apparition du contenu lors du changement d'onglet.
 * - `src/data/projects.ts` : données structurées des projets.
 */

import gsap from 'gsap'
import { projectData } from '../data/projects.ts'

/**
 * Initialise la section Projets, précharge les captures et attache les
 * écouteurs souris et clavier sur les onglets.
 *
 * @param {object} options
 * @param {boolean} options.reduceMotion Indique si l'utilisateur préfère les animations réduites.
 * @param {(projectId: string) => void} [options.onProjectSelect] Callback appelé avec l'identifiant du projet sélectionné (ex. pour orienter la scène 3D).
 * @returns {{ getActiveProjectId: () => string }} Accesseur vers l'identifiant du projet actif.
 */
export function initProjects({ reduceMotion, onProjectSelect }) {
  const projectTabs = [...document.querySelectorAll('[data-project]')]

  /**
   * Met à jour le panneau de détails pour afficher le projet correspondant à l'onglet.
   *
   * @param {HTMLElement} tab Élément bouton représentant l'onglet sélectionné.
   * @returns {void}
   */
  function selectProject(tab) {
    const project = projectData[tab.dataset.project]
    if (!project) return

    // Mise à jour de l'état ARIA des onglets (pattern WAI-ARIA Tabs).
    projectTabs.forEach((item) => {
      const selected = item === tab
      item.setAttribute('aria-selected', String(selected))
      item.tabIndex = selected ? 0 : -1
    })

    const panel = document.getElementById('project-panel')
    panel.setAttribute('aria-labelledby', tab.id)
    document.getElementById('project-type').textContent = project.type
    document.getElementById('project-name').textContent = project.name

    const subtitle = document.getElementById('project-subtitle')
    subtitle.textContent = project.subtitle
    subtitle.hidden = !project.subtitle

    const period = document.getElementById('project-period')
    period.textContent = project.period
    period.hidden = !project.period

    document.getElementById('project-description').textContent = project.description

    // Liste optionnelle des fonctionnalités clés (ex. AutoPrepa).
    const capabilitiesList = document.getElementById('project-capabilities')
    if (capabilitiesList) {
      capabilitiesList.replaceChildren()
      if (project.capabilities?.length) {
        for (const cap of project.capabilities) {
          const li = document.createElement('li')
          li.textContent = cap
          capabilitiesList.append(li)
        }
        capabilitiesList.hidden = false
      } else {
        capabilitiesList.hidden = true
      }
    }

    // Régénération propre de la liste des technologies utilisées.
    const technologyList = document.getElementById('project-tech')
    technologyList.replaceChildren()
    for (const technology of project.technologies) {
      const item = document.createElement('li')
      item.textContent = technology
      technologyList.append(item)
    }

    // Lien vers le dépôt GitHub lorsqu'il est défini.
    const repoLink = document.getElementById('project-link')
    if (repoLink) {
      if (project.link) {
        repoLink.href = project.link.url
        repoLink.firstChild.textContent = `${project.link.label} `
        repoLink.hidden = false
      } else {
        repoLink.hidden = true
      }
    }

    // Mise à jour du cadre d'aperçu (capture d'écran ou logo officiel).
    const preview = document.getElementById('project-preview')
    preview.dataset.kind = project.preview.kind
    preview.classList.toggle('is-screenshot', project.preview.mode === 'screenshot')
    preview.classList.toggle('is-logo', project.preview.mode === 'logo')
    preview.classList.toggle('is-linked', Boolean(project.preview.url))
    preview.setAttribute(
      'aria-label',
      project.preview.mode === 'logo'
        ? `Logo officiel de ${project.name}`
        : `Aperçu de ${project.name}`,
    )

    const previewTopLabel = preview.querySelector('.project-preview-top span:first-child')
    if (previewTopLabel) previewTopLabel.textContent = project.preview.tag

    // Gestion du lien externe cliquable (ex. CVision) et de son accessibilité clavier.
    const previewLink = document.getElementById('project-preview-link')
    const previewExt = document.getElementById('project-preview-ext')
    if (previewLink) {
      if (project.preview.url) {
        previewLink.href = project.preview.url
        previewLink.target = '_blank'
        previewLink.rel = 'noopener noreferrer'
        previewLink.removeAttribute('tabindex')
        previewLink.setAttribute('aria-label', `Ouvrir ${project.name} dans un nouvel onglet`)
      } else {
        previewLink.removeAttribute('href')
        previewLink.removeAttribute('target')
        previewLink.removeAttribute('rel')
        previewLink.tabIndex = -1
        previewLink.removeAttribute('aria-label')
      }
    }
    if (previewExt) previewExt.hidden = !project.preview.url

    const previewImage = document.getElementById('project-preview-image')
    if (previewImage) {
      previewImage.src = `${import.meta.env.BASE_URL}${project.preview.image}`
      previewImage.alt =
        project.preview.mode === 'logo'
          ? `Logo officiel ${project.name}`
          : `Aperçu de ${project.name}`
    }

    document.getElementById('project-preview-number').textContent = project.preview.number
    document.getElementById('project-preview-caption').textContent = project.preview.caption

    onProjectSelect?.(tab.dataset.project)

    // Sur mobile, centre l'onglet sélectionné dans la barre défilante.
    if (window.innerWidth <= 640) {
      tab.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'nearest',
        inline: 'nearest',
      })
    }

    // Animation d'entrée coordonnée des éléments du panneau (ignorée si reducedMotion).
    if (!reduceMotion) {
      const tl = gsap.timeline({
        defaults: { ease: 'power2.out', overwrite: true, clearProps: 'transform,opacity' },
      })
      tl.fromTo('#project-type, #project-preview-number', { opacity: 0.25 }, { opacity: 1, duration: 0.32 }, 0)
        .fromTo('#project-name', { opacity: 0.2, y: 10 }, { opacity: 1, y: 0, duration: 0.38 }, 0.02)
        .fromTo(
          '#project-period, #project-subtitle, #project-description, #project-capabilities, #project-link',
          { opacity: 0.25 },
          { opacity: 1, duration: 0.36 },
          0.06,
        )
        .fromTo('#project-tech li', { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.025 }, 0.08)
        .fromTo('#project-preview-image', { opacity: 0.35, y: 6 }, { opacity: 1, y: 0, duration: 0.42 }, 0.04)
    }
  }

  // Préchargement silencieux des visuels pour éviter tout scintillement lors du clic.
  for (const proj of Object.values(projectData)) {
    const preload = new Image()
    preload.src = `${import.meta.env.BASE_URL}${proj.preview.image}`
    preload.decode?.().catch(() => {})
  }

  // Navigation souris et clavier (Flèches Gauche/Droite, Début, Fin).
  projectTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectProject(tab))
    tab.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
      event.preventDefault()
      const next =
        event.key === 'Home'
          ? 0
          : event.key === 'End'
            ? projectTabs.length - 1
            : (index + (event.key === 'ArrowRight' ? 1 : -1) + projectTabs.length) %
              projectTabs.length
      projectTabs[next].focus()
      selectProject(projectTabs[next])
    })
  })

  return {
    getActiveProjectId() {
      return document.querySelector('[role="tab"][aria-selected="true"]')?.dataset.project || 'atlas'
    },
  }
}
