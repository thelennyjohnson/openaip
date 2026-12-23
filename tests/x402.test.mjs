// The payment gate, tested with the OFFICIAL x402 client signing real EIP-712 authorizations.
// Only the blockchain is pretend (balances, nonces, the settlement transaction). A real chain test is chunk I.
import test from "node:test";
import assert from "node:assert/strict";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { verifyTypedData } from "viem";
import { x402Client } from "@x402/core/client";
import { wrapFetchWithPayment } from "@x402/fetch";
import { ExactEvmScheme as ClientScheme } from "@x402/evm/exact/client";
import { toClientEvmSigner, toFacilitatorEvmSigner } from "@x402/evm";
import { createGate, paidHandler, gateConfig } from "../lib/x402.mjs";
import { readyFilesHandler, validate } from "../lib/paid.mjs";

const NETWORK = "eip155:84532", PATH = "/api/paid/ready-files";
const OWNER = privateKeyToAccount(generatePrivateKey()).address; // payTo: where the money must land
const gasWallet = privateKeyToAccount(generatePrivateKey());
const payer = privateKeyToAccount(generatePrivateKey());

function fakeChain() {
  const sent = [], used = new Set();
  const signer = toFacilitatorEvmSigner({
    address: gasWallet.address,
    getCode: async ({ address }) => (address.toLowerCase() === payer.address.toLowerCase() ? "0x" : "0x6001"), // a contract at the coin address, a plain wallet for the payer
    readContract: async ({ functionName, args }) => {
      if (functionName === "balanceOf") return 10_000_000n;
      if (functionName === "authorizationState") return used.has(args?.[1]);
      if (functionName === "transferWithAuthorization") return used.has(args?.[5]) ? (() => { throw new Error("authorization is used"); })() : true; // dry run of the transfer
      throw new Error("unexpected read " + functionName);
    },
    verifyTypedData: (a) => verifyTypedData(a), // real signature check, offline
    writeContract: async (a) => { sent.push(a); const nonce = a.args.find((x) => typeof x === "string" && x.length === 66); used.add(nonce); return "0x" + "ab".repeat(32); },
    sendTransaction: async () => "0x" + "cd".repeat(32),
    waitForTransactionReceipt: async () => ({ status: "success" }),
  });
  return { signer, sent };
}

async function setup({ produce = async () => ({ ok: true }) } = {}) {
  const chain = fakeChain();
  const gate = await createGate({ network: NETWORK, payTo: OWNER, price: "$0.02", signer: chain.signer, path: PATH, description: "test" });
  const handler = (req) => paidHandler(req, { gate, produce, validate });
  const client = new x402Client().register("eip155:*", new ClientScheme(toClientEvmSigner(payer)));
  const pay = wrapFetchWithPayment((url, init) => handler(new Request(url, init)), client);
  return { chain, handler, pay, url: `https://openaip.test${PATH}?domain=example.com` };
}

test("without payment: 402 with the price, network and the owner's address", async () => {
  const { handler, url } = await setup();
  const res = await handler(new Request(url));
  assert.equal(res.status, 402);
  const req = JSON.parse(Buffer.from(res.headers.get("payment-required"), "base64").toString());
  const accepts = req.accepts[0];
  assert.equal(accepts.scheme, "exact");
  assert.equal(accepts.network, NETWORK);
  assert.equal(accepts.payTo, OWNER);
  assert.equal(accepts.amount, "20000"); // $0.02 in USDC's 6 decimals
});

test("a paying agent gets the result, and the money goes to the owner, not to the gas wallet", async () => {
  const { chain, pay, url } = await setup();
  const res = await pay(url);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true });
  assert.ok(res.headers.get("payment-response"), "settlement receipt header present");
  assert.equal(chain.sent.length, 1);
  const call = chain.sent[0];
  assert.equal(call.functionName, "transferWithAuthorization");
  assert.equal(call.args[0].toLowerCase(), payer.address.toLowerCase(), "from the payer");
  assert.equal(call.args[1].toLowerCase(), OWNER.toLowerCase(), "to the owner");
  assert.equal(String(call.args[2]), "20000");
});

test("the same signed payment cannot be used twice", async () => {
  const { chain, handler, url } = await setup();
  const first = await handler(new Request(url));
  const required = first.headers.get("payment-required");
  const client = new x402Client().register("eip155:*", new ClientScheme(toClientEvmSigner(payer)));
  const { x402HTTPClient } = await import("@x402/core/client");
  const http = new x402HTTPClient(client);
  const paymentRequired = http.getPaymentRequiredResponse((n) => first.headers.get(n), await first.clone().json().catch(() => undefined));
  const payload = await http.createPaymentPayload(paymentRequired);
  const headers = http.encodePaymentSignatureHeader(payload);
  const a = await handler(new Request(url, { headers }));
  assert.equal(a.status, 200);
  const b = await handler(new Request(url, { headers }));
  assert.equal(b.status, 402, "replay is refused");
  assert.equal(chain.sent.length, 1, "only one transfer was ever sent");
  assert.ok(required);
});

test("if the work fails after a valid payment, nobody is charged", async () => {
  const { chain, pay, url } = await setup({ produce: async () => { throw new Error("site unreachable"); } });
  const res = await pay(url);
  assert.equal(res.status, 502);
  assert.match((await res.json()).error, /not charged/);
  assert.equal(chain.sent.length, 0, "nothing was settled");
});

test("bad input is rejected before any payment is asked for", async () => {
  const { handler } = await setup();
  const res = await handler(new Request(`https://openaip.test${PATH}?domain=not a domain`));
  assert.equal(res.status, 400);
  assert.equal(res.headers.get("payment-required"), null);
});

test("an unconfigured server says so instead of taking payments", async () => {
  for (const k of ["X402_PAY_TO", "X402_FACILITATOR_KEY", "X402_NETWORK"]) delete process.env[k];
  const res = await readyFilesHandler(new Request(`https://openaip.test${PATH}?domain=example.com`));
  assert.equal(res.status, 503);
  assert.equal(gateConfig({}).ready, false);
  assert.equal(gateConfig({ X402_PAY_TO: OWNER, X402_FACILITATOR_KEY: "0x" + "11".repeat(32) }).ready, true);
  assert.equal(gateConfig({ X402_PAY_TO: "nope", X402_FACILITATOR_KEY: "0x" + "11".repeat(32) }).ready, false);
});

// ---- the owner's gate (catalog of private files) ----
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { makeItemHandler, makeStatusHandler, loadCatalog } from "../lib/gate.mjs";

function ownerSite() {
  const root = mkdtempSync(path.join(tmpdir(), "gate-"));
  mkdirSync(path.join(root, "private"));
  writeFileSync(path.join(root, "private/data.csv"), "a,b\n1,2\n");
  writeFileSync(path.join(root, "private/img.bin"), Buffer.from([0xff, 0xfe, 0x00, 0x80]));
  writeFileSync(path.join(root, "secret.txt"), "NOT FOR SALE");
  writeFileSync(path.join(root, "paid.config.json"), JSON.stringify({ items: [
    { id: "data", title: "Dataset", price: "$0.05", file: "private/data.csv" },
    { id: "pic", title: "Binary", price: "$0.10", file: "private/img.bin" },
    { id: "evil", title: "Escape", price: "$0.01", file: "private/../secret.txt" },
    { id: "outside", title: "Outside", price: "$0.01", file: "secret.txt" },
    { id: "BAD ID", title: "x", price: "$0.01", file: "private/data.csv" },
    { id: "nopr", title: "x", price: "free", file: "private/data.csv" },
  ] }));
  const env = { X402_PAY_TO: OWNER, X402_FACILITATOR_KEY: "0x" + "11".repeat(32), X402_NETWORK: NETWORK };
  return { root, env };
}
async function ownerSetup() {
  const { root, env } = ownerSite(), chain = fakeChain();
  const handler = makeItemHandler({ root, env, signerFactory: async () => chain.signer });
  const client = new x402Client().register("eip155:*", new ClientScheme(toClientEvmSigner(payer)));
  const pay = wrapFetchWithPayment((u, i) => handler(new Request(u, i)), client);
  return { root, env, chain, handler, pay };
}
const ITEM = (id) => `https://owner.test/api/paid/item?id=${id}`;

test("owner gate: each item has its own price and the buyer gets the file", async () => {
  const { handler, pay, chain } = await ownerSetup();
  const ask = await handler(new Request(ITEM("data")));
  assert.equal(JSON.parse(Buffer.from(ask.headers.get("payment-required"), "base64").toString()).accepts[0].amount, "50000"); // $0.05
  const ask2 = await handler(new Request(ITEM("pic")));
  assert.equal(JSON.parse(Buffer.from(ask2.headers.get("payment-required"), "base64").toString()).accepts[0].amount, "100000"); // $0.10
  const res = await pay(ITEM("data"));
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { id: "data", title: "Dataset", encoding: "utf8", content: "a,b\n1,2\n" });
  assert.equal(String(chain.sent[0].args[2]), "50000");
  assert.equal(chain.sent[0].args[1].toLowerCase(), OWNER.toLowerCase());
  const bin = await (await pay(ITEM("pic"))).json();
  assert.equal(bin.encoding, "base64");
});

test("owner gate: unknown items and unsafe catalog entries never reach payment or disk", async () => {
  const { handler, root } = await ownerSetup();
  for (const id of ["nope", "evil", "outside", "BAD ID", "nopr"]) {
    const res = await handler(new Request(ITEM(id)));
    assert.equal(res.status, 400, id);
    assert.equal(res.headers.get("payment-required"), null);
  }
  assert.deepEqual([...(await loadCatalog(root)).keys()].sort(), ["data", "pic"]);
});

test("owner gate: status page is public and leaks no secret", async () => {
  const { root, env } = ownerSite();
  const body = await (await makeStatusHandler({ root, env })()).json();
  assert.equal(body.ready, true);
  assert.equal(body.payTo, OWNER);
  assert.deepEqual(body.items.map((i) => i.id), ["data", "pic"]);
  assert.ok(!JSON.stringify(body).includes("1111111111"), "the gas wallet key is never shown");
  const off = await (await makeStatusHandler({ root, env: {} })()).json();
  assert.equal(off.ready, false);
  assert.deepEqual(off.items, []);
});
