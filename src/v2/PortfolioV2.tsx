import { Component, lazy, Suspense, useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { contactEmail, journey, person, projects, skills } from '../data/content'
import './v2.css'

const ExperienceScene = lazy(() =>
  import('./ExperienceScene').then((module) => ({ default: module.ExperienceScene })),
)

const navigation = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'journey', label: 'Journey' },
  { id: 'contact', label: 'Contact' },
]

function FloatingNav() {
  const [activeSection, setActiveSection] = useState('about')
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const sections = navigation
      .map(({ id }) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null)
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible) setActiveSection(visible.target.id)
      },
      { rootMargin: '-34% 0px -46% 0px', threshold: [0.1, 0.3, 0.55] },
    )
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    document.body.classList.toggle('menu-open', menuOpen)
    return () => document.body.classList.remove('menu-open')
  }, [menuOpen])

  return (
    <header className="floating-header">
      <a className="wordmark" href="#home" aria-label="Aymane — home">AYMANE<span>•</span></a>
      <button
        className="menu-toggle"
        type="button"
        aria-expanded={menuOpen}
        aria-controls="primary-navigation"
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span>{menuOpen ? 'Close' : 'Explore'}</span>
        <span className="menu-icon" aria-hidden="true"><i /><i /></span>
      </button>
      <nav id="primary-navigation" className={`primary-navigation${menuOpen ? ' is-open' : ''}`} aria-label="Primary">
        {navigation.map(({ id, label }, index) => (
          <a
            key={id}
            href={`#${id}`}
            aria-current={activeSection === id ? 'location' : undefined}
            onClick={() => setMenuOpen(false)}
          >
            <span className="nav-index">0{index + 1}</span>{label}
          </a>
        ))}
      </nav>
    </header>
  )
}

function Hero() {
  return (
    <section className="exhibition-section hero-section" id="home" aria-labelledby="hero-title">
      <div className="hero-copy" data-enter>
        <p className="eyebrow"><span className="status-dot" />AI STUDENT · EST TÉTOUAN</p>
        <h1 id="hero-title">
          <span>IDEAS INTO</span>
          <span className="hero-emphasis">INTELLIGENT SYSTEMS.</span>
        </h1>
        <div className="hero-bottom">
          <p>Learning through the things I build.</p>
          <a className="text-link" href="#projects">Explore selected work <span aria-hidden="true">↘</span></a>
        </div>
      </div>
      <div className="hero-coordinate" aria-hidden="true"><span>01</span><i /></div>
      <a className="scroll-cue" href="#about"><span>Scroll to explore</span><i aria-hidden="true" /></a>
    </section>
  )
}

function About() {
  return (
    <section className="exhibition-section about-section" id="about" aria-labelledby="about-title">
      <div className="section-marker"><span>01</span><i /> PROFILE</div>
      <div className="about-copy">
        <p className="eyebrow">ABOUT AYMANE</p>
        <h2 id="about-title">Learning by<br /><em>building.</em></h2>
        <p className="section-lead">
          I’m an AI student at {person.school}. I explore intelligent systems through software,
          coursework and practical projects.
        </p>
        <div className="about-footnote">
          <span className="fact-index">A / 01</span>
          <span>Involved with Enactus Tétouan</span>
        </div>
      </div>
      <p className="scene-annotation" aria-hidden="true">A system is never only its model.</p>
    </section>
  )
}

function Skills({ selectedSkill, onSelect }: { selectedSkill: string; onSelect: (skill: string) => void }) {
  return (
    <section className="exhibition-section skills-section" id="skills" aria-labelledby="skills-title">
      <div className="section-marker"><span>02</span><i /> INTERACTIVE SKILLS</div>
      <div className="skills-heading">
        <p className="eyebrow">TOOLS & METHODS</p>
        <h2 id="skills-title">The working<br /><em>language.</em></h2>
      </div>
      <div className="skills-index" aria-label="Select a skill to focus the 3D object">
        {skills.map((group, index) => (
          <div className="skill-group" key={group.group}>
            <div className="skill-group-heading">
              <span>0{index + 1}</span>
              <h3>{group.group}</h3>
            </div>
            <div className="skill-list">
              {group.items.map((skill) => (
                <button
                  type="button"
                  key={skill}
                  className={selectedSkill === skill ? 'skill-item is-selected' : 'skill-item'}
                  aria-pressed={selectedSkill === skill}
                  onClick={() => onSelect(skill)}
                >
                  {skill}<span aria-hidden="true">↗</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="skill-focus" aria-live="polite">
        <span className="focus-pulse" /> In focus <strong>{selectedSkill}</strong>
      </p>
    </section>
  )
}

function Projects() {
  const [selectedProject, setSelectedProject] = useState(projects[0]?.id ?? '')
  const currentProject = projects.find((project) => project.id === selectedProject)

  return (
    <section className="exhibition-section projects-section" id="projects" aria-labelledby="projects-title">
      <div className="section-marker"><span>03</span><i /> PROJECT EXHIBITION</div>
      <div className="projects-heading">
        <p className="eyebrow">SELECTED PROJECTS</p>
        <h2 id="projects-title">Work in<br /><em>progress.</em></h2>
      </div>
      <div className="project-index" aria-label="Select a project">
        {projects.map((project) => (
          <button
            type="button"
            className={selectedProject === project.id ? 'project-entry is-selected' : 'project-entry'}
            key={project.id}
            aria-pressed={selectedProject === project.id}
            onClick={() => setSelectedProject(project.id)}
          >
            <span className="project-number">{project.id}</span>
            <span className="project-name">{project.name}</span>
            <span className="project-arrow" aria-hidden="true">↗</span>
          </button>
        ))}
      </div>
      {currentProject?.summary && (
        <p className="project-summary" aria-live="polite">{currentProject.summary}</p>
      )}
      <p className="scene-annotation project-annotation">Research, prototypes, iteration.</p>
    </section>
  )
}

function Journey() {
  return (
    <section className="exhibition-section journey-section" id="journey" aria-labelledby="journey-title">
      <div className="section-marker"><span>04</span><i /> EDUCATION & EXPERIENCE</div>
      <div className="journey-heading">
        <p className="eyebrow">THE PATH SO FAR</p>
        <h2 id="journey-title">A practice<br />still <em>forming.</em></h2>
      </div>
      <ol className="journey-list">
        {journey.map((item, index) => (
          <li className="journey-entry" key={item.kind}>
            <span className="journey-number">0{index + 1}</span>
            <div>
              <p className="journey-kind">{item.kind}</p>
              <h3>{item.title}</h3>
              <p className="journey-place">{item.place}</p>
              {item.detail && <p className="journey-detail">{item.detail}</p>}
            </div>
            <span className="journey-point" aria-hidden="true" />
          </li>
        ))}
      </ol>
    </section>
  )
}

function Contact() {
  const [status, setStatus] = useState('')

  const sendMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = String(form.get('name') || '').trim()
    const email = String(form.get('email') || '').trim()
    const message = String(form.get('message') || '').trim()
    const subject = encodeURIComponent(`Portfolio message from ${name}`)
    const body = encodeURIComponent(`${message}\n\n${name} (${email})`)
    window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`
    setStatus('Your email app should open with the message ready to send.')
  }

  return (
    <section className="exhibition-section contact-section" id="contact" aria-labelledby="contact-title">
      <div className="section-marker"><span>05</span><i /> CONTACT</div>
      <div className="contact-copy">
        <p className="eyebrow">OPEN CHANNEL</p>
        <h2 id="contact-title">Let’s make<br /><em>something matter.</em></h2>
        <p className="section-lead">Have a question or an idea to explore? Send a note.</p>
      </div>
      <form className="contact-form" onSubmit={sendMessage}>
        <label>
          <span>Your name</span>
          <input autoComplete="name" name="name" required />
        </label>
        <label>
          <span>Email address</span>
          <input autoComplete="email" name="email" type="email" required />
        </label>
        <label>
          <span>Message</span>
          <textarea name="message" rows={3} required />
        </label>
        <button className="send-button" type="submit">Prepare message <span aria-hidden="true">↗</span></button>
        <p className="form-status" role="status">{status}</p>
      </form>
      <footer className="exhibition-footer">
        <span>{person.name} · {person.role}</span>
        <a href="#home">Back to the beginning ↑</a>
      </footer>
    </section>
  )
}

class SceneErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return <div className="canvas-fallback" role="status">3D presentation is unavailable in this browser.</div>
    }
    return this.props.children
  }
}

export default function PortfolioV2() {
  const [selectedSkill, setSelectedSkill] = useState('Python')
  const handleSkillSelect = useCallback((skill: string) => setSelectedSkill(skill), [])

  useEffect(() => {
    document.documentElement.dataset.type = 'software'
    return () => {
      delete document.documentElement.dataset.type
    }
  }, [])

  return (
    <main className="portfolio-v2">
      <SceneErrorBoundary>
        <Suspense fallback={<div className="canvas-fallback" role="status">Preparing the exhibition</div>}>
          <div className="scene-layer" aria-hidden="true">
            <ExperienceScene onSkillSelect={handleSkillSelect} selectedSkill={selectedSkill} />
          </div>
        </Suspense>
      </SceneErrorBoundary>
      <FloatingNav />
      <Hero />
      <About />
      <Skills selectedSkill={selectedSkill} onSelect={handleSkillSelect} />
      <Projects />
      <Journey />
      <Contact />
    </main>
  )
}
