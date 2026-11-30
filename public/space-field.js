(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  canvas.id = 'space-field'
  canvas.setAttribute('aria-hidden', 'true')
  document.body.prepend(canvas)

  const tones = [
    [255, 255, 255],
    [196, 181, 253],
    [240, 171, 252],
    [139, 92, 246]
  ]

  let width = 0
  let height = 0
  let dpr = 1
  let stars = []
  let particles = []
  let frame = null
  const pointer = {
    x: window.innerWidth * 0.52,
    y: window.innerHeight * 0.42,
    tx: window.innerWidth * 0.52,
    ty: window.innerHeight * 0.42
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    width = window.innerWidth
    height = window.innerHeight
    canvas.width = Math.floor(width * dpr)
    canvas.height = Math.floor(height * dpr)
    canvas.style.width = width + 'px'
    canvas.style.height = height + 'px'
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    makeStars()
    draw(0)
  }

  function makeStars() {
    const count = Math.max(90, Math.min(210, Math.floor((width * height) / 8500)))
    stars = Array.from({ length: count }, () => {
      const depth = 0.25 + Math.random() * 0.75
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        z: depth,
        r: 0.45 + depth * 1.35 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        speed: 0.35 + Math.random() * 0.85,
        drift: (Math.random() - 0.5) * 0.018,
        tone: tones[Math.floor(Math.random() * tones.length)],
        cross: Math.random() > 0.86
      }
    })
  }

  function attract(x, y, z) {
    const dx = pointer.x - x
    const dy = pointer.y - y
    const distance = Math.hypot(dx, dy)
    const radius = 190 + z * 80
    if (!distance || distance > radius) return [0, 0]
    const force = (1 - distance / radius) * 18 * z
    return [(dx / distance) * force, (dy / distance) * force]
  }

  function drawStar(star, time) {
    const parallaxX = (pointer.x - width / 2) * star.z * 0.018
    const parallaxY = (pointer.y - height / 2) * star.z * 0.014
    const drift = reduceMotion ? 0 : time * star.drift
    let x = star.x + parallaxX + drift
    let y = star.y + parallaxY

    if (!reduceMotion) {
      const [pullX, pullY] = attract(x, y, star.z)
      x += pullX
      y += pullY
    }

    if (x < -20) x += width + 40
    if (x > width + 20) x -= width + 40

    const shimmer = reduceMotion ? 0.72 : 0.48 + Math.sin(time * 0.001 * star.speed + star.phase) * 0.24 + star.z * 0.24
    const [red, green, blue] = star.tone
    ctx.fillStyle = `rgba(${red}, ${green}, ${blue}, ${Math.max(0.16, shimmer)})`

    if (star.cross) {
      const size = star.r * 3.1
      ctx.fillRect(x - size / 2, y - 0.45, size, 0.9)
      ctx.fillRect(x - 0.45, y - size / 2, 0.9, size)
    } else {
      ctx.beginPath()
      ctx.arc(x, y, star.r, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  function drawParticles() {
    particles = particles.filter((particle) => particle.life > 0)
    particles.forEach((particle) => {
      particle.x += particle.vx
      particle.y += particle.vy
      particle.vx *= 0.985
      particle.vy *= 0.985
      particle.vy += 0.008
      particle.life -= 1

      const alpha = Math.max(0, particle.life / particle.maxLife)
      ctx.strokeStyle = `rgba(${particle.color}, ${alpha * 0.82})`
      ctx.lineWidth = particle.size
      ctx.beginPath()
      ctx.moveTo(particle.x, particle.y)
      ctx.lineTo(particle.x - particle.vx * 5, particle.y - particle.vy * 5)
      ctx.stroke()
    })
  }

  function draw(time) {
    ctx.clearRect(0, 0, width, height)
    pointer.x += (pointer.tx - pointer.x) * 0.08
    pointer.y += (pointer.ty - pointer.y) * 0.08

    ctx.globalCompositeOperation = 'lighter'
    stars.forEach((star) => drawStar(star, time))
    drawParticles()
    ctx.globalCompositeOperation = 'source-over'
  }

  function tick(time) {
    draw(time)
    frame = requestAnimationFrame(tick)
  }

  window.addEventListener('pointermove', (event) => {
    pointer.tx = event.clientX
    pointer.ty = event.clientY
  }, { passive: true })

  window.addEventListener('resize', resize)

  document.addEventListener('visibilitychange', () => {
    if (reduceMotion) return
    if (document.hidden && frame) cancelAnimationFrame(frame)
    if (!document.hidden) frame = requestAnimationFrame(tick)
  })

  window.spaceBurst = (x, y, color = '196, 181, 253') => {
    if (reduceMotion) return
    for (let index = 0; index < 24; index += 1) {
      const angle = (Math.PI * 2 * index) / 24 + Math.random() * 0.2
      const velocity = 1.6 + Math.random() * 3.2
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity,
        size: 0.8 + Math.random() * 1.5,
        life: 34 + Math.random() * 24,
        maxLife: 58,
        color
      })
    }
  }

  resize()
  if (!reduceMotion) frame = requestAnimationFrame(tick)
})()
