// Starts the chat inside the panel. Everything loads from your own site.
const site = new URL("../", import.meta.url).href;
const status = document.getElementById("oc-status");
const config = await fetch(`${site}openaip.config.json`).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));

if (/^#[0-9a-f]{6}$/i.test(config.color || "")) document.documentElement.style.setProperty("--oc", config.color);
const brand = String(config.brand || "").slice(0, 60);
const logoOk = typeof config.logo === "string" && (/^https:\/\/[^\s"'<>]+$/.test(config.logo) || /^\/[A-Za-z0-9_\-./]+$/.test(config.logo)) && !config.logo.includes("..") && !config.logo.startsWith("//");
if (logoOk) {
  const img = document.createElement("img");
  img.src = new URL(config.logo, site).href; img.alt = ""; img.className = "oc-logo";
  img.addEventListener("error", () => img.remove());
  document.getElementById("oc-brand").before(img);
}
if (brand) { document.getElementById("oc-brand").textContent = brand; document.title = `Chat with ${brand}`; }
document.getElementById("oc-close").addEventListener("click", () => parent.postMessage({ openaip: "close" }, location.origin));

// "Powered by OpenAIP" is on by default. Set "poweredBy": false in openaip.config.json to hide it.
if (config.poweredBy !== false) {
  const foot = document.getElementById("oc-foot");
  const url = /^https:\/\//.test(config.poweredByUrl || "") ? config.poweredByUrl : "https://openaip.vercel.app/";
  foot.insertAdjacentHTML("beforeend", `<a href="${url}" target="_blank" rel="noopener">⚡ by OpenAIP</a>`);
  foot.hidden = false;
}

const logTo = config.logs === true && /^https?:\/\//.test(config.server || "") ? `${config.server}/api/chatlog` : "";
if (logTo) { // visitors are told before they type
  const foot = document.getElementById("oc-foot"), note = document.createElement("span");
  note.className = "oc-note"; note.textContent = "This chat is saved for the site owner for 30 days.";
  foot.prepend(note); foot.hidden = false;
}
function record() {
  const list = document.getElementById("ns-msgs");
  if (!list) return;
  const ids = new WeakMap(); // one id per conversation; "New chat" starts another
  let timer, last = "";
  const send = () => {
    clearTimeout(timer);
    const all = [...list.querySelectorAll(".ns-msg.user, .ns-msg.bot:not(.ns-turn-status):not(.ns-consent):not(.ns-linker)")];
    const first = all.findIndex((el) => el.classList.contains("user"));
    if (first < 0) return;
    if (!ids.has(all[first])) ids.set(all[first], crypto.randomUUID());
    const body = JSON.stringify({ id: ids.get(all[first]), messages: all.slice(first).map((el) => ({ role: el.classList.contains("user") ? "user" : "bot", text: el.innerText.slice(0, 2000) })) });
    if (body === last) return;
    last = body;
    fetch(logTo, { method: "POST", body, keepalive: body.length < 60000 }).catch(() => {});
  };
  new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(send, 1500); }).observe(list, { childList: true, subtree: true, characterData: true });
  addEventListener("pagehide", send);
}

try {
  const { boot } = await import("../runtime/index.js");
  const booted = await boot("#agent-app", { originUrl: site, sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", site).href });
  status.textContent = "";
  if (logTo) record();
  const engine = booted.engine;
  const needsKey = !engine.mockLLM && !engine.publisherFundedLLM && (!engine.byokKey || engine.byokKey === "demo");
  // Suggested questions from character.json: shown until the visitor uses one.
  const character = await fetch(`${site}character.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const ideas = Array.isArray(character?.suggestions) ? character.suggestions.filter((x) => typeof x === "string" && x).slice(0, 4) : [];
  const bar = document.querySelector("#agent-app .ns-inputbar");
  if (ideas.length && bar && !needsKey) {
    const box = document.createElement("div");
    box.className = "oc-chips";
    for (const q of ideas) {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = q;
      b.addEventListener("click", () => { const input = document.getElementById("ns-input"); input.value = q; input.dispatchEvent(new Event("input", { bubbles: true })); document.querySelector("#agent-app .ns-send").click(); box.remove(); });
      box.append(b);
    }
    bar.before(box);
  }
  if (!needsKey && config.greeting) {
    const first = document.querySelector("#ns-msgs .ns-msg.bot");
    if (first) first.textContent = String(config.greeting).slice(0, 300);
  }
} catch (error) {
  status.textContent = "The chat could not load. Please try again later.";
  console.error("OpenAIP chat failed to start", error);
}
parent.postMessage({ openaip: "ready" }, location.origin); // hides the loading spinner
