import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { makeBundleHandler, claimToken, tokenMatches } from "../lib/bundle.mjs";
import { encodeSettings, DEFAULT_CHAT, DEFAULT_PAY, DEFAULT_RIGHTS } from "../public/js/core/generate.js";

const SECRET = "test-secret-not-real";
const scan = async (d) => ({ domain: d, origin: `https://${d}`, title: "Trailhead Gear", scannedAt: "2026-12-20T00:00:00Z", resources: [] });
let ip = 0;
const get = (handler, qs) => handler(new Request(`https://openaip.test/api/bundle?${qs}`, { headers: { "x-real-ip": `10.0.0.${++ip}` } }));

// Minimal reader for the stored (uncompressed) ZIP our writer makes.
function readZip(buf) {
  const eocd = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const out = new Map();
  for (let i = 0; i < count; i++) {
    assert.equal(buf.readUInt32LE(p), 0x02014b50);
    const method = buf.readUInt16LE(p + 10), size = buf.readUInt32LE(p + 20), nlen = buf.readUInt16LE(p + 28), elen = buf.readUInt16LE(p + 30), clen = buf.readUInt16LE(p + 32), off = buf.readUInt32LE(p + 42);
    const name = buf.toString("utf8", p + 46, p + 46 + nlen);
    assert.equal(method, 0, "stored, not compressed");
    const start = off + 30 + buf.readUInt16LE(off + 26) + buf.readUInt16LE(off + 28);
    out.set(name, buf.subarray(start, start + size));
    p += 46 + nlen + elen + clen;
  }
  return out;
}
const zipOf = async (res) => readZip(Buffer.from(await res.arrayBuffer()));
const handler = () => makeBundleHandler({ scan, secret: () => SECRET });

test("prompt format returns instructions with the link and needs no scan or secret", async () => {
  const h = makeBundleHandler({ scan: async () => { throw new Error("must not scan"); }, secret: () => "" });
  const res = await get(h, "domain=https://www.Shop.example/page&format=prompt");
  assert.equal(res.status, 200);
  const body = await res.text();
  assert.match(body, /website shop\.example/);
  assert.match(body, /First download this ZIP: https:\/\/openaip\.test\/api\/bundle\?domain=/);
  assert.match(body, /Do not run any script from it/);
  assert.doesNotMatch(body, /format=prompt/, "the link in the prompt is the ZIP, not the prompt");
  const shopify = await (await get(h, "domain=shop.example&format=prompt&platform=shopify")).text();
  assert.match(shopify, /Shopify may not let you place files/);
});

test("bad input and missing secret are refused plainly", async () => {
  assert.equal((await get(handler(), "domain=not a domain")).status, 400);
  assert.equal((await get(handler(), "")).status, 400);
  assert.equal((await get(makeBundleHandler({ scan, secret: () => "" }), "domain=shop.example")).status, 503);
  assert.equal((await get(makeBundleHandler({ scan: async () => { throw new Error("down"); }, secret: () => SECRET }), "domain=shop.example")).status, 502);
  assert.equal((await handler()(new Request("https://openaip.test/api/bundle?domain=shop.example", { method: "POST" }))).status, 405);
});

test("default bundle: your files, the chat widget byte for byte, and a server-made ownership token", async () => {
  const res = await get(handler(), "domain=shop.example");
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("content-type"), "application/zip");
  const files = await zipOf(res);
  assert.ok(files.has("agent-manifest.json") && files.has("INSTALL-WITH-AI.md") && files.has("head-snippet.html"));
  assert.match(files.get("head-snippet.html").toString(), /openaip\/embed\.js/);
  assert.deepEqual(files.get("openaip/embed.js"), readFileSync("public/openaip/embed.js"));
  assert.deepEqual(files.get("runtime/index.js"), readFileSync("public/runtime/index.js"));
  assert.ok(!files.has("openaip/bundle.json"));
  assert.ok(![...files.keys()].some((n) => n.startsWith("openaip-server/")), "no server folder by default");
  const claim = JSON.parse(files.get(".well-known/openaip.json").toString());
  assert.equal(claim.token, claimToken(SECRET, "shop.example"));
  assert.equal(tokenMatches(SECRET, "shop.example", claim.token), true);
  assert.equal(tokenMatches(SECRET, "other.example", claim.token), false, "a token only proves its own domain");
  assert.equal(tokenMatches("another-secret", "shop.example", claim.token), false);
  assert.equal(tokenMatches(SECRET, "shop.example", undefined), false);
});

test("the owner's settings travel in the link, and bad values are ignored", async () => {
  const s = encodeSettings({ rights: { credit: "Trailhead" }, chat: { ...DEFAULT_CHAT, brand: "Trailhead Gear", color: "#1f6f4a", whoPays: "owner", model: "m1" }, pay: { ...DEFAULT_PAY, wallet: "0x123", gate: true, stripeLink: "https://evil.example/x" } });
  const files = await zipOf(await get(handler(), `domain=shop.example&s=${s}`));
  assert.equal(JSON.parse(files.get("openaip.config.json").toString()).brand, "Trailhead Gear");
  assert.ok(files.has("openaip-server/lib/gate.mjs"), "owner chat or the gate adds the server folder");
  assert.ok(files.has("openaip.env.example"));
  assert.ok(!files.has(".well-known/openaip-pay.json"), "an invalid wallet publishes no payment terms");
  const wallet = "0x" + "a1".repeat(20);
  const paid = await zipOf(await get(handler(), `domain=shop.example&s=${encodeSettings({ rights: {}, chat: {}, pay: { wallet } })}`));
  assert.equal(JSON.parse(paid.get(".well-known/openaip-pay.json").toString()).methods[0].payTo, wallet);
  const off = await zipOf(await get(handler(), `domain=shop.example&s=${encodeSettings({ rights: {}, chat: { enabled: false }, pay: {} })}`));
  assert.ok(![...off.keys()].some((n) => n.startsWith("runtime/") || n.startsWith("openaip/")), "chat off means no chat files");
  assert.ok(!off.has("openaip.config.json"));
  const junk = await get(handler(), "domain=shop.example&s=%25%25%25not-valid");
  assert.equal(junk.status, 200, "an unreadable settings link falls back to defaults");
});

test("a burst of requests from one address is slowed down", async () => {
  const h = handler();
  const codes = [];
  for (let i = 0; i < 8; i++) codes.push((await h(new Request("https://openaip.test/api/bundle?domain=shop.example&format=prompt", { headers: { "x-real-ip": "9.9.9.9" } }))).status);
  assert.deepEqual(codes.slice(0, 6), [200, 200, 200, 200, 200, 200]);
  assert.deepEqual(codes.slice(6), [429, 429]);
});
