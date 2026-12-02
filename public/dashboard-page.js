(() => {
  async function loadUser() {
    const res = await fetch('/api/auth/me')
    if (!res.ok) {
      window.location.href = '/login?auth=login_required'
      return
    }

    const { user } = await res.json()
    const displayName = user.creatorName || user.name || user.email || 'Usuário'

    document.getElementById('title').textContent = `Bem-vindo, ${displayName}`
    document.getElementById('creatorName').textContent = displayName
    document.getElementById('email').textContent = user.email || 'Sem e-mail'

    if (user.createdAt) {
      document.getElementById('createdAt').textContent = new Date(user.createdAt).toLocaleDateString('pt-BR')
    }

    const donate = '/donate?channel=' + encodeURIComponent(user.id)
    document.getElementById('donateUrl').textContent = location.origin + donate
    document.querySelectorAll('a[href="/donate"]').forEach(link => { link.href = donate })
    const socialStatus = new URLSearchParams(location.search).get('social')
    if (socialStatus) document.getElementById('socialStatus').textContent = socialStatus === 'ok' ? 'Conta conectada.' : 'Não foi possível conectar essa conta.'
    fetch('/api/connections').then(r => r.json()).then(({ providers }) => {
      for (const p of providers) {
        const el = document.createElement(p.enabled && !p.linked ? 'a' : 'span')
        el.textContent = p.name + (p.linked ? ': conectado' : p.enabled ? ': vincular conta' : ': indisponível')
        if (el.tagName === 'A') el.href = '/api/auth/' + p.name
        document.getElementById('socialLinks').append(el)
      }
    }).catch(() => {})
    const resChannel = await fetch('/api/channel')
    if (!resChannel.ok) { document.getElementById('testStatus').textContent = 'Não foi possível carregar o canal.'; return }
    const info = await resChannel.json()
    document.getElementById('paidCount').textContent = info.paid
    document.getElementById('paidTotal').textContent = (info.cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', notation: 'compact' })
    document.getElementById('pixMode').textContent = info.mode === 'live' ? 'ativo' : 'demonstração'
    document.getElementById('overlayUrl').textContent = location.origin + (info.overlay || '/overlay?test=true')
    if (info.overlay) document.querySelectorAll('a[href="/overlay?test=true"]').forEach(link => link.href = info.overlay)
    const btn = document.getElementById('sendTest')
    btn.disabled = !info.overlay
    if (btn.disabled) document.getElementById('testStatus').textContent = 'Somente prévia local disponível.'
    btn.onclick = async () => {
      btn.disabled = true
      try { const res = await fetch('/api/test-alert', { method: 'POST' }); document.getElementById('testStatus').textContent = res.ok ? 'Teste enviado ao overlay conectado.' : 'Não foi possível enviar. Tente novamente em um minuto.' }
      finally { btn.disabled = false }
    }
  }

  document.getElementById('rename').onsubmit = async event => {
    event.preventDefault()
    try {
      const res = await fetch('/api/complete-profile', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(event.target))) })
      if (res.ok) { location.reload(); return }
      document.getElementById('renameStatus').textContent = (await res.json()).error || 'Nome não alterado.'
    } catch { document.getElementById('renameStatus').textContent = 'Não foi possível salvar.' }
  }
  async function logout() {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      localStorage.clear()
      sessionStorage.clear()
      window.location.href = '/login'
    } catch (error) {
      console.error('Erro ao sair:', error)
    }
  }

  document.getElementById('logoutButton')?.addEventListener('click', logout)
  loadUser()
})();
