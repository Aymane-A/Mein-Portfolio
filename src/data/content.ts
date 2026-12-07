/**
 * Module de configuration : Informations de contact et endpoint API
 *
 * Responsabilité :
 * Centraliser les coordonnées publiques (email, LinkedIn, GitHub, CV)
 * et l'URL de l'endpoint serverless de contact, avec prise en charge
 * des variables d'environnement Vite (`VITE_*`) et valeurs de repli sûres.
 *
 * Sécurité :
 * Seules des variables publiques non sensibles utilisent le préfixe `VITE_`.
 * Aucune clé API privée (comme `RESEND_API_KEY`) ne doit figurer ici.
 */

export const contactEmail: string = (
  import.meta.env.VITE_CONTACT_EMAIL || 'khiaraymane07@hotmail.com'
).trim()

export const githubUrl: string = (
  import.meta.env.VITE_GITHUB_URL || 'https://github.com/Aymane-A'
).trim()

export const linkedinUrl: string = (
  import.meta.env.VITE_LINKEDIN_URL || 'https://www.linkedin.com/in/aymane-k-9791a8318'
).trim()

export const cvUrl: string = (
  import.meta.env.VITE_CV_URL || 'cv-aymane-khiar.pdf'
).trim()

export const contactEndpoint: string = (
  import.meta.env.VITE_CONTACT_ENDPOINT || '/api/contact'
).trim()
