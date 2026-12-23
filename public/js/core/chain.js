// Reads USDC payments to a wallet straight from a public blockchain node, in the browser.
// No OpenAIP server is involved. Read-only: it never signs or sends anything.
export const NODES = {
  base: { url: "https://mainnet.base.org", explorer: "https://basescan.org", blocksPerDay: 43200 },
  ethereum: { url: "https://ethereum-rpc.publicnode.com", explorer: "https://etherscan.io", blocksPerDay: 7200 },
  "base-sepolia": { url: "https://sepolia.base.org", explorer: "https://sepolia.basescan.org", blocksPerDay: 43200 },
};
const TRANSFER = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef"; // keccak256("Transfer(address,address,uint256)")
const pad = (a) => `0x${a.toLowerCase().replace(/^0x/, "").padStart(64, "0")}`;
const hex = (n) => `0x${n.toString(16)}`;

export async function rpc(url, method, params, fetcher = fetch) {
  const res = await fetcher(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) });
  if (!res.ok) throw new Error(`The node answered ${res.status}`);
  const body = await res.json();
  if (body.error) throw new Error(String(body.error.message || "The node returned an error"));
  return body.result;
}

export async function balanceOf(url, token, wallet, fetcher) {
  return BigInt(await rpc(url, "eth_call", [{ to: token, data: `0x70a08231${pad(wallet).slice(2)}` }, "latest"], fetcher));
}

// Transfers of `token` into `wallet` over the last `blocksBack` blocks. Public nodes cap how many blocks one
// request may cover, so ask for big windows and halve on a range error. `complete` is false if we gave up early.
export async function recentTransfers({ url, token, wallet, blocksBack, fetcher, maxRequests = 60 }) {
  const head = Number(BigInt(await rpc(url, "eth_blockNumber", [], fetcher)));
  const floor = Math.max(0, head - blocksBack);
  let to = head, step = 10000, requests = 0;
  const found = [];
  while (to > floor && requests < maxRequests) {
    const from = Math.max(floor + 1, to - step + 1);
    try {
      requests++;
      const logs = await rpc(url, "eth_getLogs", [{ fromBlock: hex(from), toBlock: hex(to), address: token, topics: [TRANSFER, null, pad(wallet)] }], fetcher);
      for (const l of logs) found.push({ tx: l.transactionHash, block: Number(BigInt(l.blockNumber)), from: `0x${l.topics[1].slice(26)}`, value: BigInt(l.data) });
      to = from - 1;
    } catch (error) {
      if (step > 500 && /range|limit|exceed|too many|large|block|response size/i.test(error.message)) { step = Math.floor(step / 2); continue; }
      throw error;
    }
  }
  found.sort((a, b) => b.block - a.block);
  return { head, transfers: found, complete: to <= floor };
}

export async function blockTimes(url, blocks, fetcher) {
  const out = {};
  await Promise.all([...new Set(blocks)].map(async (b) => {
    try { out[b] = Number(BigInt((await rpc(url, "eth_getBlockByNumber", [hex(b), false], fetcher)).timestamp)) * 1000; } catch { /* time is optional */ }
  }));
  return out;
}

export const usd = (value, decimals = 6) => {
  const s = value.toString().padStart(decimals + 1, "0");
  const whole = s.slice(0, -decimals), frac = s.slice(-decimals).replace(/0+$/, "").padEnd(2, "0");
  return `${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}.${frac}`;
};

// Check one payment from its transaction hash: one request, no block range, works the same on every node.
export const validTxHash = (h) => /^0x[0-9a-fA-F]{64}$/.test(String(h || "").trim());
export async function verifyPayment({ url, hash, token, wallet, fetcher }) {
  const receipt = await rpc(url, "eth_getTransactionReceipt", [hash.trim()], fetcher);
  if (!receipt) return { state: "unknown" }; // not mined yet, or on a different network
  if (receipt.status !== "0x1") return { state: "failed" };
  const mine = (receipt.logs || []).filter((l) => l.address?.toLowerCase() === token.toLowerCase() && l.topics?.[0] === TRANSFER && l.topics?.[2]?.toLowerCase() === pad(wallet));
  if (!mine.length) return { state: "elsewhere" }; // succeeded, but nothing of this coin reached this wallet
  const head = Number(BigInt(await rpc(url, "eth_blockNumber", [], fetcher)));
  return { state: "paid", value: mine.reduce((a, l) => a + BigInt(l.data), 0n), from: `0x${mine[0].topics[1].slice(26)}`, block: Number(BigInt(receipt.blockNumber)), confirmations: Math.max(0, head - Number(BigInt(receipt.blockNumber)) + 1) };
}
