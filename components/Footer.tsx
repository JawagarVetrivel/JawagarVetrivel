import { ArrowUp, ArrowUpRight } from 'lucide-react'
import { Mark, github, linkedin, Asterisk } from './Brand'

export default function Footer() {
  return (
    <footer id="contact">
      <div className="wrap">
        <div className="eyebrow">
          <Asterisk />
          Contact
          <Asterisk />
        </div>
        <h2>
          Let’s <em>connect.</em>
        </h2>
        <div className="actions">
          <a className="pill primary" href={linkedin} target="_blank" rel="noreferrer">
            LinkedIn <ArrowUpRight size={19} />
          </a>
          <a className="plain" href={github} target="_blank" rel="noreferrer">
            GitHub <ArrowUpRight size={19} />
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
