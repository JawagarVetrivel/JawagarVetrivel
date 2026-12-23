import { useEffect } from 'react'

function createPart(name: string, settleMs: number, catchUpDistance: number) {
  const element = document.createElement('span')
  element.className = name
  let x = 0
  let y = 0

  function place(nextX: number, nextY: number) {
    x = nextX
    y = nextY
    element.style.translate = `${x}px ${y}px`
  }

  function move(targetX: number, targetY: number, elapsed: number) {
    const dx = x - targetX
    const dy = y - targetY
    const distance = Math.hypot(dx, dy)
    if (distance === 0) return false

    // Exponential damping covers 99% of a small move in settleMs. Larger gaps
    // close faster so the ring stays close during a quick sweep or reversal.
    const decay = Math.pow(0.01, elapsed / settleMs)
    const remaining = decay / (1 + (distance / catchUpDistance) * (1 - decay))
    if (distance * remaining < 0.08) {
      place(targetX, targetY)
      return false
    }
    place(targetX + dx * remaining, targetY + dy * remaining)
    return true
  }

  return { element, place, move }
}

export function useCursorFollower() {
  useEffect(() => {
    const enabled = matchMedia(
      '(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)',
    )
    const follower = document.createElement('div')
    follower.className = 'cursor-follower'
    follower.setAttribute('aria-hidden', 'true')
    const dot = createPart('cursor-dot', 100, 16)
    const ring = createPart('cursor-ring', 400, 96)
    follower.append(ring.element, dot.element)

    let x = 0
    let y = 0
    let frame = 0
    let previous = 0

    function draw(now: number) {
      // Start moving on the first frame even if the pointer event and paint
      // share a timestamp. After that, use the display's actual frame interval.
      const elapsed = previous ? Math.min(50, now - previous) : 1000 / 60
      previous = now
      const dotMoving = dot.move(x, y, elapsed)
      const ringMoving = ring.move(x, y, elapsed)
      frame = dotMoving || ringMoving ? requestAnimationFrame(draw) : 0
    }

    function hide() {
      cancelAnimationFrame(frame)
      frame = 0
      follower.remove()
    }

    function follow(event: PointerEvent) {
      if (!enabled.matches || event.pointerType !== 'mouse') return hide()
      const target = event.target
      if (!(target instanceof Element)) return

      // A native modal is painted above the rest of the document, including fixed elements.
      const layer = target.closest('dialog[open]') ?? document.body
      x = event.clientX
      y = event.clientY
      if (follower.parentElement !== layer) {
        dot.place(x, y)
        ring.place(x, y)
        layer.append(follower)
      } else if (!frame) {
        previous = 0
        frame = requestAnimationFrame(draw)
      }
      follower.classList.toggle('interactive', !!target.closest('a, button'))
      follower.classList.toggle('pressed', !!(event.buttons & 1))
    }

    const controller = new AbortController()
    const options = { passive: true, signal: controller.signal }
    for (const event of ['pointermove', 'pointerover', 'pointerdown', 'pointerup'] as const) {
      window.addEventListener(event, follow, options)
    }
    document.documentElement.addEventListener('pointerleave', hide, options)
    document.addEventListener('visibilitychange', hide, options)
    window.addEventListener('pointercancel', hide, options)
    window.addEventListener('blur', hide, options)
    window.addEventListener('dragstart', hide, options)
    window.addEventListener('keydown', hide, options)
    enabled.addEventListener('change', hide, options)
    return () => {
      controller.abort()
      hide()
    }
  }, [])
}
