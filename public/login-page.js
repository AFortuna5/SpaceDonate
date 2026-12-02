(() => {
  function switchTab(tab) {
    document.querySelectorAll('.tab').forEach((t, i) => {
      t.classList.toggle('active', (tab === 'login' && i === 0) || (tab === 'register' && i === 1))
    })
    document.getElementById('panel-login').classList.toggle('active', tab === 'login')
    document.getElementById('panel-register').classList.toggle('active', tab === 'register')
  }

  function togglePass(id, btn) {
    const input = document.getElementById(id)
    const showing = input.type === 'text'
    input.type = showing ? 'password' : 'text'
    btn.textContent = showing ? 'ver' : 'ocultar'
    btn.setAttribute('aria-label', showing ? 'Mostrar senha' : 'Ocultar senha')
  }

  function showToast(message) {
    const toast = document.getElementById('toast')
    toast.textContent = message
    toast.classList.add('show')
    clearTimeout(showToast.timer)
    showToast.timer = setTimeout(() => toast.classList.remove('show'), 2800)
  }

  fetch('/api/connections').then(res => res.json()).then(({ providers }) => {
    providers.forEach(({name, enabled}, i) => {
      const el = document.querySelector(`[data-action="${i+3}"]`)
      el.disabled = !enabled
      if (enabled) { el.querySelector('.soon-badge').hidden = true; el.onclick = () => location.assign('/api/auth/' + name) }
    })
  }).catch(() => {})
  async function parseResponse(res) {
    try {
      return await res.json()
    } catch {
      throw new Error('Resposta do servidor inválida. Tente novamente.')
    }
  }

  document.getElementById('loginForm').addEventListener('submit', async (event) => {
    event.preventDefault()
    const email = document.getElementById('login-email').value.trim()
    const password = document.getElementById('login-pass').value
    const btn = event.target.querySelector('.btn-primary')

    if (!email || !password) { showToast('Preencha e-mail e senha.'); return }
    btn.disabled = true
    btn.textContent = 'Entrando...'

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      const data = await parseResponse(res)
      if (!res.ok) throw new Error(data.error || `Erro HTTP ${res.status}`)
      showToast('Acesso liberado. Abrindo painel...')
      setTimeout(() => { window.location.href = '/dashboard' }, 650)
    } catch (err) {
      showToast(err.message)
    } finally {
      btn.disabled = false
      btn.textContent = 'Entrar no meu espaço'
    }
  })

  document.getElementById('registerForm').addEventListener('submit', async (event) => {
    event.preventDefault()
    const creatorName = document.getElementById('reg-user').value.trim()
    const email = document.getElementById('reg-email').value.trim()
    const password = document.getElementById('reg-pass').value
    const terms = document.getElementById('terms').checked
    const btn = event.target.querySelector('.btn-primary')

    if (!creatorName || !email || !password) { showToast('Preencha todos os campos.'); return }
    if (password.length < 8) { showToast('Senha muito curta. Use no mínimo 8 caracteres.'); return }
    if (!terms) { showToast('Aceite os termos para continuar.'); return }

    btn.disabled = true
    btn.textContent = 'Criando conta...'

    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ creatorName, email, password })
      })
      const data = await parseResponse(res)
      if (!res.ok) throw new Error(data.error || `Erro HTTP ${res.status}`)
      showToast('Conta criada. Abrindo painel...')
      setTimeout(() => { window.location.href = '/dashboard' }, 650)
    } catch (err) {
      showToast(err.message)
    } finally {
      btn.disabled = false
      btn.textContent = 'Criar conta'
    }
  })

  const params = new URLSearchParams(location.search)
  if (params.get('tab') === 'signup') switchTab('register')
  if (params.get('auth') === 'login_required') showToast('Entre para acessar o painel.')
  if (params.get('oauth_error')) showToast(decodeURIComponent(params.get('oauth_error')))

  fetch('/api/auth/me').then(res => {
    if (res.ok) window.location.href = '/dashboard'
  }).catch(() => {})
  for (const el of document.querySelectorAll('[data-action="0"]')) el.addEventListener("click", event => { switchTab('login') });
  for (const el of document.querySelectorAll('[data-action="1"]')) el.addEventListener("click", event => { switchTab('register') });
  for (const el of document.querySelectorAll('[data-action="2"]')) el.addEventListener("click", event => { togglePass('login-pass', el) });
  for (const el of document.querySelectorAll('[data-action="5"]')) el.addEventListener("click", event => { event.preventDefault(); showToast('Recuperação de senha ainda não implementada.') });
  for (const el of document.querySelectorAll('[data-action="6"]')) el.addEventListener("click", event => { togglePass('reg-pass', el) });
  for (const el of document.querySelectorAll('[data-action="7"]')) el.addEventListener("click", event => { event.preventDefault(); showToast('Termos de uso ainda não publicados.') });
  for (const el of document.querySelectorAll('[data-action="8"]')) el.addEventListener("click", event => { event.preventDefault(); showToast('Política de privacidade ainda não publicada.') });
})();
