import vertexSource from './glass.vert?raw'
import fragmentSource from './glass.frag?raw'

const glassMotion = 0.85

type Frame = {
  x: number
  y: number
  energy: number
  phase: number
  compact: boolean
  cursor: number
}

function createRenderer(canvas: HTMLCanvasElement, image: HTMLImageElement) {
  const gl = canvas.getContext('webgl2', { alpha: true, depth: false, antialias: true })
  if (!gl) return null
  const program = gl.createProgram()
  if (!program) return null
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertexSource],
    [gl.FRAGMENT_SHADER, fragmentSource],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('Glass material unavailable', gl.getProgramInfoLog(program))
    gl.deleteProgram(program)
    return null
  }
  gl.useProgram(program)
  const map = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, map)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  const uniform = (name: string) => gl.getUniformLocation(program, name)
  const motion = uniform('motion'),
    ripple = uniform('ripple'),
    portrait = uniform('photo')
  const compact = uniform('compact'),
    flutes = uniform('flutes')
  let uploaded = false
  return {
    draw(frame: Frame, bounds: DOMRect, rect: DOMRect) {
      if (!uploaded && image.naturalWidth) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
        gl.generateMipmap(gl.TEXTURE_2D)
        uploaded = true
      }
      if (!uploaded) return
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform4f(
        portrait,
        (rect.left - bounds.left) / bounds.width,
        (bounds.bottom - rect.bottom) / bounds.height,
        rect.width / bounds.width,
        rect.height / bounds.height,
      )
      // Soften the displacement while keeping the ripple aligned with the cursor.
      gl.uniform2f(motion, frame.x * glassMotion, frame.y * glassMotion)
      gl.uniform3f(ripple, frame.cursor, frame.energy * glassMotion, frame.phase)
      gl.uniform1f(compact, +frame.compact)
      gl.uniform1f(flutes, frame.compact ? 27 : 47)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 514)
    },
    release() {
      gl.deleteTexture(map)
      gl.deleteProgram(program)
    },
  }
}

export function mountGlass(stage: HTMLElement, photo: HTMLImageElement, canvas: HTMLCanvasElement) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const state: Frame = { x: 0, y: 0, energy: 0, phase: 0, compact: false, cursor: 0.6 }
  let renderer = createRenderer(canvas, photo)
  let targetX = 0,
    targetY = 0,
    last = 0,
    request = 0
  let visible = true

  const animate = () => {
    if (!request && visible) request = requestAnimationFrame(draw)
  }

  function draw(now: number) {
    request = 0
    const seconds = Math.min(0.05, (now - last) / 1000)
    last = now
    const easing = 1 - Math.exp(-seconds * 9)
    state.x += (targetX - state.x) * easing
    state.y += (targetY - state.y) * easing
    const offset = Math.hypot(targetX - state.x, targetY - state.y)
    state.energy = Math.min(1, state.energy * Math.exp(-seconds * 3.1) + offset * seconds * 9)
    state.phase = (state.phase + seconds * 5.8) % (2 * Math.PI)

    state.cursor = state.compact ? 0.5 + 0.5 * state.x : (0.1 + 0.5 * state.x) / 0.6
    stage.style.setProperty('--dx', state.x.toFixed(4))
    stage.style.setProperty('--dy', state.y.toFixed(4))
    if (renderer) {
      renderer.draw(state, canvas.getBoundingClientRect(), photo.getBoundingClientRect())
    }
    if (offset > 0.001 || state.energy > 0.002) animate()
  }
  function resize() {
    // The mobile material spans the stage. Let CSS own the breakpoint.
    state.compact = canvas.clientWidth >= stage.clientWidth - 1
    const ratio = Math.min(devicePixelRatio, 2, 1650 / canvas.clientWidth)
    canvas.width = Math.round(canvas.clientWidth * ratio)
    canvas.height = Math.round(canvas.clientHeight * ratio)
    animate()
  }
  function move(e: PointerEvent) {
    if (reduce.matches) return
    const box = stage.getBoundingClientRect()
    targetX = 2 * ((e.clientX - box.left) / box.width) - 1
    targetY = Math.min(1, 2 * ((e.clientY - box.top) / box.height) - 1)
    animate()
  }
  function reset() {
    targetX = targetY = 0
    if (reduce.matches) state.x = state.y = state.energy = 0
    animate()
  }
  function updateFallback() {
    canvas.parentElement!.classList.toggle('fallback', !renderer)
  }
  function loss(e: Event) {
    e.preventDefault()
    renderer = null
    updateFallback()
  }
  function restore() {
    renderer = createRenderer(canvas, photo)
    updateFallback()
    resize()
  }
  const observer = new ResizeObserver(resize)
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) animate()
  })
  const region = stage.parentElement!
  observer.observe(stage)
  observer.observe(canvas)
  visibility.observe(stage)
  region.addEventListener('pointermove', move)
  region.addEventListener('pointerdown', move)
  region.addEventListener('pointerleave', reset)
  region.addEventListener('pointercancel', reset)
  photo.addEventListener('load', animate)
  canvas.addEventListener('webglcontextlost', loss)
  canvas.addEventListener('webglcontextrestored', restore)
  reduce.addEventListener('change', reset)
  updateFallback()
  resize()
  return () => {
    cancelAnimationFrame(request)
    observer.disconnect()
    visibility.disconnect()
    region.removeEventListener('pointermove', move)
    region.removeEventListener('pointerdown', move)
    region.removeEventListener('pointerleave', reset)
    region.removeEventListener('pointercancel', reset)
    photo.removeEventListener('load', animate)
    canvas.removeEventListener('webglcontextlost', loss)
    canvas.removeEventListener('webglcontextrestored', restore)
    reduce.removeEventListener('change', reset)
    renderer?.release()
  }
}
