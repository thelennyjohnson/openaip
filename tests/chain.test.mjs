import test from "node:test";
import assert from "node:assert/strict";
import { balanceOf, recentTransfers, usd, verifyPayment, validTxHash } from "../public/js/core/chain.js";

const WALLET = "0x" + "ab".repeat(20), TOKEN = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
const TRANSFER = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
const topicOf = (a) => "0x" + a.slice(2).padStart(64, "0");
const log = (block, from, units, tx) => ({ transactionHash: tx, blockNumber: "0x" + block.toString(16), topics: [TRANSFER, topicOf(from), topicOf(WALLET)], data: "0x" + BigInt(units).toString(16).padStart(64, "0") });

// A fake node: chain head 100000, caps getLogs at `cap` blocks per request, holds two payments.
const node = (cap) => {
  const calls = [];
  const logs = [log(99990, "0x" + "11".repeat(20), 2_500_000, "0xt1"), log(60000, "0x" + "22".repeat(20), 1_000_000, "0xt2")];
  const fetcher = async (_url, init) => {
    const { method, params } = JSON.parse(init.body); calls.push({ method, params });
    const ok = (result) => ({ ok: true, status: 200, json: async () => ({ result }) });
    if (method === "eth_blockNumber") return ok("0x" + (100000).toString(16));
    if (method === "eth_call") return ok("0x" + (7_250_000).toString(16));
    if (method === "eth_getLogs") {
      const f = Number(BigInt(params[0].fromBlock)), t = Number(BigInt(params[0].toBlock));
      if (t - f + 1 > cap) return { ok: true, status: 200, json: async () => ({ error: { message: "query exceeds max block range" } }) };
      assert.equal(params[0].topics[0], TRANSFER); assert.equal(params[0].topics[2], topicOf(WALLET)); assert.equal(params[0].address, TOKEN);
      return ok(logs.filter((l) => { const b = Number(BigInt(l.blockNumber)); return b >= f && b <= t; }));
    }
    throw new Error("unexpected " + method);
  };
  return { fetcher, calls };
};

test("balance is read with a plain eth_call", async () => {
  const n = node(10000);
  assert.equal(await balanceOf("https://n", TOKEN, WALLET, n.fetcher), 7_250_000n);
  assert.match(n.calls[0].params[0].data, /^0x70a08231/);
});

test("transfers are found, newest first, and the window halves when the node caps the range", async () => {
  const n = node(2000);
  const r = await recentTransfers({ url: "https://n", token: TOKEN, wallet: WALLET, blocksBack: 60000, fetcher: n.fetcher });
  assert.deepEqual(r.transfers.map((t) => t.tx), ["0xt1", "0xt2"]);
  assert.equal(r.transfers[0].value, 2_500_000n);
  assert.equal(r.transfers[0].from, "0x" + "11".repeat(20));
  assert.equal(r.complete, true);
});

test("gives up honestly instead of looping forever", async () => {
  const n = node(2000);
  const r = await recentTransfers({ url: "https://n", token: TOKEN, wallet: WALLET, blocksBack: 90000, fetcher: n.fetcher, maxRequests: 5 });
  assert.equal(r.complete, false);
  const dead = { ok: true, status: 200, json: async () => ({ error: { message: "rate limited" } }) };
  await assert.rejects(recentTransfers({ url: "https://n", token: TOKEN, wallet: WALLET, blocksBack: 10, fetcher: async (_u, i) => (JSON.parse(i.body).method === "eth_blockNumber" ? { ok: true, status: 200, json: async () => ({ result: "0x64" }) } : dead) }), /rate limited/);
});

test("amounts are shown as dollars without floating point", () => {
  assert.equal(usd(2_500_000n), "2.50");
  assert.equal(usd(1_234_567_890_123n), "1,234,567.890123");
  assert.equal(usd(0n), "0.00");
  assert.equal(usd(5n), "0.000005");
});

test("one payment can be checked from its transaction hash", async () => {
  const hash = "0x" + "d4".repeat(32);
  const mk = (receipt) => async (_u, init) => { const { method } = JSON.parse(init.body); return { ok: true, status: 200, json: async () => ({ result: method === "eth_blockNumber" ? "0x" + (1010).toString(16) : receipt }) }; };
  const good = { status: "0x1", blockNumber: "0x3e8", logs: [log(1000, "0x" + "33".repeat(20), 4_000_000, hash)].map((l) => ({ ...l, address: TOKEN.toLowerCase() })) };
  const paid = await verifyPayment({ url: "https://n", hash, token: TOKEN, wallet: WALLET, fetcher: mk(good) });
  assert.deepEqual([paid.state, paid.value, paid.confirmations], ["paid", 4_000_000n, 11]);
  assert.equal((await verifyPayment({ url: "https://n", hash, token: TOKEN, wallet: WALLET, fetcher: mk(null) })).state, "unknown");
  assert.equal((await verifyPayment({ url: "https://n", hash, token: TOKEN, wallet: WALLET, fetcher: mk({ ...good, status: "0x0" }) })).state, "failed");
  assert.equal((await verifyPayment({ url: "https://n", hash, token: TOKEN, wallet: "0x" + "99".repeat(20), fetcher: mk(good) })).state, "elsewhere", "paid to someone else");
  assert.equal((await verifyPayment({ url: "https://n", hash, token: "0x" + "55".repeat(20), wallet: WALLET, fetcher: mk(good) })).state, "elsewhere", "a different coin");
  assert.equal(validTxHash(hash), true);
  assert.equal(validTxHash("0x1234"), false);
});
