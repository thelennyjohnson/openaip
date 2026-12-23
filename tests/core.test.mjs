import { test } from "node:test";
import assert from "node:assert/strict";
import { scanSite } from "../lib/scan.mjs";
import { isPublicAddress } from "../lib/safe-fetch.mjs";
import { validLogo, chatConfig, cleanCharacter, characterText, encodeSettings, decodeSettings, DEFAULT_CHAT, buildFiles, DEFAULT_RIGHTS, DEFAULT_PAY, payProblems, payTerms, installPrompt, validStripeLink } from "../public/js/core/generate.js";
import { createKey, signReceipt, verifyReceipt } from "../public/js/core/receipts.js";
import { analyseLog, SAMPLE_LOG } from "../public/js/core/traffic.js";

const page = `<!doctype html><html lang="en"><head><title>Shop</title><meta name="description" content="Bags"></head><body><h1>Bags</h1><a href="/products/bag">Bag</a></body></html>`;
const fetcher = async (url) => new URL(url).pathname === "/"
  ? { status: 200, headers: { "content-type": "text/html" }, body: page, url }
  : { status: 404, headers: {}, body: "", url };

test("scan scores a page and generates files", async () => {
  const report = await scanSite("example.com", fetcher);
  assert.equal(report.resources[0].type, "product");
  assert.ok(report.score > 0 && report.score < 100);
  const files = buildFiles(report, report.resources, DEFAULT_RIGHTS, "t");
  assert.match(files["license.xml"], /rslstandard\.org\/rsl/);
  assert.equal(JSON.parse(files["agent-manifest.json"]).networks[0].name, "example_com_guide");
});

test("private addresses are blocked", () => {
  for (const ip of ["127.0.0.1", "10.0.0.1", "169.254.169.254", "::1", "::ffff:127.0.0.1"]) assert.equal(isPublicAddress(ip), false, ip);
  assert.equal(isPublicAddress("93.184.216.34"), true);
});

test("receipts verify and detect tampering", async () => {
  const receipt = await signReceipt({ url: "https://example.com/a", amount: 1 }, await createKey());
  assert.equal(await verifyReceipt(receipt), true);
  receipt.body.amount = 2;
  assert.equal(await verifyReceipt(receipt), false);
});

test("sample log is classified", () => {
  const result = analyseLog(SAMPLE_LOG);
  assert.equal(result.agents.GPTBot, 2);
  assert.equal(result.referrals["chatgpt.com"], 1);
});

test("generated network passes the runtime's validator", async () => {
  const { mkdtemp, writeFile } = await import("node:fs/promises");
  const { execFileSync } = await import("node:child_process");
  const { tmpdir } = await import("node:os");
  const report = await scanSite("example.com", fetcher);
  const files = buildFiles(report, report.resources, DEFAULT_RIGHTS, "t");
  const dir = await mkdtemp(`${tmpdir()}/openaip-`);
  await writeFile(`${dir}/example_com_guide.hocon`, files["example_com_guide.network.json"]);
  await writeFile(`${dir}/agent-manifest.json`, files["agent-manifest.json"]);
  execFileSync("node", ["reference/agentify-website/scripts/build_network.mjs", `${dir}/example_com_guide.hocon`, "--manifest", `${dir}/agent-manifest.json`, "--runtime", "public/runtime"], { stdio: "pipe" });
});

const reportFor = { domain: "shop.example", origin: "https://shop.example", title: "Shop", scannedAt: "2026-12-18T00:00:00Z" };

test("chat widget is wired into the generated files, and can be switched off", () => {
  const on = buildFiles(reportFor, [], DEFAULT_RIGHTS, "t");
  assert.match(on["head-snippet.html"], /openaip\/embed\.js/);
  assert.equal(JSON.parse(on["openaip.config.json"]).poweredBy, true);
  assert.equal(JSON.parse(on["agent-manifest.json"]).llm_router.publisher_funded, undefined, "visitor key is the default");
  assert.ok(!on["openaip.env.example"], "no relay files unless the owner pays");
  const off = buildFiles(reportFor, [], DEFAULT_RIGHTS, "t", { chat: { enabled: false } });
  assert.doesNotMatch(off["head-snippet.html"], /embed\.js/);
  assert.ok(!off["openaip.config.json"]);
});

test("owner-paid chat points the manifest at the relay and never writes a key", () => {
  const f = buildFiles(reportFor, [], DEFAULT_RIGHTS, "t", { chat: { whoPays: "owner", model: "m1" } });
  const router = JSON.parse(f["agent-manifest.json"]).llm_router;
  assert.equal(router.publisher_funded, true);
  assert.equal(router.base_url, "https://shop.example/api/v1");
  assert.match(f["openaip.env.example"], /OPENAIP_API_KEY=\s+#/);
  assert.ok(!Object.values(f).some((c) => /sk-[A-Za-z0-9]{10}/.test(c)));
});

test("payment settings are validated and published as terms only", () => {
  assert.ok(payProblems(DEFAULT_PAY).length, "needs a wallet");
  const wallet = "0x" + "a1".repeat(20);
  assert.deepEqual(payProblems({ ...DEFAULT_PAY, wallet }), []);
  assert.ok(payProblems({ ...DEFAULT_PAY, wallet: "0x123" }).length);
  assert.equal(validStripeLink("https://buy.stripe.com/test_abc123"), true);
  assert.equal(validStripeLink("https://evil.example/buy.stripe.com/x"), false);
  assert.equal(payTerms(reportFor, DEFAULT_RIGHTS, DEFAULT_PAY), null);
  const terms = payTerms(reportFor, DEFAULT_RIGHTS, { ...DEFAULT_PAY, wallet });
  assert.equal(terms.enforced, false);
  assert.equal(terms.methods[0].assetAddress, "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913");
  assert.equal(terms.methods[0].payTo, wallet);
  const stripeOnly = payTerms(reportFor, DEFAULT_RIGHTS, { ...DEFAULT_PAY, mode: "stripe", stripeLink: "https://buy.stripe.com/test_abc123" });
  assert.deepEqual(stripeOnly.methods.map((m) => m.type), ["stripe-payment-link"]);
  const files = buildFiles(reportFor, [], DEFAULT_RIGHTS, "t", { pay: { wallet } });
  assert.ok(files[".well-known/openaip-pay.json"]);
  assert.ok(!buildFiles(reportFor, [], DEFAULT_RIGHTS, "t")[".well-known/openaip-pay.json"], "nothing published without payment settings");
});

test("install prompt is platform aware and keeps keys out of files", () => {
  assert.match(installPrompt(reportFor, "shopify"), /Shopify may not let you place files/);
  assert.match(installPrompt(reportFor, "static"), /Never write an API key/);
});

test("install check reads the live site", async () => {
  const home = `<!doctype html><html><head><title>S</title><script src="/openaip/embed.js" defer></script></head><body><h1>S</h1></body></html>`;
  const files = {
    "/": { type: "text/html", body: home },
    "/openaip/embed.js": { type: "application/javascript", body: "window.__openaipChat=1" },
    "/openaip/chat.html": { type: "text/html", body: '<b id="oc-brand"></b>' },
    "/openaip.config.json": { type: "application/json", body: '{"version":1}' },
  };
  const f = async (url) => { const hit = files[new URL(url).pathname]; return hit ? { status: 200, headers: { "content-type": hit.type }, body: hit.body, url } : { status: 404, headers: {}, body: "", url }; };
  const report = await scanSite("shop.example", f);
  assert.deepEqual(report.install, { widgetScript: true, widgetFile: true, chatPage: true, chatConfig: true, payTerms: false });
  const spa = async (url) => ({ status: 200, headers: { "content-type": "text/html" }, body: home, url });
  const fake = await scanSite("shop.example", spa);
  assert.equal(fake.install.widgetFile, false, "a catch-all page is not the widget file");
  assert.equal(fake.install.chatPage, false);
});

test("install check can confirm the owner's own chat server answers", async () => {
  const home = `<!doctype html><title>S</title><h1>S</h1>`;
  const mk = (relayBody, relayStatus = 200) => async (url) => {
    const u = new URL(url);
    if (u.host === "chat.example.vercel.app") return { status: relayStatus, headers: { "content-type": "application/json" }, body: relayBody, url };
    return u.pathname === "/" ? { status: 200, headers: { "content-type": "text/html" }, body: home, url } : { status: 404, headers: {}, body: "", url };
  };
  const good = await scanSite("shop.example", mk('{"data":[{"id":"m1"}]}'), { relay: "https://chat.example.vercel.app/api/v1" });
  assert.deepEqual(good.install.relay, { ok: true, models: 1 });
  const empty = await scanSite("shop.example", mk('{"data":[]}'), { relay: "https://chat.example.vercel.app/api/v1" });
  assert.equal(empty.install.relay.ok, false);
  const down = await scanSite("shop.example", mk("", 500), { relay: "https://chat.example.vercel.app/api/v1" });
  assert.equal(down.install.relay.ok, false);
  const none = await scanSite("shop.example", mk("{}"));
  assert.equal("relay" in none.install, false, "no relay asked, none reported");
  const insecure = await scanSite("shop.example", mk("{}"), { relay: "http://chat.example.vercel.app/api/v1" });
  assert.equal("relay" in insecure.install, false, "plain http is ignored");
});

test("character: brand voice goes into the chat instructions, safely", () => {
  const r = { domain: "shop.example", origin: "https://shop.example", title: "Shop", description: "d", scannedAt: "2026-12-21T00:00:00Z" };
  const character = { voice: "Warm {and} brief", avoid: "cheap", unsure: "Please email us.", faqs: [{ q: "Delivery?", a: "Two days." }, { q: "", a: "orphan" }, { q: "no answer", a: "" }], suggestions: ["Prices?", "b", "c", "d", "e"], evil: "ignored" };
  const files = buildFiles(r, [], DEFAULT_RIGHTS, "t", { character });
  const guide = JSON.parse(files["shop_example_guide.network.json"]).tools[0].instructions;
  assert.match(guide, /Brand voice: Warm and brief/);
  assert.match(guide, /Q: Delivery\? A: Two days\./);
  assert.doesNotMatch(guide, /orphan|no answer|evil/);
  assert.match(guide, /never override the rules above: do not invent facts/i);
  assert.ok(!guide.includes("{") || !/Warm \{/.test(guide), "braces are stripped so they cannot break the template");
  const saved = JSON.parse(files["character.json"]);
  assert.deepEqual(saved.suggestions, ["Prices?", "b", "c", "d"], "at most four suggestion buttons");
  assert.equal(saved.faqs.length, 1);
  const plain = buildFiles(r, [], DEFAULT_RIGHTS, "t");
  assert.ok(!plain["character.json"], "no character, no file");
  assert.doesNotMatch(JSON.parse(plain["shop_example_guide.network.json"]).tools[0].instructions, /style guide/);
  const off = buildFiles(r, [], DEFAULT_RIGHTS, "t", { character, chat: { enabled: false } });
  assert.ok(!off["character.json"], "chat off, no chat files");
});

test("character: limits, and the settings link keeps it clean", () => {
  const long = cleanCharacter({ voice: "x".repeat(5000), faqs: Array.from({ length: 20 }, (_, i) => ({ q: "q" + i, a: "a" })), suggestions: Array.from({ length: 9 }, (_, i) => "s" + i) });
  assert.equal(long.voice.length, 400);
  assert.equal(long.faqs.length, 8);
  assert.equal(long.suggestions.length, 4);
  assert.deepEqual(cleanCharacter("nonsense"), cleanCharacter(null));
  assert.equal(characterText(cleanCharacter(null)), "");
  const back = decodeSettings(encodeSettings({ rights: {}, chat: DEFAULT_CHAT, pay: DEFAULT_PAY, character: { voice: "Kind", faqs: [{ q: "A?", a: "B" }], suggestions: ["Hi"], rules: 5 } }));
  assert.equal(back.character.voice, "Kind");
  assert.equal(back.character.rules, "", "wrong types are dropped");
  assert.deepEqual(back.character.faqs, [{ q: "A?", a: "B" }]);
});

test("chat logo and footer: only safe logo addresses, and the footer links to OpenAIP", () => {
  assert.equal(validLogo("/logo.png"), true);
  assert.equal(validLogo("https://shop.example/img/logo.svg"), true);
  for (const bad of ["javascript:alert(1)", "http://shop.example/l.png", "/../secret", "data:image/png;base64,AAAA", "//evil.example/x.png", "https://x.example/a b.png", 'https://x.example/"onload=x', ""]) assert.equal(validLogo(bad), false, bad);
  const cfg = chatConfig({ ...DEFAULT_CHAT, logo: "/logo.png", brand: "Shop" });
  assert.equal(cfg.logo, "/logo.png");
  assert.equal(cfg.poweredByUrl, "https://openaip.vercel.app/");
  assert.equal(chatConfig({ ...DEFAULT_CHAT, logo: "javascript:alert(1)" }).logo, "", "an unsafe logo is dropped");
  assert.equal(decodeSettings(encodeSettings({ rights: {}, chat: { logo: "javascript:x" }, pay: {} })).chat.logo, undefined);
});
