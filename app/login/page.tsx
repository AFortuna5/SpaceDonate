import Script from "next/script";

export const metadata = { title: "SpaceDonate — Entrar" };

export default function Page() {
  return (
    <div className="auth-page">
  <main className="auth-shell">
    <section className="auth-intro" aria-label="Apresentação SpaceDonate">
      <a className="brand" href="/">
        <span className="brand-mark" aria-hidden="true"></span>
        <span>SpaceDonate</span>
      </a>
      <h1>Controle sua live sem sair da cena.</h1>
      <p>Entre no seu espaço para copiar seus links, testar o overlay e preparar o fluxo de apoio antes de transmitir.</p>
      <div className="auth-mini-console" aria-hidden="true">
        orbita/login<br />
        <span>status: aguardando comandante</span>
      </div>
    </section>

    <section className="auth-card" aria-label="Acesso à conta">
      <div className="tabs" role="tablist" aria-label="Acesso">
        <button className="tab active" type="button" data-action="0">Entrar</button>
        <button className="tab" type="button" data-action="1">Criar conta</button>
      </div>

      <div className="panel-tab active" id="panel-login">
        <form id="loginForm">
          <div className="field">
            <label htmlFor="login-email">E-mail</label>
            <input type="email" id="login-email" placeholder="seu@email.com" autoComplete="email" required />
          </div>
          <div className="field">
            <label htmlFor="login-pass">Senha</label>
            <div className="pass-wrap">
              <input type="password" id="login-pass" placeholder="Sua senha" autoComplete="current-password" required />
              <button className="pass-toggle" type="button" data-action="2" aria-label="Mostrar senha">ver</button>
            </div>
          </div>
          <button className="btn-primary" type="submit">Entrar no meu espaço</button>
        </form>

        <div className="divider" aria-hidden="true">
          <div className="divider-line"></div>
          <span>integrações sociais</span>
          <div className="divider-line"></div>
        </div>
        <p className="oauth-note">YouTube e Twitch ainda dependem das rotas OAuth do backend. Os botões ficam visíveis como roadmap, sem fingir que já conectam.</p>
        <button className="oauth-btn" type="button" data-action="3">
          <span className="oauth-icon yt-icon">YT</span>
          <span className="oauth-name">Entrar com YouTube</span>
          <span className="soon-badge">em breve</span>
        </button>
        <button className="oauth-btn" type="button" data-action="4">
          <span className="oauth-icon tw-icon">TW</span>
          <span className="oauth-name">Entrar com Twitch</span>
          <span className="soon-badge">em breve</span>
        </button>

        <p className="footer-note">Esqueceu a senha? <a href="#" data-action="5">Recuperar acesso</a></p>
      </div>

      <div className="panel-tab" id="panel-register">
        <form id="registerForm">
          <div className="field">
            <label htmlFor="reg-user">Nome de usuário</label>
            <input type="text" id="reg-user" placeholder="seunome" autoComplete="username" required />
          </div>
          <div className="field">
            <label htmlFor="reg-email">E-mail</label>
            <input type="email" id="reg-email" placeholder="seu@email.com" autoComplete="email" required />
          </div>
          <div className="field">
            <label htmlFor="reg-pass">Senha</label>
            <div className="pass-wrap">
              <input type="password" id="reg-pass" placeholder="Mínimo 8 caracteres" autoComplete="new-password" required />
              <button className="pass-toggle" type="button" data-action="6" aria-label="Mostrar senha">ver</button>
            </div>
          </div>
          <div className="terms-row">
            <input type="checkbox" id="terms" />
            <label htmlFor="terms">Concordo com os <a href="#" data-action="7">Termos de Uso</a> e a <a href="#" data-action="8">Política de Privacidade</a></label>
          </div>
          <button className="btn-primary" type="submit">Criar conta</button>
        </form>
      </div>
    </section>
  </main>

  <div className="toast" id="toast" role="status" aria-live="polite"></div>
      <Script src="/space-field.js" />
      <Script src="/login-page.js" />
    </div>
  );
}
