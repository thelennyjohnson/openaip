// End to end for the chat widget: a sample store page, the widget from one script tag,
// the real relay, and a local mock "provider". Run: node tests/widget-e2e.cjs
// Builds public/demo-site for the run and removes it afterwards.
const http = require("http"), fs = require("fs"), path = require("path"), { chromium } = require("playwright"), { spawn } = require("child_process");
const root = path.join(__dirname, ".."), demo = path.join(root, "public", "demo-site"), PORT = 8099;
const seen = [];
const up = http.createServer((q, r) => { let b = ""; q.on("data", (d) => (b += d)); q.on("end", () => { const j = JSON.parse(b || "{}"); seen.push({ auth: q.headers.authorization, model: j.model });
  r.writeHead(200, { "content-type": "text/event-stream" });
  r.end(`data: ${JSON.stringify({ choices: [{ delta: { content: "WIDGET REPLY: the Roll-top 20L is $64." }, index: 0 }] })}\n\ndata: [DONE]\n\n`); }); }).listen(8098);
(async () => {
  const g = await import(path.join(root, "public/js/core/generate.js"));
  fs.rmSync(demo, { recursive: true, force: true }); fs.mkdirSync(demo, { recursive: true });
  fs.cpSync(path.join(root, "public/openaip"), path.join(demo, "openaip"), { recursive: true });
  fs.symlinkSync("../runtime", path.join(demo, "runtime"));
  const origin = `http://127.0.0.1:${PORT}/demo-site`;
  const report = { domain: "trailhead.example", origin, title: "Trailhead Gear", scannedAt: new Date().toISOString() };
  const files = g.buildFiles(report, [{ url: origin + "/roll-top", title: "Roll-top 20L, $64", type: "product" }], g.DEFAULT_RIGHTS, "t", { chat: { whoPays: "owner", relayUrl: `http://127.0.0.1:${PORT}/api/v1`, brand: "Trailhead Gear", color: "#1f6f4a", logo: "/demo-site/logo.svg" }, site: { logs: true }, character: { voice: "Warm and brief.", suggestions: ["How much is the roll-top pack?", "Do you ship abroad?"] } });
  for (const [n, c] of Object.entries(files)) if (!n.startsWith(".")) { fs.mkdirSync(path.dirname(path.join(demo, n)), { recursive: true }); fs.writeFileSync(path.join(demo, n), c); }
  fs.writeFileSync(path.join(demo, "index.html"), `<!doctype html><title>Trailhead</title><h1>Trailhead Gear</h1>` + files["head-snippet.html"].replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, "").replace('src="/openaip/embed.js"', 'src="/demo-site/openaip/embed.js"'));
  fs.writeFileSync(path.join(demo, "logo.svg"), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle cx="5" cy="5" r="5" fill="#c33"/></svg>');
  const srv = spawn("node", ["scripts/dev.mjs"], { cwd: root, env: { ...process.env, PORT: String(PORT), OPENAIP_API_KEY: "sk-owner-secret", OPENAIP_MODEL: "owner-model", OPENAIP_ADMIN_KEY: "a-long-admin-key-123", OPENAIP_UPSTREAM: "http://127.0.0.1:8098/v1" }, stdio: "ignore" });
  await new Promise((r) => setTimeout(r, 1200));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  let code = 1;
  try {
    await p.goto(`http://127.0.0.1:${PORT}/demo-site/index.html`);
    await p.click(".oaip-btn");
    const f = p.frameLocator(".oaip-panel iframe");
    await f.locator("#ns-input").waitFor({ timeout: 15000 });
    const hidden = await f.locator(".ns-header").isHidden();
    const chips = await f.locator(".oc-chips button").allInnerTexts();
    await f.locator(".oc-chips button", { hasText: "roll-top" }).click(); // a suggestion button asks the question
    const gone = await f.locator(".oc-chips").count() === 0;
    await f.locator("text=WIDGET REPLY").waitFor({ timeout: 15000 });
    const foot = await f.locator("#oc-foot").innerText();
    const href = await f.locator("#oc-foot a").getAttribute("href");
    const logoInHeader = await f.locator(".oc-head .oc-logo").count();
    await p.waitForFunction(() => document.querySelector(".oaip-btn img"), null, { timeout: 5000 }).catch(() => {});
    const logoOnButton = await p.locator(".oaip-btn img").count();
    console.log("footer link:", href, "| logo in header:", logoInHeader, "| logo on button:", logoOnButton);
    await p.screenshot({ path: "/tmp/widget-answer.png" });
    console.log("reply shown: yes | developer header hidden:", hidden, "| footer:", foot, "| upstream saw auth:", seen[0]?.auth, "model:", seen[0]?.model, "| errors:", errs.length);
    const note = await f.locator(".oc-note").innerText();
    await p.waitForTimeout(3000);
    const saved = await (await fetch(`http://127.0.0.1:${PORT}/api/chatlog`, { headers: { authorization: "Bearer a-long-admin-key-123" } })).json();
    const log = (saved.chats?.[0]?.messages || []).map((m) => `${m.role}: ${m.text.slice(0, 45)}`);
    console.log("notice:", note, "| saved chats:", saved.chats?.length, log);
    console.log("suggestion buttons:", chips, "| removed after use:", gone);
    code = saved.chats?.length === 1 && log[0]?.startsWith("user:") && log.some((l) => l.includes("WIDGET REPLY")) && href === "https://openaip.vercel.app/" && logoInHeader === 1 && logoOnButton === 1 && chips.length === 2 && gone && hidden && /⚡ by OpenAIP/.test(foot) && seen[0]?.auth === "Bearer sk-owner-secret" && !errs.length ? 0 : 1;
    console.log(code ? "FAIL" : "PASS");
  } catch (e) { console.log("FAIL", e.message.split("\n")[0]); }
  await b.close(); srv.kill(); up.close(); fs.rmSync(demo, { recursive: true, force: true }); process.exit(code);
})();
