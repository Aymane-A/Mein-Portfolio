/**
 * Module de données : Parcours académique et professionnel
 *
 * Responsabilité :
 * Centraliser les cinq étapes chronologiques affichées dans la section
 * « Parcours » ainsi que les métadonnées de la carte de présentation sticky.
 *
 * Interaction :
 * Importé par `src/components/journey.js` lors de la sélection d'une étape
 * et pour le préchargement des logos officiels.
 */

/** Identifiants des cinq étapes du parcours (`data-journey`). */
export type JourneyId = 'ntt' | 'enactus' | 'est' | 'cisco' | 'lycee'

/** Structure d'une étape affichée dans le panneau latéral du parcours. */
export interface JourneyEntry {
  index: string
  category: string
  date: string
  org: string
  role: string
  logo: string
  alt: string
}

/** Dictionnaire des étapes du parcours, indexé par identifiant DOM. */
export const journeyData: Record<JourneyId, JourneyEntry> = {
  ntt: {
    index: '01 / 05',
    category: 'STAGE · EXPÉRIENCE',
    date: 'juil. à sept. 2026 · Tétouan',
    org: 'NTT DATA',
    role: 'Stagiaire en intelligence artificielle',
    logo: 'img/projects/ntt-data-logo.svg',
    alt: 'Logo officiel NTT DATA',
  },
  enactus: {
    index: '02 / 05',
    category: 'ENGAGEMENT ASSOCIATIF',
    date: "2026 à aujourd'hui · EST Tétouan",
    org: 'Enactus EST Tétouan',
    role: 'Trésorier · Leadership & gestion financière',
    logo: 'img/journey/enactus.png',
    alt: 'Logo officiel Enactus',
  },
  est: {
    index: '03 / 05',
    category: 'FORMATION · ENSEIGNEMENT SUPÉRIEUR',
    date: "2025 à aujourd'hui · Tétouan",
    org: 'EST Tétouan',
    role: 'DUT Intelligence artificielle',
    logo: 'img/journey/est-tetouan.png',
    alt: 'Logo officiel de l’École Supérieure de Technologie de Tétouan',
  },
  cisco: {
    index: '04 / 05',
    category: 'CERTIFICATIONS · 2026',
    date: '2026 · Cisco Networking Academy',
    org: 'Cisco Networking Academy',
    role: 'Python Essentials (Avril 2026) · Networking Basics (Février 2026)',
    logo: 'img/journey/cisco.svg',
    alt: 'Logo officiel Cisco Networking Academy',
  },
  lycee: {
    index: '05 / 05',
    category: 'BACCALAURÉAT · 2022–2025',
    date: '2025 · Tétouan',
    org: 'Lycée Charif El Idrissi',
    role: 'Baccalauréat en Sciences Physiques · Mention Bien',
    logo: 'img/journey/lycee.svg',
    alt: 'Symbole de diplomation',
  },
}
