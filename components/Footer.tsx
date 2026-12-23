import { ArrowUp, ArrowUpRight } from 'lucide-react'
import { Mark, github, linkedin, Asterisk } from './Brand'

export default function Footer() {
  return (
    <footer id="contact">
      <div className="wrap">
        <div className="eyebrow">
          <Asterisk />
          03 / Contact
        </div>
        <h2>Let’s talk.</h2>
        <div className="actions">
          <a className="pill" href={linkedin} target="_blank" rel="noreferrer">
            Connect on LinkedIn <ArrowUpRight size={20} />
          </a>
          <a className="plain" href={github} target="_blank" rel="noreferrer">
            GitHub <ArrowUpRight size={18} />
          </a>
        </div>
        <div className="end">
          <Mark />
          <small>© {new Date().getFullYear()} Jawagar Vetrivel</small>
          <a className="plain" href="#home">
            Back to top <ArrowUp size={18} />
          </a>
        </div>
      </div>
    </footer>
  )
}
