import { useEffect } from 'react'

export function useCursorFollower() {
  useEffect(() => {
    const enabled = matchMedia(
      '(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)',
    )
    const follower = document.createElement('div')
    follower.className = 'cursor-follower'
    follower.setAttribute('aria-hidden', 'true')
    const hide = () => follower.remove()

    function follow(event: PointerEvent) {
      if (!enabled.matches || event.pointerType !== 'mouse') return hide()
      const target = event.target
      if (!(target instanceof Element)) return

      // A native modal is painted above the rest of the document, including fixed elements.
      const layer = target.closest('dialog[open]') ?? document.body
      if (follower.parentElement !== layer) layer.append(follower)
      follower.style.setProperty('--x', event.clientX + 'px')
      follower.style.setProperty('--y', event.clientY + 'px')
      follower.classList.toggle('interactive', !!target.closest('a, button'))
      follower.classList.toggle('pressed', !!(event.buttons & 1))
    }

    const controller = new AbortController()
    const options = { passive: true, signal: controller.signal }
    for (const event of ['pointermove', 'pointerover', 'pointerdown', 'pointerup'] as const) {
      window.addEventListener(event, follow, options)
    }
    document.documentElement.addEventListener('pointerleave', hide, options)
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
