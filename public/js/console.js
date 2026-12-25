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
const TABS = ["Setup", "Overview", "Resources", "Rights", "Access", "Analytics", "Chat logs", "AI Chat", "Character", "Get paid", "Payments", "Install", "Advanced", "Files", "AI activity", "Receipts", "Rewards"];
const HINTS = { creators: "Add the address of your site or portfolio. You can register individual works by link afterwards.", researchers: "Add your lab or publications site. You can register papers and datasets by link afterwards.", businesses: "Add your shop or business site. We look for products and services.", publishers: "Add your publication. We look for articles and feeds." };

let state = null;
let tab = "Setup";
let notice = "";
try { state = JSON.parse(localStorage.getItem(STORE)); } catch { /* storage unavailable or damaged */ }
// Older saved data has no chat, payment or setup settings: fill in defaults.
const ensure = () => { if (!state) return; state.chat = { ...DEFAULT_CHAT, ...state.chat }; state.pay = { ...DEFAULT_PAY, ...state.pay, custom: { ...DEFAULT_PAY.custom, ...state.pay?.custom } }; state.setup ||= {}; state.site = { stats: false, logs: false, access: {}, docs: [], ...state.site }; state.character = { ...DEFAULT_CHARACTER, ...state.character, faqs: Array.isArray(state.character?.faqs) ? state.character.faqs : [], suggestions: Array.isArray(state.character?.suggestions) ? state.character.suggestions : [] }; state.platform ||= "static"; };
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
    const fix = missing.length ? `<div class="fix"><h3>Get ${esc(r.domain)} ready in one click</h3><p>OpenAIP builds every file your site is missing: rights terms, structured data, feed and agent files. Download them now, then add them to your site. Install with AI can do that step for you.</p><div class="row"><button class="btn" data-do="zip">Download my files</button><button class="btn alt" data-tab="Install">Install with AI</button></div></div>` : "";
    return fix + `<div class="tiles"><div class="tile"><small>Agent readiness</small><strong>${esc(r.score)}</strong><small>out of 100</small></div><div class="tile"><small>Resources</small><strong>${state.resources.length}</strong></div><div class="tile"><small>Ownership</small><strong style="font-size:1.3rem">${state.verified ? "Verified" : "Not verified"}</strong><small>Scanned ${esc(r.scannedAt.slice(0, 10))}</small></div></div>
    <h3>What to fix</h3>${table(["Check", "Status", "Next step"], r.checks.map((c) => [esc(c.label), c.ok ? '<span class="ok">Ready</span>' : '<span class="no">Missing</span>', c.ok ? "" : esc(c.fix)]), "")}
    ${missing.length ? "" : '<p class="ok">Every check passed.</p>'}
    <h3>Found on your site</h3><p class="muted">Schema.org types: ${esc(r.jsonLdTypes.join(", ") || "none")}<br>Feeds: ${r.feeds.length}. Sitemap: ${r.sitemap ? "yes" : "no"}. Forms: ${esc(r.forms)}.</p>
    <h3>Verify ownership</h3><p class="muted">Publish <code>.well-known/openaip.json</code> from the Files tab, then rescan.</p>
    <div class="row"><button class="btn" data-do="rescan">Rescan and verify</button></div>`;
  },
  Resources() {
    return `<h2>Resources and feed</h2><p class="muted">These go into your JSON feed and agent network. Edit titles and types, or add work by link.</p>
    ${table(["Title", "Type", "Address", ""], state.resources.map((r, i) => [`<input aria-label="Title" data-res="${i}" data-field="title" value="${esc(r.title)}">`, `<select aria-label="Type" data-res="${i}" data-field="type">${["product", "article", "service", "resource"].map((t) => `<option${t === r.type ? " selected" : ""}>${t}</option>`).join("")}</select>`, esc(r.url), `<button class="btn alt" data-do="remove" data-i="${i}">Remove</button>`]), "Nothing found yet. Add your first resource below.")}
    <form id="add"><h3>Add a resource</h3><div class="row"><input name="url" type="url" placeholder="https://…" required aria-label="Address"><input name="title" placeholder="Title" required aria-label="Title" maxlength="120"><button class="btn">Add</button></div></form>`;
  },
  Rights() {
    const g = state.rights;
    const box = (id, label) => `<label><input type="checkbox" data-right="${id}"${g[id] ? " checked" : ""}>${label}</label>`;
    return `<h2>Attribution and rights</h2><p class="muted">Exported as RSL 1.0. It states your terms; it does not enforce them, and it is not legal advice.</p>
    ${box("search", "Allow search results")}${box("ai-input", "Allow use in AI answers")}${box("ai-index", "Allow AI indexing")}${box("ai-train", "Allow AI training")}
    <label for="pay">Payment terms</label><select id="pay" data-right="payment">${[["free", "Free"], ["attribution", "Free with attribution"], ["crawl", "Pay per crawl"], ["use", "Pay per use"], ["subscription", "Subscription"]].map(([v, l]) => `<option value="${v}"${g.payment === v ? " selected" : ""}>${l}</option>`).join("")}</select>
    <label for="amt">Amount in USD (paid terms only)</label><input id="amt" data-right="amount" inputmode="decimal" value="${esc(g.amount)}" placeholder="0.01">
    <label for="cr">Credit as</label><input id="cr" data-right="credit" value="${esc(g.credit)}" placeholder="Your name or organisation" maxlength="120">${nextBar("rights")}`;
  },
  Files() {
    return `<h2>Publish or export</h2><p class="muted">Upload these to your own site. See INSTALL.txt for where each goes. The ZIP also adds the chat files (the openaip/ and runtime/ folders, about 2 MB).</p><div class="row"><button class="btn" data-do="zip">Download all as ZIP</button></div>
    ${Object.entries(files()).map(([n, c]) => `<details><summary>${esc(n)}</summary><pre>${esc(c)}</pre></details>`).join("")}`;
  },
  "AI activity"() {
    const l = state.log;
    const count = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => [esc(k), v]);
    return `<h2>AI activity</h2><p class="muted">Upload a server access log (combined format). It is read in your browser and not uploaded. Crawlers are identified by user-agent text, which can be faked.</p>
    <label for="log">Access log</label><input type="file" id="log"><div class="row"><button class="btn alt" data-do="sample">Load demo log</button>${l ? '<button class="btn alt" data-do="clearlog">Clear</button>' : ""}</div>
    ${!l ? '<p class="muted">No activity yet.</p>' : `${l.demo ? '<p class="msg"><span class="tag">Demo data</span> These are not real visits to your site.</p>' : ""}<p>${l.lines} log lines read.</p>
    <h3>AI crawlers and fetchers</h3>${table(["Agent", "Visits"], count(l.agents), "None found.")}<h3>Referrals from AI assistants</h3>${table(["Source", "Visits"], count(l.referrals), "None found.")}
    <h3>Most requested by agents</h3>${table(["Page", "Visits"], count(l.pages).slice(0, 10), "None.")}<h3>Recent records</h3>${table(["Time", "Who", "Page"], l.records.slice(0, 20).map((r) => [esc(r.time), esc(r.who), esc(r.path)]), "None.")}`}`;
  },
  Receipts() {
    return `<h2>Usage receipts</h2><p class="muted">Record a reported use of your work and sign it with a key held in this browser. A valid signature shows the record has not changed since signing. It does not prove the use happened.</p>
    <form id="receipt"><label for="ru">Resource</label><select id="ru" name="url" required>${state.resources.map((r) => `<option value="${esc(r.url)}">${esc(r.title)}</option>`).join("")}</select><label for="ra">Used by</label><input id="ra" name="agent" required maxlength="80" placeholder="Agent or service name"><label for="rp">Purpose</label><input id="rp" name="purpose" required maxlength="120" placeholder="Cited in an answer"><div class="row"><button class="btn"${state.resources.length ? "" : " disabled"}>Sign receipt</button></div></form>
    <h3>History</h3>${table(["Date", "Used by", "Resource", ""], state.receipts.map((x, i) => [esc(x.body.at.slice(0, 10)), esc(x.body.agent), esc(x.body.resource), `<button class="btn alt" data-do="verify" data-i="${i}">Verify</button> <button class="btn alt" data-do="export-receipt" data-i="${i}">Export</button>`]), "No receipts yet.")}`;
  },
  Rewards() {
    const total = state.pledges.reduce((n, p) => n + p.amount, 0);
    return `<h2>Rewards</h2><p class="muted">A record of rewards that people have promised. <strong>No payments are connected and no money moves.</strong></p><div class="tiles"><div class="tile"><small>Pledged, unpaid</small><strong>$${total.toFixed(2)}</strong></div></div>
    <form id="pledge"><h3>Record a pledge</h3><div class="row"><input name="from" placeholder="From" required maxlength="80" aria-label="From"><input name="amount" type="number" min="0.01" step="0.01" placeholder="USD" required aria-label="Amount in USD"><button class="btn">Add</button></div></form>
    <h3>History</h3>${table(["Date", "From", "Amount"], state.pledges.map((p) => [esc(p.at.slice(0, 10)), esc(p.from), `$${p.amount.toFixed(2)}`]), "No pledges yet.")}`;
  },
};

// ---- Setup, AI Chat, Get paid, Install ----
const STEPS = [
  { id: "site", title: "Scan your site", tab: "Overview", hint: "Done when your site is scanned." },
  { id: "rights", title: "Set your rights and credit", tab: "Rights", hint: "What AI may do with your work, and how you want to be credited." },
  { id: "chat", title: "Add AI Chat", tab: "AI Chat", hint: "A chat box on your site. Visitors use their own AI key, or you pay." },
  { id: "character", title: "Make the chat sound like you", tab: "Character", hint: "Optional: your voice, rules and approved answers." },
  { id: "pay", title: "Get paid (optional)", tab: "Get paid", hint: "Your wallet address or Stripe link. You can skip this and add it later." },
  { id: "install", title: "Install on your site", tab: "Install", hint: "Copy one prompt into an AI assistant, or follow the steps by hand." },
  { id: "check", title: "Check your install", tab: "Install", hint: "We look at your live site and confirm everything is in place." },
  { id: "server", title: "Advanced: your own server (optional)", tab: "Advanced", hint: "Only if you want chat that you pay for. Skip it otherwise." },
];
const stepState = (id) => (id === "site" ? "done" : state.setup[id] || "");
const nextTabAfter = (id) => { const i = STEPS.findIndex((s) => s.id === id); const n = STEPS.slice(i + 1).find((s) => s.tab !== STEPS[i].tab); return n ? n.tab : "Setup"; };
const nextBar = (id) => `<div class="nextbar"><button class="btn" data-do="step" data-step="${id}" data-set="done" data-go="${nextTabAfter(id)}">Save and continue</button><button class="btn alt" data-do="step" data-step="${id}" data-set="skipped" data-go="${nextTabAfter(id)}">Skip for now</button><span class="muted">You can come back to this any time. Everything is saved in this browser.</span></div>`;
const field = (label, attr, value, extra = "") => `<label>${label}<input ${attr} value="${esc(value)}" ${extra}></label>`;
const opt = (v, l, cur) => `<option value="${esc(v)}"${v === cur ? " selected" : ""}>${esc(l)}</option>`;

views.Setup = () => {
  const done = STEPS.filter((s) => ["done", "skipped"].includes(stepState(s.id))).length;
  const first = STEPS.find((s) => !stepState(s.id));
  const badge = (v) => (v === "done" ? '<span class="ok">Done</span>' : v === "skipped" ? '<span class="muted">Skipped</span>' : '<span class="no">To do</span>');
  return `<h2>Set up ${esc(state.report.domain)}</h2><p class="muted">${done} of ${STEPS.length} steps done or skipped. Skip anything and come back later: your place is saved in this browser. Use Back up to keep a copy or move to another device.</p>
  ${first ? `<div class="row"><button class="btn" data-tab="${first.tab}">Continue: ${esc(first.title)}</button></div>` : '<p class="ok">Every step is done or skipped.</p>'}
  <ol class="setup-steps">${STEPS.map((s, i) => `<li><span class="num">${i + 1}</span><div><strong>${esc(s.title)}</strong> ${badge(stepState(s.id))}<br><span class="muted">${esc(s.hint)}</span></div><span class="row" style="margin:0">${s.id === "site" ? "" : `<button class="btn alt" data-tab="${s.tab}">Open</button>${stepState(s.id) === "skipped" || !stepState(s.id) ? `<button class="btn alt" data-do="step" data-step="${s.id}" data-set="${stepState(s.id) ? "" : "skipped"}">${stepState(s.id) ? "Undo skip" : "Skip for now"}</button>` : `<button class="btn alt" data-do="step" data-step="${s.id}" data-set="">Mark as to do</button>`}`}</span></li>`).join("")}</ol>`;
};

views["AI Chat"] = () => {
  const c = state.chat, brand = c.brand || state.report.title || state.report.domain;
  const owner = c.whoPays === "owner";
  const radio = (v, l, sub) => `<label class="choice"><input type="radio" name="whoPays" data-chat="whoPays" value="${v}"${c.whoPays === v ? " checked" : ""}> <strong>${l}</strong><br><span class="muted">${sub}</span></label>`;
  return `<h2>AI Chat</h2><p class="muted">A chat box for your own site, like Intercom or Messenger. It runs from files on your site. Nothing goes through OpenAIP.</p>
  <label><input type="checkbox" data-chat="enabled"${c.enabled ? " checked" : ""}> Show the chat box on my site</label>
  <div class="two"><div>
  ${field("Chat name (shown at the top)", 'data-chat="brand" maxlength="60"', c.brand, `placeholder="${esc(brand)}"`)}
  ${field("Chat logo (optional): an image already on your site", 'data-chat="logo" inputmode="url" maxlength="300"', c.logo, 'placeholder="/logo.png or https://yoursite.com/logo.png"')}<p class="muted">Use a square image. It replaces the chat icon on the button and appears next to the name. If it cannot load, the default icon is used.</p>
  <label>Colour<input type="color" data-chat="color" value="${esc(c.color)}"></label>
  ${field("Greeting (shown when visitors don't need a key)", 'data-chat="greeting" maxlength="300"', c.greeting, 'placeholder="Hi! Ask me about our products."')}
  <label>Position<select data-chat="position">${opt("right", "Bottom right", c.position)}${opt("left", "Bottom left", c.position)}</select></label>
  <label><input type="checkbox" data-chat="poweredBy"${c.poweredBy ? " checked" : ""}> Show "⚡ by OpenAIP" in the chat footer</label>
  </div><div class="preview" aria-label="Preview of your chat box"><div class="pv-head" style="background:${esc(c.color)}">${validLogo(c.logo) ? `<img src="${esc(c.logo.startsWith("/") ? state.report.origin + c.logo : c.logo)}" alt="" style="width:22px;height:22px;border-radius:50%;object-fit:cover;margin-right:8px;vertical-align:-6px" onerror="this.remove()">` : ""}${esc(brand)}<span>&times;</span></div><div class="pv-body"><div class="pv-msg">${esc(c.greeting || "Hi! Ask me about our products.")}</div></div><div class="pv-input">Type a request…<b style="background:${esc(c.color)}">Send</b></div>${c.poweredBy ? '<div class="pv-foot">⚡ by OpenAIP</div>' : ""}</div></div>
  <h3>Who pays for the AI?</h3>
  ${radio("visitor", "Visitors bring their own AI key (recommended)", "Nothing to run and no cost to you. Visitors add a key from Google, OpenAI, Anthropic and others in the chat's settings.")}
  ${radio("owner", "I pay, so visitors don't need a key (advanced)", "Needs a small server you control, because your key must never sit in your website's files.")}
  ${owner ? `<div class="fix"><h3>Owner-paid chat</h3>
  <label>AI provider<select data-chat="upstream">${Object.entries(UPSTREAMS).map(([k, v]) => opt(k, v.label, c.upstream)).join("")}</select></label>
  ${field("Model name (copy it from your provider)", 'data-chat="model" maxlength="80"', c.model, 'placeholder="the model name"')}
  ${field("Address of your chat relay (after you deploy it)", 'data-chat="relayUrl" inputmode="url"', c.relayUrl, `placeholder="${esc(state.report.origin)}/api/v1"`)}
  <p class="muted">Download the ZIP: it includes <code>openaip.env.example</code> and <code>ADVANCED-owner-paid-chat.txt</code>. Paste your key into your host's environment settings only. Never into a file on your site, and never into an AI assistant's chat. Also set a monthly spending cap on the key at your provider. Provider settings change, so check their documentation for the OpenAI-compatible address and model names.</p></div>` : ""}
  ${nextBar("chat")}`;
};

views["Get paid"] = () => {
  const p = state.pay, problems = payProblems(p), stable = p.mode !== "stripe", stripe = p.mode !== "stable";
  const paidTerm = ["crawl", "use", "subscription"].includes(state.rights.payment);
  return `<h2>Get paid</h2><p class="muted">Publish your payment terms. <strong>Payments go straight to your own wallet or Stripe account.</strong> OpenAIP holds no money and no keys, and publishing terms does not block anyone: it tells agents how to pay you.</p>
  <label>How do you want to be paid?<select data-pay="mode">${opt("stable", "Stablecoin wallet (x402)", p.mode)}${opt("stripe", "Stripe Payment Link", p.mode)}${opt("both", "Both", p.mode)}</select></label>
  ${stable ? `<label>Your wallet address<input data-pay="wallet" value="${esc(p.wallet)}" placeholder="0x…" autocomplete="off" spellcheck="false"></label><p class="muted">Copy it from your own wallet app and check every character. Payments cannot be reversed.</p>
  <label>Network and coin<select data-pay="chain">${Object.entries(CHAINS).map(([k, v]) => opt(k, v.label, p.chain)).join("")}${opt("custom", "Custom (advanced)", p.chain)}</select></label>
  ${p.chain === "eth-usdc" ? '<p class="muted">Ethereum mainnet network fees can be larger than small prices. Base is cheaper for small payments.</p>' : ""}
  ${p.chain === "base-sepolia-usdc" ? '<p class="muted">Test network: no real money. Use it to try things, then switch to a real network.</p>' : ""}
  ${p.chain === "custom" ? `<div class="fix"><h3>Advanced network</h3>${field("Network name (letters, numbers, hyphens)", 'data-paycustom="network"', p.custom.network, 'placeholder="base"')}${field("Chain ID", 'data-paycustom="chainId" inputmode="numeric"', p.custom.chainId)}${field("Coin contract address", 'data-paycustom="token" placeholder="0x…" spellcheck="false"', p.custom.token)}${field("Coin symbol", 'data-paycustom="asset"', p.custom.asset, 'placeholder="USDC"')}${field("Decimals", 'data-paycustom="decimals" inputmode="numeric"', p.custom.decimals)}<p class="muted">Only Base and Ethereum mainnet are listed as tested.</p></div>` : ""}` : ""}
  ${stripe ? `<label>Your Stripe Payment Link<input data-pay="stripeLink" value="${esc(p.stripeLink)}" placeholder="https://buy.stripe.com/…" inputmode="url"></label><p class="muted">Create it in your own Stripe account under Payment Links, then paste the address here. We never ask for your Stripe keys. A person can pay through the link. We cannot confirm whether an AI agent could.</p>` : ""}
  ${paidTerm ? "" : '<p class="msg">Your Rights tab says free or attribution only. Choose a paid term and an amount there so your terms show a price.</p>'}
  ${problems.length ? `<ul class="problems">${problems.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : '<p class="ok">Ready. Your terms will be published at <code>/.well-known/openaip-pay.json</code> when you download the files.</p>'}
  ${nextBar("pay")}`;
};

views.Install = () => {
  const r = state.report, ins = r.install;
  const row = (ok, label, fix) => [esc(label), ok ? '<span class="ok">Ready</span>' : '<span class="no">Missing</span>', ok ? "" : esc(fix)];
  return `<h2>Install on your site</h2><p class="muted">Easiest: copy the prompt below into an AI assistant that can work on your website or hosting. It downloads your files from the link inside the prompt, adds them to your site, and you press Check install. Nothing to download yourself. The link works once this dashboard is online.</p>
  <label>Your platform<select data-install="platform">${Object.entries(PLATFORMS).map(([k, v]) => opt(k, v, state.platform)).join("")}</select></label>
  <label for="prompt">Prompt for your AI assistant</label><textarea id="prompt" readonly rows="14">${esc(installPrompt(r, state.platform, installOpts()))}</textarea>
  <div class="row"><button class="btn" data-do="copyprompt">Copy the prompt</button><button class="btn alt" data-do="zip">Or download the ZIP yourself</button></div>
  <p class="muted">Prefer to do it by hand? Open <code>INSTALL.txt</code> in the ZIP. Your AI key never goes in a file and never into the assistant's chat.</p>
  <h3>Check your install</h3><p class="muted">Press the button after you have installed. We read your live site (public files only).</p>
  <div class="row"><button class="btn" data-do="rescan">Check install</button></div>
  ${ins ? table(["Check", "Status", "If missing"], [
    row(r.agentManifest, "Site file for AI agents (agent-manifest.json)", "Upload agent-manifest.json to your site root."),
    row(r.robotsLicense, "License line in robots.txt", "Add the line from robots-additions.txt to robots.txt."),
    ...(state.chat.enabled ? [
      row(ins.widgetScript, "Chat code on your home page", "Paste head-snippet.html inside <head>."),
      row(ins.widgetFile, "Chat button file (openaip/embed.js)", "Upload the openaip/ folder from the ZIP to your site root."),
      row(ins.chatPage, "Chat panel (openaip/chat.html)", "Upload the openaip/ and runtime/ folders from the ZIP."),
    ] : []),
    ...(state.chat.enabled || state.site.stats ? [row(ins.chatConfig, "Settings file (openaip.config.json)", "Upload openaip.config.json to your site root.")] : []),
    ...(state.pay.gate ? [row(Boolean(ins.gate?.ok), "Your payment gate is ready", ins.gate ? "Open your server address followed by /api/paid/status in a browser. It shows what is missing." : "Add your server address in the Advanced tab, then check again.")] : []),
    ...(state.chat.whoPays === "owner" ? [row(Boolean(ins.relay?.ok), "Your chat server answers (owner-paid chat)", ins.relay ? "Open your server address followed by /api/v1/models in a browser. It should list your model." : "Add your server address in the Advanced tab, then check again.")] : []),
    ...(paySet() ? [row(ins.payTerms, "Payment terms (.well-known/openaip-pay.json)", "Upload the .well-known folder. Some hosts block it: ask your host.")] : []),
  ], "") : '<p class="muted">Not checked yet.</p>'}
  <p class="muted">Last scan: ${esc(r.scannedAt.slice(0, 16).replace("T", " "))}. Some pages cache files for a few minutes.</p>
  ${nextBar("install")}`;
};
const paySet = () => payProblems(state.pay).length === 0;

// ---- Payments: read-only view of USDC arriving in the owner's wallet ----
let payData = null, payBusy = false, payDays = 7, txResult = null, txHash = "";
views.Payments = () => {
  const p = state.pay, chain = CHAINS[p.chain], node = chain && NODES[chain.network];
  const wantsWallet = p.mode !== "stripe";
  let body;
  if (!wantsWallet) body = '<p class="muted">You chose Stripe only. Stripe payments appear in your own Stripe dashboard. We cannot see them.</p>';
  else if (!validWallet(p.wallet)) body = '<p class="msg">Add your wallet address in the Get paid tab first.</p>';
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
  return `<h2>Payments</h2><p class="muted">Money that arrived in your own wallet, read from a public blockchain node in your browser. Nothing goes through OpenAIP.</p>${body}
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
  const step = (n, title, body) => `<li><span class="num">${n}</span><div><strong>${title}</strong><br>${body}</div></li>`;
  const verdict = (ok, label) => `<li>${ok ? '<span class="ok">Ready</span>' : '<span class="no">Needs attention</span>'} ${label}</li>`;
  const gateBlock = `<h3>Payment gate</h3><p class="muted">Sells small files (text, CSV, JSON, up to 1 MB each) and gets paid in USDC straight to your wallet, using the open x402 standard. The files sit in a private folder and are only returned after a valid payment. You pay network fees from a small separate "gas" wallet.</p>
  ${gate ? `<ul class="problems" style="color:inherit">${verdict(walletOk, walletOk ? "Your wallet address is set (Get paid tab)." : "Add your wallet address in the Get paid tab (stablecoin wallet).")}${verdict(netOk, netOk ? "The network is supported." : "The gate supports USDC on Base (or the Base Sepolia test network). Choose one in the Get paid tab.")}</ul>
  <p class="msg"><strong>Real money warning.</strong> The gas wallet key sits in your host's settings. Use a brand-new wallet, never your main one, with only a few dollars of ETH on Base in it. Try the Base Sepolia test network first. Do not sell personal or health data about individuals through the gate.</p>
  <div class="row"><button class="btn alt" data-do="gateoff">Turn the gate off</button></div>` : '<div class="row"><button class="btn" data-do="gateon">Turn on the payment gate</button></div>'}`;
  const chatBlock = `<h3>Chat you pay for</h3>${owner ? '<p class="ok">On. Visitors can chat without their own key.</p><div class="row"><button class="btn alt" data-do="ownerchatoff">Turn it off (visitors bring their own key)</button></div>' : '<p class="muted">Off. Visitors bring their own AI key. Turn it on to pay for their chat yourself. It costs you tokens, so set a spending cap with your AI provider.</p><div class="row"><button class="btn" data-do="ownerchat">Turn on owner-paid chat</button></div>'}`;
  const checks = [
    owner && (ins.relay ? (ins.relay.ok ? `<p class="ok">Chat server answers and lists ${ins.relay.models} model${ins.relay.models === 1 ? "" : "s"}.</p>` : '<p class="msg">Chat server did not answer correctly. Open the address followed by /api/v1/models in a browser. It should list your model name.</p>') : '<p class="muted">Chat server: not checked yet.</p>'),
    gate && (ins.gate ? (ins.gate.ok ? `<p class="ok">Payment gate is ready (${esc(ins.gate.network)}, ${ins.gate.items} item${ins.gate.items === 1 ? "" : "s"}).</p>` : '<p class="msg">Payment gate is not ready. Open the address followed by /api/paid/status in a browser. It shows what is missing. Usually a setting is missing on the host.</p>') : '<p class="muted">Payment gate: not checked yet.</p>'),
  ].filter(Boolean).join("");
  return `<h2>Advanced: your own server (optional)</h2>
  <p class="muted">Most sites never need this. Two features need a small server on <strong>your own</strong> account. OpenAIP runs neither for you. The server is a free-tier Vercel project.</p>
  ${chatBlock}${gateBlock}
  ${server ? `<h3>Set up your server</h3><ol class="setup-steps">
  ${step(1, "Download the ZIP", `It includes the <code>openaip-server/</code> folder, <code>openaip.env.example</code> and <code>INSTALL-SERVER-WITH-AI.md</code>. <div class="row"><button class="btn alt" data-do="zip">Download the ZIP</button></div>`)}
  ${step(2, "Paste this into an AI coding assistant that can run commands", `For example Claude Code, Codex or Cursor. A chat-only assistant can only give click-by-click steps. <strong>Never paste a key into the assistant.</strong> You type keys yourself in your terminal or on Vercel's page. <textarea id="sprompt" readonly rows="12">${esc(serverPrompt(r, c, p, state.site))}</textarea><div class="row"><button class="btn alt" data-do="copyserver">Copy the prompt</button></div>`)}
  ${step(3, "Paste the address it gives you", `${field("Your server address", 'data-chat="relayUrl" inputmode="url"', c.relayUrl, 'placeholder="https://openaip-server.vercel.app"')}<p class="muted">It ends in <code>.vercel.app</code> unless you use your own domain.</p>`)}
  ${step(4, "Download the ZIP again and upload it", "The chat settings now point at your server. Upload the files to your site as before.")}
  ${step(5, "Check that your server answers", `<div class="row"><button class="btn" data-do="rescan">Check install</button></div>${checks}`)}
  </ol>` : ""}
  ${nextBar("server")}`;
};

views.Character = () => {
  const c = state.character;
  const area = (label, key, max, ph, rows = 3) => `<label>${label}<textarea data-char="${key}" rows="${rows}" maxlength="${max}" placeholder="${esc(ph)}">${esc(c[key])}</textarea></label>`;
  const faqs = c.faqs.map((f, i) => `<div class="faq"><label>Question a visitor might ask<input data-faq="${i}:q" maxlength="150" value="${esc(f.q)}"></label><label>Your approved answer<textarea data-faq="${i}:a" rows="2" maxlength="400">${esc(f.a)}</textarea></label><button class="btn alt" data-do="faqdel" data-i="${i}">Remove this one</button></div>`).join("");
  const told = characterText(cleanCharacter(c));
  return `<h2>Character: make the chat sound like you</h2>
  <p class="muted">Tell the chat how to talk. It is not model training: your words are added to the chat's instructions. The chat still will not invent facts. Your guide shapes <em>how</em> it answers, not <em>what is true</em>.</p>
  <p class="msg"><strong>This is published in your site's files.</strong> Put nothing private in it, and no personal or health data about people.</p>
  ${area("Brand voice", "voice", 400, "Warm, brief and practical. We talk like a helpful neighbour, not a salesperson.")}
  ${area("Words and phrases to use", "words", 200, "for example: made to last, free returns", 2)}
  ${area("Words and phrases to avoid", "avoid", 200, "for example: cheap, guarantee", 2)}
  ${area("House rules", "rules", 600, "for example: Never promise delivery dates. Always give the page link.")}
  ${area("When the chat is not sure, it should say", "unsure", 300, "I am not sure about that. Please email hello@yourshop.com.", 2)}
  <h3>Approved answers</h3><p class="muted">Questions you want answered your way. Up to 8.</p>
  ${faqs || '<p class="muted">None yet.</p>'}
  ${c.faqs.length < 8 ? '<div class="row"><button class="btn alt" data-do="faqadd">Add a question and answer</button></div>' : ""}
  <h3>Suggested questions</h3>
  <label>Buttons shown in the chat (one per line, up to 4)<textarea data-char="suggestions" rows="4" placeholder="How much is shipping?&#10;Can I return something?">${esc(c.suggestions.join("\n"))}</textarea></label>
  <details><summary>What the chat is told</summary><pre style="white-space:pre-wrap">${esc(told || "Nothing yet.")}</pre></details>
  ${nextBar("character")}`;
};

views.Access = () => {
  const items = accessItems(state.report, state.resources, state.site.access, state.site.docs);
  const row = (i) => {
    const key = i.url || `doc:${i.title}`, price = state.site.access[key]?.price || DEFAULT_PRICE;
    return [`<strong>${esc(i.title)}</strong><br><span class="muted">${esc(i.url || "Private document")}</span>`,
      `<select data-access="${esc(key)}" data-field="a" aria-label="Access for ${esc(i.title)}">${opt("free", "Free", i.access)}${opt("paid", "Paid", i.access)}${opt("blocked", "Blocked for AI", i.access)}</select>`,
      i.access === "paid" ? `<input data-access="${esc(key)}" data-field="price" value="${esc(price)}" inputmode="decimal" aria-label="Price in USD" size="6">` : "",
      i.file ? `<button class="btn alt" data-do="docdel" data-i="${state.site.docs.findIndex((d) => d.name === i.title)}">Remove</button>` : ""];
  };
  const paid = items.filter((i) => i.access === "paid").length;
  const noServer = items.some((i) => i.access !== "free") && serverBase(state.chat, state.report) === state.report.origin;
  return `<h2>Access for AI agents</h2><p class="muted">Choose what agents get free, what they pay for and what they cannot read. New paid items start at $${DEFAULT_PRICE} (USDC). People visiting your pages are never affected.</p>
  ${paid && !validWallet(state.pay.wallet) ? '<p class="msg err">Add your wallet address in the Get paid tab so you can receive payments.</p>' : ""}
  ${paid && !gateNetwork(state.pay) ? '<p class="msg err">Choose USDC on Base or Base Sepolia in the Get paid tab.</p>' : ""}
  ${noServer ? '<p class="msg err">Add your server address below. Until then, page rules are not included in your files.</p>' : ""}
  ${field("Your server address", 'data-chat="relayUrl" inputmode="url"', state.chat.relayUrl, 'placeholder="https://openaip-server-yourname.vercel.app"')}
  ${table(["Page or document", "AI access", "Price (USD)", ""], items.map(row), "Nothing to list yet. Add pages in the Resources tab.")}
  <label for="doc">Add a private document (.txt, .md, .csv or .json, up to 300 KB). Do not upload it to your website.</label><input type="file" id="doc" accept=".txt,.md,.csv,.json">
  <h3>How strong is each choice?</h3><p class="muted"><strong>Private documents</strong> are only handed out after payment. <strong>Pages</strong> are public, so the rule applies to AI agents that identify themselves; a disguised agent gets through. Page rules need your own server, and a site on Vercel or Netlify, or a domain behind Cloudflare. After changing anything here, download and deploy the files again.</p>`;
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
  return `<h2>Analytics</h2><p class="muted">Visitors, countries and AI agents, counted on your own server. No cookies and no IP addresses are stored.</p>
  <div class="row"><button class="btn${state.site.stats ? " alt" : ""}" data-do="${state.site.stats ? "statsoff" : "statson"}">${state.site.stats ? "Turn analytics off" : "Turn analytics on"}</button></div>
  ${field("Your server address", 'data-chat="relayUrl" inputmode="url"', state.chat.relayUrl, 'placeholder="https://openaip-server-yourname.vercel.app"')}
  <label for="adminkey">Admin key (the OPENAIP_ADMIN_KEY you set on your server; not saved here)</label><input type="password" id="adminkey" value="${esc(adminKey)}" autocomplete="off">
  <div class="row"><button class="btn" data-do="stats">Show last 30 days</button></div>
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
  return `<h2>Chat logs</h2><p class="muted">What visitors asked your chat and what it answered. Saved on your own server for 30 days. The chat window tells visitors it is saved; say so in your privacy notice too.</p>
  <div class="row"><button class="btn${state.site.logs ? " alt" : ""}" data-do="${state.site.logs ? "logsoff" : "logson"}">${state.site.logs ? "Stop saving chats" : "Save chats"}</button></div>
  <p class="muted">After changing this, download and deploy your files again.</p>
  ${state.site.logs && serverBase(state.chat, state.report) === state.report.origin ? '<p class="msg err">Add your server address below, or chats will not be saved.</p>' : ""}
  ${field("Your server address", 'data-chat="relayUrl" inputmode="url"', state.chat.relayUrl, 'placeholder="https://openaip-server-yourname.vercel.app"')}
  <label for="adminkey">Admin key (not saved here)</label><input type="password" id="adminkey" value="${esc(adminKey)}" autocomplete="off">
  <div class="row"><button class="btn" data-do="chats">Show chats</button>${d?.chats.length ? '<button class="btn alt" data-do="chatdel" data-id="all">Delete all</button>' : ""}</div>
  ${!d ? "" : `${d.persistent ? "" : '<p class="msg err">No database is connected, so chats are lost when your server restarts.</p>'}
  ${d.chats.length ? d.chats.map((c) => `<details><summary>${esc(new Date(c.started).toLocaleString())}: ${esc(c.messages.find((m) => m.role === "user")?.text.slice(0, 80) || "")}</summary>${c.messages.map((m) => `<p style="white-space:pre-wrap"><strong>${m.role === "user" ? "Visitor" : "Chat"}:</strong> ${esc(m.text)}</p>`).join("")}<div class="row"><button class="btn alt" data-do="chatdel" data-id="${esc(c.id)}">Delete this chat</button></div></details>`).join("") : '<p class="muted">No chats yet.</p>'}`}`;
};

function render() {
  if (!app) return; // loaded by the chat panel, which has no dashboard
  if (!state) return start();
  app.innerHTML = `<div class="top"><h2>${esc(state.report.domain)}</h2><span class="row" style="margin:0"><button class="btn alt" data-do="backup">Back up</button><button class="btn alt" data-do="delete">Delete data</button></span></div>
  <div class="tabs" role="tablist">${TABS.map((t) => `<button role="tab" aria-selected="${t === tab}" data-tab="${t}">${t}</button>`).join("")}</div>
  <p class="msg" role="status" id="status">${esc(notice)}</p><section role="tabpanel" style="padding:0">${views[tab]()}</section>`;
  notice = "";
}

const say = (text, bad) => { const el = document.getElementById("status"); if (el) { el.textContent = text; el.className = `msg${bad ? " err" : ""}`; } };

async function runScan(domain, button = { disabled: false }) {
  button.disabled = true;
  say("Quick check, then scanning. This can take up to 20 seconds.");
  try {
    adopt(await scan(domain));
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
  if (button.dataset.tab) { tab = button.dataset.tab; render(); return app.querySelector(`[data-tab="${tab}"]`).focus(); }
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
    case "step": state.setup[button.dataset.step] = button.dataset.set || ""; if (button.dataset.go) tab = button.dataset.go; break;
    case "remove": state.resources.splice(i, 1); break;
    case "sample": state.log = { ...analyseLog(SAMPLE_LOG), demo: true }; break;
    case "clearlog": state.log = null; break;
    case "verify": return say((await verifyReceipt(state.receipts[i])) ? "Signature valid: unchanged since signing." : "Signature does not match.");
    case "export-receipt": return download("receipt.json", new Blob([JSON.stringify(state.receipts[i], null, 2)], { type: "application/json" }));
    case "backup": return download("openaip-backup.json", new Blob([JSON.stringify(state)], { type: "application/json" }));
    case "delete":
      if (!confirm("Delete this site's data, including your signing key, from this browser?")) return;
      try { localStorage.removeItem(STORE); } catch { /* nothing stored */ }
      state = null; payData = null; txResult = null; txHash = ""; tab = "Setup";
      break;
    default: return;
  }
  if (state) save();
  render();
});

app?.addEventListener("change", async (event) => {
  const el = event.target;
  if (el.dataset.chat) {
    state.chat[el.dataset.chat] = el.type === "checkbox" ? el.checked : el.value.trim();
    save(); return ["relayUrl", "whoPays", "enabled", "poweredBy", "color", "brand", "logo", "greeting", "position"].includes(el.dataset.chat) ? render() : undefined;
  } else if (el.dataset.access) {
    const key = el.dataset.access, c = (state.site.access[key] ||= { a: "free", price: DEFAULT_PRICE });
    c[el.dataset.field] = el.value.trim();
    if (c.a === "paid") state.pay.gate = true;
    save(); return render();
  } else if (el.id === "adminkey") { adminKey = el.value.trim(); return undefined;
  } else if (el.id === "doc" && el.files[0]) {
    const f = el.files[0], name = f.name.toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/^[.-]+/, "");
    if (!/\.(txt|md|csv|json)$/.test(name)) return say("Choose a .txt, .md, .csv or .json file.", true);
    if (f.size > 300_000) return say("Choose a file under 300 KB.", true);
    state.site.docs = [...state.site.docs.filter((d) => d.name !== name), { name, text: await f.text() }];
    state.site.access[`doc:${name}`] = { a: "paid", price: DEFAULT_PRICE }; state.pay.gate = true;
    save(); return render();
  } else if (el.dataset.pay) {
    state.pay[el.dataset.pay] = el.value.trim();
    save(); return ["mode", "chain", "wallet", "stripeLink"].includes(el.dataset.pay) ? render() : undefined;
  } else if (el.dataset.char) {
    state.character[el.dataset.char] = el.dataset.char === "suggestions" ? el.value.split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 4) : el.value;
    save(); return render();
  } else if (el.dataset.faq) {
    const [i, k] = el.dataset.faq.split(":"); if (state.character.faqs[Number(i)]) state.character.faqs[Number(i)][k] = el.value;
    save();
    const pre = document.querySelector("details pre"); if (pre) pre.textContent = characterText(cleanCharacter(state.character)) || "Nothing yet.";
    return undefined;
  } else if (el.dataset.paycustom) { state.pay.custom[el.dataset.paycustom] = el.value.trim(); save(); return render(); }
  else if (el.dataset.paydays) { payDays = Number(el.value) || 7; payData = null; return render(); }
  else if (el.dataset.install) { state[el.dataset.install] = el.value; save(); return render(); }
  else if (el.dataset.right) state.rights[el.dataset.right] = el.type === "checkbox" ? el.checked : el.value.trim();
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

// The landing page sends visitors here with ?scan=example.com for a free score.
{
  const wanted = (new URLSearchParams(location.search).get("scan") || "").trim().toLowerCase();
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(wanted) && wanted.length < 254) {
    const saved = state?.report?.domain;
    if (!saved) { const f = document.getElementById("scan"); if (f) { f.elements.domain.value = wanted; runScan(wanted, f.querySelector("button")); } }
    else if (saved !== wanted && confirm(`Replace the saved data for ${saved} with ${wanted}? Download a backup first if you need it.`)) runScan(wanted);
    history.replaceState(null, "", location.pathname);
  }
}
