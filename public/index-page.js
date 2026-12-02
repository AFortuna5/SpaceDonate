(() => {
  const notice = document.getElementById('authNotice')
  const scene = document.getElementById('orbitalScene')
  const sceneDepth = document.getElementById('sceneDepth')
  const simulateButton = document.getElementById('simulateDonate')
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (scene && sceneDepth && !reduceMotion) {
    let targetX = 0
    let targetY = 0
    let currentX = 0
    let currentY = 0

    window.addEventListener('pointermove', (event) => {
      targetX = (event.clientX / window.innerWidth - 0.5) * 8
      targetY = (event.clientY / window.innerHeight - 0.5) * -7
    }, { passive: true })

    const tiltScene = () => {
      currentX += (targetX - currentX) * 0.07
      currentY += (targetY - currentY) * 0.07
      sceneDepth.style.setProperty('--scene-ry', currentX.toFixed(3) + 'deg')
      sceneDepth.style.setProperty('--scene-rx', currentY.toFixed(3) + 'deg')
      requestAnimationFrame(tiltScene)
    }
    requestAnimationFrame(tiltScene)
  }

  const demoDonations = [
    ['NinjaDoChat', 'R$ 10 entrou em órbita'],
    ['LuaNoAlt', 'R$ 25 abriu uma nova rota'],
    ['ClipadoBR', 'R$ 50 passou pelo horizonte']
  ]
  let demoIndex = 0
  let activeDemo = null

  simulateButton?.addEventListener('click', () => {
    if (!scene) return
    activeDemo?.remove()

    const [name, text] = demoDonations[demoIndex % demoDonations.length]
    demoIndex += 1

    const alert = document.createElement('div')
    alert.className = 'demo-alert'
    alert.innerHTML = `<strong>${name}</strong><span>${text}</span>`
    scene.appendChild(alert)
    activeDemo = alert

    requestAnimationFrame(() => requestAnimationFrame(() => {
      alert.classList.add('visible')
      const rect = scene.getBoundingClientRect()
      window.spaceBurst?.(rect.left + rect.width / 2, rect.top + rect.height / 2, '240, 171, 252')
    }))

    window.setTimeout(() => alert.classList.add('departing'), 2300)
    window.setTimeout(() => {
      if (activeDemo === alert) activeDemo = null
      alert.remove()
    }, 3350)
  })

  async function loadAuthStatus() {
    try {
      const res = await fetch('/api/auth/me')
      if (!res.ok) return
      const { user } = await res.json()
      if (!user) return

      if (notice) notice.textContent = 'Você está logado como ' + user.creatorName + '.'
      const navActions = document.querySelector('.nav-actions')
      navActions.textContent = ''

      const panelLink = document.createElement('a')
      panelLink.className = 'btn ghost'
      panelLink.href = '/dashboard'
      panelLink.target = '_top'
      panelLink.textContent = 'Painel'

      const logoutButton = document.createElement('button')
      logoutButton.className = 'btn primary'
      logoutButton.type = 'button'
      logoutButton.textContent = 'Sair'
      logoutButton.addEventListener('click', async () => {
        await fetch('/api/auth/logout', { method: 'POST' })
        window.location.reload()
      })

      navActions.append(panelLink, logoutButton)
    } catch {
    }
  }

  const params = new URLSearchParams(location.search)
  if (params.get('connected') && notice) {
    const platform = params.get('connected') === 'youtube' ? 'YouTube' : 'Twitch'
    notice.textContent = platform + ' conectado com sucesso.'
    history.replaceState(null, '', location.pathname + location.hash)
  } else if (params.get('auth') === 'login_required') {
    window.location.href = '/login'
  } else if (params.get('oauth_error') && notice) {
    notice.textContent = params.get('oauth_error')
    history.replaceState(null, '', location.pathname + location.hash)
  }

  loadAuthStatus()
})();
