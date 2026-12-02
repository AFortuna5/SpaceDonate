import Script from "next/script";

export const metadata = { title: "SpaceDonate — Overlay OBS" };

export default function Page() {
  return (
    <div className="obs-overlay">
  <div className="overlay-status" id="overlayBadge">
    <span className="status-dot" id="statusDot"></span>
    <span id="statusText">conectando...</span>
  </div>
  <div className="overlay-badge"><span>SpaceDonate overlay</span></div>
  <div id="alert-container" aria-live="polite"></div>
      <Script src="/overlay-page.js" />
    </div>
  );
}
