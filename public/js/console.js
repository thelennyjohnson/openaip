import { buildFiles, DEFAULT_RIGHTS } from "./core/generate.js";
import { analyseLog, SAMPLE_LOG } from "./core/traffic.js";
import { createKey, signReceipt, verifyReceipt } from "./core/receipts.js";
import { zip } from "./core/zip.js";

const STORE = "openaip.v1";
const app = document.getElementById("app");
const esc = (v) => String(v ?? "").replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&#39;" }[c]));
const TABS = ["Overview", "Resources", "Rights", "Files", "AI activity", "Receipts", "Rewards"];
const HINTS = { creators: "Add the address of your site or portfolio. You can register individual works by link afterwards.", researchers: "Add your lab or publications site. You can register papers and datasets by link afterwards.", businesses: "Add your shop or business site. We look for products and services.", publishers: "Add your publication. We look for articles and feeds." };

let state = null;
let tab = "Overview";
let notice = "";
try { state = JSON.parse(localStorage.getItem(STORE)); } catch { /* storage unavailable or damaged */ }
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch { notice = "This browser is not saving data. Download a backup before you leave."; } };
const download = (name, blob) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
const files = () => buildFiles(state.report, state.resources, state.rights, state.token);
const table = (head, rows, empty) => rows.length ? `<div class="scroll"><table><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>` : `<p class="muted">${empty}</p>`;

async function scan(domain) {
  let response;
  try { response = await fetch("/api/scan", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ domain }) }); }
  catch { throw new Error("Could not reach the scanner. Check your connection and try again."); }
  const data = await response.json().catch(() => null);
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
  state.verified = report.claimToken === state.token;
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
    return `<div class="tiles"><div class="tile"><small>Agent readiness</small><strong>${esc(r.score)}</strong><small>out of 100</small></div><div class="tile"><small>Resources</small><strong>${state.resources.length}</strong></div><div class="tile"><small>Ownership</small><strong style="font-size:1.3rem">${state.verified ? "Verified" : "Not verified"}</strong><small>Scanned ${esc(r.scannedAt.slice(0, 10))}</small></div></div>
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
    <label for="cr">Credit as</label><input id="cr" data-right="credit" value="${esc(g.credit)}" placeholder="Your name or organisation" maxlength="120">`;
  },
  Files() {
    return `<h2>Publish or export</h2><p class="muted">Upload these to your own site. See INSTALL.txt for where each goes.</p><div class="row"><button class="btn" data-do="zip">Download all as ZIP</button></div>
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

function render() {
  if (!state) return start();
  app.innerHTML = `<div class="top"><h2>${esc(state.report.domain)}</h2><span class="row" style="margin:0"><button class="btn alt" data-do="backup">Back up</button><button class="btn alt" data-do="delete">Delete data</button></span></div>
  <div class="tabs" role="tablist">${TABS.map((t) => `<button role="tab" aria-selected="${t === tab}" data-tab="${t}">${t}</button>`).join("")}</div>
  <p class="msg" role="status" id="status">${esc(notice)}</p><section role="tabpanel" style="padding:0">${views[tab]()}</section>`;
  notice = "";
}

const say = (text, bad) => { const el = document.getElementById("status"); if (el) { el.textContent = text; el.className = `msg${bad ? " err" : ""}`; } };

async function runScan(domain, button) {
  button.disabled = true;
  say("Scanning. This can take up to 20 seconds.");
  try {
    adopt(await scan(domain));
    notice = state.verified ? "Scan complete. Ownership verified." : "Scan complete.";
    render();
  } catch (error) { button.disabled = false; say(error.message, true); }
}

app.addEventListener("submit", async (event) => {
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

app.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-tab],button[data-do]");
  if (!button) return;
  if (button.dataset.tab) { tab = button.dataset.tab; render(); return app.querySelector(`[data-tab="${tab}"]`).focus(); }
  const i = Number(button.dataset.i);
  switch (button.dataset.do) {
    case "rescan": return runScan(state.report.origin, button);
    case "zip": return download(`openaip-${state.report.domain}.zip`, zip(files()));
    case "remove": state.resources.splice(i, 1); break;
    case "sample": state.log = { ...analyseLog(SAMPLE_LOG), demo: true }; break;
    case "clearlog": state.log = null; break;
    case "verify": return say((await verifyReceipt(state.receipts[i])) ? "Signature valid: unchanged since signing." : "Signature does not match.");
    case "export-receipt": return download("receipt.json", new Blob([JSON.stringify(state.receipts[i], null, 2)], { type: "application/json" }));
    case "backup": return download("openaip-backup.json", new Blob([JSON.stringify(state)], { type: "application/json" }));
    case "delete":
      if (!confirm("Delete this site's data, including your signing key, from this browser?")) return;
      try { localStorage.removeItem(STORE); } catch { /* nothing stored */ }
      state = null; tab = "Overview";
      break;
    default: return;
  }
  if (state) save();
  render();
});

app.addEventListener("change", async (event) => {
  const el = event.target;
  if (el.dataset.right) state.rights[el.dataset.right] = el.type === "checkbox" ? el.checked : el.value.trim();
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
      state = data; save(); return render();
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
