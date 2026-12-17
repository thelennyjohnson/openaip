import { test } from "node:test";
import assert from "node:assert/strict";
import { scanSite } from "../lib/scan.mjs";
import { isPublicAddress } from "../lib/safe-fetch.mjs";
import { buildFiles, DEFAULT_RIGHTS } from "../public/js/core/generate.js";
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
