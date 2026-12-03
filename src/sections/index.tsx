import { FormEvent, Suspense, lazy, useState } from 'react'
import { contactEmail, journey, person, projects, skills } from '../data/content'

const AssetScene = lazy(() =>
  import('../components/Scene').then((module) => ({ default: module.AssetScene })),
)

function SectionHeading({
  index,
  title,
  detail,
  id,
}: {
  index: string
  title: string
  detail: string
  id: string
}) {
  return (
    <div className="section-heading">
      <span className="section-index">{index}</span>
      <div>
        <h2 id={id}>{title}</h2>
        <p>{detail}</p>
      </div>
    </div>
  )
}

export function Hero() {
  return (
    <section className="hero" id="hero" aria-labelledby="hero-title">
      <div className="hero-grid">
        <div className="hero-copy">
          <p className="eyebrow"><span className="status-dot" /> Portfolio / 2026</p>
          <h1 id="hero-title">
            Aymane
            <span>builds with</span>
            <span className="hero-accent">intelligence.</span>
          </h1>
          <div className="hero-bottom">
            <p className="hero-role">{person.role}<br />{person.school}</p>
            <a className="text-link" href="#projects">
              View selected work <span aria-hidden="true">↘</span>
            </a>
          </div>
        </div>
        <div className="hero-art" role="img" aria-label="A personal 3D portrait is not available">
          <div className="art-orbit orbit-one" aria-hidden="true" />
          <div className="art-orbit orbit-two" aria-hidden="true" />
          <div className="art-crosshair crosshair-one" aria-hidden="true" />
          <div className="art-crosshair crosshair-two" aria-hidden="true" />
          <div className="portrait-note">
            <span className="asset-index">01 / PORTRAIT</span>
            <span className="asset-state">Avatar asset required</span>
            <span className="asset-path">public/models/avatar.glb</span>
          </div>
          <span className="art-coordinates" aria-hidden="true">AI<br />EST<br />TET</span>
          <span className="art-letter" aria-hidden="true">A</span>
          <span className="art-caption">AI / ENGINEERING</span>
        </div>
      </div>
      <a className="scroll-cue" href="#about"><span />Scroll to explore</a>
      <span className="hero-index">01 — 06</span>
    </section>
  )
}

export function About() {
  return (
    <section className="section about-section" id="about" aria-labelledby="about-title">
      <SectionHeading id="about-title" index="01 / ABOUT" title="Study into software." detail="A path through AI, engineering and applied work." />
      <div className="about-layout">
        <div className="about-marker">
          <span className="marker-line" />
          <span className="marker-copy">Tétouan<br />Morocco</span>
          <span className="marker-number">AI<br />01</span>
        </div>
        <div className="about-story">
          <h3>From artificial intelligence coursework to full-stack builds.</h3>
          <p>
            I study artificial intelligence at {person.school}. My coursework spans AI, DevOps and
            web development, and I build software across the stack.
          </p>
          <div className="about-facts">
            <div><span>Focus</span><strong>Artificial intelligence</strong></div>
            <div><span>Practice</span><strong>Software development</strong></div>
            <div><span>Community</span><strong>Enactus Tétouan</strong></div>
          </div>
        </div>
      </div>
      <div className="about-footer"><span>LEARNING BY BUILDING</span><span>02 / 06</span></div>
    </section>
  )
}

function SkillKey({
  label,
  group,
  selected,
  onSelect,
}: {
  label: string
  group: string
  selected: boolean
  onSelect: () => void
}) {
  return (
    <button
      className={`skill-key${selected ? ' is-selected' : ''}`}
      type="button"
      aria-pressed={selected}
      onMouseEnter={onSelect}
      onFocus={onSelect}
      onClick={onSelect}
    >
      <span className="key-top">{label}</span>
      <span className="key-meta">{group}</span>
    </button>
  )
}

export function Skills() {
  const firstSkill = skills[0].items[0]
  const [selected, setSelected] = useState({ label: firstSkill, group: skills[0].group })
  const selectFromAsset = (label: string) => {
    const normalized = label === 'PY' ? 'Python' : label === 'SQL' ? 'PostgreSQL' : label === 'DEVOPS' ? 'DevOps coursework' : label === 'MODEL' ? 'Gaussian HMM' : label === 'ML' ? 'RAG' : label === 'SHIP' ? 'Vite' : label === 'DATA' ? 'RAG' : label === 'NODE' ? 'Node.js' : label === 'API' ? 'Express' : label === 'AI' ? 'Python' : label
    const category = skills.find((item) => item.items.includes(normalized))
    if (category) setSelected({ label: normalized, group: category.group })
  }

  return (
    <section className="section skills-section" id="skills" aria-labelledby="skills-title">
      <SectionHeading id="skills-title" index="02 / SKILLS" title="Tools in practice." detail="Select a key to see its field." />
      <div className="skills-layout">
        <div className="skills-console">
          <div className="console-topline">
            <span>SKILLBOARD / 04 GROUPS</span>
            <span className="console-live"><i /> INTERACTIVE</span>
          </div>
          {skills.map((category, index) => (
            <div className="key-group" key={category.group}>
              <div className="key-group-label">
                <span>0{index + 1}</span>
                <h3>{category.group}</h3>
              </div>
              <div className="key-row">
                {category.items.map((item) => (
                  <SkillKey
                    key={item}
                    label={item}
                    group={category.group}
                    selected={selected.label === item}
                    onSelect={() => setSelected({ label: item, group: category.group })}
                  />
                ))}
              </div>
            </div>
          ))}
          <div className="console-bottom"><span>EST TÉTOUAN</span><span>PRESS / HOVER / FOCUS</span></div>
        </div>
        <div className="skills-model" aria-label="Interactive 3D mechanical macropad">
          <Suspense fallback={<span className="model-label">Loading 3D asset</span>}>
            <AssetScene kind="keyboard" onKeySelect={selectFromAsset} className="asset-canvas keyboard-canvas" />
          </Suspense>
          <span className="model-label">BLENDER / KEYBOARD ASSEMBLY</span>
        </div>
        <aside className="skill-detail" aria-live="polite">
          <span className="detail-label">SELECTED FIELD</span>
          <span className="detail-count">0{skills.findIndex((category) => category.group === selected.group) + 1}</span>
          <h3>{selected.label}</h3>
          <p>{selected.group}</p>
          <span className="detail-rule" />
          <span className="detail-foot">CURRENTLY IN THE TOOLKIT</span>
        </aside>
      </div>
      <div className="section-foot"><span>03 / 06</span><span>Skills reflect the information currently supplied.</span></div>
    </section>
  )
}

function ProjectCard({ project, index }: { project: (typeof projects)[number]; index: number }) {
  const [imageAvailable, setImageAvailable] = useState(true)

  return (
    <article className={`project-card${index === 0 ? ' project-card-featured' : ''}`}>
      <div className={`project-art project-art-${index + 1}${imageAvailable ? ' has-image' : ''}`}>
        {imageAvailable && (
          <img
            src={project.media}
            alt={`${project.name} project screenshot`}
            onError={() => setImageAvailable(false)}
          />
        )}
        {!imageAvailable && (
          <div className="media-required">
            <span className="media-mark" aria-hidden="true">{project.id}</span>
            <span className="media-label">PROJECT CAPTURE REQUIRED</span>
            <span className="media-file">public{project.media}</span>
          </div>
        )}
      </div>
      <div className="project-info">
        <div>
          <span className="project-type">{index === 0 ? 'FULL-STACK / QUANTITATIVE TRADING' : 'PROJECT / DETAILS REQUIRED'}</span>
          <h3>{project.name}</h3>
          <p>{project.summary || 'Project description, screenshots and links have not been supplied.'}</p>
        </div>
        <div className="project-links" aria-label={`${project.name} links`}>
          <span>GitHub link not supplied</span>
          <span>Live demo not supplied</span>
        </div>
      </div>
    </article>
  )
}

export function Projects() {
  return (
    <section className="section projects-section" id="projects" aria-labelledby="projects-title">
      <SectionHeading id="projects-title" index="03 / PROJECTS" title="Selected work." detail="Projects currently listed in the portfolio." />
      <div className="projects-heading">
        <span>Two projects</span><span>01 — 02</span>
      </div>
      <div className="projects-grid">
        {projects.map((project, index) => <ProjectCard key={project.id} project={project} index={index} />)}
      </div>
      <div className="section-foot"><span>04 / 06</span><span>Actual product captures and URLs are needed for complete showcases.</span></div>
    </section>
  )
}

export function Journey() {
  return (
    <section className="section journey-section" id="journey" aria-labelledby="journey-title">
      <SectionHeading id="journey-title" index="04 / JOURNEY" title="Education & involvement." detail="A short timeline, limited to details on file." />
      <div className="journey-layout">
        <div className="journey-note">
          <span className="journey-symbol" aria-hidden="true">↘</span>
          <p>Learning across disciplines, with projects and community work alongside study.</p>
        </div>
        <ol className="timeline">
          {journey.map((item, index) => (
            <li className="timeline-entry" key={item.title}>
              <span className="timeline-index">0{index + 1}</span>
              <span className="timeline-node" aria-hidden="true" />
              <div className="timeline-copy">
                <span className="timeline-kind">{item.kind}</span>
                <h3>{item.title}</h3>
                <p className="timeline-place">{item.place}</p>
                {item.detail && <p className="timeline-detail">{item.detail}</p>}
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className="section-foot"><span>05 / 06</span><span>Certification details were not available.</span></div>
    </section>
  )
}

export function Contact() {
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
    <section className="section contact-section" id="contact" aria-labelledby="contact-title">
      <SectionHeading id="contact-title" index="05 / CONTACT" title="Start a conversation." detail="Send a note about a project or collaboration." />
      <div className="contact-layout">
        <div className="contact-art" role="img" aria-label="Animated fragmented titanium contact sculpture">
          <Suspense fallback={<span className="sculpture-status">Loading 3D asset</span>}>
            <AssetScene kind="sculpture" className="asset-canvas sculpture-canvas" />
          </Suspense>
          <span className="sculpture-status">FRAGMENTED TITANIUM / 01</span>
          <span className="sculpture-path">Blender-produced GLB</span>
        </div>
        <form className="contact-form" onSubmit={sendMessage}>
          <div className="form-heading">
            <span>MESSAGE / 01</span>
            <h3>Write a note.</h3>
          </div>
          <label htmlFor="contact-name">Name</label>
          <input id="contact-name" name="name" autoComplete="name" required />
          <label htmlFor="contact-email">Email</label>
          <input id="contact-email" name="email" type="email" autoComplete="email" required />
          <label htmlFor="contact-message">Message</label>
          <textarea id="contact-message" name="message" rows={4} required />
          <button className="submit-button" type="submit">Open email draft <span aria-hidden="true">↗</span></button>
          <p className="form-status" role="status">{status || 'The form opens your email app; confirm the message there.'}</p>
        </form>
      </div>
      <footer className="site-footer">
        <a className="footer-name" href="#hero">{person.name}<span> / AI + SOFTWARE</span></a>
        <p>EST Tétouan</p>
        <a href="#hero">Back to top ↑</a>
        <span>© {new Date().getFullYear()} {person.name}</span>
      </footer>
    </section>
  )
}
