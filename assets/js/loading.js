/* Inject the Editorial Badge & Progress Bar loader across ClassVerse pages. */
(() => {
  "use strict";
  if (document.getElementById("hub-badge-loader")) return;
  const duration = 2500, fallbackMs = 8000;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fontLink = document.createElement("link");
  fontLink.rel = "stylesheet";
  fontLink.href = "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Thai:wght@500;600&family=JetBrains+Mono:wght@600;700;800&display=swap";
  document.head.append(fontLink);
  const loader = document.createElement("div");
  loader.id = "hub-badge-loader";
  loader.setAttribute("role", "status");
  loader.setAttribute("aria-live", "polite");
  loader.setAttribute("aria-label", "กำลังเตรียมเว็บไซต์ ClassVerse");
  loader.innerHTML = '<div class="hub-loader__art" aria-hidden="true"><svg viewBox="0 0 200 200" focusable="false"><circle cx="100" cy="100" r="90" fill="none" stroke="#DDD7CA" stroke-width="1.2" stroke-dasharray="4 6" class="hub-loader__ring-cw"/><circle cx="100" cy="100" r="78" fill="none" stroke="#274934" stroke-width="2" stroke-dasharray="75 45 12 45" stroke-linecap="round" class="hub-loader__ring-ccw"/><circle cx="100" cy="22" r="3.5" fill="#C87D55" class="hub-loader__ring-ccw"/></svg><div class="hub-loader__emblem"><svg viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round" focusable="false"><g class="hub-loader__asterisk"><line x1="12" y1="3.5" x2="12" y2="20.5"/><line x1="3.5" y1="12" x2="20.5" y2="12"/><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></g></svg></div></div><p class="hub-loader__eyebrow"><span class="spark" aria-hidden="true">✦</span><span>CLASSROOM HUB</span><span class="rule" aria-hidden="true"></span></p><div id="badge-pct">0%</div><div class="hub-loader__track" role="progressbar" aria-label="กำลังโหลดเว็บไซต์" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div id="badge-bar"></div></div>';
  document.body.append(loader);
  let startedAt = null, animationComplete = reducedMotion;
  let pageLoaded = document.readyState === "complete", finished = false;
  const hide = () => {
    if (finished) return;
    finished = true;
    loader.classList.add("is-leaving");
    window.setTimeout(() => loader.remove(), reducedMotion ? 30 : 520);
  };
  const finishWhenReady = () => { if (animationComplete && pageLoaded) hide(); };
  const animateProgress = (timestamp) => {
    if (startedAt === null) startedAt = timestamp;
    const progress = reducedMotion ? 1 : Math.min((timestamp - startedAt) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3), percentage = Math.floor(eased * 100);
    const output = loader.querySelector("#badge-pct"), bar = loader.querySelector("#badge-bar");
    const track = loader.querySelector('[role="progressbar"]');
    if (output) output.textContent = percentage + "%";
    if (bar) bar.style.width = (eased * 100) + "%";
    if (track) track.setAttribute("aria-valuenow", String(percentage));
    if (progress < 1) window.requestAnimationFrame(animateProgress);
    else { animationComplete = true; finishWhenReady(); }
  };
  if (!reducedMotion) window.requestAnimationFrame(animateProgress);
  else {
    const output = loader.querySelector("#badge-pct"), bar = loader.querySelector("#badge-bar");
    const track = loader.querySelector('[role="progressbar"]');
    if (output) output.textContent = "100%";
    if (bar) bar.style.width = "100%";
    if (track) track.setAttribute("aria-valuenow", "100");
  }
  if (!pageLoaded) window.addEventListener("load", () => { pageLoaded = true; finishWhenReady(); }, { once: true });
  if (reducedMotion) finishWhenReady();
  window.setTimeout(hide, fallbackMs);
})();
