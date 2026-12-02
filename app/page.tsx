import Script from "next/script";

export const metadata = { title: "SpaceDonate — Doações em órbita" };

export default function Page() {
  return (
    <div className="home-page">
  <header className="site-nav">
    <div className="wrap nav-inner">
      <a className="brand" href="/" aria-label="SpaceDonate">
        <span className="brand-mark" aria-hidden="true"></span>
        <span>SpaceDonate</span>
      </a>
      <nav className="nav-links" aria-label="Principal">
        <a href="#recursos">Constelação</a>
        <a href="/estudio">Estúdio de cenas</a>
        <a href="/donate">Donate</a>
        <a href="/overlay?test=true">Overlay</a>
      </nav>
      <div className="nav-actions">
        <a className="btn ghost" href="/login">Login</a>
        <a className="btn primary" href="/login?tab=signup">Criar conta</a>
      </div>
    </div>
  </header>

  <main>
    <section className="wrap space-hero" aria-labelledby="heroTitle">
      <div className="space-copy">
        <h1 className="space-title" id="heroTitle">
          <span>Doações</span>
          <span className="title-indent">entram</span>
          <span>em órbita.</span>
        </h1>
        <p className="hero-lead">
          SpaceDonate transforma o Pix da sua comunidade em um evento da transmissão: uma página pública para apoiar, um overlay transparente para o OBS e alertas que parecem pertencer ao espaço da live.
        </p>
        <div className="hero-actions">
          <a className="btn primary" href="/login?tab=signup">Criar meu espaço</a>
          <button className="btn ghost simulate-btn" id="simulateDonate" type="button">Ver um donate cruzar o céu</button>
        </div>
        <p className="notice" id="authNotice" role="status" aria-live="polite"></p>
      </div>

      <div className="orbital-scene" id="orbitalScene" aria-label="Demonstração orbital de uma doação">
        <div className="scene-depth" id="sceneDepth">
          <div className="gravity-halo" aria-hidden="true"></div>
          <div className="orbit-ring" aria-hidden="true"><div className="orbit-spin"><span className="orbiter"></span></div></div>
          <div className="orbit-ring ring-two" aria-hidden="true"><div className="orbit-spin"><span className="orbiter"></span></div></div>
          <div className="planet" aria-hidden="true"></div>
          <div className="orbit-chip">
            <strong>AnaLive</strong>
            <span>R$ 25 entrou em órbita</span>
          </div>
          <div className="live-chip"><i aria-hidden="true"></i><span>overlay aguardando sinal</span></div>
        </div>
      </div>
    </section>

    <section className="constellation-section" id="recursos">
      <div className="wrap">
        <div className="constellation-intro">
          <h2>Doação, mensagem e alerta no mesmo céu.</h2>
          <p>Cada peça foi desenhada para a transmissão: apoiar sem fricção, avisar sem poluir a tela e testar tudo antes de entrar ao vivo.</p>
        </div>

        <div className="constellation-map">
          <svg className="constellation-lines" viewBox="0 0 1000 570" aria-hidden="true" focusable="false">
            <path d="M120 145 C260 38 350 100 470 86 S670 168 760 260 S620 430 420 440 S190 322 120 145" />
            <path d="M470 86 C500 190 590 225 760 260" />
            <path d="M420 440 C320 340 250 260 120 145" />
          </svg>

          <article className="constellation-node node-a">
            <h3>Página pública de donate</h3>
            <p>Um link direto para valor, nome e mensagem. A experiência visual pertence à sua live, não a um checkout esquecível.</p>
          </article>

          <article className="constellation-node node-b">
            <h3>Overlay transparente</h3>
            <p>Alerta legível dentro do OBS, pensado para conviver com gameplay, webcam e chat sem disputar a tela.</p>
          </article>

          <article className="constellation-node node-c">
            <h3>Fila de alertas</h3>
            <p>Doações entram uma de cada vez, com saída clara da cena. Nada de empilhar ruído visual no meio da transmissão.</p>
          </article>

          <article className="constellation-node node-d">
            <h3>Histórico do canal</h3>
            <p>Consulte os pagamentos confirmados no painel. Testes não entram no total recebido.</p>
          </article>
        </div>
      </div>
    </section>

    <section className="flight-section" id="como-funciona">
      <div className="wrap">
        <h2>Três manobras até o alerta.</h2>
        <p>A rota é curta porque o streamer precisa testar tudo antes de entrar no ar, não montar uma infraestrutura.</p>

        <ol className="flight-path">
          <li>
            <h3>Crie seu espaço</h3>
            <p>Cadastre o canal e copie o link público de apoio. Guarde o link privado do overlay para o OBS.</p>
          </li>
          <li>
            <h3>Compartilhe o link</h3>
            <p>Coloque o donate no chat, na descrição ou nas redes. A comunidade apoia sem sair da transmissão.</p>
          </li>
          <li>
            <h3>Encaixe no OBS</h3>
            <p>Adicione o overlay como Browser Source e teste o alerta antes da live começar.</p>
          </li>
        </ol>
      </div>
    </section>

    <section className="launch-cta">
      <h2>Pronto para abrir essa órbita?</h2>
      <p>Crie sua conta, teste a página de donate e veja o alerta atravessar a cena antes da próxima transmissão.</p>
      <a className="btn primary" href="/login?tab=signup">Criar conta grátis</a>
    </section>
  </main>

  <footer className="site-footer">
    <div className="wrap footer-inner">
      <span>SpaceDonate</span>
      <span><a href="/estudio">Estúdio de cenas</a> / <a href="/overlay?test=true">Overlay teste</a></span>
    </div>
  </footer>
      <Script src="/space-field.js" />
      <Script src="/index-page.js" />
    </div>
  );
}
