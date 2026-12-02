(() => {
  const amountInput = document.getElementById('amount')
  const presets = document.querySelectorAll('.preset-btn')
  const orbitVisual = document.getElementById('donateOrbit')
  const orbitSpin = document.getElementById('miniOrbitSpin')
  const orbitAmount = document.getElementById('orbitAmount')
  const orbitStatus = document.getElementById('orbitStatus')

  function updateOrbit() {
    const amount = Number(amountInput.value || 0)
    if (!orbitVisual || !orbitAmount || !orbitStatus) return
    const scale = amount >= 1 ? Math.min(1.72, 0.72 + Math.sqrt(amount) / 7.5) : 0.82
    orbitVisual.style.setProperty('--orbit-scale', scale.toFixed(2))
    if (orbitSpin) orbitSpin.style.animationDuration = amount >= 1 ? Math.max(4.8, 12 - Math.sqrt(amount)).toFixed(2) + 's' : '12s'
    orbitAmount.textContent = amount >= 1
      ? amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
      : 'sem valor'
    orbitStatus.textContent = amount >= 1 ? 'órbita calculada' : 'aguardando lançamento'
  }

  presets.forEach(btn => {
    btn.addEventListener('click', () => {
      presets.forEach(b => b.classList.remove('active'))
      btn.classList.add('active')
      amountInput.value = btn.dataset.val
      updateOrbit()
    })
  })

  amountInput.addEventListener('input', () => {
    presets.forEach(b => b.classList.toggle('active', b.dataset.val === amountInput.value))
    updateOrbit()
  })

  updateOrbit()

  const form = document.getElementById('donationForm')
  const statusEl = document.getElementById('status')
  const submitBtn = document.getElementById('submitButton')
  const pixResult = document.getElementById('pixResult')
  const pixQrCode = document.getElementById('pixQrCode')
  const pixDisplay = document.getElementById('pixCodeDisplay')
  const pixLabel = document.getElementById('pixLabel')
  const pixNote = document.getElementById('pixNote')
  let pixCodeVal = ''
  let watch = 0

  function setStatus(message, type = '') {
    statusEl.textContent = message
    statusEl.className = `status ${type}`.trim()
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    const data = new FormData(form)
    const payload = {
      channel: form.dataset.channel, mode: form.dataset.mode,
      name: data.get('name').trim(),
      amount: Number(data.get('amount')),
      email: data.get('email').trim(),
      message: data.get('message').trim()
    }

    if (!payload.name || !payload.amount || payload.amount < 1) {
      setStatus('Informe nome e valor mínimo de R$1,00.', 'error')
      return
    }

    const generation = ++watch
    submitBtn.disabled = true
    pixResult.classList.remove('open')
    setStatus('Gerando QR de demonstração...')

    try {
      const res = await fetch('/api/create-donation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      const result = await res.json()
      if (!res.ok) throw new Error(result.error || 'Erro ao gerar Pix.')

      pixQrCode.src = result.brCodeBase64
      pixDisplay.textContent = result.brCode
      pixCodeVal = result.brCode
      const realPix = result.mode === 'live'
      pixLabel.textContent = realPix ? 'QR Code Pix gerado' : 'QR Code de demonstração'
      pixNote.textContent = realPix
        ? 'pagamento real via AbacatePay. O alerta aparece após confirmação'
        : 'demonstração local. Nenhum pagamento real será cobrado'
      pixResult.classList.add('open')
      setStatus('QR de demonstração gerado.', 'success')

      if (result.provider === 'abacatepay') {
        const poll = async () => {
          if (watch !== generation) return
          try {
            const response = await fetch('/api/charges/' + encodeURIComponent(result.id))
            if (!response.ok) throw new Error()
            const { status } = await response.json()
            if (watch !== generation) return
            if (status !== 'PENDING') {
              const labels = { PAID: 'Pagamento confirmado.', EXPIRED: 'QR expirado. Gere outro para continuar.', REFUNDED: 'Pagamento reembolsado.', LOST: 'Pagamento contestado.' }
              pixNote.textContent = labels[status] || 'Cobrança encerrada.'
              return
            }
          } catch { if (watch === generation) pixNote.textContent = 'Aguardando confirmação do provedor.' }
          if (watch === generation && Date.now() < Date.parse(result.expiresAt) + 15000) setTimeout(poll, 5000)
        }
        setTimeout(poll, 5000)
      }
      const counter = document.getElementById('statCount')
      counter.textContent = String(Number(counter.textContent || '0') + 1)
      const orbitRect = orbitVisual?.getBoundingClientRect()
      const burstX = orbitRect && orbitRect.width ? orbitRect.left + orbitRect.width * 0.28 : window.innerWidth * 0.5
      const burstY = orbitRect && orbitRect.height ? orbitRect.top + orbitRect.height * 0.72 : window.innerHeight * 0.5
      window.spaceBurst?.(burstX, burstY, '240, 171, 252')
    } catch (err) {
      setStatus(err.message, 'error')
    } finally {
      submitBtn.disabled = false
    }
  })

  document.getElementById('copyButton').addEventListener('click', async () => {
    if (!pixCodeVal) return
    await navigator.clipboard.writeText(pixCodeVal)
    setStatus('Código copiado.', 'success')
  })

  document.getElementById('shareButton').addEventListener('click', async () => {
    const pageLink = location.href
    try {
      if (navigator.share) {
        await navigator.share({ title: 'SpaceDonate — apoie a live', text: 'Apoie a live com Pix', url: pageLink })
      } else {
        await navigator.clipboard.writeText(pageLink)
        setStatus('Link copiado para a área de transferência.', 'success')
      }
    } catch {
      setStatus('Não foi possível compartilhar agora.', 'error')
    }
  })

  document.getElementById('copyOverlayLinkBtn').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(location.origin + '/overlay?test=true')
      setStatus('Link do overlay de teste copiado.', 'success')
    } catch {
      setStatus('Não foi possível copiar o link do overlay.', 'error')
    }
  })
})();
