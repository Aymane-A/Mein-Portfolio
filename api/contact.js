/**
 * Fonction serverless Vercel : Traitement du formulaire de contact
 *
 * Route : `POST /api/contact`
 *
 * Responsabilité :
 * Valider les données envoyées depuis `src/components/contact.js`, appliquer une
 * protection anti-spam (champ pot de miel + limitation de débit), puis relayer
 * l'email au propriétaire du portfolio via l'API REST de Resend.
 *
 * Variables d'environnement requises côté serveur :
 * - `RESEND_API_KEY` : clé API secrète Resend (jamais exposée au client).
 * - `CONTACT_TO_EMAIL` : adresse de réception (par défaut `khiaraymane07@hotmail.com`).
 * - `CONTACT_FROM_EMAIL` : adresse d'expédition vérifiée sur Resend.
 *
 * Remarque sur l'environnement d'exécution :
 * Ce fichier s'exécute sur Node.js dans le runtime serverless Vercel (et non
 * dans le serveur statique Vite local).
 */

/** Fenêtre de limitation de débit : 15 minutes en millisecondes. */
const RATE_WINDOW_MS = 15 * 60 * 1000
/** Nombre maximal de requêtes autorisées par IP sur la fenêtre. */
const RATE_MAX = 5
/** Stockage en mémoire par instance (complété par une protection distribuée en prod). */
const rateStore = new Map()

/**
 * Vérifie si une adresse IP a dépassé le quota de soumissions autorisé.
 *
 * Limite connue : en environnement serverless multi-instances, un `Map` en
 * mémoire est propre à chaque instance ; un stockage distribué (ex. Upstash Redis)
 * est recommandé pour une protection globale stricte.
 *
 * @param {string} ip Adresse IP du client extraite des en-têtes HTTP.
 * @returns {boolean} `true` si la requête doit être bloquée (HTTP 429).
 */
function isRateLimited(ip) {
  const now = Date.now()
  const entries = (rateStore.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS)
  if (entries.length >= RATE_MAX) {
    rateStore.set(ip, entries)
    return true
  }
  entries.push(now)
  rateStore.set(ip, entries)
  return false
}

/**
 * Nettoie une chaîne de caractères : supprime les retours à la ligne/tabulations
 * (prévention de l'injection d'en-têtes email) et borne sa longueur maximale.
 *
 * @param {unknown} value Valeur brute reçue dans le corps JSON.
 * @param {number} maxLen Longueur maximale autorisée.
 * @returns {string} Chaîne nettoyée.
 */
function clean(value, maxLen) {
  return String(value ?? '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen)
}

/**
 * Point d'entrée HTTP de la fonction serverless.
 *
 * @param {import('http').IncomingMessage & { method?: string, body?: unknown, headers: Record<string, string | string[] | undefined> }} req
 * @param {import('http').ServerResponse & { status: (code: number) => any, json: (data: unknown) => any }} res
 */
export default async function handler(req, res) {
  // Seule la méthode HTTP POST est acceptée sur cet endpoint.
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Méthode non autorisée.' })
  }

  const ip = (req.headers['x-forwarded-for'] || '').toString().split(',')[0].trim() || 'unknown'
  if (isRateLimited(ip)) {
    return res.status(429).json({ error: 'Trop de tentatives. Veuillez réessayer dans quelques minutes.' })
  }

  // Analyse sécurisée du corps JSON (accepte un objet déjà parsé ou une chaîne JSON).
  let body = req.body
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body)
    } catch {
      return res.status(400).json({ error: 'Requête invalide.' })
    }
  }
  if (!body || typeof body !== 'object') {
    return res.status(400).json({ error: 'Données manquantes.' })
  }

  // Piège anti-spam (honeypot) : un champ caché rempli trahit un robot automatisé.
  if (clean(body.website, 100)) {
    return res.status(400).json({ error: 'Soumission rejetée.' })
  }

  // Nettoyage et validation stricte côté serveur (indépendante du client).
  const name = clean(body.name, 100)
  const email = clean(body.email, 160)
  const subject = clean(body.subject, 140)
  const message = String(body.message ?? '').trim().slice(0, 2000)

  if (name.length < 2) {
    return res.status(400).json({ error: 'Veuillez saisir votre nom complet.' })
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return res.status(400).json({ error: 'Veuillez saisir une adresse email valide.' })
  }
  if (message.length < 10) {
    return res.status(400).json({ error: 'Votre message doit contenir au moins 10 caractères.' })
  }

  // Lecture des secrets côté serveur uniquement (jamais exposés dans le bundle Vite).
  const apiKey = process.env.RESEND_API_KEY
  const toEmail = (process.env.CONTACT_TO_EMAIL || 'khiaraymane07@hotmail.com').trim()
  const fromEmail = process.env.CONTACT_FROM_EMAIL || 'Portfolio <onboarding@resend.dev>'

  if (!apiKey || !toEmail) {
    return res.status(503).json({
      error: "Le service d'envoi d'emails n'est pas encore configuré sur le serveur.",
    })
  }

  try {
    // Appel à l'API REST Resend ; `reply_to` permet de répondre directement au visiteur
    // sans usurper son adresse dans le champ `from`.
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject: subject ? `[Portfolio] ${subject}` : `[Portfolio] Message de ${name}`,
        text: `Nom : ${name}\nEmail : ${email}\nSujet : ${subject || 'Non précisé'}\n\nMessage :\n${message}`,
      }),
    })

    if (!response.ok) {
      return res.status(502).json({ error: "Impossible d'envoyer le message pour le moment." })
    }

    return res.status(200).json({ ok: true })
  } catch {
    return res.status(502).json({ error: 'Erreur réseau lors de l’envoi du message.' })
  }
}
