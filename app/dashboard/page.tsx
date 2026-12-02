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
          <h2>Resumo operacional</h2><a href="/carteira">Ver histórico de apoios</a>
          <div className="metric-grid">
            <div className="metric"><span>Doações confirmadas</span><strong id="paidCount">—</strong></div>
            <div className="metric"><span>Total confirmado</span><strong id="paidTotal">—</strong></div>
            <div className="metric"><span>Pagamento Pix</span><strong id="pixMode">—</strong></div>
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
          <h2>Cena da live</h2>
          <a className="btn" href="/estudio">Montar minha cena</a>
          <div><p>Use o link privado no OBS. Não o compartilhe no chat.</p>
            <button className="btn" id="sendTest" disabled>Enviar alerta de teste</button><p id="testStatus" role="status"></p></div>
        </div>
      </div>

      <aside className="dash-panel">
        <h2>Conta</h2><form id="rename"><label>Novo nome do canal<input name="creatorName" required maxLength={40}/></label><button className="btn">Salvar nome</button><p role="status" id="renameStatus"></p></form><a href="/conta?verify">Confirmar meu e-mail</a>
        <div id="socialLinks" className="auth-actions"></div><p id="socialStatus" role="status"></p>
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
