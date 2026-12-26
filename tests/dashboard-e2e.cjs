// Drives the Access and Analytics tabs in a real browser, with a saved example scan. Run: node tests/dashboard-e2e.cjs
const { chromium } = require("playwright"), { spawn } = require("child_process"), path = require("path"), fs = require("fs");
const root = path.join(__dirname, ".."), PORT = 8095, base = `http://127.0.0.1:${PORT}`, KEY = "a-long-admin-key-123";
(async () => {
  const srv = spawn("node", ["scripts/dev.mjs"], { cwd: root, env: { ...process.env, PORT: String(PORT), OPENAIP_ADMIN_KEY: KEY }, stdio: "ignore" });
  await new Promise((r) => setTimeout(r, 1200));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 900 } });
  const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  let code = 1;
  try {
    for (const [ua, country, ref] of [["Mozilla", "NG", "chatgpt.com"], ["Mozilla", "NG", ""], ["Mozilla", "GB", ""]]) await fetch(`${base}/api/track`, { method: "POST", headers: { "user-agent": ua, "x-country": country }, body: JSON.stringify({ k: "view", path: "/shop", ref }) });
    await fetch(`${base}/api/track`, { method: "POST", body: JSON.stringify({ k: "agent", path: "/guide", ua: "GPTBot/1.2", country: "US" }) });
    await p.goto(`${base}/console.html`);
    const site = "https://shop.test";
    await p.evaluate((site) => localStorage.setItem("openaip-console", JSON.stringify({})) , site);
    const store = await p.evaluate(async () => (await (await fetch("js/console.js")).text()).match(/const STORE = "([^"]+)"/)[1]);
    await p.evaluate(([store, site]) => localStorage.setItem(store, JSON.stringify({ report: { domain: "shop.test", origin: site, title: "Shop", description: "", score: 50, checks: [], resources: [], jsonLdTypes: [], feeds: [], forms: 0, scannedAt: new Date().toISOString() }, resources: [{ url: site + "/guide", title: "Buying guide", type: "article" }, { url: site + "/about", title: "About us", type: "resource" }], receipts: [], pledges: [], rights: { search: true, "ai-input": true, "ai-index": true, "ai-train": false, payment: "attribution", amount: "", credit: "", contact: "" }, token: "t" })), [store, site]);
    await p.reload();
    await p.click('button[data-tab="Access"]');
    await p.selectOption(`select[data-access="${site}/guide"]`, "paid");
    const price = await p.inputValue(`input[data-access="${site}/guide"]`);
    await p.setInputFiles("#doc", { name: "Slum Data.csv", mimeType: "text/csv", buffer: Buffer.from("a,b\n1,2\n") });
    await p.waitForSelector("text=slum-data.csv");
    await p.screenshot({ path: "/tmp/access.png" });
    await p.click('button[data-tab="Analytics"]');
    await p.click('button[data-do="statson"]');
    await p.fill('input[data-chat="relayUrl"]', base); await p.locator('input[data-chat="relayUrl"]').blur();
    await p.fill("#adminkey", KEY); await p.locator("#adminkey").blur();
    await p.click('button[data-do="stats"]');
    await p.waitForSelector("text=Countries");
    const text = await p.locator("section[role=tabpanel]").innerText();
    await p.screenshot({ path: "/tmp/analytics.png", fullPage: true });
    await p.click('button[data-tab="Rights"]'); await p.click('button[data-tab="Files"]');
    const [dl] = await Promise.all([p.waitForEvent("download"), p.click('button[data-do="zip"]')]);
    await dl.saveAs("/tmp/site.zip");
    const ok = price === "0.10" && /Nigeria/.test(text) && /United Kingdom/.test(text) && /GPTBot/.test(text) && !errs.length;
    console.log("price:", price, "| analytics shows countries and agent:", ok, "| errors:", errs);
    code = ok ? 0 : 1;
  } catch (e) { console.log("FAIL", e.message.split("\n")[0], errs); }
  await b.close(); srv.kill(); process.exit(code);
})();
