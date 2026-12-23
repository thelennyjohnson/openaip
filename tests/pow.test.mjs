import test from "node:test";
import assert from "node:assert";
import { createHash } from "node:crypto";
import { verifyPow, zeroBits } from "../lib/pow.mjs";
import { scanHandler } from "../lib/handlers.mjs";

function solve(domain, bits, t = Date.now()) {
  for (let n = 0; ; n++) if (zeroBits(createHash("sha256").update(`${domain}|${t}|${n}`).digest()) >= bits) return { t, n };
}
test("accepts a correct solution, rejects wrong domain, stale time, weak or malformed work", () => {
  const pow = solve("example.com", 12);
  assert.ok(verifyPow("example.com", pow, 12));
  assert.ok(verifyPow(" Example.COM ", pow, 12), "domain is normalised");
  assert.ok(!verifyPow("other.com", pow, 12) || zeroBits(createHash("sha256").update(`other.com|${pow.t}|${pow.n}`).digest()) >= 12);
  assert.ok(!verifyPow("example.com", { ...pow, t: pow.t - 11 * 60_000 }, 12));
  assert.ok(!verifyPow("example.com", { t: pow.t, n: -1 }, 12));
  assert.ok(!verifyPow("example.com", null, 12));
  assert.ok(!verifyPow("example.com", { t: "x", n: 1 }, 12));
  assert.ok(verifyPow("example.com", null, 0), "off when bits is 0");
});
test("the scan endpoint asks for the quick check before doing any work", async () => {
  process.env.OPENAIP_POW_BITS = "12";
  const r = await scanHandler(new Request("https://site.test/api/scan", { method: "POST", headers: { "x-real-ip": "9.9.9.9" }, body: JSON.stringify({ domain: "example.com" }) }));
  assert.equal(r.status, 400);
  assert.equal((await r.json()).needBits, 12);
  delete process.env.OPENAIP_POW_BITS;
});
