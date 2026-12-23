import { useState, useEffect } from 'react'
import { ArrowDown, Globe } from 'lucide-react'
import { Github, Linkedin, github, linkedin, Asterisk } from './Brand'
import Sculpture from './Sculpture'

const clock = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  timeZone: 'Asia/Kolkata',
})
function Time() {
  const [time, setTime] = useState(() => clock.format())
  useEffect(() => {
    const id = setInterval(() => setTime(clock.format()), 1000)
    return () => clearInterval(id)
  }, [])
  return <time>{time} IST</time>
}

export default function Hero() {
  return (
    <section className="hero wrap" aria-labelledby="title">
      <div className="intro">
        <div className="eyebrow">
          <Asterisk />
          Full-stack developer
        </div>
        <h1 id="title">
          Jawagar
          <br />
          Vetrivel<span>.</span>
        </h1>
        <p>
          I’m a third-year B.Tech student building web apps from the first sketch to the final
          deployment.
        </p>
        <div className="actions">
          <a href="#work" className="pill primary">
            View my work <ArrowDown size={20} />
          </a>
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
      </div>
      <Sculpture />
      <div className="baseline mono">
        <span className="location">
          <Globe size={18} strokeWidth={1.5} />
          Chennai, IN <i /> <Time />
        </span>
        <a href="#work">
          Scroll to explore <ArrowDown size={17} />
        </a>
      </div>
    </section>
  )
}
