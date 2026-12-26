import { NODES, balanceOf, recentTransfers, blockTimes, usd, validTxHash, verifyPayment } from "./core/chain.js";
import { MAX_SETTINGS, serverBase, validLogo, encodeSettings, cleanCharacter, characterText, DEFAULT_CHARACTER, buildFiles, DEFAULT_RIGHTS, DEFAULT_CHAT, DEFAULT_PAY, CHAINS, validWallet, UPSTREAMS, PLATFORMS, installPrompt, serverPrompt, relayBase, payProblems, needsServer, gateNetwork } from "./core/generate.js";
import { accessItems, DEFAULT_PRICE } from "./core/access.js";
import { analyseLog, SAMPLE_LOG } from "./core/traffic.js";
import { createKey, signReceipt, verifyReceipt } from "./core/receipts.js";
import { zip } from "./core/zip.js";
import { solve } from "./core/pow.js";

const STORE = "openaip.v1";
const app = document.getElementById("app");
const esc = (v) => String(v ?? "").replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&#39;" }[c]));
const HINTS = { creators: "Add the address of your site or portfolio. You can register individual works by link afterwards.", researchers: "Add your lab or publications site. You can register papers and datasets by link afterwards.", businesses: "Add your shop or business site. We look for products and services.", publishers: "Add your publication. We look for articles and feeds." };

let state = null;
let tab = "Overview";
let notice = "";
try { state = JSON.parse(localStorage.getItem(STORE)); } catch { /* storage unavailable or damaged */ }
// Older saved data has no chat, payment or setup settings: fill in defaults.
const ensure = () => { if (!state) return; state.chat = { ...DEFAULT_CHAT, ...state.chat }; state.pay = { ...DEFAULT_PAY, ...state.pay, custom: { ...DEFAULT_PAY.custom, ...state.pay?.custom } }; state.setup ||= {}; state.site = { stats: false, logs: false, access: {}, docs: [], ...state.site }; state.character = { ...DEFAULT_CHARACTER, ...state.character, faqs: Array.isArray(state.character?.faqs) ? state.character.faqs : [], suggestions: Array.isArray(state.character?.suggestions) ? state.character.suggestions : [] }; state.platform ||= "static"; state.setup.useAccess ??= Object.values(state.site.access).some((c) => c.a && c.a !== "free"); state.setup.usePay ??= state.pay.gate === true; tidyAddresses(state); };
ensure();
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch { notice = "This browser is not saving data. Download a backup before you leave."; } };
const download = (name, blob) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
// The chat widget and its engine are plain files on this site. Add them to the ZIP as bytes.
async function withChatFiles(text) {
  const server = needsServer(state.chat, state.pay, state.site) || Object.keys(text).some((n) => n.startsWith("openaip-server/"));
  if (!state.chat.enabled && !state.site.stats && !server) return text;
  const list = await fetch(new URL("openaip/bundle.json", location.href)).then((r) => { if (!r.ok) throw new Error("file list missing"); return r.json(); });
  const out = { ...text };
  for (const name of list.files) {
    if (name.startsWith("openaip-server/") && !server) continue; // only for owners who run their own server
    if (name in out) continue; // the owner's own lists replace the samples
    if (!state.chat.enabled && !name.startsWith("openaip-server/") && name !== "openaip/embed.js") continue;
    const res = await fetch(new URL(name, location.href));
    if (!res.ok) throw new Error(`${name} (${res.status})`);
    out[name] = new Uint8Array(await res.arrayBuffer());
  }
  return out;
}
// One link that builds this owner's files on request (stateless; settings ride in the link).
const bundleLink = () => {
  const u = new URL("api/bundle", location.href);
  u.searchParams.set("domain", state.report.domain);
  u.searchParams.set("s", encodeSettings({ rights: state.rights, chat: state.chat, pay: state.pay, character: state.character, site: state.site }));
  return u.href;
};
const installOpts = () => {
  const link = bundleLink(), server = needsServer(state.chat, state.pay, state.site);
  const fits = new URL(link).searchParams.get("s").length <= MAX_SETTINGS; // too many rules for a link: fall back to the ZIP
  return { bundleUrl: fits ? link : "", consoleUrl: location.origin + location.pathname, server, chat: state.chat.enabled, config: state.chat.enabled || !!state.site.stats, docs: state.site.docs.map((d) => d.name), needsAddress: server && serverBase(state.chat, state.report) === state.report.origin };
};
const files = () => buildFiles(state.report, state.resources, state.rights, state.token, { chat: state.chat, pay: state.pay, character: state.character, site: state.site });
const table = (head, rows, empty) => rows.length ? `<div class="scroll"><table><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>` : `<p class="muted">${empty}</p>`;

async function scan(domain) {
  let response, data, bits = 16;
  for (let attempt = 0; attempt < 2; attempt++) {
    const pow = await solve(domain, bits); // quick anti-bot check, about a second
    try { response = await fetch("/api/scan", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ domain, pow, relay: state && needsServer(state.chat, state.pay) && state.chat.relayUrl ? relayBase(state.chat, { origin: "" }) : undefined }) }); }
    catch { throw new Error("Could not reach the scanner. Check your connection and try again."); }
    data = await response.json().catch(() => null);
    if (response.status === 400 && data?.needBits && data.needBits !== bits && data.needBits <= 22) { bits = data.needBits; continue; }
    break;
  }
  if (!response.ok || !data?.checks) throw new Error(data?.error || "The scanner is not available on this host.");
  return data;
}

function adopt(report) {
  const same = state?.report.origin === report.origin;
  const manual = same ? state.resources.filter((r) => r.source === "manual") : [];
  const previous = same ? state : {};
  state = {
    log: null, receipts: [], pledges: [], key: null, rights: { ...DEFAULT_RIGHTS }, ...previous,
    token: previous.token || `openaip-${crypto.randomUUID()}`,
    report,
    resources: [...manual, ...report.resources.filter((r) => !manual.some((m) => m.url === r.url))],
  };
  state.verified = report.claimToken === state.token || report.claimVerified === true;
  ensure();
  if (state.chat.enabled ? report.install?.widgetScript && report.install?.chatPage : report.agentManifest) state.setup.check = "done";
  save();
}

function allOn() { for (const id of ["chat", "stats", "logs", "access", "pay"]) setFeature(id, true); }
function begin() {
  allOn();
  state.rights["ai-train"] = true;
  state.rights.credit ||= state.report.domain;
  state.chat.brand ||= "Astro";
  tab = "Setup"; state.setup.step = "features"; save();
}
function start() {
  const type = new URLSearchParams(location.search).get("type");
  app.innerHTML = `<div class="start"><h1>Register your website</h1><p class="lead">${esc(HINTS[type] || "Enter your domain. We read its public pages and show what AI agents can understand.")}</p>
  <form id="scan"><label for="domain">Domain</label><div class="row"><input id="domain" name="domain" placeholder="example.com" autocomplete="url" required maxlength="300"><button class="btn">Scan website</button></div><p class="msg" role="status" id="status"></p></form>
  <p class="muted">No account needed. Your settings stay in this browser. The domain is sent to our scanner, which reads public files only.</p>
  <label for="import">Or restore a backup</label><input type="file" id="import" accept="application/json"></div>`;
}

const views = {
  Overview() {
    const r = state.report;
    const missing = r.checks.filter((c) => !c.ok);
    const on = FEATURES.filter((f) => f.on());
    return `<div class="hello"><div><h2>${missing.length ? "Finish setting up" : "Your site is AI-ready"}</h2><p>${missing.length ? `${missing.length} thing${missing.length === 1 ? "" : "s"} missing on ${esc(r.domain)}.` : "Every check passed."}</p></div><button class="btn" data-tab="Setup">${state.setup.step ? "Continue setup" : "Start setup"}</button></div>
    <div class="tiles"><div class="tile"><small>AI readiness</small><strong>${esc(r.score)}</strong><small>out of 100</small></div><div class="tile"><small>Pages found</small><strong>${state.resources.length}</strong></div><div class="tile"><small>Ownership</small><strong>${state.verified ? "Verified" : "Not yet"}</strong></div></div>
    <div class="card"><h3>Turned on</h3><p class="chips"><span>AI-ready files</span>${on.map((f) => `<span>${f.title}</span>`).join("")}</p><button class="btn alt sm" data-do="wiz" data-to="features">Change</button></div>
    ${missing.length ? `<div class="card"><h3>Missing</h3><ul class="checks">${missing.map((c) => `<li class="nope"><b>!</b><div>${esc(c.label)}<small>${esc(c.fix)}</small></div></li>`).join("")}</ul></div>` : ""}
    <div class="row"><button class="btn alt" data-do="rescan">Scan again</button></div>`;
  },
  Resources() {
    const card = (r, i) => `<li><details><summary>${esc(r.title || "Untitled")}</summary>
      <label>Title<input data-res="${i}" data-field="title" value="${esc(r.title)}"></label>
      <label>Type<select data-res="${i}" data-field="type">${["product", "article", "service", "resource"].map((t) => `<option${t === r.type ? " selected" : ""}>${t}</option>`).join("")}</select></label>
      <label>Address</label><p><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.url)}</a></p></details>
      <button class="btn alt sm" data-do="remove" data-i="${i}" aria-label="Remove ${esc(r.title)}">Remove</button></li>`;
    return `<h2>Your content</h2><p class="muted">These go into your feed and agent network. Open one to edit it.</p>
    ${state.resources.length ? `<ul class="content">${state.resources.map(card).join("")}</ul>` : '<div class="card"><p class="muted">Nothing found yet.</p></div>'}
    <form id="add" class="card"><h3>Add content</h3><div class="grid2"><label>Address<input name="url" type="url" placeholder="https://…" required></label><label>Title<input name="title" required maxlength="120"></label></div><div class="row"><button class="btn">Add</button></div></form>`;
  },
  Rights() {
    const g = state.rights;
    const box = (id, label) => toggle(`data-right="${id}"`, g[id], label);
    return `<h2>Rights</h2><p class="muted">Published as RSL 1.0. It states your terms; it is not legal advice.</p>
    ${licenceCard()}
    <div class="card"><h3>AI use</h3><div class="ticks">${box("search", "Allow search results")}${box("ai-input", "Allow use in AI answers")}${box("ai-index", "Allow AI indexing")}${box("ai-train", "Allow AI training")}</div></div>
    <div class="card"><h3>Payment terms</h3><div class="grid2"><label>Terms<select data-right="payment">${[["free", "Free"], ["attribution", "Free with attribution"], ["crawl", "Pay per crawl"], ["use", "Pay per use"], ["subscription", "Subscription"]].map(([v, l]) => opt(v, l, g.payment)).join("")}</select></label>${field("Amount in USD (paid terms only)", 'data-right="amount" inputmode="decimal"', g.amount, 'placeholder="0.01"')}</div></div>${nextBar()}`;
  },
  Data() {
    return `<h2>Dashboard data</h2><p class="muted">Your setup is stored only in this browser.</p>
    <div class="card"><h3>Back up</h3><p class="muted">Save a copy, so you can restore it later or on another device.</p><div class="row"><button class="btn" data-do="backup">Download backup</button></div></div>
    <div class="card danger"><h3>Delete data</h3><p class="muted">Removes this site and your signing key from this browser. It cannot be undone.</p><div class="row"><button class="btn alt" data-do="delete">Delete data</button></div></div>`;
  },
  Files() {
    return `<h2>Publish or export</h2><p class="muted">Upload these to your own site. See INSTALL.txt for where each goes. The ZIP also adds the chat files (the openaip/ and runtime/ folders, about 2 MB).</p><div class="card"><button class="btn" data-do="zip">Download all as ZIP</button></div>
    <div class="card">${Object.entries(files()).map(([n, c]) => `<details><summary>${esc(n)}</summary><pre>${esc(c)}</pre></details>`).join("")}</div>`;
  },
  "AI activity"() {
    const l = state.log;
    const count = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => [esc(k), v]);
    return `<h2>AI activity</h2><p class="muted">Upload a server access log (combined format). It is read in your browser and not uploaded. Crawlers are identified by user-agent text, which can be faked.</p>
    <div class="card"><label for="log">Access log</label><input type="file" id="log"><div class="row"><button class="btn alt" data-do="sample">Load demo log</button>${l ? '<button class="btn alt" data-do="clearlog">Clear</button>' : ""}</div></div>
    ${!l ? '<p class="muted">No activity yet.</p>' : `${l.demo ? '<p class="msg"><span class="tag">Demo data</span> These are not real visits to your site.</p>' : ""}<p>${l.lines} log lines read.</p>
    <h3>AI crawlers and fetchers</h3>${table(["Agent", "Visits"], count(l.agents), "None found.")}<h3>Referrals from AI assistants</h3>${table(["Source", "Visits"], count(l.referrals), "None found.")}
    <h3>Most requested by agents</h3>${table(["Page", "Visits"], count(l.pages).slice(0, 10), "None.")}<h3>Recent records</h3>${table(["Time", "Who", "Page"], l.records.slice(0, 20).map((r) => [esc(r.time), esc(r.who), esc(r.path)]), "None.")}`}`;
  },
  Receipts() {
    return `<h2>Usage receipts</h2><p class="muted">Record a reported use of your work and sign it with a key held in this browser. A valid signature shows the record has not changed since signing. It does not prove the use happened.</p>
    <form id="receipt" class="card"><label for="ru">Resource</label><select id="ru" name="url" required>${state.resources.map((r) => `<option value="${esc(r.url)}">${esc(r.title)}</option>`).join("")}</select><label for="ra">Used by</label><input id="ra" name="agent" required maxlength="80" placeholder="Agent or service name"><label for="rp">Purpose</label><input id="rp" name="purpose" required maxlength="120" placeholder="Cited in an answer"><div class="row"><button class="btn"${state.resources.length ? "" : " disabled"}>Sign receipt</button></div></form>
    <div class="card"><h3>History</h3>${table(["Date", "Used by", "Resource", ""], state.receipts.map((x, i) => [esc(x.body.at.slice(0, 10)), esc(x.body.agent), esc(x.body.resource), `<button class="btn alt" data-do="verify" data-i="${i}">Verify</button> <button class="btn alt" data-do="export-receipt" data-i="${i}">Export</button>`]), "No receipts yet.")}</div>`;
  },
  Rewards() {
    const total = state.pledges.reduce((n, p) => n + p.amount, 0);
    return `<h2>Rewards</h2><p class="muted">A record of rewards that people have promised. <strong>No payments are connected and no money moves.</strong></p><div class="tiles"><div class="tile"><small>Pledged, unpaid</small><strong>$${total.toFixed(2)}</strong></div></div>
    <form id="pledge" class="card"><h3>Record a pledge</h3><div class="row"><input name="from" placeholder="From" required maxlength="80" aria-label="From"><input name="amount" type="number" min="0.01" step="0.01" placeholder="USD" required aria-label="Amount in USD"><button class="btn">Add</button></div></form>
    <div class="card"><h3>History</h3>${table(["Date", "From", "Amount"], state.pledges.map((p) => [esc(p.at.slice(0, 10)), esc(p.from), `$${p.amount.toFixed(2)}`]), "No pledges yet.")}</div>`;
  },
};

// ---- Setup, AI Chat, Get paid, Install ----
// Screens are grouped under a few sidebar links. The first screen in each group opens by default.
const NAV = [
  { name: "Home", icon: "i-globe", views: [["Overview", "Home"]] },
  { name: "Setup", icon: "i-control", views: [["Setup", "Setup"]] },
  { name: "Pages", icon: "i-receipt", views: [["Access", "Access"], ["Resources", "Your content"]] },
  { name: "Chat", icon: "i-agent", views: [["AI Chat", "Look"], ["Character", "Voice"], ["Chat logs", "Conversations"]] },
  { name: "Analytics", icon: "i-discover", views: [["Analytics", "Visitors"], ["AI activity", "Log reader"]] },
  { name: "Payments", icon: "i-wallet", views: [["Get paid", "Wallet"], ["Payments", "Received"]] },
  { name: "Settings", icon: "i-server", views: [["Rights", "Rights"], ["Advanced", "Server"], ["Files", "Files"], ["Receipts", "Receipts"], ["Rewards", "Rewards"], ["Data", "Dashboard data"]] },
];
const tip = (text) => `<details class="tip"><summary aria-label="What is this?">?</summary><span>${text}</span></details>`;
const SERVER_WHY = "A small free project on your own Vercel account. It counts visits, saves chats, shows your paid files only after payment, and keeps secret keys off your website. OpenAIP never holds your data or money.";
function serverCard() {
  const set = hasAddress() && !state.setup.editServer;
  return set ? `<div class="card connected"><span class="dot">✓</span><div><strong>Server connected</strong><small>${esc(state.chat.relayUrl)}</small></div><button class="btn alt sm" data-do="editserver">Change</button></div>`
    : `<div class="card"><h3>Your server address ${tip(SERVER_WHY)}</h3>${field("Enter it once. Every screen uses it.", 'data-chat="relayUrl" inputmode="url"', state.chat.relayUrl, 'placeholder="https://openaip-server-yourname.vercel.app"')}</div>`;
}
const keyField = () => field("Admin key (the password you set on your server; never saved here)", 'type="password" id="adminkey" autocomplete="off"', adminKey);
const LICENCES = { "": "All rights reserved", "cc-by": "Open, credit required (CC BY)", "cc-by-sa": "Open, credit and share alike (CC BY-SA)", "cc-by-nc": "Non-commercial only, with credit (CC BY-NC)", "cc0": "Public domain (CC0)" };
const licenceCard = () => `<div class="card"><h3>Copyright and licence ${tip("Published in license.xml using the RSL standard. It states your terms to people and machines. It does not enforce them.")}</h3><div class="grid2">${field("Rights holder", 'data-right="credit" maxlength="120"', state.rights.credit, `placeholder="${esc(state.report.domain)}"`)}<label>Licence<select data-right="license">${Object.entries(LICENCES).map(([k, v]) => opt(k, v, state.rights.license || "")).join("")}</select></label></div></div>`;
const nextBar = () => '<p class="saved">Saved automatically in this browser.</p>';
const field = (label, attr, value, extra = "") => `<label>${label}<input ${attr} value="${esc(value)}" ${extra}></label>`;
const opt = (v, l, cur) => `<option value="${esc(v)}"${v === cur ? " selected" : ""}>${esc(l)}</option>`;

// ---- Guided setup ----
const FEATURES = [
  { id: "chat", icon: "i-agent", title: "AI chat", text: "A chat box that answers visitors.", on: () => state.chat.enabled },
  { id: "stats", icon: "i-globe", title: "Visitor and AI analytics", text: "See people, countries and AI agents.", on: () => state.site.stats, server: true },
  { id: "access", icon: "i-control", title: "Block or charge AI agents", text: "Choose what AI can read.", on: () => state.setup.useAccess, server: true },
  { id: "pay", icon: "i-wallet", title: "Get paid", text: "USDC to your wallet, using x402.", on: () => state.setup.usePay, server: true },
  { id: "logs", icon: "i-receipt", title: "Saved chats", text: "Read what visitors asked.", on: () => state.site.logs, server: true },
];
function setFeature(id, on) {
  if (id === "chat") state.chat.enabled = on;
  if (id === "stats") state.site.stats = on;
  if (id === "logs") { state.site.logs = on; if (on) state.chat.enabled = true; }
  if (id === "access") {
    state.setup.useAccess = on;
    if (!on) { state.setup.savedAccess = state.site.access; state.site.access = {}; if (!state.setup.usePay) state.pay.gate = false; }
    else if (state.setup.savedAccess) { state.site.access = state.setup.savedAccess; delete state.setup.savedAccess; }
  }
  if (id === "pay") {
    state.setup.usePay = on; state.pay.gate = on;
    if (on) setFeature("access", true); // paying needs something to pay for
    else for (const c of Object.values(state.site.access)) if (c.a === "paid") c.a = "free";
  }
}
const needsOwnServer = () => FEATURES.some((f) => f.server && f.on()) || state.chat.whoPays === "owner";
const hasAddress = () => serverBase(state.chat, state.report) !== state.report.origin;
const wizardSteps = () => [["features", "Choose"], ["details", "Set up"], ...(needsOwnServer() ? [["server", "Server"]] : []), ["install", "Install"], ["check", "Check"]];
const toggle = (attr, checked, label) => `<label class="tick"><input type="checkbox" ${attr}${checked ? " checked" : ""}><span>${label}</span></label>`;

function detailsStep() {
  const g = state.rights, c = state.chat, p = state.pay;
  const cards = [licenceCard(), `<div class="card"><h3>What may AI do with your content?</h3><div class="ticks">${[["search", "Show it in search"], ["ai-input", "Use it in AI answers"], ["ai-index", "Index it"], ["ai-train", "Train AI on it"]].map(([id, l]) => toggle(`data-right="${id}"`, g[id], l)).join("")}</div></div>`];
  if (c.enabled) cards.push(`<div class="card"><h3>Customize your AI chatbot</h3><div class="grid2">${field("Name", 'data-chat="brand" maxlength="60"', c.brand, 'placeholder="Astro"')}<label>Colour<input type="color" data-chat="color" value="${esc(c.color)}"></label></div>${field("Greeting", 'data-chat="greeting" maxlength="300"', c.greeting, 'placeholder="Hi! How can I help?"')}<div class="foot"><p class="muted">Visitors use their own AI key, so it costs you nothing.</p><button class="btn alt sm" data-tab="AI Chat">More options</button></div></div>`);
  if (state.setup.usePay) cards.push(`<div class="card"><h3>Where should money go?</h3><div class="grid2">${field("Your wallet address", 'data-pay="wallet" autocomplete="off" spellcheck="false"', p.wallet, 'placeholder="0x…"')}<label>Network<select data-pay="chain">${["base-usdc", "base-sepolia-usdc"].map((k) => opt(k, CHAINS[k].label, p.chain)).join("")}</select></label></div>${p.wallet && !validWallet(p.wallet) ? '<p class="msg err">That address is not complete.</p>' : ""}</div>`);
  if (state.setup.useAccess) cards.push(`<div class="card"><h3>Your pages ${tip("Choose Paid to set a price for a page.")}</h3>${accessTable()}<form id="add" class="inline"><input name="url" type="url" placeholder="${esc(state.report.origin)}/page" required aria-label="Page address"><input name="title" placeholder="Title" required aria-label="Page title" maxlength="120"><button class="btn alt">Add page</button></form></div>`);
  return cards.join("");
}

const serverEnv = () => [...(state.site.stats || state.site.logs ? ["OPENAIP_ADMIN_KEY"] : []), "OPENAIP_ORIGINS", ...(state.chat.whoPays === "owner" ? ["OPENAIP_API_KEY", "OPENAIP_UPSTREAM", "OPENAIP_MODEL"] : [])];
const deployUrl = () => `https://vercel.com/new/clone?${new URLSearchParams({ "repository-url": "https://github.com/thelennyjohnson/openaip/tree/main/public/openaip-server", "project-name": "openaip-server", env: serverEnv().join(","), envDescription: `OPENAIP_ORIGINS is ${state.report.origin}. OPENAIP_ADMIN_KEY is a password you make up (16 or more characters).` })}`;

const paidItems = () => Object.values(state.site.access).some((c) => c.a === "paid");
function serverStepView() {
  const deploy = paidItems() ? "" : `<a class="btn alt" href="${esc(deployUrl())}" target="_blank" rel="noopener">Deploy to Vercel</a>`;
  return `<div class="card"><h3>Set it up with AI ${tip(SERVER_WHY)}</h3><p>This prompt first checks whether you already have a server, then creates or updates it.</p><div class="row"><button class="btn" data-do="copyserver">Copy server prompt</button>${deploy}</div>
  <details class="more"><summary>See the prompt</summary><textarea id="sprompt" readonly rows="10">${esc(serverPrompt(state.report, state.chat, state.pay, state.site))}</textarea></details></div>${serverCard()}`;
}

function installStepView() {
  const prompt = installPrompt(state.report, state.platform, installOpts());
  return `<div class="card center"><h3>Install with one prompt</h3><p>Paste it into an AI tool that can edit your website. It does the rest.</p>
  <label class="narrow">My site runs on<select data-install="platform">${Object.entries(PLATFORMS).map(([k, v]) => opt(k, v, state.platform)).join("")}</select></label>
  ${needsOwnServer() && !hasAddress() ? '<p class="msg err">No server address yet, so server features will be left out. <button class="btn alt sm" data-do="wiz" data-to="server">Add it</button></p>' : ""}
  <button class="btn big" data-do="copyprompt">Copy install prompt</button>
  <p><button class="btn alt sm" data-do="zip">Download the files instead</button></p>
  <details><summary>See the prompt</summary><textarea id="prompt" readonly rows="10">${esc(prompt)}</textarea></details></div>`;
}

const checkStepView = () => `<div class="card"><h3>Is it live?</h3><p>Run this after your site has redeployed.</p><div class="row"><button class="btn" data-do="rescan">Check install</button></div>${checkList()}</div>${state.report.install && unfinished().length ? `<div class="card"><h3>Let AI finish it</h3><p>Copy a prompt that lists what is still missing.</p><div class="row"><button class="btn" data-do="copyfinish">Copy finish prompt</button></div><textarea id="finish" readonly rows="6" hidden>${esc(finishPrompt())}</textarea></div>` : ""}`;

views.Setup = () => {
  const steps = wizardSteps();
  let i = steps.findIndex(([id]) => id === state.setup.step);
  if (i < 0) i = 0;
  const [id] = steps[i];
  const all = FEATURES.every((f) => f.on());
  const titles = { features: "What do you want?", details: "A few details", server: "Your server", install: "Put it on your site", check: "Check it works" };
  const body = id === "features" ? `<label class="default"><input type="checkbox" data-alldefault${all ? " checked" : ""}><span><strong>Default</strong> Turn everything on</span></label><div class="features"><div class="feature on locked"><img src="assets/img/i-credit.webp" alt=""><strong>AI-ready files</strong><span>Rights, credit and a feed. Always included.</span></div>${FEATURES.map((f) => `<label class="feature${f.on() ? " on" : ""}"><input type="checkbox" data-feature="${f.id}"${f.on() ? " checked" : ""}><img src="assets/img/${f.icon}.webp" alt=""><strong>${f.title}</strong><span>${f.text}</span>${f.server ? '<em>Needs a free server</em>' : ""}</label>`).join("")}</div>`
    : id === "details" ? detailsStep() : id === "server" ? serverStepView() : id === "install" ? installStepView() : checkStepView();
  return `<ol class="progress" aria-label="Setup progress">${steps.map(([sid, label], n) => `<li class="${n < i ? "done" : n === i ? "now" : ""}"><button data-do="wiz" data-to="${sid}"${n === i ? ' aria-current="step"' : ""}><b>${n < i ? "✓" : n + 1}</b><span>${label}</span></button></li>`).join("")}</ol>
  <h2>${titles[id]}</h2>${body}
  <div class="wizbar">${i ? `<button class="btn alt" data-do="wiz" data-to="${steps[i - 1][0]}">Back</button>` : "<span></span>"}${i < steps.length - 1 ? `<button class="btn" data-do="wiz" data-to="${steps[i + 1][0]}">Continue</button>` : '<button class="btn" data-tab="Overview">Finish</button>'}</div>`;
};

views["AI Chat"] = () => {
  const c = state.chat, brand = c.brand || state.report.title || state.report.domain;
  const owner = c.whoPays === "owner";
  const radio = (v, l, sub) => `<label class="choice"><input type="radio" name="whoPays" data-chat="whoPays" value="${v}"${c.whoPays === v ? " checked" : ""}> <strong>${l}</strong><br><span class="muted">${sub}</span></label>`;
  return `<h2>AI Chat</h2><p class="muted">A chat box for your own site, like Intercom or Messenger. It runs from files on your site. Nothing goes through OpenAIP.</p>
  <div class="card">${toggle('data-chat="enabled"', c.enabled, "Show the chat box on my site")}</div>
  <div class="two"><div class="card">
  ${field("Chat name (shown at the top)", 'data-chat="brand" maxlength="60"', c.brand, `placeholder="${esc(brand)}"`)}
  ${field("Chat logo (your favicon unless you change it)", 'data-chat="logo" inputmode="url" maxlength="300"', c.logo, 'placeholder="/favicon.ico"')}
  <label>Colour<input type="color" data-chat="color" value="${esc(c.color)}"></label>
  ${field("Greeting (shown when visitors don't need a key)", 'data-chat="greeting" maxlength="300"', c.greeting, 'placeholder="Hi! Ask me about our products."')}
  <label>Position<select data-chat="position">${opt("right", "Bottom right", c.position)}${opt("left", "Bottom left", c.position)}</select></label>
  <label><input type="checkbox" data-chat="poweredBy"${c.poweredBy ? " checked" : ""}> Show "⚡ by OpenAIP" in the chat footer</label>
  </div><div class="preview" aria-label="Preview of your chat box"><div class="pv-head" style="background:${esc(c.color)}">${validLogo(c.logo || "/favicon.ico") ? `<img src="${esc((c.logo || "/favicon.ico").startsWith("/") ? state.report.origin + (c.logo || "/favicon.ico") : c.logo)}" alt="" style="width:22px;height:22px;border-radius:50%;object-fit:cover;margin-right:8px;vertical-align:-6px" onerror="this.remove()">` : ""}${esc(brand)}<span>&times;</span></div><div class="pv-body"><div class="pv-msg">${esc(c.greeting || "Hi! Ask me about our products.")}</div></div><div class="pv-input">Type a request…<b style="background:${esc(c.color)}">Send</b></div>${c.poweredBy ? '<div class="pv-foot">⚡ by OpenAIP</div>' : ""}</div></div>
  <div class="card"><h3>Who pays for the AI?</h3>
  ${radio("visitor", "Visitors bring their own AI key (recommended)", "Nothing to run and no cost to you. Visitors add a key from Google, OpenAI, Anthropic and others in the chat's settings.")}
  ${radio("owner", "I pay, so visitors don't need a key (advanced)", "Needs a small server you control, because your key must never sit in your website's files.")}
  </div>
  ${owner ? `<div class="card"><h3>Owner-paid chat</h3>
  <label>AI provider<select data-chat="upstream">${Object.entries(UPSTREAMS).map(([k, v]) => opt(k, v.label, c.upstream)).join("")}</select></label>
  ${field("Model name (copy it from your provider)", 'data-chat="model" maxlength="80"', c.model, 'placeholder="the model name"')}
  
  <p class="muted">Download the ZIP: it includes <code>openaip.env.example</code> and <code>ADVANCED-owner-paid-chat.txt</code>. Paste your key into your host's environment settings only. Never into a file on your site, and never into an AI assistant's chat. Also set a monthly spending cap on the key at your provider.</p></div>${serverCard()}` : ""}
  ${nextBar("chat")}`;
};

views["Get paid"] = () => {
  const p = state.pay, problems = payProblems(p), stable = p.mode !== "stripe", stripe = p.mode !== "stable";
  const paidTerm = ["crawl", "use", "subscription"].includes(state.rights.payment);
  return `<h2>Get paid</h2><p class="muted">Publish your payment terms. <strong>Payments go straight to your own wallet or Stripe account.</strong> OpenAIP holds no money and no keys, and publishing terms does not block anyone: it tells agents how to pay you.</p>
  <div class="card"><label>How do you want to be paid?<select data-pay="mode">${opt("stable", "Stablecoin wallet (x402)", p.mode)}${opt("stripe", "Stripe Payment Link", p.mode)}${opt("both", "Both", p.mode)}</select></label>
  ${stable ? `<label>Your wallet address<input data-pay="wallet" value="${esc(p.wallet)}" placeholder="0x…" autocomplete="off" spellcheck="false"></label><p class="muted">Copy it from your own wallet app and check every character. Payments cannot be reversed.</p>
  <label>Network and coin<select data-pay="chain">${Object.entries(CHAINS).map(([k, v]) => opt(k, v.label, p.chain)).join("")}${opt("custom", "Custom (advanced)", p.chain)}</select></label>
  ${p.chain === "eth-usdc" ? '<p class="muted">Ethereum mainnet network fees can be larger than small prices. Base is cheaper for small payments.</p>' : ""}
  ${p.chain === "base-sepolia-usdc" ? '<p class="muted">Test network: no real money. Use it to try things, then switch to a real network.</p>' : ""}
  ${p.chain === "custom" ? `<div class="fix"><h3>Advanced network</h3>${field("Network name (letters, numbers, hyphens)", 'data-paycustom="network"', p.custom.network, 'placeholder="base"')}${field("Chain ID", 'data-paycustom="chainId" inputmode="numeric"', p.custom.chainId)}${field("Coin contract address", 'data-paycustom="token" placeholder="0x…" spellcheck="false"', p.custom.token)}${field("Coin symbol", 'data-paycustom="asset"', p.custom.asset, 'placeholder="USDC"')}${field("Decimals", 'data-paycustom="decimals" inputmode="numeric"', p.custom.decimals)}<p class="muted">Only Base and Ethereum mainnet are listed as tested.</p></div>` : ""}` : ""}
  ${stripe ? `<label>Your Stripe Payment Link<input data-pay="stripeLink" value="${esc(p.stripeLink)}" placeholder="https://buy.stripe.com/…" inputmode="url"></label><p class="muted">Create it in your own Stripe account under Payment Links, then paste the address here. We never ask for your Stripe keys. A person can pay through the link. We cannot confirm whether an AI agent could.</p>` : ""}
  </div>${paidTerm ? "" : '<p class="msg">Your Rights screen says free or attribution only. Choose a paid term and an amount there so your terms show a price.</p>'}
  ${problems.length ? `<ul class="problems">${problems.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : '<p class="ok">Ready. Your terms will be published at <code>/.well-known/openaip-pay.json</code> when you download the files.</p>'}
  ${nextBar("pay")}`;
};

function checkRows() {
  const r = state.report, ins = r.install;
  if (!ins) return [];
  const row = (ok, label, fix) => [ok, label, fix];
  const list = [
    row(r.agentManifest, "Site file for AI agents (agent-manifest.json)", "Upload agent-manifest.json to your site root."),
    row(r.robotsLicense, "License line in robots.txt", "Add the line from robots-additions.txt to robots.txt."),
    ...(state.chat.enabled ? [
      row(ins.widgetScript, "Chat code on your home page", "Paste head-snippet.html inside <head>."),
      row(ins.widgetFile, "Chat button file (openaip/embed.js)", "Upload the openaip/ folder from the ZIP to your site root."),
      row(ins.chatPage, "Chat panel (openaip/chat.html)", "Upload the openaip/ and runtime/ folders from the ZIP."),
    ] : []),
    ...(state.chat.enabled || state.site.stats ? [row(ins.chatConfig, "Settings file (openaip.config.json)", "Upload openaip.config.json to your site root.")] : []),
    ...(state.pay.gate ? [row(Boolean(ins.gate?.ok), "Your payment gate is ready", ins.gate ? "Open your server address followed by /api/paid/status in a browser. It shows what is missing." : "Add your server address in the Server screen, then check again.")] : []),
    ...(state.chat.whoPays === "owner" ? [row(Boolean(ins.relay?.ok), "Your chat server answers (owner-paid chat)", ins.relay ? "Open your server address followed by /api/v1/models in a browser. It should list your model." : "Add your server address in the Server screen, then check again.")] : []),
    ...(paySet() ? [row(ins.payTerms, "Payment terms (.well-known/openaip-pay.json)", "Upload the .well-known folder. Some hosts block it: ask your host.")] : []),
  ];
  return list;
}
const unfinished = () => checkRows().filter(([ok]) => !ok);
const finishPrompt = () => `${installPrompt(state.report, state.platform, installOpts())}\n\nI already started this install. These checks still fail, so fix only these:\n${unfinished().map(([, label, fix]) => `- ${label}: ${fix}`).join("\n")}`;
function checkList() {
  const r = state.report, list = checkRows();
  if (!r.install) return "";
  const left = list.filter(([ok]) => !ok).length;
  return `<p class="${left ? "no" : "ok"}">${left ? `${left} thing${left === 1 ? "" : "s"} to fix` : "All good. You are live."}</p><ul class="checks">${list.map(([ok, label, fix]) => `<li class="${ok ? "yes" : "nope"}"><b>${ok ? "✓" : "!"}</b><div>${esc(label)}${ok ? "" : `<small>${esc(fix)}</small>`}</div></li>`).join("")}</ul><p class="muted">Checked ${esc(r.scannedAt.slice(0, 16).replace("T", " "))} UTC.</p>`;
}
const paySet = () => payProblems(state.pay).length === 0;

// ---- Payments: read-only view of USDC arriving in the owner's wallet ----
let payData = null, payBusy = false, payDays = 7, txResult = null, txHash = "";
views.Payments = () => {
  const p = state.pay, chain = CHAINS[p.chain], node = chain && NODES[chain.network];
  const wantsWallet = p.mode !== "stripe";
  let body;
  if (!wantsWallet) body = '<p class="muted">You chose Stripe only. Stripe payments appear in your own Stripe dashboard. We cannot see them.</p>';
  else if (!validWallet(p.wallet)) body = '<p class="msg">Add your wallet address in the Payments screen first.</p>';
  else if (!node) body = '<p class="msg">Custom networks are not shown here. Use your wallet or a block explorer.</p>';
  else {
    const explorer = `${node.explorer}/address/${esc(p.wallet)}`;
    body = `<div class="row"><label style="margin:0">Look back<select data-paydays="1">${opt("1", "1 day", String(payDays))}${opt("7", "7 days", String(payDays))}</select></label><button class="btn"${payBusy ? " disabled" : ""} data-do="refreshpay">${payBusy ? "Reading…" : "Refresh"}</button></div>
    <p class="muted">${esc(chain.label)}. Wallet <a href="${explorer}" target="_blank" rel="noopener">${esc(p.wallet.slice(0, 8))}…${esc(p.wallet.slice(-6))}</a>.</p>`;
    if (payData?.error) body += `<p class="msg">${esc(payData.error)}</p>`;
    else if (payData) {
      const rows = payData.transfers.slice(0, 50).map((t) => [esc(payData.times[t.block] ? new Date(payData.times[t.block]).toLocaleString() : `block ${t.block}`), esc(`${t.from.slice(0, 8)}…${t.from.slice(-4)}`), `$${usd(t.value, chain.decimals)}`, `<a href="${node.explorer}/tx/${esc(t.tx)}" target="_blank" rel="noopener">View</a>`]);
      body += `<div class="tiles"><div class="tile"><small>USDC in your wallet now</small><strong>$${usd(payData.balance, chain.decimals)}</strong></div><div class="tile"><small>Received, last ${payDays} day${payDays > 1 ? "s" : ""}</small><strong>$${usd(payData.total, chain.decimals)}</strong></div><div class="tile"><small>Payments</small><strong>${payData.transfers.length}</strong></div></div>
      ${payData.complete ? "" : '<p class="msg">The node would not return the whole period. Showing what it did return. Try 1 day.</p>'}
      ${rows.length ? table(["When", "From", "Amount", "Transaction"], rows, "") : '<p class="muted">No payments in this period.</p>'}
      <p class="muted">Read ${esc(new Date(payData.at).toLocaleString())}.</p>`;
    } else body += '<p class="muted">Press Refresh to read your wallet. Nothing is read until you do.</p>';
  }
  const chk = wantsWallet && validWallet(p.wallet) && node ? `<h3>Check one payment</h3><p class="muted">Paste the transaction hash a payer gave you (it starts with 0x and is 66 characters). This asks the node about that one payment, so it works even when the list above cannot load.</p>
  <div class="row"><input id="txhash" value="${esc(txHash)}" placeholder="0x…" spellcheck="false" autocomplete="off" style="flex:1;min-width:260px"><button class="btn alt" data-do="checktx">Check payment</button></div>
  ${txResult ? `<p class="${txResult.ok ? "ok" : "msg"}">${esc(txResult.text)}</p>` : ""}` : "";
  return `<h2>Payments</h2><p class="muted">Money that arrived in your own wallet, read from a public blockchain node in your browser. Nothing goes through OpenAIP.</p><div class="card">${body}</div>
  <p class="muted">This shows every USDC payment sent to your wallet, not only payments from AI agents: we cannot tell who paid for what. The node you ask can see your wallet address, which is public on the blockchain anyway.</p>${chk}`;
};
async function checkTx() {
  const chain = CHAINS[state.pay.chain], node = NODES[chain.network];
  txHash = document.getElementById("txhash")?.value.trim() || "";
  if (!validTxHash(txHash)) { txResult = { ok: false, text: "That does not look like a transaction hash. It starts with 0x followed by 64 letters and numbers." }; return render(); }
  txResult = { ok: false, text: "Checking…" }; render();
  try {
    const r = await verifyPayment({ url: node.url, hash: txHash, token: chain.token, wallet: state.pay.wallet });
    txResult = {
      paid: { ok: true, text: `Paid: $${r.state === "paid" ? usd(r.value, chain.decimals) : ""} USDC from ${r.from?.slice(0, 8)}…${r.from?.slice(-4)} to your wallet, in block ${r.block}, ${r.confirmations} confirmation${r.confirmations === 1 ? "" : "s"}.` },
      unknown: { ok: false, text: `Not found on the network you chose (${chain.label.split(" (")[0]}). It may still be pending, or it was made on a different network.` },
      failed: { ok: false, text: "That transaction failed, so no money moved." },
      elsewhere: { ok: false, text: "That transaction went through but sent no USDC to your wallet on this network." },
    }[r.state];
  } catch (error) { txResult = { ok: false, text: `Could not reach the node: ${error.message}. Try again in a minute.` }; }
  render();
}
async function refreshPay() {
  const chain = CHAINS[state.pay.chain], node = NODES[chain.network];
  payBusy = true; render();
  try {
    const [balance, found] = await Promise.all([balanceOf(node.url, chain.token, state.pay.wallet), recentTransfers({ url: node.url, token: chain.token, wallet: state.pay.wallet, blocksBack: payDays * node.blocksPerDay })]);
    const times = await blockTimes(node.url, found.transfers.slice(0, 50).map((t) => t.block));
    payData = { balance, ...found, times, total: found.transfers.reduce((a, t) => a + t.value, 0n), at: Date.now() };
  } catch (error) { payData = { error: `Could not read the blockchain: ${error.message}. Try again in a minute.` }; }
  payBusy = false; render();
}

views.Advanced = () => {
  const c = state.chat, p = state.pay, r = state.report;
  const owner = c.whoPays === "owner", gate = p.gate === true, server = needsServer(c, p);
  const ins = r.install || {};
  const walletOk = p.mode !== "stripe" && validWallet(p.wallet), netOk = Boolean(gateNetwork(p));
  const verdict = (ok, label) => `<li>${ok ? '<span class="ok">Ready</span>' : '<span class="no">Needs attention</span>'} ${label}</li>`;
  const gateBlock = `<h3>Payment gate</h3><p class="muted">Sells small files (text, CSV, JSON, up to 1 MB each) and gets paid in USDC straight to your wallet, using the open x402 standard. The files sit in a private folder and are only returned after a valid payment. You pay network fees from a small separate "gas" wallet.</p>
  ${gate ? `<ul class="problems" style="color:inherit">${verdict(walletOk, walletOk ? "Your wallet address is set (Payments screen)." : "Add your wallet address in the Payments screen (stablecoin wallet).")}${verdict(netOk, netOk ? "The network is supported." : "The gate supports USDC on Base (or the Base Sepolia test network). Choose one in the Payments screen.")}</ul>
  <p class="msg"><strong>Real money warning.</strong> The gas wallet key sits in your host's settings. Use a brand-new wallet, never your main one, with only a few dollars of ETH on Base in it. Try the Base Sepolia test network first. Do not sell personal or health data about individuals through the gate.</p>
  <div class="row"><button class="btn alt" data-do="gateoff">Turn the gate off</button></div>` : '<div class="row"><button class="btn" data-do="gateon">Turn on the payment gate</button></div>'}`;
  const chatBlock = `<h3>Chat you pay for</h3>${owner ? '<p class="ok">On. Visitors can chat without their own key.</p><div class="row"><button class="btn alt" data-do="ownerchatoff">Turn it off (visitors bring their own key)</button></div>' : '<p class="muted">Off. Visitors bring their own AI key. Turn it on to pay for their chat yourself. It costs you tokens, so set a spending cap with your AI provider.</p><div class="row"><button class="btn" data-do="ownerchat">Turn on owner-paid chat</button></div>'}`;
  const checks = [
    owner && (ins.relay ? (ins.relay.ok ? `<p class="ok">Chat server answers and lists ${ins.relay.models} model${ins.relay.models === 1 ? "" : "s"}.</p>` : '<p class="msg">Chat server did not answer correctly. Open the address followed by /api/v1/models in a browser. It should list your model name.</p>') : '<p class="muted">Chat server: not checked yet.</p>'),
    gate && (ins.gate ? (ins.gate.ok ? `<p class="ok">Payment gate is ready (${esc(ins.gate.network)}, ${ins.gate.items} item${ins.gate.items === 1 ? "" : "s"}).</p>` : '<p class="msg">Payment gate is not ready. Open the address followed by /api/paid/status in a browser. It shows what is missing. Usually a setting is missing on the host.</p>') : '<p class="muted">Payment gate: not checked yet.</p>'),
  ].filter(Boolean).join("");
  return `<h2>Your server ${tip(SERVER_WHY)}</h2>
  ${serverStepView()}
  <div class="card">${chatBlock}</div><div class="card">${gateBlock}</div>
  ${server ? `<div class="card"><h3>Check your server</h3><div class="row"><button class="btn" data-do="rescan">Check install</button></div>${checks}</div>` : ""}
  ${nextBar()}`;
};

views.Character = () => {
  const c = state.character;
  const area = (label, key, max, ph, rows = 3) => `<label>${label}<textarea data-char="${key}" rows="${rows}" maxlength="${max}" placeholder="${esc(ph)}">${esc(c[key])}</textarea></label>`;
  const faqs = c.faqs.map((f, i) => `<div class="faq"><label>Question a visitor might ask<input data-faq="${i}:q" maxlength="150" value="${esc(f.q)}"></label><label>Your approved answer<textarea data-faq="${i}:a" rows="2" maxlength="400">${esc(f.a)}</textarea></label><button class="btn alt" data-do="faqdel" data-i="${i}">Remove this one</button></div>`).join("");
  const told = characterText(cleanCharacter(c));
  return `<h2>Chat voice</h2><p class="muted">Tell the chat how to talk. It shapes <em>how</em> it answers, not <em>what is true</em>.</p>
  <p class="msg"><strong>This is published in your site's files.</strong> Put nothing private in it.</p>
  <div class="card"><h3>Style</h3>${area("Brand voice", "voice", 400, "Warm, brief and practical.")}<div class="grid2">${area("Words to use", "words", 200, "made to last, free returns", 2)}${area("Words to avoid", "avoid", 200, "cheap, guarantee", 2)}</div></div>
  <div class="card"><h3>Rules</h3>${area("House rules", "rules", 600, "Never promise delivery dates. Always give the page link.")}${area("When the chat is not sure, it should say", "unsure", 300, "I am not sure. Please email hello@yourshop.com.", 2)}</div>
  <div class="card"><h3>Approved answers</h3><p class="muted">Questions you want answered your way. Up to 8.</p>${faqs}${c.faqs.length < 8 ? '<div class="row"><button class="btn alt" data-do="faqadd">Add a question and answer</button></div>' : ""}</div>
  <div class="card"><h3>Suggested questions</h3><label>Buttons shown in the chat (separate with commas, up to 4)<input data-char="suggestions" value="${esc(c.suggestions.join(", "))}" placeholder="How much is shipping?, Can I return something?"></label></div>
  <div class="card"><h3>What the chat is told ${tip("The exact instructions added to your chatbot, built from what you typed above.")}</h3><pre>${esc(told || "Nothing yet.")}</pre></div>
  ${nextBar()}`;
};

function accessTable() {
  const items = accessItems(state.report, state.resources, state.site.access, state.site.docs);
  const row = (i) => {
    const key = i.url || `doc:${i.title}`, price = state.site.access[key]?.price || DEFAULT_PRICE;
    return `<li><div class="what"><strong>${esc(i.title)}</strong><small>${esc(i.url ? i.url.replace(/^https?:\/\//, "") : "Private document")}</small></div>
    <select data-access="${esc(key)}" data-field="a" aria-label="Access for ${esc(i.title)}">${opt("free", "Free", i.access)}${opt("paid", "Paid", i.access)}${opt("blocked", "Blocked for AI", i.access)}</select>
    <span class="price${i.access === "paid" ? "" : " off"}">$<input data-access="${esc(key)}" data-field="price" value="${i.access === "paid" ? esc(price) : ""}" placeholder="0.00" inputmode="decimal" aria-label="Price in USD for ${esc(i.title)}"${i.access === "paid" ? "" : " disabled"}></span>
    ${i.file ? `<button class="btn alt sm" data-do="docdel" data-i="${state.site.docs.findIndex((d) => d.name === i.title)}">Remove</button>` : ""}</li>`;
  };
  return items.length ? `<ul class="pages">${items.map(row).join("")}</ul>` : '<p class="muted">No pages yet. Add one below.</p>';
}
views.Access = () => {
  const items = accessItems(state.report, state.resources, state.site.access, state.site.docs);
  const paid = items.filter((i) => i.access === "paid").length;
  const noServer = items.some((i) => i.access !== "free") && !hasAddress();
  return `<h2>What AI can read</h2><p class="muted">These rules apply to AI agents. People can always read your pages.</p>
  ${paid && !validWallet(state.pay.wallet) ? '<p class="msg err">Add your wallet under Payments to receive money.</p>' : ""}
  ${paid && !gateNetwork(state.pay) ? '<p class="msg err">Choose USDC on Base or Base Sepolia under Payments.</p>' : ""}
  ${noServer ? '<p class="msg err">Add your server address below, or these rules are left out.</p>' : ""}
  <div class="card">${accessTable()}</div>
  ${licenceCard()}
  ${serverCard()}
  <div class="card"><h3>Sell a private file</h3><label for="doc">Text, CSV, Markdown or JSON</label><input type="file" id="doc" accept=".txt,.md,.csv,.json"></div>
  <details class="card"><summary>How this works</summary><p class="muted">Private files are only handed out after payment. Pages are public, so rules apply to AI agents that say who they are. A disguised agent gets through. After changes, install again.</p></details>`;
};

let adminKey = "", statsData = null;
const countryName = (c) => { try { return c === "??" ? "Unknown" : new Intl.DisplayNames(["en"], { type: "region" }).of(c); } catch { return c; } };
async function loadStats() {
  if (!adminKey) return say("Type your admin key first.", true);
  try {
    const r = await fetch(`${serverBase(state.chat, state.report)}/api/stats?days=30`, { headers: { authorization: `Bearer ${adminKey}` } });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.error || `Your server answered ${r.status}.`);
    statsData = { ...data, domain: state.report.domain };
    render();
  } catch (error) { say(`Could not load statistics: ${error.message}`, true); }
}
views.Analytics = () => {
  const d = statsData?.domain === state.report.domain ? statsData : null;
  const rows = (list, name = (x) => x) => list.map(([k, v]) => [esc(name(k)), v]);
  return `<h2>Analytics</h2><p class="muted">Visitors, countries and AI agents, counted on your own server. No cookies or IP addresses are stored.</p>
  <div class="card switch"><div><strong>Analytics is ${state.site.stats ? "on" : "off"}</strong><small>Install again after changing this.</small></div><button class="btn${state.site.stats ? " alt" : ""}" data-do="${state.site.stats ? "statsoff" : "statson"}">${state.site.stats ? "Turn analytics off" : "Turn analytics on"}</button></div>
  ${serverCard()}
  <div class="card"><h3>See your numbers</h3>${keyField()}<div class="row"><button class="btn" data-do="stats">Show last 30 days</button></div></div>
  ${!d ? "" : `${d.persistent ? "" : '<p class="msg err">No database is connected, so these counts reset when your server restarts.</p>'}
  <div class="tiles"><div class="tile"><small>Page views by people</small><strong>${Number(d.views)}</strong></div><div class="tile"><small>AI agent visits</small><strong>${Number(d.agentVisits)}</strong></div></div>
  <h3>Countries</h3>${table(["Country", "Views"], rows(d.countries, countryName), "None yet.")}
  <h3>Top pages</h3>${table(["Page", "Views"], rows(d.pages), "None yet.")}
  <h3>Where visitors came from</h3>${table(["Site", "Views"], rows(d.referrers), "None yet.")}
  <h3>AI agents</h3>${table(["Agent", "Visits"], rows(d.agents), "None yet.")}
  <h3>What agents asked for</h3>${table(["Page", "Visits"], rows(d.agentPages), "None yet.")}
  <h3>By day</h3>${table(["Date", "People", "Agents"], d.daily.filter((x) => x[1] || x[2]).map(([day, v, a]) => [esc(day), Number(v), Number(a)]), "No visits yet.")}`}`;
};

let chatData = null;
const chatApi = async (query = "", method = "GET") => {
  const r = await fetch(`${serverBase(state.chat, state.report)}/api/chatlog${query}`, { method, headers: { authorization: `Bearer ${adminKey}` } });
  const data = r.status === 204 ? {} : await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || `Your server answered ${r.status}.`);
  return data;
};
async function loadChats() {
  if (!adminKey) return say("Type your admin key first.", true);
  try { chatData = { ...(await chatApi()), domain: state.report.domain }; render(); }
  catch (error) { say(`Could not load chats: ${error.message}`, true); }
}
async function deleteChat(id) {
  if (!confirm(id === "all" ? "Delete every saved chat?" : "Delete this chat?")) return;
  try { await chatApi(`?id=${encodeURIComponent(id)}`, "DELETE"); await loadChats(); }
  catch (error) { say(`Could not delete: ${error.message}`, true); }
}
views["Chat logs"] = () => {
  const d = chatData?.domain === state.report.domain ? chatData : null;
  return `<h2>Chat logs</h2><p class="muted">What visitors asked and what your chat answered, kept on your own server for 30 days.</p>
  <div class="card switch"><div><strong>Saving chats is ${state.site.logs ? "on" : "off"}</strong><small>Tell visitors in your privacy notice. Install again after changing this.</small></div><button class="btn${state.site.logs ? " alt" : ""}" data-do="${state.site.logs ? "logsoff" : "logson"}">${state.site.logs ? "Stop saving chats" : "Save chats"}</button></div>
  ${serverCard()}
  <div class="card"><h3>Read your chats</h3>${keyField()}<div class="row"><button class="btn" data-do="chats">Show chats</button>${d?.chats.length ? '<button class="btn alt" data-do="chatdel" data-id="all">Delete all</button>' : ""}</div></div>
  ${!d ? "" : `${d.persistent ? "" : '<p class="msg err">No database is connected, so chats are lost when your server restarts.</p>'}
  ${d.chats.length ? d.chats.map((c) => `<details><summary>${esc(new Date(c.started).toLocaleString())}: ${esc(c.messages.find((m) => m.role === "user")?.text.slice(0, 80) || "")}</summary>${c.messages.map((m) => `<p style="white-space:pre-wrap"><strong>${m.role === "user" ? "Visitor" : "Chat"}:</strong> ${esc(m.text)}</p>`).join("")}<div class="row"><button class="btn alt" data-do="chatdel" data-id="${esc(c.id)}">Delete this chat</button></div></details>`).join("") : '<p class="muted">No chats yet.</p>'}`}`;
};

function render() {
  if (!app) return; // loaded by the chat panel, which has no dashboard
  if (!state) { document.body.dataset.view = "Start"; start(); return decorate(); }
  if (tab === "Install") { tab = "Setup"; state.setup.step = "install"; }
  document.body.dataset.view = tab;
  const group = NAV.find((n) => n.views.some(([v]) => v === tab)) || NAV[0];
  app.innerHTML = `<div class="shell"><aside class="side-nav"><a class="site" href="${esc(state.report.origin)}" target="_blank" rel="noopener" title="Open your website"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg><span class="roll"><span>${esc(state.report.origin)}</span></span></a><nav aria-label="Dashboard">${NAV.map((n) => `<button data-tab="${n.views[0][0]}"${n === group ? ' aria-current="page"' : ""}><img src="assets/img/${n.icon}.webp" alt="">${n.name}</button>`).join("")}</nav></aside>
  <div class="page">${group.views.length > 1 ? `<div class="tabs" role="tablist">${group.views.map(([v, label]) => `<button role="tab" aria-selected="${v === tab}" data-tab="${v}">${label}</button>`).join("")}</div>` : ""}
  <p class="msg" role="status" id="status">${esc(notice)}</p><section role="tabpanel" aria-label="${esc(tab)}">${views[tab]()}</section></div></div>`;
  notice = "";
  decorate();
  rollAddress();
}

// Flat line icons on buttons, picked by what the button does.
const PATHS = {
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>',
  download: '<path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2 6M20 5v6h-6"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  next: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  back: '<path d="M19 12H5m6-6-6 6 6 6"/>',
  rocket: '<path d="M12 15 9 12c2-5 6-8 11-8 0 5-3 9-8 11Zm-3-3H5l3-4h4m0 7v4l4-3v-4M5 19l2-2"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16Zm9-13 4 4"/>',
  power: '<path d="M12 3v9M7 6a8 8 0 1 0 10 0"/>',
  chart: '<path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6"/>',
  chat: '<path d="M4 5h16v11H10l-5 4v-4H4z"/>',
  sliders: '<path d="M4 7h10m4 0h2M4 17h2m4 0h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  play: '<path d="M8 5v14l11-7Z"/>',
};
const BY_ACTION = { copyprompt: "copy", copyserver: "copy", copyfinish: "copy", zip: "download", backup: "download", "export-receipt": "download", delete: "trash", remove: "trash", faqdel: "trash", chatdel: "trash", docdel: "trash", faqadd: "plus", rescan: "refresh", refreshpay: "refresh", editserver: "edit", statson: "power", statsoff: "power", logson: "power", logsoff: "power", ownerchat: "power", ownerchatoff: "power", gateon: "power", gateoff: "power", stats: "chart", chats: "chat", checktx: "search", verify: "check", sample: "play", clearlog: "trash" };
function iconFor(el) {
  const text = el.textContent.trim();
  if (/^Check /.test(text)) return "check";
  if (/^Back$/.test(text)) return "back";
  if (/^Finish$/.test(text)) return "check";
  if (/^(Continue|Start setup|Continue setup)/.test(text)) return "next";
  if (/^Deploy/.test(text)) return "rocket";
  if (/^Add/.test(text)) return "plus";
  if (/^More options|^Change$/.test(text)) return el.dataset.do === "editserver" ? "edit" : "sliders";
  if (/^Scan/.test(text)) return "search";
  if (/^Sign/.test(text)) return "edit";
  return BY_ACTION[el.dataset.do];
}
function decorate() {
  for (const el of app.querySelectorAll(".btn")) {
    const name = iconFor(el);
    if (!name || el.querySelector("svg")) continue;
    const svg = `<svg class="bi${name === "next" ? " after" : ""}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${PATHS[name]}</svg>`;
    el.insertAdjacentHTML(name === "next" ? "beforeend" : "afterbegin", svg);
  }
}

// A long website address scrolls along its single line so all of it can be read.
function rollAddress() {
  const box = app.querySelector(".side-nav .roll"), text = box?.firstElementChild;
  const over = text ? text.scrollWidth - box.clientWidth : 0;
  if (over > 0) { text.style.setProperty("--over", `-${over}px`); text.style.setProperty("--time", `${Math.max(4, over / 18)}s`); text.classList.add("run"); }
}

// Addresses saved with a doubled "https://" are repaired when the dashboard opens.
function tidyAddresses(data) {
  const r = data?.report;
  if (!r) return data;
  const once = (u) => typeof u === "string" ? u.replace(/^(?:https?:\/\/){2,}/i, "https://") : u;
  r.origin = once(r.origin);
  r.domain = String(r.domain || "").replace(/^(?:https?:\/\/)+/i, "").replace(/\/.*$/, "");
  for (const item of data.resources || []) item.url = once(item.url);
  return data;
}

const say = (text, bad) => { const el = document.getElementById("status"); if (el) { el.textContent = text; el.className = `msg${bad ? " err" : ""}`; } };

async function runScan(domain, button = { disabled: false }) {
  button.disabled = true;
  say("Quick check, then scanning. This can take up to 20 seconds.");
  try {
    const fresh = !state;
    adopt(await scan(domain));
    if (fresh) begin();
    notice = state.verified ? "Scan complete. Ownership verified." : "Scan complete.";
    render();
  } catch (error) { button.disabled = false; say(error.message, true); }
}

app?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.target;
  const data = Object.fromEntries(new FormData(form));
  if (form.id === "scan") return runScan(data.domain, form.querySelector("button"));
  if (form.id === "add") {
    if (!/^https?:\/\//i.test(data.url)) return say("Use a web address starting with https://", true);
    state.resources.unshift({ url: data.url, title: data.title, type: "resource", source: "manual" });
  }
  if (form.id === "receipt") {
    state.key ||= await createKey();
    state.receipts.unshift(await signReceipt({ id: crypto.randomUUID(), at: new Date().toISOString(), site: state.report.origin, resource: data.url, agent: data.agent, purpose: data.purpose, rights: state.rights.payment }, state.key));
    notice = "Receipt signed.";
  }
  if (form.id === "pledge") state.pledges.unshift({ at: new Date().toISOString(), from: data.from, amount: Number(data.amount) });
  save();
  render();
});

app?.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-tab],button[data-do]");
  if (!button) return;
  if (button.dataset.tab) { tab = button.dataset.tab; render(); window.scrollTo(0, 0); return app.querySelector(`[data-tab="${tab}"]`)?.focus(); }
  const i = Number(button.dataset.i);
  switch (button.dataset.do) {
    case "rescan": return runScan(state.report.origin, button);
    case "zip": {
      say("Preparing the ZIP…");
      try { return download(`openaip-${state.report.domain}.zip`, zip(await withChatFiles(files()))); }
      catch (error) { return say(`Could not add the chat files: ${error.message}`, true); }
    }
    case "refreshpay": return refreshPay();
    case "stats": return loadStats();
    case "chats": return loadChats();
    case "chatdel": return deleteChat(button.dataset.id);
    case "logson": state.site.logs = true; break;
    case "logsoff": state.site.logs = false; break;
    case "statson": state.site.stats = true; break;
    case "statsoff": state.site.stats = false; break;
    case "docdel": state.site.docs.splice(i, 1); break;
    case "checktx": return checkTx();
    case "faqadd": if (state.character.faqs.length < 8) state.character.faqs.push({ q: "", a: "" }); break;
    case "faqdel": state.character.faqs.splice(Number(button.dataset.i), 1); break;
    case "ownerchat": state.chat.whoPays = "owner"; break;
    case "ownerchatoff": state.chat.whoPays = "visitor"; break;
    case "gateon": state.pay.gate = true; break;
    case "gateoff": state.pay.gate = false; break;
    case "copyserver": {
      try { await navigator.clipboard.writeText(serverPrompt(state.report, state.chat, state.pay, state.site)); return say("Copied. Paste it into your AI coding assistant."); }
      catch { document.getElementById("sprompt")?.select(); return say("Select the text and copy it (Ctrl+C or Cmd+C).", true); }
    }
    case "copyprompt": {
      const text = installPrompt(state.report, state.platform, installOpts());
      try { await navigator.clipboard.writeText(text); return say("Copied. Paste it into your AI assistant."); }
      catch { const box = document.getElementById("prompt"); box?.select(); return say("Select the text and copy it (Ctrl+C or Cmd+C).", true); }
    }
    case "editserver": state.setup.editServer = true; break;
    case "copyfinish": {
      const box = document.getElementById("finish");
      try { await navigator.clipboard.writeText(finishPrompt()); return say("Copied. Paste it into your AI assistant."); }
      catch { if (box) { box.hidden = false; box.select(); } return say("Select the text and copy it.", true); }
    }
    case "wiz": state.setup.step = button.dataset.to; tab = "Setup"; save(); render(); return window.scrollTo(0, 0);
    case "remove": state.resources.splice(i, 1); break;
    case "sample": state.log = { ...analyseLog(SAMPLE_LOG), demo: true }; break;
    case "clearlog": state.log = null; break;
    case "verify": return say((await verifyReceipt(state.receipts[i])) ? "Signature valid: unchanged since signing." : "Signature does not match.");
    case "export-receipt": return download("receipt.json", new Blob([JSON.stringify(state.receipts[i], null, 2)], { type: "application/json" }));
    case "backup": return download("openaip-backup.json", new Blob([JSON.stringify(state)], { type: "application/json" }));
    case "delete":
      if (!confirm("Delete this site's data, including your signing key, from this browser?")) return;
      try { localStorage.removeItem(STORE); } catch { /* nothing stored */ }
      state = null; payData = null; txResult = null; txHash = ""; tab = "Overview";
      break;
    default: return;
  }
  if (state) save();
  render();
});

app?.addEventListener("change", async (event) => {
  const el = event.target;
  if (el.dataset.alldefault !== undefined) { if (el.checked) allOn(); else for (const id of ["pay", "access", "logs", "stats"]) setFeature(id, false); save(); return render(); }
  if (el.dataset.feature) { setFeature(el.dataset.feature, el.checked); save(); return render(); }
  if (el.dataset.chat) {
    state.chat[el.dataset.chat] = el.type === "checkbox" ? el.checked : el.value.trim();
    if (el.dataset.chat === "relayUrl") state.setup.editServer = false;
    save(); return ["relayUrl", "whoPays", "enabled", "poweredBy", "color", "brand", "logo", "greeting", "position"].includes(el.dataset.chat) ? render() : undefined;
  } else if (el.dataset.access) {
    const key = el.dataset.access, c = (state.site.access[key] ||= { a: "free", price: DEFAULT_PRICE });
    c[el.dataset.field] = el.value.trim();
    if (c.a === "paid") { state.pay.gate = true; state.setup.usePay = true; }
    if (c.a !== "free") state.setup.useAccess = true;
    save(); return render();
  } else if (el.id === "adminkey") { adminKey = el.value.trim(); return undefined;
  } else if (el.id === "doc" && el.files[0]) {
    const f = el.files[0], name = f.name.toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/^[.-]+/, "");
    if (!/\.(txt|md|csv|json)$/.test(name)) return say("Choose a .txt, .md, .csv or .json file.", true);
    if (f.size > 300_000) return say("Choose a file under 300 KB.", true);
    state.site.docs = [...state.site.docs.filter((d) => d.name !== name), { name, text: await f.text() }];
    state.site.access[`doc:${name}`] = { a: "paid", price: DEFAULT_PRICE }; state.pay.gate = true; state.setup.usePay = state.setup.useAccess = true;
    save(); return render();
  } else if (el.dataset.pay) {
    state.pay[el.dataset.pay] = el.value.trim();
    save(); return ["mode", "chain", "wallet", "stripeLink"].includes(el.dataset.pay) ? render() : undefined;
  } else if (el.dataset.char) {
    state.character[el.dataset.char] = el.dataset.char === "suggestions" ? el.value.split(/[,\n]/).map((x) => x.trim()).filter(Boolean).slice(0, 4) : el.value;
    save(); return render();
  } else if (el.dataset.faq) {
    const [i, k] = el.dataset.faq.split(":"); if (state.character.faqs[Number(i)]) state.character.faqs[Number(i)][k] = el.value;
    save();
    const pre = document.querySelector("section pre"); if (pre) pre.textContent = characterText(cleanCharacter(state.character)) || "Nothing yet.";
    return undefined;
  } else if (el.dataset.paycustom) { state.pay.custom[el.dataset.paycustom] = el.value.trim(); save(); return render(); }
  else if (el.dataset.paydays) { payDays = Number(el.value) || 7; payData = null; return render(); }
  else if (el.dataset.install) { state[el.dataset.install] = el.value; save(); return render(); }
  else if (el.dataset.right) {
    state.rights[el.dataset.right] = el.type === "checkbox" ? el.checked : el.value.trim();
    // An open licence only makes sense with matching payment terms.
    if (el.dataset.right === "license" && el.value) state.rights.payment = el.value === "cc0" ? "free" : "attribution";
  }
  else if (el.dataset.res) state.resources[Number(el.dataset.res)][el.dataset.field] = el.value;
  else if (el.id === "log" && el.files[0]) {
    if (el.files[0].size > 10_000_000) return say("Choose a log under 10 MB.", true);
    state.log = analyseLog(await el.files[0].text());
    if (!state.log.lines) { state.log = null; return say("No lines in combined log format were found.", true); }
    save(); return render();
  } else if (el.id === "import" && el.files[0]) {
    try {
      const data = JSON.parse(await el.files[0].text());
      if (!data?.report?.checks || !Array.isArray(data.resources) || !Array.isArray(data.receipts) || !Array.isArray(data.pledges) || !data.rights) throw new Error("bad");
      state = data; ensure(); save(); return render();
    } catch { return alert("That file is not an OpenAIP backup."); }
  } else return;
  save();
});

// Shared with the assistant's site actions, so chat and buttons follow the same rules.
const no = (reason) => ({ ok: false, reason });
export const page = {
  getState() {
    if (!state) return { scanned: false, today: new Date().toISOString().slice(0, 10), note: "No website has been scanned yet." };
    const r = state.report;
    return { scanned: true, domain: r.domain, scannedAt: r.scannedAt, score: r.score, ownershipVerified: state.verified,
      checks: r.checks.map((c) => ({ check: c.label, ready: c.ok, fix: c.ok ? "" : c.fix })),
      resources: state.resources.slice(0, 25).map((x) => ({ url: x.url, title: x.title, type: x.type })), resourceCount: state.resources.length,
      rights: state.rights, files: Object.keys(files()), receiptCount: state.receipts.length };
  },
  async scan(domain) {
    try { adopt(await scan(domain)); } catch (error) { return no(error.message); }
    tab = "Overview"; render();
    return page.getState();
  },
  updateRights(changes) {
    if (!state) return no("Scan a website first.");
    Object.assign(state.rights, changes); save(); tab = "Rights"; render();
    return { ok: true, rights: state.rights };
  },
  readFile(name) {
    if (!state) return no("Scan a website first.");
    const all = files();
    return Object.hasOwn(all, name) ? { name, content: all[name].slice(0, 12000) } : no(`Choose one of: ${Object.keys(all).join(", ")}`);
  },
  checkReceipt({ url }) {
    const resource = state?.resources.find((x) => x.url === url);
    return resource ? { ok: true, title: resource.title } : no("That address is not one of the registered resources.");
  },
  async signUsage({ url, agent, purpose }) {
    const check = page.checkReceipt({ url });
    if (!check.ok) return check;
    state.key ||= await createKey();
    const receipt = await signReceipt({ id: crypto.randomUUID(), at: new Date().toISOString(), site: state.report.origin, resource: url, agent, purpose, rights: state.rights.payment }, state.key);
    state.receipts.unshift(receipt); save(); tab = "Receipts"; render();
    return { ok: true, receipt: receipt.body, note: "Signed in this browser. No payment was made." };
  },
};

render();

// Tooltips close when you click anywhere else.
document.addEventListener("click", (e) => { for (const t of document.querySelectorAll("details.tip[open]")) if (!t.contains(e.target)) t.open = false; });

// The assistant is a small panel opened from a button, shown on Home and before the first scan.
{
  const panel = document.getElementById("assistant"), ask = document.getElementById("ask");
  const show = (open) => { if (!panel) return; panel.hidden = !open; ask.hidden = open; ask.setAttribute("aria-expanded", String(open)); };
  ask?.addEventListener("click", () => show(true));
  document.getElementById("assistant-close")?.addEventListener("click", () => show(false));
}

// The landing page sends visitors here with ?scan=example.com for a free score.
{
  const wanted = (new URLSearchParams(location.search).get("scan") || "").trim().toLowerCase();
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(wanted) && wanted.length < 254) {
    const saved = state?.report?.domain;
    if (!saved) { const f = document.getElementById("scan"); if (f) { f.elements.domain.value = wanted; runScan(wanted, f.querySelector("button")).then(() => { if (state) { tab = "Overview"; render(); } }); } }
    else if (saved !== wanted && confirm(`Replace the saved data for ${saved} with ${wanted}? Download a backup first if you need it.`)) runScan(wanted);
    history.replaceState(null, "", location.pathname);
  }
}
