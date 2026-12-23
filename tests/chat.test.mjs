import test from "node:test";
import assert from "node:assert";
import { chatHandler, _reset } from "../lib/chat.mjs";

const realFetch = globalThis.fetch;
const calls = [];
function setup(extra = {}) {
  _reset(); calls.length = 0; delete process.env.OPENAIP_ORIGINS; delete process.env.OPENAIP_MODEL;
  Object.assign(process.env, { OPENAIP_API_KEY: "sk-secret", OPENAIP_MODELS: "m1,m2", OPENAIP_UPSTREAM: "https://up.test/v1", OPENAIP_MAX_TOKENS: "50", OPENAIP_HOURLY: "30", OPENAIP_DAILY: "500", ...extra });
  globalThis.fetch = async (url, init) => { calls.push({ url, init }); return new Response('data: {"x":1}\n\ndata: [DONE]\n\n', { status: 200, headers: { "content-type": "text/event-stream" } }); };
}
test.after(() => { globalThis.fetch = realFetch; });
const post = (body, headers = {}) => chatHandler(new Request("https://site.test/api/v1/chat/completions", { method: "POST", headers: { "content-type": "application/json", origin: "https://site.test", ...headers }, body: JSON.stringify(body) }));
const ok = { model: "m1", messages: [{ role: "user", content: "hi" }], stream: true };

test("forwards with the owner's key, sets the token cap, streams the reply back", async () => {
  setup();
  const r = await post({ ...ok, max_tokens: 99999 }, { authorization: "Bearer visitor-key" });
  assert.equal(r.status, 200);
  assert.match(await r.text(), /\[DONE\]/);
  assert.equal(calls[0].url, "https://up.test/v1/chat/completions");
  assert.equal(calls[0].init.headers.authorization, "Bearer sk-secret");
  assert.equal(JSON.parse(calls[0].init.body).max_tokens, 50);
  assert.ok(!JSON.stringify(calls[0].init).includes("visitor-key"));
  assert.equal(r.headers.get("access-control-allow-origin"), "https://site.test");
});
test("never reveals the key in any reply", async () => {
  setup();
  globalThis.fetch = async () => new Response("bad key sk-secret", { status: 401 });
  const r = await post(ok);
  assert.ok(!(await r.text()).includes("sk-secret"));
});
test("refuses other origins, other models, bad bodies, big bodies", async () => {
  setup();
  assert.equal((await post(ok, { origin: "https://evil.test" })).status, 403);
  assert.equal((await post({ ...ok, model: "gpt-expensive" })).status, 400);
  assert.equal((await post({ model: "m1", messages: [] })).status, 400);
  assert.equal((await post({ ...ok, pad: "x".repeat(70000) })).status, 413);
  assert.equal(calls.length, 0);
});
test("answers the preflight and allows listed origins", async () => {
  setup({ OPENAIP_ORIGINS: "https://a.test" });
  const r = await chatHandler(new Request("https://site.test/api/v1/chat/completions", { method: "OPTIONS", headers: { origin: "https://a.test" } }));
  assert.equal(r.status, 204);
  assert.equal(r.headers.get("access-control-allow-origin"), "https://a.test");
  assert.equal((await post(ok, { origin: "https://site.test" })).status, 403);
});
test("says so plainly when chat is not set up", async () => {
  setup(); delete process.env.OPENAIP_API_KEY;
  const r = await post(ok);
  assert.equal(r.status, 503);
  assert.match(r.headers.get("content-type"), /text\/plain/);
});
test("limits per visitor and per day, as plain text with CORS", async () => {
  setup({ OPENAIP_HOURLY: "2" });
  await post(ok, { "x-real-ip": "1.1.1.1" }); await post(ok, { "x-real-ip": "1.1.1.1" });
  const r = await post(ok, { "x-real-ip": "1.1.1.1" });
  assert.equal(r.status, 429);
  assert.match(r.headers.get("content-type"), /text\/plain/);
  assert.ok(r.headers.get("access-control-allow-origin"));
  assert.equal((await post(ok, { "x-real-ip": "2.2.2.2" })).status, 200);
  setup({ OPENAIP_DAILY: "1" });
  await post(ok, { "x-real-ip": "3.3.3.3" });
  assert.equal((await post(ok, { "x-real-ip": "4.4.4.4" })).status, 429);
});
test("lists only the allowed models", async () => {
  setup();
  const r = await chatHandler(new Request("https://site.test/api/v1/models", { headers: { origin: "https://site.test" } }));
  assert.deepEqual((await r.json()).data.map((m) => m.id), ["m1", "m2"]);
});
test("OPENAIP_MODEL overrides whatever model the network asks for", async () => {
  setup({ OPENAIP_MODEL: "owner-model" });
  const r = await post({ ...ok, model: "alibaba/qwen3.8-flash" });
  assert.equal(r.status, 200);
  assert.equal(JSON.parse(calls[0].init.body).model, "owner-model");
});
