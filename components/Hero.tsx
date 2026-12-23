import { ArrowDown } from 'lucide-react'
import { Github, Linkedin, github, linkedin, Asterisk } from './Brand'
import NightSky from './NightSky'

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="title">
      <NightSky />
      <div className="intro">
        <div className="role eyebrow">
          <Asterisk /> Full-stack developer <Asterisk />
        </div>
        <h1 id="title">
          <span>Jawagar</span> <em>Vetrivel</em>
        </h1>
        <div className="invite">
          <p>
            I’m pursuing my B.Tech in Chennai, India, and I love bringing the web to life with code.
          </p>
          <a href="#work" className="pill primary">
            Explore projects <ArrowDown size={18} />
          </a>
        </div>
      </div>
      <div className="socials">
        <a
          className="round"
          href={github}
          aria-label="GitHub profile"
          target="_blank"
          rel="noreferrer"
        >
          <Github />
        </a>
        <a
          className="round"
          href={linkedin}
          aria-label="LinkedIn profile"
          target="_blank"
          rel="noreferrer"
        >
          <Linkedin />
        </a>
      </div>
    </section>
  )
}
