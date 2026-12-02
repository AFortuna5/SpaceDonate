import Script from "next/script";

export const metadata = { title: "SpaceDonate — Painel" };

export default function Page() {
  return (
    <div className="dash-body">
  <header className="dash-header">
    <div className="wrap nav-inner">
      <a className="brand" href="/">
        <span className="brand-mark" aria-hidden="true"></span>
        <span>SpaceDonate</span>
      </a>
      <div className="nav-actions">
        <a className="btn ghost" href="/donate">Donate</a>
        <a className="btn ghost" href="/overlay?test=true">Overlay teste</a>
        <button className="btn" id="logoutButton" type="button">Sair</button>
      </div>
    </div>
  </header>

  <main className="wrap dash-main">
    <section className="dash-hero">
      <div>
        <h1 id="title">Carregando painel...</h1>
        <p>Centralize links, valide o overlay e acompanhe o estado real das integrações sem métricas inventadas.</p>
      </div>
      <a className="btn primary" href="/donate">Abrir página pública</a>
    </section>

    <section className="dashboard-grid">
      <div className="dash-stack">
        <div className="dash-panel">
          <h2>Resumo operacional</h2>
          <div className="metric-grid">
            <div className="metric"><span>Donates hoje</span><strong>—</strong><small>aguardando persistência</small></div>
            <div className="metric"><span>Alertas entregues</span><strong>—</strong><small>aguardando eventos</small></div>
            <div className="metric"><span>Pagamento Pix</span><strong>demo</strong><small>integração pendente</small></div>
          </div>
        </div>

        <div className="dash-panel">
          <h2>Links da live</h2>
          <div className="link-row">
            <div><strong>Página de donate</strong><small id="donateUrl">carregando...</small></div>
            <a className="btn" href="/donate">Abrir</a>
          </div>
          <div className="link-row">
            <div><strong>Overlay OBS</strong><small id="overlayUrl">carregando...</small></div>
            <a className="btn" href="/overlay?test=true">Testar</a>
          </div>
        </div>

        <div className="dash-panel">
          <h2>Fila de implementação</h2>
          <div className="setup-list">
            <div className="setup-item"><span>Salvar doações no banco</span><b>pendente</b></div>
            <div className="setup-item"><span>Integração real de Pix/AbacatePay</span><b>pendente</b></div>
            <div className="setup-item"><span>Broadcast SSE para alertas ao vivo</span><b>pendente</b></div>
            <div className="setup-item"><span>OAuth YouTube/Twitch</span><b>pendente</b></div>
          </div>
        </div>
      </div>

      <aside className="dash-panel">
        <h2>Conta</h2>
        <div className="profile-line"><span>Canal</span><strong id="creatorName">...</strong></div>
        <div className="profile-line"><span>E-mail</span><strong id="email">...</strong></div>
        <div className="profile-line"><span>Criada em</span><strong id="createdAt">...</strong></div>
      </aside>
    </section>
  </main>
      <Script src="/space-field.js" />
      <Script src="/dashboard-page.js" />
    </div>
  );
}
