import { ArrowUp, ArrowUpRight } from 'lucide-react'
import { Mark, github, linkedin } from './Brand'

export default function Footer() {
  return (
    <footer id="contact">
      <div className="wrap">
        <h2>Let’s talk.</h2>
        <div className="actions">
          <a className="pill primary" href={linkedin} target="_blank" rel="noreferrer">
            LinkedIn <ArrowUpRight />
          </a>
          <a className="plain" href={github} target="_blank" rel="noreferrer">
            GitHub <ArrowUpRight size={20} />
          </a>
        </div>
        <div className="end">
          <Mark />
          <small>© {new Date().getFullYear()} Jawagar Vetrivel</small>
          <a className="plain" href="#home">
            Back to top <ArrowUp size={16} />
          </a>
        </div>
      </div>
    </footer>
  )
}
