// One-step install: a stateless function that builds the owner's files and returns them as a ZIP.
// It stores nothing. Settings ride in the link. The same function can return the install prompt as text.
import { createHmac, timingSafeEqual } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { scanSite } from "./scan.mjs";
import { buildFiles, DEFAULT_CHAT, DEFAULT_RIGHTS, PLATFORMS, installPrompt, decodeSettings, needsServer, serverBase } from "../public/js/core/generate.js";
import { zip } from "../public/js/core/zip.js";

const DOMAIN = /^(?=.{4,253}$)([a-z0-9-]+\.)+[a-z]{2,}$/;

// The ownership token for a site is derived from a server secret, so the owner never has to copy it.
// Whoever puts it on their own domain proves they control that domain.
export const claimToken = (secret, domain) => createHmac("sha256", secret).update(`openaip-claim:${domain}`).digest("base64url").slice(0, 32);
export function tokenMatches(secret, domain, token) {
  if (!secret || typeof token !== "string") return false;
  const a = Buffer.from(claimToken(secret, domain)), b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}

const hits = new Map();
function limited(request) { // per server instance only; add the host's rate limiting for real traffic
  const who = request.headers.get("x-real-ip") || request.headers.get("x-nf-client-connection-ip") || "local";
  const now = Date.now(), recent = (hits.get(who) || []).filter((t) => now - t < 60_000);
  if (hits.size > 5000) hits.clear();
  hits.set(who, [...recent, now]);
  return recent.length >= 6;
}
const text = (body, status = 200, type = "text/plain; charset=utf-8") => new Response(body, { status, headers: { "content-type": type, "cache-control": "no-store", "access-control-allow-origin": "*" } });

async function listFiles(dir) {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true }).catch(() => []);
  return entries.filter((e) => e.isFile()).map((e) => path.join(e.parentPath, e.name));
}

export function makeBundleHandler({ scan = scanSite, secret = () => process.env.BUNDLE_SECRET, publicDir = fileURLToPath(new URL("../public/", import.meta.url)) } = {}) {
  return async (request) => {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: { "access-control-allow-origin": "*" } });
    if (request.method !== "GET") return text("Use GET.", 405);
    if (limited(request)) return text("Too many requests. Wait a minute and try again.", 429);
    const url = new URL(request.url);
    const domain = String(url.searchParams.get("domain") || "").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/^www\./, "");
    if (!DOMAIN.test(domain)) return text("Add ?domain=yourwebsite.com", 400);
    const settings = decodeSettings(url.searchParams.get("s"));
    const { stats, logs, entries } = settings.site;
    const docs = entries.filter((e) => e.k.startsWith("doc:")).map((e) => ({ name: e.k.slice(4) }));
    const paid = entries.some((e) => e.a === "paid");
    const wantsServer = needsServer({ whoPays: "visitor", ...settings.chat }, { gate: paid, ...settings.pay }, { stats, logs }) || entries.length > 0;
    const platform = PLATFORMS[url.searchParams.get("platform")] ? url.searchParams.get("platform") : "static";
    const link = new URL(url); link.searchParams.delete("format"); link.searchParams.delete("platform");

    if (url.searchParams.get("format") === "prompt") { // no scan, no ZIP: just the instructions with the link
      return text(installPrompt({ domain, origin: `https://${domain}` }, platform, { bundleUrl: link.href, consoleUrl: new URL("/console.html", url).href, server: wantsServer, chat: settings.chat.enabled !== false, config: settings.chat.enabled !== false || stats, docs: docs.map((d) => d.name), needsAddress: wantsServer && !settings.chat.relayUrl }));
    }
    const key = secret();
    if (!key) return text("One-step install is not set up on this server.", 503);
    let report;
    try { report = await scan(domain); } catch { return text("That site could not be reached. Check that it is online and try again.", 502); }
    const chat = { ...DEFAULT_CHAT, ...settings.chat }, pay = { ...(paid && { gate: true }), ...settings.pay };
    const access = Object.fromEntries(entries.map((e) => [e.k.startsWith("doc:") ? e.k : new URL(e.k, `${report.origin}/`).href, { a: e.a, price: e.price }]));
    const found = report.resources || [];
    const added = Object.keys(access).filter((k) => !k.startsWith("doc:") && !found.some((r) => r.url === k)).map((k) => ({ url: k, title: new URL(k).pathname, type: "resource" }));
    const files = buildFiles(report, [...added, ...found], { ...DEFAULT_RIGHTS, ...settings.rights }, claimToken(key, report.domain), { chat, pay, character: settings.character, site: { stats, logs, access, docs } });
    const withChat = { enabled: true, ...chat }.enabled !== false;
    const roots = [(withChat || stats) && "openaip", withChat && "runtime", wantsServer && "openaip-server"].filter(Boolean);
    for (const root of roots) {
      for (const file of await listFiles(path.join(publicDir, root))) {
        const name = path.relative(publicDir, file).split(path.sep).join("/");
        if (name === "openaip/bundle.json" || name in files) continue; // the owner's own lists replace the samples
        files[name] = new Uint8Array(await readFile(file));
      }
    }
    return new Response(zip(files), { status: 200, headers: { "content-type": "application/zip", "content-disposition": `attachment; filename="openaip-${report.domain}.zip"`, "cache-control": "no-store", "access-control-allow-origin": "*" } });
  };
}
export const bundleHandler = makeBundleHandler();
