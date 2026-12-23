// Access choices, page payments, counting and MCP. Real x402 client, pretend blockchain.
import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { mkdtempSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { verifyTypedData } from "viem";
import { x402Client } from "@x402/core/client";
import { wrapFetchWithPayment } from "@x402/fetch";
import { ExactEvmScheme as ClientScheme } from "@x402/evm/exact/client";
import { toClientEvmSigner, toFacilitatorEvmSigner } from "@x402/evm";
import { buildFiles, DEFAULT_RIGHTS, DEFAULT_CHAT, DEFAULT_PAY, encodeSettings, decodeSettings } from "../public/js/core/generate.js";
import { makeBundleHandler } from "../lib/bundle.mjs";
import { makeStore, makeTrackHandler, makeStatsHandler, makeMcpHandler, makeChatLogHandler } from "../lib/site.mjs";
import { makeItemHandler } from "../lib/gate.mjs";

const SITE = "https://shop.test", SERVER = "https://server.test";
const report = { domain: "shop.test", origin: SITE, title: "Shop", description: "", scannedAt: new Date().toISOString() };
const resources = [{ url: `${SITE}/guide`, title: "Guide", type: "article" }, { url: `${SITE}/about`, title: "About", type: "resource" }, { url: `${SITE}/staff`, title: "Staff", type: "resource" }];
const site = { stats: true, access: { [`${SITE}/guide`]: { a: "paid" }, [`${SITE}/staff`]: { a: "blocked" }, "doc:data.csv": { a: "paid", price: "0.25" } }, docs: [{ name: "data.csv", text: "a,b\n1,2\n" }] };
const files = buildFiles(report, resources, DEFAULT_RIGHTS, "t", { chat: { relayUrl: SERVER }, site });
const access = JSON.parse(files["openaip-server/access.json"]);
const guide = access.items.find((i) => i.title === "Guide");
const load = async (server) => (await import(`data:text/javascript,${encodeURIComponent(buildFiles(report, resources, DEFAULT_RIGHTS, "t", { chat: { relayUrl: server }, site })["middleware.js"])}`)).default;
const ask = (url, ua, extra = {}) => new Request(url, { ...extra, headers: { "user-agent": ua, ...extra.headers } });

function folder() {
  const root = mkdtempSync(path.join(tmpdir(), "oaip-"));
  mkdirSync(path.join(root, "private"));
  for (const f of ["access.json", "paid.config.json", "private/data.csv"]) writeFileSync(path.join(root, f), files[`openaip-server/${f}`]);
  return root;
}

test("choices become a $0.10 default price, private files and site rules", () => {
  assert.equal(guide.price, "$0.10");
  const paid = JSON.parse(files["openaip-server/paid.config.json"]).items;
  assert.deepEqual(paid.map((i) => i.price), ["$0.10", "$0.25"]);
  assert.ok(files["openaip-server/private/data.csv"]);
  assert.equal(files["private/data.csv"], undefined, "never in the public site root");
});

test("middleware: people pass, agents are redirected to pay or refused", async () => {
  const original = globalThis.fetch;
  const sent = [];
  globalThis.fetch = async (url, init) => { sent.push(JSON.parse(init.body)); return new Response(null); };
  try {
    const mw = await load(SERVER);
    assert.equal(mw(ask(`${SITE}/guide`, "Mozilla/5.0")), undefined);
    assert.equal(sent.length, 0, "people are not reported by the middleware");
    const paid = mw(ask(`${SITE}/guide.html`, "Mozilla/5.0 (compatible; GPTBot/1.2)"));
    assert.equal(paid.status, 307);
    assert.equal(paid.headers.get("location"), `${SERVER}/api/paid/item?id=${guide.id}`);
    assert.equal(mw(ask(`${SITE}/staff/`, "ClaudeBot/1.0")).status, 403);
    assert.equal(mw(ask(`${SITE}/about`, "ClaudeBot/1.0")), undefined);
    assert.equal(sent.length, 3);
  } finally { globalThis.fetch = original; }
});

test("an agent asking for a paid page is redirected, pays $0.10 once and gets the page", async () => {
  const owner = privateKeyToAccount(generatePrivateKey()).address, payer = privateKeyToAccount(generatePrivateKey()), transfers = [];
  const signer = toFacilitatorEvmSigner({
    address: privateKeyToAccount(generatePrivateKey()).address,
    getCode: async ({ address }) => (address.toLowerCase() === payer.address.toLowerCase() ? "0x" : "0x6001"),
    readContract: async ({ functionName }) => (functionName === "balanceOf" ? 10_000_000n : functionName === "authorizationState" ? false : true),
    verifyTypedData: (a) => verifyTypedData(a),
    writeContract: async (a) => { transfers.push(a); return "0x" + "ab".repeat(32); },
    sendTransaction: async () => "0x" + "cd".repeat(32),
    waitForTransactionReceipt: async () => ({ status: "success" }),
  });
  const root = folder(), realFetch = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    const url = input instanceof Request ? input.url : String(input);
    if (url === `${SITE}/guide`) return new Response("<h1>The paid guide</h1>");
    return realFetch(input, init);
  };
  const env = { X402_PAY_TO: owner, X402_FACILITATOR_KEY: generatePrivateKey(), X402_NETWORK: "eip155:84532" };
  const handler = makeItemHandler({ root, env, signerFactory: async () => signer });
  let base, mw;
  const srv = http.createServer(async (req, res) => {
    const request = new Request(base + req.url, { headers: req.headers });
    const response = req.url.startsWith("/api/") ? await handler(request) : mw(request) || new Response("public");
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(await response.text());
  });
  try {
    await new Promise((r) => srv.listen(0, "127.0.0.1", r));
    base = `http://127.0.0.1:${srv.address().port}`;
    mw = await load(base);
    const pay = wrapFetchWithPayment(realFetch, new x402Client().register("eip155:*", new ClientScheme(toClientEvmSigner(payer))));
    const res = await pay(`${base}/guide`, { headers: { "user-agent": "GPTBot/1.2" } });
    assert.equal(res.status, 200);
    assert.match(Buffer.from((await res.json()).content).toString(), /The paid guide/);
    assert.equal(transfers.length, 1);
    assert.equal(String(transfers[0].args[2]), "100000"); // $0.10 in USDC's 6 decimals
    assert.equal(transfers[0].args[1].toLowerCase(), owner.toLowerCase());
  } finally { srv.close(); globalThis.fetch = realFetch; }
});

test("counting: people, countries and agents; statistics need the key", async () => {
  const store = makeStore({}), env = { OPENAIP_ADMIN_KEY: "a-long-admin-key-123", OPENAIP_ORIGINS: SITE };
  const track = makeTrackHandler({ store: () => store, env });
  const send = (body, headers) => track(new Request(`${SERVER}/api/track`, { method: "POST", headers, body: JSON.stringify(body) }));
  await send({ k: "view", path: "/about", ref: "chatgpt.com" }, { origin: SITE, "x-vercel-ip-country": "NG", "user-agent": "Mozilla" });
  await send({ k: "agent", path: "/guide", ua: "GPTBot/1.2", country: "US" });
  assert.equal((await send({ k: "view", path: "/x" }, { origin: "https://other.test" })).status, 403);
  const stats = makeStatsHandler({ store: () => store, env });
  assert.equal((await stats(new Request(`${SERVER}/api/stats`))).status, 401);
  const data = await (await stats(new Request(`${SERVER}/api/stats`, { headers: { authorization: `Bearer ${env.OPENAIP_ADMIN_KEY}` } }))).json();
  assert.equal(data.views, 1);
  assert.equal(data.agentVisits, 1);
  assert.deepEqual(data.countries, [["NG", 1]]);
  assert.deepEqual(data.agents, [["GPTBot", 1]]);
  assert.deepEqual(data.referrers, [["chatgpt.com", 1]]);
});

test("MCP: lists content, reads free pages, quotes paid ones, refuses blocked ones", async () => {
  const store = makeStore({});
  const mcp = makeMcpHandler({ root: folder(), store: () => store, fetchPage: async () => new Response("<p>We sell bags.</p>") });
  const call = async (method, params) => (await (await mcp(new Request(`${SERVER}/api/mcp`, { method: "POST", body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) }))).json()).result;
  assert.ok((await call("initialize", {})).capabilities.tools);
  assert.equal((await call("tools/list")).tools.length, 3);
  const read = async (title) => call("tools/call", { name: "read_content", arguments: { id: access.items.find((i) => i.title === title).id } });
  assert.match((await read("About")).content[0].text, /We sell bags/);
  assert.match((await read("Guide")).content[0].text, /"payment_required":true,"price":"\$0\.10"/);
  assert.equal((await read("Staff")).isError, true);
});

test("one-prompt link: access choices travel, private file contents never do", async () => {
  const s = encodeSettings({ rights: DEFAULT_RIGHTS, chat: { ...DEFAULT_CHAT, relayUrl: SERVER }, pay: { ...DEFAULT_PAY, gate: true }, character: {}, site });
  assert.doesNotMatch(Buffer.from(s, "base64url").toString(), /a,b/);
  assert.equal(decodeSettings(s).site.entries.length, 3);
  const bundle = makeBundleHandler({ secret: () => "x".repeat(32), scan: async () => ({ ...report, resources: [resources[0]] }) });
  const zip = Buffer.from(await (await bundle(new Request(`https://openaip.test/api/bundle?domain=shop.test&s=${s}`))).arrayBuffer()).toString("latin1");
  for (const needed of ["middleware.js", "netlify/edge-functions/openaip.js", "cloudflare-worker.js", "openaip-server/api/chatlog.mjs"]) assert.ok(zip.includes(needed), needed);
  assert.ok(zip.includes(`"id": "${guide.id}"`), "same id as the dashboard download");
  assert.match(zip, /"\/staff"/, "a page the scan did not find is still ruled");
  assert.match(zip, /private\/data\.csv/);
  assert.doesNotMatch(zip, /a,b\n1,2/);
  const prompt = await (await bundle(new Request(`https://openaip.test/api/bundle?domain=shop.test&format=prompt&s=${s}`))).text();
  assert.match(prompt, /openaip-server\/private\/: data\.csv/);
  assert.deepEqual(decodeSettings(Buffer.from(JSON.stringify({ a: [["//evil.test/x", "p", "1"], ["doc:../x.txt", "p", "1"]] })).toString("base64url")).site.entries, []);
});

test("Netlify and Cloudflare rules behave like Vercel's", async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async (input) => new Response(typeof input === "string" ? null : "the page");
  try {
    const mod = async (name) => (await import(`data:text/javascript,${encodeURIComponent(files[name])}`)).default;
    const netlify = await mod("netlify/edge-functions/openaip.js"), worker = await mod("cloudflare-worker.js");
    const bot = () => ask(`${SITE}/guide`, "GPTBot/1.2"), person = () => ask(`${SITE}/guide`, "Mozilla/5.0");
    assert.equal((await netlify(bot(), {})).status, 307);
    assert.equal(await netlify(person(), {}), undefined);
    assert.equal((await worker.fetch(bot(), {}, {})).status, 307);
    assert.equal(await (await worker.fetch(person(), {}, {})).text(), "the page");
  } finally { globalThis.fetch = original; }
});

test("chat logs: saved by the chat window, read and deleted only with the key", async () => {
  const store = makeStore({}), env = { OPENAIP_ADMIN_KEY: "a-long-admin-key-123", OPENAIP_ORIGINS: SITE };
  const logs = makeChatLogHandler({ store: () => store, env });
  const send = (body, origin = SITE) => logs(new Request(`${SERVER}/api/chatlog`, { method: "POST", headers: { origin }, body: JSON.stringify(body) }));
  const id = "0123456789abcdef-chat", auth = { authorization: `Bearer ${env.OPENAIP_ADMIN_KEY}` };
  assert.equal((await send({ id, messages: [{ role: "user", text: "Card 4111 1111 1111 1111" }] })).status, 204);
  assert.equal((await send({ id, messages: [{ role: "user", text: "Card 4111 1111 1111 1111" }, { role: "bot", text: "Please do not share that." }] })).status, 204);
  assert.equal((await send({ id, messages: [{ role: "user", text: "x" }] }, "https://other.test")).status, 403);
  assert.equal((await logs(new Request(`${SERVER}/api/chatlog`))).status, 401);
  assert.equal((await logs(new Request(`${SERVER}/api/chatlog?id=all`, { method: "DELETE" }))).status, 401);
  const list = async () => (await (await logs(new Request(`${SERVER}/api/chatlog`, { headers: auth }))).json()).chats;
  const chats = await list();
  assert.equal(chats.length, 1);
  assert.equal(chats[0].messages.length, 2);
  assert.match(chats[0].messages[0].text, /number removed/);
  await logs(new Request(`${SERVER}/api/chatlog?id=${id}`, { method: "DELETE", headers: auth }));
  assert.equal((await list()).length, 0);
});
