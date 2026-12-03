import { useEffect, useState } from 'react'

const links = [
  ['about', 'About'],
  ['skills', 'Skills'],
  ['projects', 'Projects'],
  ['journey', 'Journey'],
  ['contact', 'Contact'],
] as const

export function Nav() {
  const [current, setCurrent] = useState('hero')
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setCurrent(entry.target.id)),
      { rootMargin: '-40% 0px -50% 0px' },
    )
    document.querySelectorAll('main section[id]').forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    document.body.classList.toggle('menu-open', open)
    return () => document.body.classList.remove('menu-open')
  }, [open])

  const closeMenu = () => setOpen(false)

  return (
    <header className="site-header">
      <a className="wordmark" href="#hero" onClick={closeMenu} aria-label="Aymane, home">
        <span className="wordmark-mark" aria-hidden="true">A</span>
        <span>Aymane</span>
      </a>
      <nav id="primary-navigation" className={`site-nav${open ? ' is-open' : ''}`} aria-label="Main navigation">
        {links.map(([id, label]) => (
          <a
            href={`#${id}`}
            key={id}
            aria-current={current === id ? 'location' : undefined}
            onClick={closeMenu}
          >
            {label}
          </a>
        ))}
        <a className="nav-contact" href="#contact" onClick={closeMenu}>
          Get in touch <span aria-hidden="true">↗</span>
        </a>
      </nav>
      <button
        className={`menu-toggle${open ? ' is-open' : ''}`}
        type="button"
        aria-expanded={open}
        aria-controls="primary-navigation"
        aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
        onClick={() => setOpen((value) => !value)}
      >
        <span />
        <span />
      </button>
    </header>
  )
}
