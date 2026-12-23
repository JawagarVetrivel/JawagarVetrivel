import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { studio } from './studio'

export default function Sculpture() {
  const ref = useRef<HTMLCanvasElement>(null)
  const [live, setLive] = useState(false)
  const [paused, setPaused] = useState(false)
  const resume = useRef<() => void>(() => {})
  const pause = useRef(false)

  useEffect(() => {
    const canvas = ref.current!
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let reduce = motion.matches
    function changeMotion(event: MediaQueryListEvent) {
      reduce = event.matches
      sync()
    }
    let view: ReturnType<typeof studio> | undefined
    let disposed = false,
      inView = false
    let frame = 0,
      last = 0,
      time = 0,
      x = 0,
      y = 0,
      toX = 0,
      toY = 0
    let spin = 0,
      turn = 0
    function tick(at: number) {
      if (!view || !inView || document.hidden || reduce || pause.current) return
      frame = requestAnimationFrame(tick)
      if (at - last < 1000 / 42) return
      const dt = Math.min((at - last) / 1000, 0.05)
      time += dt
      last = at
      x += (toX - x) * dt * 4
      y += (toY - y) * dt * 4
      spin += (turn - spin) * dt * 3
      view.render(time, x, y, spin)
    }
    function sync() {
      cancelAnimationFrame(frame)
      setLive(!!view && !reduce)
      if (!reduce && !view) load()
      else frame = requestAnimationFrame(tick)
    }
    resume.current = sync
    function resize() {
      const size = Math.max(
        1,
        Math.min(1650, Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio))),
      )
      if (canvas.width === size) return
      canvas.width = canvas.height = size
      view?.render(time, x, y, spin)
    }
    let loading = false
    async function load() {
      if (loading || disposed) return
      loading = true
      try {
        const gl = canvas.getContext('webgl2', {
          alpha: true,
          antialias: true,
          powerPreference: 'low-power',
        })
        if (!gl) return
        const image = new Image()
        image.src = '/jawagar.webp'
        await image.decode()
        if (disposed || gl.isContextLost()) return
        view = studio(gl, image)
        resize()
        view.render(time, x, y, spin)
        sync()
      } catch (error) {
        console.warn('Using the static portrait.', error)
      } finally {
        loading = false
      }
    }
    function aim(event: PointerEvent) {
      if (event.pointerType === 'touch') return
      toX = (event.clientX / window.innerWidth) * 2 - 1
      toY = 1 - (event.clientY / window.innerHeight) * 2
    }
    function rotate() {
      turn += Math.PI
    }
    function lost(e: Event) {
      e.preventDefault()
      cancelAnimationFrame(frame)
      view = undefined
      setLive(false)
    }
    const visibility = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      sync()
    })
    const sizes = new ResizeObserver(resize)
    visibility.observe(canvas)
    sizes.observe(canvas)
    window.addEventListener('pointermove', aim)
    canvas.addEventListener('click', rotate)
    canvas.addEventListener('webglcontextlost', lost)
    canvas.addEventListener('webglcontextrestored', sync)
    motion.addEventListener('change', changeMotion)
    document.addEventListener('visibilitychange', sync)
    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      view?.dispose()
      visibility.disconnect()
      sizes.disconnect()
      window.removeEventListener('pointermove', aim)
      canvas.removeEventListener('click', rotate)
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('webglcontextrestored', sync)
      motion.removeEventListener('change', changeMotion)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  return (
    <figure className="art">
      <svg className="trajectory" viewBox="0 0 600 600" fill="none" aria-hidden="true">
        <ellipse
          cx="298"
          cy="302"
          rx="310"
          ry="181"
          transform="rotate(33 298 302)"
          stroke="currentColor"
          strokeWidth=".8"
        />
        <circle cx="38" cy="133.17" r="4.2" fill="currentColor" />
        <circle cx="490" cy="519.7" r="4.2" fill="currentColor" />
      </svg>
      <span className="art-shadow" />
      <img
        className="poster"
        src="/sculpture.webp"
        fetchPriority="high"
        alt="Jawagar Vetrivel, framed by a sculpted blue ring"
        width="1400"
        height="1400"
        style={{ opacity: live ? 0 : 1 }}
      />
      <canvas ref={ref} aria-hidden="true" style={{ opacity: live ? 1 : 0 }} />
      {live && (
        <button
          className="motion"
          aria-label={paused ? 'Play animation' : 'Pause animation'}
          title={paused ? 'Play animation' : 'Pause animation'}
          onClick={() => {
            pause.current = !pause.current
            setPaused(pause.current)
            resume.current()
          }}
        >
          {paused ? (
            <Play size={13} fill="currentColor" />
          ) : (
            <Pause size={13} fill="currentColor" />
          )}
        </button>
      )}
    </figure>
  )
}
