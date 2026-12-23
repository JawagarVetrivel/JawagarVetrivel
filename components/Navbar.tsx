import { ArrowUpRight } from 'lucide-react'
import { Mark } from './Brand'

export default function Navbar() {
  return (
    <header className="page-header">
      <Mark />
      <nav aria-label="Main">
        <a href="#about">About</a>
        <a href="#work">Projects</a>
      </nav>
      <a className="pill talk" href="#contact">
        Let’s talk <ArrowUpRight />
      </a>
    </header>
  )
}
