import { useEffect } from 'react'
import { MotionConfig } from 'framer-motion'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Nav } from './components/Nav'
import { Hero, About, Skills, Projects, Journey, Contact } from './sections'
import { reduced } from './lib/quality'

gsap.registerPlugin(ScrollTrigger)

export default function App() {
  useEffect(() => {
    let lenis: Lenis | undefined
    let tick: ((time: number) => void) | undefined

    if (!reduced) {
      lenis = new Lenis({ lerp: 0.09 })
      lenis.on('scroll', ScrollTrigger.update)
      tick = (time) => lenis?.raf(time * 1000)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)

      gsap.fromTo(
        '.hero-copy > *',
        { autoAlpha: 0, y: 22 },
        { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out', delay: 0.12 },
      )
    }

    const progress = ScrollTrigger.create({
      trigger: '#page',
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        const meter = document.querySelector<HTMLElement>('.scroll-meter')
        if (meter) meter.style.transform = `scaleX(${self.progress})`
      },
    })

    return () => {
      progress.kill()
      if (tick) gsap.ticker.remove(tick)
      lenis?.destroy()
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill())
    }
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#about">Skip to content</a>
      <div className="scroll-meter" aria-hidden="true" />
      <Nav />
      <main id="page">
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Journey />
        <Contact />
      </main>
    </MotionConfig>
  )
}
