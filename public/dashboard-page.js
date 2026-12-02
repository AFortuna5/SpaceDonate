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

    document.getElementById('donateUrl').textContent = location.origin + '/donate'
    document.getElementById('overlayUrl').textContent = location.origin + '/overlay?test=true'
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
