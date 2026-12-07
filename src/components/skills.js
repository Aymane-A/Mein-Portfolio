/**
 * Module : Rendu dynamique des compétences (My Techstack)
 *
 * Responsabilité :
 * Générer dynamiquement les colonnes, groupes et éléments de la section
 * « Mes outils. » à partir des données centralisées dans `techstack.ts`.
 *
 * Fonctionnement :
 * Les 5 catégories sont réparties en deux colonnes visuelles (`[0, 2, 3]` et
 * `[1, 4]`) afin d'équilibrer la hauteur de la grille sur grand écran, tout en
 * conservant l'ordre logique via la propriété CSS `order`.
 *
 * Dépendances principales :
 * - `src/data/techstack.ts` : liste des catégories, compétences et logos SVG.
 */

import { categories } from '../data/techstack.ts'

/**
 * Initialise et injecte les groupes de compétences dans `.skills-groups`.
 *
 * Chaque icône est chargée depuis `public/img/skills/<logo>.svg` et marquée
 * `aria-hidden="true"` car le nom textuel adjacent porte déjà l'information.
 *
 * @returns {void}
 */
export function initSkills() {
  const skillsGrid = document.querySelector('.skills-groups')
  if (!skillsGrid) return

  const base = import.meta.env.BASE_URL

  // Répartition en deux colonnes pour équilibrer la mise en page éditoriale.
  for (const columnOrder of [[0, 2, 3], [1, 4]]) {
    const column = document.createElement('div')
    column.className = 'skill-column'

    for (const index of columnOrder) {
      const category = categories[index]
      const group = document.createElement('div')
      group.className = 'skill-group'
      // Permet la navigation clavier sur chaque carte de catégorie.
      group.tabIndex = 0
      group.style.order = String(index)

      const label = document.createElement('span')
      label.className = 'skill-group-label'
      label.textContent = category.label

      const items = document.createElement('div')
      items.className = 'skill-items'
      items.setAttribute('role', 'list')

      for (const skill of category.skills) {
        const item = document.createElement('span')
        item.className = 'skill-item'
        item.setAttribute('role', 'listitem')

        const icon = document.createElement('img')
        icon.className = 'skill-icon'
        icon.src = `${base}img/skills/${skill.logo}.svg`
        icon.alt = ''
        icon.setAttribute('aria-hidden', 'true')
        icon.width = 24
        icon.height = 24

        const name = document.createElement('span')
        name.textContent = skill.name

        item.append(icon, name)
        items.append(item)
      }

      group.append(label, items)
      column.append(group)
    }

    skillsGrid.append(column)
  }
}
