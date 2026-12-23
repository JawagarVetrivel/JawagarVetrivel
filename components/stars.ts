// A perspective star field and a tilted belt of particles around the portrait.
// The cursor uses a separate canvas so it can cross the entire page.
export function animateSky(
  stage: HTMLElement,
  stars: HTMLCanvasElement,
  cursor: HTMLCanvasElement,
) {
  const sky = stars.getContext('2d')
  const trail = cursor.getContext('2d')
  if (!sky || !trail) return
  const tau = Math.PI * 2
  let seed = 32
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const field = Array.from({ length: 420 }, () => ({
    x: rand() - 0.5,
    y: rand() - 0.5,
    z: 0.6 + 2.4 * rand(),
    radius: 0.25 + rand() ** 4 * 1.4,
    phase: tau * rand(),
  }))
  const belt = Array.from({ length: 950 }, () => ({
    angle: rand() * tau,
    offset: (rand() - 0.5) * (0.015 + 0.11 * rand() ** 3),
    speed: 0.08 + 0.06 * rand(),
    size: 0.28 + rand() ** 4 * 1.25,
    brightness: rand(),
  }))
  let still = true
  let w = 0,
    h = 0,
    time = 0,
    frame = 0,
    last = 0,
    visible = true
  let targetX = 0,
    targetY = 0,
    vx = 0,
    vy = 0
  let pointerX = -1,
    pointerY = -1,
    followX = 0,
    followY = 0,
    hover = false,
    ring = 15,
    dirty = false
  const dust: { x: number; y: number; dx: number; dy: number; life: number; size: number }[] = []
  const points: { x: number; y: number; life: number }[] = []
  const flare = new Path2D('M0 -1 Q.08 -.08 .8 0 Q.08 .08 0 1 Q-.08 .08 -.8 0 Q-.08 -.08 0 -1')
  function sparkle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(r, r)
    ctx.fill(flare)
    ctx.restore()
  }
  function drawSky(c: CanvasRenderingContext2D) {
    c.clearRect(0, 0, w, h)
    const scale = Math.min(1, w / 800)
    stage.style.setProperty('--pan-x', -vx * 17 * scale + 'px')
    stage.style.setProperty('--pan-y', -vy * 12 * scale + 'px')
    stage.style.setProperty('--light-x', 50 + 30 * vx + '%')
    stage.style.setProperty('--light-y', 50 + 35 * vy + '%')
    c.fillStyle = '#fdf2ff'
    // Points at different depths respond differently to the moving camera.
    for (const p of field) {
      const z = p.z
      const x = (p.x + 0.5) * w - (vx * 45 + Math.sin(time * 0.18 + p.phase) * 8) / z
      const y = (p.y + 0.5) * h - (vy * 35 + Math.cos(time * 0.15 + p.phase) * 7) / z
      const b = 0.54 + 0.39 * Math.sin(time * 1.1 + p.phase)
      c.globalAlpha = b * 0.75
      const size = p.radius / z
      if (size > 1.55) sparkle(c, x, y, size * 2.4)
      else c.fillRect(x, y, size, size)
    }
    const mobile = w <= 740
    const cx = w * 0.5 + vx * 10
    const cy = h * (mobile ? 0.445 : 0.553) + vy * 8
    const radius = Math.min(w * (mobile ? 0.6 : 0.33), h * 0.59)
    const tilt = -0.14 + vx * 0.095
    const pitch = 0.235 + vy * 0.066 + 0.014 * Math.sin(time * 0.44)
    const cosine = Math.cos(tilt),
      sine = Math.sin(tilt)
    // Orbit the particles in 3D and project them into the viewport. Hide
    // the far arc behind the portrait so the orbit wraps around the subject.
    c.fillStyle = '#eedaff'
    for (const p of belt) {
      const a = p.angle + time * p.speed
      const z = Math.sin(a)
      const perspective = 1 / (1 - z * 0.19)
      const x = radius * Math.cos(a) * perspective * (1 + p.offset)
      const y = radius * (pitch * z + p.offset) * perspective
      if (z < 0 && Math.abs(x) < radius * 0.75) continue
      const px = cx + x * cosine - y * sine
      const py = cy + x * sine + y * cosine
      const size = p.size * perspective * 1.13
      c.globalAlpha = 0.16 + 0.8 * p.brightness
      if (p.brightness > 0.975 && size > 0.9) sparkle(c, px, py, 3.5 * size)
      else c.fillRect(px, py, size, size)
    }
    c.globalAlpha = 1
    // Occasional meteors travel diagonally across the sky.
    for (let i = 0; i < 2; i++) {
      const t = (time + i * 5.3 + 0.85) % 10
      if (t > 2.2) continue
      const x = w * (i ? 0.97 : 0.32) - t * w * 0.13 - vx * 18
      const y = h * (i ? 0.14 : 0.11) + t * h * 0.117 - vy * 18
      const glow = c.createLinearGradient(x, y, x + w * 0.124, y - h * 0.112)
      glow.addColorStop(0, '#fff')
      glow.addColorStop(0.1, '#e1b2ffac')
      glow.addColorStop(1, '#d89ffa00')
      c.globalAlpha = Math.sin((t / 2.2) * Math.PI)
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x + w * 0.124, y - h * 0.112)
      c.lineWidth = 1.25
      c.strokeStyle = glow
      c.stroke()
      sparkle(c, x, y, 4)
    }
    c.globalAlpha = 1
  }

  function move(event: PointerEvent) {
    if (still) return
    const x = event.clientX,
      y = event.clientY
    targetX = (x / innerWidth) * 2 - 1
    targetY = (y / innerHeight) * 2 - 1
    if (event.pointerType === 'touch') return
    hover = !!(event.target as Element)?.closest('a,button')
    if (pointerX < 0) {
      followX = x
      followY = y
    }
    const distance = Math.hypot(x - pointerX, y - pointerY)
    pointerX = x
    pointerY = y
    if (distance > 1) {
      points.push({ x, y, life: 1 })
      if (points.length > 24) points.shift()
      emit(x, y, Math.min(4, Math.ceil(distance / 8)), 0.7)
    }
    start()
  }
  function emit(x: number, y: number, count: number, power: number) {
    for (let i = 0; i < count; i++) {
      const a = rand() * tau,
        speed = (22 + rand() * 76) * power
      dust.push({
        x,
        y,
        dx: Math.cos(a) * speed,
        dy: Math.sin(a) * speed,
        life: 1,
        size: 1.5 + rand() * 5.8,
      })
    }
    if (dust.length > 130) dust.splice(0, dust.length - 130)
  }
  function burst(e: PointerEvent) {
    if (still) return
    if (e.pointerType === 'touch') {
      targetX = (e.clientX / innerWidth) * 2 - 1
      targetY = (e.clientY / innerHeight) * 2 - 1
    }
    emit(e.clientX, e.clientY, 28, 2.25)
    start()
  }
  function leave() {
    pointerX = -1
    targetX = targetY = 0
    start()
  }
  function drawCursor(c: CanvasRenderingContext2D, dt: number) {
    if (dirty) c.clearRect(0, 0, innerWidth, innerHeight)
    dirty = pointerX >= 0 || !!dust.length || !!points.length
    if (!dirty) return
    c.globalCompositeOperation = 'lighter'
    c.fillStyle = '#d3a5ff'
    for (let i = dust.length - 1; i >= 0; i--) {
      const p = dust[i]
      p.life -= dt * 1.75
      if (p.life <= 0) {
        dust.splice(i, 1)
        continue
      }
      p.x += p.dx * dt
      p.y += p.dy * dt
      p.dy += 25 * dt
      c.globalAlpha = p.life * 0.96
      sparkle(c, p.x, p.y, p.size * p.life)
    }
    c.strokeStyle = '#edcdff'
    for (let i = points.length - 1; i >= 0; i--) {
      const p = points[i]
      p.life -= dt * 4.4
      if (p.life <= 0) {
        points.splice(i, 1)
        continue
      }
      if (i === 0) continue
      c.beginPath()
      c.moveTo(points[i - 1].x, points[i - 1].y)
      c.lineTo(p.x, p.y)
      c.globalAlpha = 0.6 * p.life
      c.lineWidth = 2.3 * p.life
      c.stroke()
    }
    if (pointerX < 0) return
    followX += (pointerX - followX) * (1 - Math.exp(-dt * 15))
    followY += (pointerY - followY) * (1 - Math.exp(-dt * 15))
    ring += ((hover ? 26 : 14) - ring) * (1 - Math.exp(-dt * 13))
    c.globalAlpha = hover ? 0.62 : 0.92
    c.lineWidth = 1
    c.beginPath()
    c.arc(followX, followY, ring, 0, tau)
    c.stroke()
    c.globalCompositeOperation = 'source-over'
    c.globalAlpha = 0.68
    const halo = c.createRadialGradient(followX, followY, 0, followX, followY, 86)
    halo.addColorStop(0, '#ddacff4a')
    halo.addColorStop(1, '#bb66ff00')
    c.fillStyle = halo
    c.fillRect(followX - 86, followY - 86, 172, 172)
  }
  function tick(now: number) {
    frame = 0
    if (document.hidden) return
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    vx += (targetX - vx) * (1 - Math.exp(-dt * 4.5))
    vy += (targetY - vy) * (1 - Math.exp(-dt * 4.5))
    if (visible) {
      time += dt
      drawSky(sky!)
    }
    drawCursor(trail!, dt)
    const following =
      pointerX >= 0 &&
      (Math.abs(followX - pointerX) + Math.abs(followY - pointerY) > 0.3 ||
        Math.abs(ring - (hover ? 26 : 14)) > 0.1)
    if (visible || dust.length || points.length || following || (dirty && pointerX < 0)) start()
  }
  function start() {
    if (!still && !frame && !document.hidden) frame = requestAnimationFrame(tick)
  }
  function resize() {
    w = stage.clientWidth
    h = stage.clientHeight
    const ratio = Math.min(devicePixelRatio, 1.75)
    stars.width = w * ratio
    stars.height = h * ratio
    sky!.setTransform(ratio, 0, 0, ratio, 0, 0)
    cursor.width = innerWidth * ratio
    cursor.height = innerHeight * ratio
    trail!.setTransform(ratio, 0, 0, ratio, 0, 0)
    drawSky(sky!)
  }
  resize()
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    start()
  })
  view.observe(stage)
  window.addEventListener('resize', resize)
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerdown', burst)
  document.addEventListener('pointerleave', leave)
  document.addEventListener('visibilitychange', start)
  return {
    setStill(value: boolean) {
      still = value
      if (!value) {
        start()
        return
      }
      cancelAnimationFrame(frame)
      frame = 0
      dust.length = points.length = 0
      pointerX = -1
      trail.clearRect(0, 0, innerWidth, innerHeight)
    },
    dispose() {
      view.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', burst)
      document.removeEventListener('pointerleave', leave)
      document.removeEventListener('visibilitychange', start)
    },
  }
}
