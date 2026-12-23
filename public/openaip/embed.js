// OpenAIP chat widget: one script tag adds a chat launcher and panel to any page.
//   <script src="/openaip/embed.js" defer></script>
// The chat runs in an iframe from your own site (openaip/chat.html), so your page's styles
// cannot break it and it cannot read your page. Nothing is sent to OpenAIP.
(() => {
  const me = document.currentScript;
  if (!me || window.__openaipChat) return;
  window.__openaipChat = true;
  const base = new URL("./", me.src).href;
  const site = new URL("../", base).href;

  fetch(`${site}openaip.config.json`).then((r) => (r.ok ? r.json() : {})).catch(() => ({})).then((cfg) => {
    // Count this page view on the owner's own server. No cookie and no id; skipped if the browser asks not to be tracked.
    if (cfg.stats === true && /^https?:\/\//.test(cfg.server || "") && !navigator.globalPrivacyControl) {
      let ref = "";
      try { const u = new URL(document.referrer); if (u.host !== location.host) ref = u.hostname; } catch { /* no referrer */ }
      navigator.sendBeacon(`${cfg.server}/api/track`, JSON.stringify({ k: "view", path: location.pathname, ref }));
    }
    if (cfg.enabled === false) return;
    const color = /^#[0-9a-f]{6}$/i.test(cfg.color || "") ? cfg.color : "#0847F7";
    const left = cfg.position === "left";
    const brand = String(cfg.brand || "").slice(0, 60);
    const css = document.createElement("style");
    css.textContent = `
.oaip-btn,.oaip-panel{position:fixed;bottom:20px;${left ? "left" : "right"}:20px;z-index:2147483000;font:16px system-ui,sans-serif}
.oaip-btn{width:58px;height:58px;border:0;border-radius:50%;background:${color};color:#fff;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.28);display:flex;align-items:center;justify-content:center;padding:0}
.oaip-btn:focus-visible{outline:3px solid #fff;outline-offset:2px;box-shadow:0 0 0 5px ${color}}
.oaip-btn svg{width:28px;height:28px}
.oaip-panel{bottom:90px;width:380px;max-width:calc(100vw - 40px);height:600px;max-height:calc(100vh - 110px);border-radius:16px;overflow:hidden;background:#fff;box-shadow:0 12px 40px rgba(0,0,0,.28);display:none}
.oaip-panel.on{display:block}
.oaip-wait{position:absolute;inset:0;display:flex;flex-direction:column;background:#fff;color:#59636e}
.oaip-wait[hidden]{display:none}
.oaip-wait header{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;background:${color};color:#fff;font-weight:700}
.oaip-wait header button{border:0;background:none;color:#fff;font-size:26px;line-height:1;cursor:pointer;padding:0 4px}
.oaip-wait div{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px}
.oaip-wait i{width:38px;height:38px;border-radius:50%;border:4px solid #dfe6f5;border-top-color:${color};animation:oaip-spin .8s linear infinite}
@keyframes oaip-spin{to{transform:rotate(360deg)}}.oaip-panel iframe{border:0;width:100%;height:100%;display:block}
@media(max-width:480px){.oaip-panel{inset:0;bottom:0;width:100%;max-width:none;height:100%;max-height:none;border-radius:0}.oaip-btn.hide{display:none}}`;
    document.head.append(css);

    const btn = document.createElement("button");
    btn.className = "oaip-btn";
    btn.type = "button";
    btn.setAttribute("aria-label", brand ? `Chat with ${brand}` : "Open chat");
    btn.setAttribute("aria-expanded", "false");
    const iconSvg = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H10l-5 4v-4H4z"/></svg>';
    const logoOk = typeof cfg.logo === "string" && (/^https:\/\/[^\s"'<>]+$/.test(cfg.logo) || /^\/[A-Za-z0-9_\-./]+$/.test(cfg.logo)) && !cfg.logo.includes("..") && !cfg.logo.startsWith("//");
    btn.innerHTML = iconSvg;
    if (logoOk) { // the owner's logo replaces the chat icon on the button; if it fails to load, the icon returns
      const img = document.createElement("img");
      img.src = new URL(cfg.logo, site).href; img.alt = "";
      img.style.cssText = "width:36px;height:36px;border-radius:50%;object-fit:contain;padding:4px;box-sizing:border-box;background:#fff";
      img.addEventListener("load", () => btn.replaceChildren(img));
    }
    const panel = document.createElement("div");
    panel.className = "oaip-panel";
    panel.setAttribute("role", "region"); // a side panel, not a pop-up asking a question
    panel.setAttribute("aria-label", brand ? `Chat with ${brand}` : "Chat");
    const frame = document.createElement("iframe");
    frame.title = "Chat";
    const wait = document.createElement("div"); // shown until the chat says it is ready, so the panel is never blank
    wait.className = "oaip-wait";
    wait.innerHTML = '<header><span></span><button type="button" aria-label="Close chat">&times;</button></header><div role="status"><i></i>Loading chat…</div>';
    wait.querySelector("span").textContent = brand || "Chat";
    wait.querySelector("button").addEventListener("click", () => toggle(false));
    panel.append(frame, wait);
    const load = () => {
      if (frame.src) return;
      frame.addEventListener("load", () => setTimeout(() => { wait.hidden = true; }, 15000), { once: true });
      frame.src = `${base}chat.html`;
    };
    document.body.append(panel, btn);

    const toggle = (on) => {
      if (on) load();
      panel.classList.toggle("on", on);
      btn.classList.toggle("hide", on);
      btn.setAttribute("aria-expanded", String(on));
      if (on) frame.focus(); else btn.focus();
    };
    btn.addEventListener("click", () => toggle(true));
    for (const type of ["pointerenter", "touchstart", "focus"]) btn.addEventListener(type, load, { once: true, passive: true });
    // Fetch the chat quietly after the page has finished, unless the visitor is saving data.
    const early = () => setTimeout(() => { if (!navigator.connection?.saveData) load(); }, 1500);
    if (document.readyState === "complete") early(); else window.addEventListener("load", early, { once: true });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && panel.classList.contains("on")) toggle(false); });
    window.addEventListener("message", (e) => { if (e.origin !== new URL(base).origin) return;
      if (e.data?.openaip === "close") toggle(false);
      if (e.data?.openaip === "ready" && e.source === frame.contentWindow) wait.hidden = true; });
  });
})();
