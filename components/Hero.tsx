import { useEffect, useRef } from 'react'
import { ArrowDownRight } from 'lucide-react'
import Nameplate from './Nameplate'
import { mountGlass } from './glass'

// Both portrait layers use the same framing. The alternative is the unretouched photo.
const useOriginal = new URLSearchParams(location.search).get('portrait') === 'original'

export default function Hero() {
  const stage = useRef<HTMLDivElement>(null)
  const portrait = useRef<HTMLImageElement>(null)
  const wave = useRef<HTMLCanvasElement>(null)

  useEffect(() => mountGlass(stage.current!, portrait.current!, wave.current!), [])

  return (
    <section className="hero" aria-labelledby="title">
      <div className="studio" ref={stage}>
        <Nameplate />
        <img
          className="portrait"
          alt="Jawagar in his striped blue sweater"
          src={useOriginal ? '/original.webp' : '/jawagar.webp'}
          ref={portrait}
          fetchPriority="high"
        />
        <div className="glass">
          <canvas ref={wave} aria-hidden="true" />
        </div>
      </div>
      <div className="intro">
        <h2>Full-stack developer</h2>
        <p>I’m a third-year B.Tech student in Chennai who loves exploring what the web can do.</p>
        <a href="#work" className="pill primary">
          View projects <ArrowDownRight />
        </a>
      </div>
    </section>
  )
}
