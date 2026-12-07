/**
 * Module : Navigation principale, menu mobile et détection de section active
 *
 * Responsabilité :
 * Gérer l'ouverture/fermeture du menu mobile, la mise à jour de l'attribut
 * `aria-current="page"` lors du défilement, le calcul de progression locale
 * transmis à la scène 3D et le bouton « Retour en haut ».
 *
 * Fonctionnement :
 * À chaque événement `scroll` ou `resize`, `updateActiveSection` détermine la
 * section visible et la progression normalisée `[0..1]` à l'intérieur de celle-ci.
 */

const SECTION_IDS = ['accueil', 'about', 'skills', 'projects', 'journey', 'contact']

/**
 * Initialise la navigation desktop/mobile et le suivi de la section active.
 *
 * @param {object} options
 * @param {boolean} options.reduceMotion Préférence utilisateur pour les animations réduites.
 * @param {(progress: number) => void} options.onProgress Callback recevant l'index + progression de section.
 * @param {(sectionId: string, previousSectionId: string) => void} options.onSectionChange Callback déclenché lors d'un changement de section active.
 * @param {() => void} options.onScrollTop Callback exécuté lors du clic sur « Retour en haut ».
 * @returns {{ update: () => void }} Fonction permettant de forcer une synchronisation manuelle.
 */
export function initNavigation({ reduceMotion, onProgress, onSectionChange, onScrollTop }) {
  const menuButton = document.querySelector('.menu-toggle')
  const nav = document.getElementById('site-nav')
  let lastActive = ''

  /**
   * Calcule la section active et met à jour les liens de navigation ainsi que
   * la progression transmise à la scène WebGL.
   *
   * @returns {void}
   */
  function updateActiveSection() {
    const active =
      SECTION_IDS.filter((id) => window.scrollY + 1 >= document.getElementById(id).offsetTop).at(
        -1,
      ) || 'accueil'
    const activeIndex = SECTION_IDS.indexOf(active)
    const section = document.getElementById(active)
    const localProgress = Math.max(
      0,
      Math.min(1, (window.scrollY - section.offsetTop) / section.offsetHeight),
    )

    onProgress?.(reduceMotion ? activeIndex : activeIndex + localProgress)

    if (active === lastActive) return
    const previous = lastActive
    lastActive = active

    onSectionChange?.(active, previous)

    nav?.querySelectorAll('a').forEach((link) => {
      if (link.getAttribute('href') === `#${active}`) link.setAttribute('aria-current', 'page')
      else link.removeAttribute('aria-current')
    })
  }

  // Gestion du menu mobile (bouton hamburger/Menu et fermeture au clic sur un lien).
  if (menuButton && nav) {
    menuButton.addEventListener('click', () => {
      const open = menuButton.getAttribute('aria-expanded') !== 'true'
      menuButton.setAttribute('aria-expanded', String(open))
      nav.classList.toggle('is-open', open)
    })

    nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) {
        menuButton.setAttribute('aria-expanded', 'false')
        nav.classList.remove('is-open')
      }
    })
  }

  // Bouton « Retour en haut » dans le pied de page.
  document.getElementById('footer-top')?.addEventListener('click', (event) => {
    onScrollTop?.(event)
  })

  window.addEventListener('scroll', updateActiveSection, { passive: true })
  window.addEventListener('resize', updateActiveSection)
  updateActiveSection()

  return { update: updateActiveSection }
}
