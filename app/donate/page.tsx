import { paymentMode } from "@/lib/payments";
import Script from "next/script";

export const metadata = { title: "SpaceDonate — Apoie a live" };

export default async function Page({ searchParams }: { searchParams: Promise<{ channel?: string }> }) {
  const { channel } = await searchParams;
  const mode = paymentMode(channel ?? null);
  return (
    <div className="donate-page">
  <main className="donate-shell">
    <section className="donate-story">
      <div>
        <a className="brand" href="/" aria-label="Voltar para SpaceDonate">
          <span className="brand-mark" aria-hidden="true"></span>
          <span>SpaceDonate</span>
        </a>
        <h1 className="donate-headline">
          Apoie a missão
          <span className="script-line">sem sair da live.</span>
        </h1>
        <p className="donate-sub">
          {mode === "live" ? "Escolha o valor e confira o recebedor no aplicativo do seu banco antes de pagar." : "Experimente escolher um valor e enviar uma mensagem. Neste modo não há cobrança real."}
        </p>
      </div>

      <div>
        <div className="donate-visual-orbit" id="donateOrbit" aria-label="Visual orbital do valor escolhido">
          <div className="mini-orbit" aria-hidden="true"><div className="mini-orbit-spin" id="miniOrbitSpin"><span className="mini-orbiter"></span></div></div>
          <div className="mini-planet" aria-hidden="true"></div>
          <div className="orbit-readout">
            <strong id="orbitAmount">sem valor</strong>
            <span id="orbitStatus">aguardando lançamento</span>
            <span><b id="statCount">0</b> QR nesta sessão</span>
          </div>
        </div>

        <div className="share-panel">
          <div className="share-title">Compartilhar esta página</div>
          <p>Use o link no chat, na descrição da live ou nas redes sociais para abrir este fluxo de apoio.</p>
          <button id="shareButton" className="copy-btn" type="button">copiar link da página</button>
        </div>
      </div>
    </section>

    <section className="donate-form-panel" aria-label="Formulário de donate">
      <div className="form-title">Novo donate</div>

      <form id="donationForm" data-mode={mode} data-channel={channel ?? ""}>
        <div className="field">
          <span className="field-label">Valor</span>
          <div className="amount-presets" id="presets">
            <button type="button" className="preset-btn" data-val="5">R$5</button>
            <button type="button" className="preset-btn" data-val="10">R$10</button>
            <button type="button" className="preset-btn" data-val="25">R$25</button>
            <button type="button" className="preset-btn" data-val="50">R$50</button>
          </div>
          <div className="amount-wrap">
            <span className="amount-prefix">R$</span>
            <input id="amount" name="amount" type="number" min="1" step="0.01" placeholder="0,00" required />
          </div>
        </div>

        <div className="field">
          <label htmlFor="name">Seu nome no alerta</label>
          <input id="name" name="name" maxLength={40} placeholder="GamerXP_BR" required />
        </div>

        <div className="field">
          <label htmlFor="email">E-mail <span className="muted">(opcional)</span></label>
          <input id="email" name="email" type="email" placeholder="voce@email.com" />
        </div>

        <div className="field">
          <label htmlFor="message">Mensagem <span className="muted">(opcional)</span></label>
          <textarea id="message" name="message" maxLength={180} placeholder="Manda um salve na live!"></textarea>
        </div>

        <button id="submitButton" className="submit-btn" type="submit">Gerar Pix de demonstração</button>
        <div id="status" className="status" role="status" aria-live="polite"></div>
      </form>

      <div id="pixResult" className="pix-result">
        <div id="pixLabel" className="pix-label">QR Code gerado</div>
        <div className="pix-inner">
          <img id="pixQrCode" alt="QR Code Pix de demonstração" />
          <div className="pix-copy-area">
            <div id="pixCodeDisplay" className="pix-code-text"></div>
            <button id="copyButton" className="copy-btn" type="button">copiar código</button>
          </div>
        </div>
        <div id="pixNote" className="pix-note">aguardando pagamento</div>
      </div>

      <div className="obs-instructions">
        <h3>Testar o overlay</h3>
        <p>Antes da live, abra o modo de teste e valide como o alerta aparece dentro da sua cena no OBS.</p>
        <ul>
          <li>Copie o link de teste do overlay.</li>
          <li>Adicione como Browser Source no OBS.</li>
          <li>Use uma cena 1920×1080 e fundo transparente.</li>
        </ul>
        <div className="copy-overlay">
          <button id="copyOverlayLinkBtn" className="copy-btn" type="button">copiar link de teste</button>
          <span>O modo de teste dispara alertas locais de exemplo; ele não representa pagamentos reais.</span>
        </div>
      </div>
    </section>
  </main>
      <Script src="/space-field.js" />
      <Script src="/donate-page.js" />
    </div>
  );
}
