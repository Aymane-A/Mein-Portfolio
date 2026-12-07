/**
 * Module : Orchestration du défilement fluide et des animations au scroll
 *
 * Responsabilité :
 * Initialiser Lenis pour le défilement fluide, synchroniser Lenis avec la
 * boucle `gsap.ticker` et `ScrollTrigger`, jouer les animations d'entrée des
 * six sections et respecter `prefers-reduced-motion`.
 *
 * Architecture :
 * - Lenis intercepte le défilement à la molette pour produire une inertie douce.
 * - `lenis.on('scroll', ScrollTrigger.update)` maintient les déclencheurs GSAP
 *   parfaitement synchronisés avec la position virtuelle de Lenis.
 * - Si `reduceMotion` est actif, aucune animation ni instance Lenis n'est lancée.
 *
 * Dépendances principales :
 * - `gsap` et `gsap/ScrollTrigger`
 * - `lenis`
 */

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

/**
 * Initialise Lenis et l'animation d'entrée du Hero.
 *
 * @param {object} options
 * @param {boolean} options.reduceMotion Préférence système d'animations réduites.
 * @returns {{
 *   scrollTo: (target: string, immediate?: boolean) => boolean,
 *   initSectionTriggers: () => void,
 *   destroy: () => void
 * }} Contrôleur d'animations de défilement.
 */
export function initSmoothScroll({ reduceMotion }) {
  let lenis = null
  let lenisTick = null

  if (!reduceMotion) {
    lenis = new Lenis({ duration: 1.1, smoothWheel: true })
    lenis.on('scroll', ScrollTrigger.update)

    // GSAP fournit le temps en secondes ; Lenis attend des millisecondes.
    lenisTick = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(lenisTick)
    // Désactive le rattrapage de latence pour éviter les sauts visuels au scroll.
    gsap.ticker.lagSmoothing(0)

    gsap.from('.hero h1, .hero-intro, .hero-actions', {
      opacity: 0,
      y: 20,
      duration: 1,
      stagger: 0.12,
      ease: 'power2.out',
      clearProps: 'all',
    })
  }

  return {
    /**
     * Fait défiler la page vers une ancre via Lenis si actif.
     *
     * @param {string} target Sélecteur CSS ou ancre (`#accueil`).
     * @param {boolean} [immediate=false] Défilement instantané sans inertie.
     * @returns {boolean} `true` si Lenis a pris en charge le défilement.
     */
    scrollTo(target, immediate = false) {
      if (!lenis) return false
      lenis.scrollTo(target, { immediate: immediate || reduceMotion, force: immediate })
      return true
    },

    /**
     * Déclare les animations d'apparition au scroll (ScrollTrigger) pour
     * les sections À propos, Compétences, Parcours et Contact.
     *
     * @returns {void}
     */
    initSectionTriggers() {
      if (reduceMotion) return

      gsap.from('#about .section-kicker, #about h2', {
        opacity: 0,
        y: 18,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: '#about', start: 'top 78%', once: true },
      })

      gsap.from('#about .section-lead, #about .about-secondary, #about .about-interests, #about .section-link', {
        opacity: 0,
        y: 14,
        duration: 0.75,
        stagger: 0.08,
        delay: 0.12,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: '#about', start: 'top 76%', once: true },
      })

      gsap.from('#about .about-facts > div', {
        opacity: 0,
        y: 10,
        duration: 0.65,
        stagger: 0.05,
        delay: 0.18,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: '#about .about-facts', start: 'top 82%', once: true },
      })

      // Révélation progressive de la signature manuscrite de gauche à droite.
      gsap.fromTo(
        '.about-signature img',
        { clipPath: 'inset(0 100% 0 0)' },
        {
          clipPath: 'inset(0 0% 0 0)',
          duration: 1.35,
          ease: 'power2.inOut',
          clearProps: 'clipPath',
          scrollTrigger: { trigger: '.about-signature', start: 'top 90%', once: true },
        },
      )

      const skillsTl = gsap.timeline({
        scrollTrigger: { trigger: '#skills', start: 'top 78%', once: true },
      })
      skillsTl
        .from('#skills-title', {
          opacity: 0,
          y: 20,
          duration: 0.85,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        })
        .from(
          '#skills .skills-lead',
          { opacity: 0, y: 14, duration: 0.75, ease: 'power2.out', clearProps: 'transform,opacity' },
          0.12,
        )
        .from(
          '#skills .skill-group',
          {
            opacity: 0,
            y: 16,
            duration: 0.7,
            stagger: 0.09,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          },
          0.18,
        )
        .from(
          '#skills .skill-item',
          {
            opacity: 0,
            y: 8,
            duration: 0.5,
            stagger: { amount: 0.45, from: 'start' },
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          },
          0.25,
        )

      gsap.from('#journey .journey-path li', {
        opacity: 0,
        y: 14,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: '#journey .journey-path', start: 'top 80%', once: true },
      })

      const contactTl = gsap.timeline({
        scrollTrigger: { trigger: '#contact', start: 'top 78%', once: true },
      })
      contactTl
        .from(
          '#contact .section-kicker, #contact h2',
          {
            opacity: 0,
            y: 18,
            duration: 0.8,
            stagger: 0.08,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          },
          0,
        )
        .from(
          '#contact .contact-intro, #contact .contact-location',
          {
            opacity: 0,
            y: 12,
            duration: 0.7,
            stagger: 0.08,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          },
          0.12,
        )
        .from(
          '#contact .contact-channels li:not([hidden])',
          {
            opacity: 0,
            y: 10,
            duration: 0.55,
            stagger: 0.07,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          },
          0.18,
        )
        .from(
          '#contact .contact-form-wrap',
          { opacity: 0, y: 16, duration: 0.75, ease: 'power2.out', clearProps: 'transform,opacity' },
          0.16,
        )
        .from(
          '#contact .site-footer',
          { opacity: 0, duration: 0.65, ease: 'power2.out', clearProps: 'opacity' },
          0.28,
        )

      ScrollTrigger.refresh()
    },

    /**
     * Libère l'instance Lenis et retire son callback de la boucle GSAP.
     *
     * @returns {void}
     */
    destroy() {
      if (!lenis) return
      gsap.ticker.remove(lenisTick)
      lenis.destroy()
      lenis = null
    },
  }
}
