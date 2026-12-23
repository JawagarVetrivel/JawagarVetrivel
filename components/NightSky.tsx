import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Pause, Play } from 'lucide-react'
import { animateSky } from './stars'

export default function NightSky() {
  const sky = useRef<HTMLDivElement>(null)
  const stars = useRef<HTMLCanvasElement>(null)
  const cursor = useRef<HTMLCanvasElement>(null)
  const scene = useRef<ReturnType<typeof animateSky>>(undefined)
  const [reduce, setReduce] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [paused, setPaused] = useState(false)
  const [supported, setSupported] = useState(false)

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const update = (e: MediaQueryListEvent) => setReduce(e.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    scene.current = animateSky(sky.current!, stars.current!, cursor.current!)
    setSupported(!!scene.current)
    return () => scene.current?.dispose()
  }, [])

  useEffect(() => {
    scene.current?.setStill(paused || reduce)
  }, [paused, reduce])

  return (
    <>
      <div className="art" ref={sky}>
        <div className="sky" />
        <div className="light" />
        <div className="portrait">
          <img
            width="1056"
            height="1462"
            fetchPriority="high"
            className="poster"
            src="/jawagar.webp"
            alt="Jawagar Vetrivel wearing glasses and a blue-violet striped sweater"
          />
        </div>
        <div className="dusk" />
        <canvas ref={stars} aria-hidden="true" />
      </div>
      {createPortal(<canvas ref={cursor} className="comet" aria-hidden="true" />, document.body)}
      {supported && !reduce && (
        <button
          className="motion"
          aria-label={paused ? 'Play animation' : 'Pause animation'}
          onClick={() => setPaused(!paused)}
        >
          <span>
            {paused ? (
              <Play size={13} fill="currentColor" />
            ) : (
              <Pause size={13} fill="currentColor" />
            )}
          </span>
          Motion {paused ? 'off' : 'on'}
        </button>
      )}
    </>
  )
}
