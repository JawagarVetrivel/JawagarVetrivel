import { useEffect, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { Mark } from './Brand'

const sections = ['Home', 'Work', 'About']
export default function Navbar() {
  const [overSky, setOverSky] = useState(true)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('home')
  useEffect(() => {
    const elements = [...sections, 'Contact'].map((name) =>
      document.getElementById(name.toLowerCase())!,
    )
    const check = () => {
      setOverSky(scrollY < 24)
      const current = elements
        .filter((el) => el.getBoundingClientRect().top <= innerHeight * 0.35)
        .pop()
      const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 2
      setActive(end ? 'contact' : (current?.id ?? 'home'))
    }
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        document.getElementById('toggle')?.focus()
      }
    }
    check()
    window.addEventListener('scroll', check, { passive: true })
    if (open) window.addEventListener('keydown', close)
    return () => {
      window.removeEventListener('scroll', check)
      window.removeEventListener('keydown', close)
    }
  }, [open])
  return (
    <header
      className={`page-header${overSky && !open ? ' clear' : ''}`}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
    >
      <div
        className="wrap header-inner"
        onClick={(e) => {
          if ((e.target as Element).closest('a')) setOpen(false)
        }}
      >
        <Mark />
        <button
          className="menu"
          id="toggle"
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          aria-expanded={open}
          aria-controls="navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav id="navigation" className={open ? 'open' : ''} aria-label="Main">
          {sections.map((name) => (
            <a
              key={name}
              aria-current={active === name.toLowerCase() ? 'location' : undefined}
              href={'#' + name.toLowerCase()}
            >
              {name === 'Work' ? 'Projects' : name}
            </a>
          ))}
        </nav>
        <a className="pill talk" href="#contact">
          Get in touch <ArrowUpRight size={18} />
        </a>
      </div>
    </header>
  )
}
