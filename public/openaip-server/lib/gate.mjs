// Owner's payment gate: sells files from a private folder, priced per item, using the open x402 standard.
// Files in private/ are never served as plain static files. They are only returned by this function after a valid payment.
// Settings come from the host's environment (X402_*), the catalog from paid.config.json.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { gateConfig, createGate, viemFacilitatorSigner, paidHandler, NETWORKS } from "./x402.mjs";

const ID = /^[a-z0-9][a-z0-9-]{0,40}$/;
const PRICE = /^\$\d+(\.\d+)?$/;
const MAX_BYTES = 1_000_000; // serverless functions are not file hosts: keep items small

export async function loadCatalog(root) {
  const raw = JSON.parse(await readFile(path.join(root, "paid.config.json"), "utf8"));
  const items = new Map();
  for (const it of raw.items || []) {
    const file = String(it.file || "");
    const page = String(it.url || "");
    const isFile = file.startsWith("private/") && !file.includes("..");
    const isPage = !file && raw.site && page.startsWith(`${raw.site}/`); // only the owner's own site
    if (!ID.test(it.id) || !PRICE.test(it.price) || !(isFile || isPage)) continue; // skip bad entries, never serve outside private/
    items.set(it.id, { id: it.id, title: String(it.title || it.id).slice(0, 120), price: it.price, ...(isFile ? { file } : { url: page }) });
  }
  return items;
}

export async function readItem(root, item, fetchPage = fetch) {
  let buf;
  if (item.url) {
    const r = await fetchPage(item.url, { redirect: "error", signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(`The page answered ${r.status}.`);
    buf = Buffer.from(await r.arrayBuffer());
  } else buf = await readFile(path.join(root, item.file));
  if (buf.length > MAX_BYTES) throw new Error("This file is too large for the gate (limit 1 MB).");
  const text = buf.toString("utf8");
  return text.includes("\uFFFD") ? { id: item.id, title: item.title, encoding: "base64", content: buf.toString("base64") } : { id: item.id, title: item.title, encoding: "utf8", content: text };
}

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store", "access-control-allow-origin": "*" } });

export function makeItemHandler({ root, env = process.env, signerFactory = viemFacilitatorSigner }) {
  let gate, catalog;
  return async (request) => {
    if (request.method === "OPTIONS") return paidHandler(request, {});
    const cfg = gateConfig(env);
    if (!cfg.ready) return json({ error: "Payments are not set up on this server." }, 503);
    catalog ||= await loadCatalog(root);
    gate ||= await createGate({
      network: cfg.network, payTo: cfg.payTo, signer: await signerFactory(cfg), path: "/api/paid/item",
      price: (ctx) => catalog.get(ctx.adapter.getQueryParam?.("id"))?.price ?? cfg.price,
      description: "Paid file",
    });
    return paidHandler(request, {
      gate,
      validate: (url) => (catalog.has(url.searchParams.get("id")) ? null : "Unknown item. See /api/paid/status for the list."),
      produce: (url) => readItem(root, catalog.get(url.searchParams.get("id"))),
    });
  };
}

// Public, no secrets: lets the owner (and the OpenAIP console) check that the gate is switched on.
export function makeStatusHandler({ root, env = process.env }) {
  return async () => {
    const cfg = gateConfig(env);
    let problem = ""; // the file system's error code only, so no paths are shown
    const catalog = cfg.ready ? await loadCatalog(root).catch((error) => { problem = `Could not read paid.config.json (${error.code || error.name}).`; return new Map(); }) : new Map();
    const items = [...catalog.values()].map(({ id, title, price }) => ({ id, title, price }));
    return json({ openaip: "gate", ready: cfg.ready, network: cfg.network, networkName: NETWORKS[cfg.network]?.name || "unsupported", payTo: cfg.ready ? cfg.payTo : "", items, ...(problem && { problem }) });
  };
}
