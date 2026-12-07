/**
 * Module : Section Contact et formulaire d'envoi
 *
 * Responsabilité :
 * Configurer les canaux de contact directs (email, LinkedIn, GitHub, téléchargement
 * du CV), gérer l'auto-dimensionnement du champ message, valider le formulaire côté
 * client et communiquer de façon asynchrone avec la fonction serverless `/api/contact`.
 *
 * Sécurité & robustesse :
 * - Prévention des doubles soumissions via le verrou `contactSubmitting`.
 * - Champ pot de miel (`website`) transmis au backend pour filtrer les robots.
 * - Messages d'état accessibles via `role="status"` et `aria-live="polite"`.
 * - La validation frontend améliore l'UX mais ne remplace jamais la validation backend.
 *
 * Dépendances principales :
 * - `src/data/content.ts` : coordonnées publiques et URL de l'endpoint API.
 */

import { contactEmail, githubUrl, linkedinUrl, cvUrl, contactEndpoint } from '../data/content.ts'

/**
 * Initialise les liens de contact et la logique de soumission du formulaire.
 *
 * @returns {void}
 */
export function initContact() {
  // Configuration centralisée des canaux de contact (masque toute entrée vide).
  const channelConfig = {
    email: contactEmail ? `mailto:${contactEmail}` : '',
    linkedin: linkedinUrl,
    github: githubUrl,
    cv: cvUrl ? `${import.meta.env.BASE_URL}${cvUrl.replace(/^\//, '')}` : '',
  }

  for (const [key, href] of Object.entries(channelConfig)) {
    const item = document.querySelector(`.contact-channels li[data-channel="${key}"]`)
    const link = document.getElementById(`contact-link-${key}`)
    if (!item || !link) continue
    if (href) {
      link.href = href
      item.hidden = false
    } else {
      item.hidden = true
    }
  }

  // Adaptation automatique de la hauteur du textarea selon le contenu saisi.
  const contactMessageInput = document.getElementById('contact-message')
  if (contactMessageInput) {
    contactMessageInput.addEventListener('input', () => {
      contactMessageInput.style.height = 'auto'
      contactMessageInput.style.height = `${contactMessageInput.scrollHeight}px`
    })
  }

  const contactForm = document.getElementById('contact-form')
  const contactSubmit = document.getElementById('contact-submit')
  const contactStatus = document.getElementById('contact-status')
  let contactSubmitting = false

  if (!contactForm || !contactSubmit || !contactStatus) return

  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault()
    if (contactSubmitting) return

    const formData = new FormData(contactForm)
    const name = String(formData.get('name') || '').trim()
    const email = String(formData.get('email') || '').trim()
    const subject = String(formData.get('subject') || '').trim()
    const message = String(formData.get('message') || '').trim()
    const website = String(formData.get('website') || '').trim()

    // Validation immédiate côté client avant tout appel réseau.
    contactStatus.className = 'contact-status'
    if (name.length < 2) {
      contactStatus.textContent = 'Veuillez saisir votre nom complet.'
      contactStatus.classList.add('is-error')
      document.getElementById('contact-name')?.focus()
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      contactStatus.textContent = 'Veuillez saisir une adresse email valide.'
      contactStatus.classList.add('is-error')
      document.getElementById('contact-email')?.focus()
      return
    }
    if (message.length < 10) {
      contactStatus.textContent = 'Votre message doit contenir au moins 10 caractères.'
      contactStatus.classList.add('is-error')
      document.getElementById('contact-message')?.focus()
      return
    }

    // Passage en état de chargement et désactivation du bouton contre les doubles clics.
    contactSubmitting = true
    contactSubmit.disabled = true
    const originalLabel = contactSubmit.innerHTML
    contactSubmit.textContent = 'Envoi en cours…'
    contactStatus.textContent = ''

    try {
      const response = await fetch(contactEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message, website }),
      })
      const payload = await response.json().catch(() => ({}))

      if (!response.ok) {
        contactStatus.textContent =
          payload.error || "Le service d'envoi n'est pas configuré pour le moment."
        contactStatus.classList.add('is-error')
        return
      }

      contactForm.reset()
      contactStatus.textContent = 'Message envoyé avec succès. Merci pour votre prise de contact.'
      contactStatus.classList.add('is-success')
    } catch {
      contactStatus.textContent = "Impossible de joindre le service d'envoi pour le moment."
      contactStatus.classList.add('is-error')
    } finally {
      contactSubmitting = false
      contactSubmit.disabled = false
      contactSubmit.innerHTML = originalLabel
    }
  })
}
