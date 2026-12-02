(() => {
  const DISPLAY_MS = 7000
  const HIDE_MS = 320
  const queue = []
  let busy = false

  function enqueue(donation) {
    queue.push(donation)
    if (!busy) next()
  }

  function next() {
    if (!queue.length) { busy = false; return }
    busy = true
    show(queue.shift())
  }

  function esc(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
  }

  function show(donation) {
    const container = document.getElementById('alert-container')
    const cents = Number(donation.amount) || 0
    const reais = (cents / 100).toFixed(2).replace('.', ',')
    const emoji = pickEmoji(cents / 100)
    const verb = pickVerb(cents / 100)
    const tag = pickTag(cents / 100)
    const card = document.createElement('div')
    card.className = 'alert-card'
    card.innerHTML = `
      <div class="alert-content">
        <div class="alert-avatar" aria-hidden="true">${emoji}</div>
        <div class="alert-body">
          <div class="alert-top">
            <span class="alert-name">${esc(donation.name)}</span>
            <span class="alert-verb">${esc(verb)}</span>
            <span class="alert-amount">R$ ${reais}</span>
          </div>
          <div class="alert-tag">${esc(tag)}</div>
          <div class="alert-message">${esc(donation.message || 'Sua energia fez a live brilhar!')}</div>
        </div>
      </div>
      <div class="progress-track"><div class="progress-fill"></div></div>
    `

    container.appendChild(card)
    requestAnimationFrame(() => requestAnimationFrame(() => {
      card.classList.add('visible')
      animateProgress(card)
      particles(card)
      speak(donation)
    }))

    setTimeout(() => hide(card), DISPLAY_MS)
  }

  function hide(card) {
    card.classList.remove('visible')
    card.classList.add('hiding')
    setTimeout(() => {
      card.remove()
      setTimeout(next, 120)
    }, HIDE_MS)
  }

  function animateProgress(card) {
    const fill = card.querySelector('.progress-fill')
    if (!fill) return
    fill.style.transition = `transform ${DISPLAY_MS}ms linear`
    requestAnimationFrame(() => { fill.style.transform = 'scaleX(0)' })
  }

  function particles(card) {
    const colors = ['#a78bfa', '#f2edff', '#8b5cf6', '#f0abfc']
    for (let i = 0; i < 12; i++) {
      const particle = document.createElement('div')
      particle.className = 'particle'
      particle.style.left = (Math.random() * 90 + 5) + '%'
      particle.style.top = (Math.random() * 80 + 10) + '%'
      particle.style.setProperty('--dx', (Math.random() - 0.5) * 58 + 'px')
      particle.style.setProperty('--dy', (Math.random() - 0.5) * 44 + 'px')
      particle.style.background = colors[i % colors.length]
      particle.style.animationDelay = (Math.random() * 0.14) + 's'
      card.appendChild(particle)
      particle.addEventListener('animationend', () => particle.remove())
    }
  }

  function pickEmoji(amount) {
    if (amount >= 100) return '◆'
    if (amount >= 50) return '◇'
    if (amount >= 20) return '✦'
    if (amount >= 10) return '✧'
    return '●'
  }

  function pickVerb(amount) {
    const phrases = [
      'mandou apoio',
      'acendeu a live',
      'turbinou a missão',
      'explodiu o chat',
      'entrou em órbita'
    ]
    return phrases[Math.min(Math.floor(amount / 20), phrases.length - 1)]
  }

  function pickTag(amount) {
    if (amount >= 150) return 'ultrassinal máximo'
    if (amount >= 80) return 'grande apoio'
    if (amount >= 20) return 'impulso confirmado'
    return 'apoio direto'
  }

  let voices = []
  if ('speechSynthesis' in window) {
    speechSynthesis.onvoiceschanged = () => { voices = speechSynthesis.getVoices() }
    voices = speechSynthesis.getVoices()
  }

  function speak(donation) {
    if (!('speechSynthesis' in window)) return
    speechSynthesis.cancel()
    const amount = Math.round((Number(donation.amount) || 0) / 100)
    const verb = pickVerb(amount)
    const text = donation.message
      ? `${donation.name} ${verb} de ${amount} reais e disse: ${donation.message}`
      : `${donation.name} ${verb} de ${amount} reais!`
    const utterance = new SpeechSynthesisUtterance(text)
    const portugueseVoice = voices.find(voice => voice.lang.startsWith('pt'))
    if (portugueseVoice) utterance.voice = portugueseVoice
    utterance.rate = 1.05
    speechSynthesis.speak(utterance)
  }

  const dot = document.getElementById('statusDot')
  const statusText = document.getElementById('statusText')
  const overlayBadge = document.getElementById('overlayBadge')
  let connectedOnce = false
  let isTestMode = false

  function connect() {
    const events = new EventSource('/api/alerts/stream')

    events.onopen = () => {
      connectedOnce = true
      dot.className = 'status-dot connected'
      statusText.textContent = isTestMode ? 'teste ativo' : 'conectado'
    }

    events.onmessage = (event) => {
      const data = JSON.parse(event.data)
      if (data.type === 'connected') {
        dot.className = 'status-dot connected'
        statusText.textContent = isTestMode ? 'teste ativo' : 'aguardando eventos'
      }
      if (data.type === 'donation' || data.type === 'test') enqueue(data)
    }

    events.onerror = () => {
      events.close()
      if (connectedOnce) {
        dot.className = 'status-dot connected'
        statusText.textContent = 'aguardando eventos'
        return
      }
      dot.className = 'status-dot error'
      statusText.textContent = 'reconectando...'
      setTimeout(connect, 3000)
    }
  }

  connect()

  const params = new URLSearchParams(location.search)
  if (params.get('test') === 'true') {
    isTestMode = true
    overlayBadge.querySelector('span:last-child').textContent = 'modo de teste'
    statusText.textContent = 'teste ativo'

    setTimeout(() => enqueue({
      type: 'test', name: 'GamerXP_BR', amount: 5000,
      message: 'Conteúdo incrível! Continua assim, capitão.'
    }), 1200)
    setTimeout(() => enqueue({
      type: 'test', name: 'StreamFan99', amount: 1000, message: ''
    }), 9600)
    setTimeout(() => enqueue({
      type: 'test', name: 'TopDoador', amount: 15000,
      message: 'Pix de 150 para acelerar a missão.'
    }), 17600)
  }
})();
