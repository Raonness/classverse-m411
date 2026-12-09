/* Inject the Cosmic Orbit loading screen across ClassVerse pages. */
(() => {
  "use strict";
  if (document.getElementById("cosmic-loader")) return;

  const duration = 2500;
  const fallbackMs = 8000;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const loader = document.createElement("div");
  loader.id = "cosmic-loader";
  loader.setAttribute("role", "status");
  loader.setAttribute("aria-live", "polite");
  loader.setAttribute("aria-label", "กำลังเตรียมเว็บไซต์ ClassVerse");
  loader.innerHTML = `
    <svg class="cosmic-loader__art" viewBox="0 0 240 240" role="img" aria-label="สัญลักษณ์พระจันทร์เสี้ยวและใบโคลเวอร์ล้อมด้วยวงโคจร">
      <circle cx="120" cy="120" r="106" fill="none" stroke="rgba(212,175,55,0.25)" stroke-width="1.2" stroke-dasharray="4 8" class="cosmic-loader__orbit-cw"/>
      <circle cx="120" cy="120" r="98" fill="none" stroke="#F5B700" stroke-width="2" stroke-dasharray="65 35 12 35" stroke-linecap="round" class="cosmic-loader__orbit-cw"/>
      <polygon points="120,36 193,78 193,162 120,204 47,162 47,78" fill="none" stroke="rgba(245,183,0,0.25)" stroke-width="1" class="cosmic-loader__orbit-ccw"/>
      <circle cx="120" cy="120" r="78" fill="none" stroke="#D4AF37" stroke-width="1.5" stroke-dasharray="95 160" class="cosmic-loader__orbit-ccw"/>
      <g class="cosmic-loader__emblem">
        <path d="M134 86 A35 35 0 1 0 144 150 A28 28 0 1 1 134 86 Z" fill="#F5B700"/>
        <g transform="translate(115 120)">
          <path d="M0 0 C-6 -12 -18 -12 -18 -3 C-18 3 -8 4 0 0 Z" fill="#FDE68A" transform="rotate(-15)"/>
          <path d="M0 0 C6 -12 18 -12 18 -3 C18 3 8 4 0 0 Z" fill="#F5B700" transform="rotate(15)"/>
          <path d="M0 0 C-6 12 -18 12 -18 3 C-18 -3 -8 -4 0 0 Z" fill="#F5B700" transform="rotate(15)"/>
          <path d="M0 0 C6 12 18 12 18 3 C18 -3 8 -4 0 0 Z" fill="#D4AF37" transform="rotate(-15)"/>
          <path d="M0 2 Q-2 11 -7 16" fill="none" stroke="#FDE68A" stroke-width="1.6" stroke-linecap="round"/>
        </g>
      </g>
    </svg>
    <p class="cosmic-loader__eyebrow">CLASSROOM PORTAL</p>
    <p class="cosmic-loader__progress">INITIALIZING <output id="cosmic-pct">0%</output></p>
  `;
  document.body.append(loader);

  let startedAt = null;
  let animationComplete = reducedMotion;
  let pageLoaded = document.readyState === "complete";
  let finished = false;

  const hide = () => {
    if (finished) return;
    finished = true;
    loader.classList.add("is-leaving");
    window.setTimeout(() => loader.remove(), reducedMotion ? 30 : 520);
  };

  const finishWhenReady = () => {
    if (animationComplete && pageLoaded) hide();
  };

  const animateProgress = (timestamp) => {
    if (startedAt === null) startedAt = timestamp;
    const progress = reducedMotion ? 1 : Math.min((timestamp - startedAt) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const output = loader.querySelector("#cosmic-pct");
    if (output) output.textContent = Math.floor(eased * 100) + "%";

    if (progress < 1) {
      window.requestAnimationFrame(animateProgress);
    } else {
      animationComplete = true;
      finishWhenReady();
    }
  };

  if (!reducedMotion) window.requestAnimationFrame(animateProgress);
  else {
    const output = loader.querySelector("#cosmic-pct");
    if (output) output.textContent = "100%";
  }

  if (!pageLoaded) {
    window.addEventListener("load", () => {
      pageLoaded = true;
      finishWhenReady();
    }, { once: true });
  }
  if (reducedMotion) finishWhenReady();
  window.setTimeout(hide, fallbackMs);
})();