// Buys one paid item from your own server with the test buyer wallet.
// Usage: node scripts/pay-test.mjs [server address] [item id]
import { readFile } from "node:fs/promises";
import { privateKeyToAccount } from "viem/accounts";
import { x402Client } from "@x402/core/client";
import { wrapFetchWithPayment } from "@x402/fetch";
import { ExactEvmScheme } from "@x402/evm/exact/client";
import { toClientEvmSigner } from "@x402/evm";

const server = (process.argv[2] || "https://openaip-server.vercel.app").replace(/\/+$/, "");
const url = `${server}/api/paid/item?id=${encodeURIComponent(process.argv[3] || "sample")}`;
const key = (await readFile("test-wallets.txt", "utf8")).match(/^BUYER_KEY=(0x[0-9a-fA-F]{64})/m)?.[1];
if (!key) throw new Error("No BUYER_KEY in test-wallets.txt. Run scripts/make-test-wallets.mjs first.");

const decode = (h) => (h ? JSON.parse(Buffer.from(h, "base64").toString()) : null);
const first = await fetch(url);
console.log(`1. Without paying: ${first.status}`);
const asked = decode(first.headers.get("payment-required"))?.accepts?.[0];
if (first.status !== 402 || !asked) { console.log(await first.text()); process.exit(1); }
console.log(`   Price: $${Number(asked.amount) / 1e6} USDC on ${asked.network}, paid to ${asked.payTo}`);
// This script only ever pays on the test network, and never more than $1.
if (asked.network !== "eip155:84532" || Number(asked.amount) > 1e6) { console.log("Stopped: not a small test payment."); process.exit(1); }

const client = new x402Client().register("eip155:84532", new ExactEvmScheme(toClientEvmSigner(privateKeyToAccount(key))));
const paid = await wrapFetchWithPayment(fetch, client)(url);
console.log(`2. After paying: ${paid.status}`);
console.log(await paid.text());
const receipt = decode(paid.headers.get("payment-response"));
if (receipt?.transaction) console.log(`\nReceipt: https://sepolia.basescan.org/tx/${receipt.transaction}`);
else { const why = decode(paid.headers.get("payment-required")); if (why?.error) console.log(`Reason: ${why.error}`); process.exit(1); }
