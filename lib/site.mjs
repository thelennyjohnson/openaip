// The owner's own server: visitor and agent counting, the private statistics endpoint and an MCP endpoint.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { timingSafeEqual } from "node:crypto";
import { AGENTS } from "../public/js/core/traffic.js";

const CORS = { "access-control-allow-origin": "*", "access-control-allow-methods": "GET, POST, DELETE, OPTIONS", "access-control-allow-headers": "authorization, content-type, mcp-protocol-version, mcp-session-id" };
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store", ...CORS } });
const empty = (status = 204) => new Response(null, { status, headers: CORS });
const agentName = (ua) => AGENTS.find((a) => ua.toLowerCase().includes(a[0].toLowerCase()))?.[0] || "";
const day = (offset = 0) => new Date(Date.now() - offset * 86_400_000).toISOString().slice(0, 10);
const KEEP_DAYS = 90, CHAT_DAYS = 30, MAX_CHATS = 2000;

// Counts only. No IP address, cookie or visitor id is stored.
// Uses an Upstash-style Redis (Vercel Marketplace) when configured, otherwise memory, which is lost on restart.
export function makeStore(env = process.env) {
  const url = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL, token = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    const days = new Map(), chats = new Map();
    return {
      persistent: false,
      async saveChat(id, chat) { chats.delete(id); chats.set(id, chat); if (chats.size > MAX_CHATS) chats.delete(chats.keys().next().value); },
      async getChat(id) { return chats.get(id) || null; },
      async listChats() { const since = Date.now() - CHAT_DAYS * 86_400_000; return [...chats].reverse().filter(([, c]) => c.updated > since).slice(0, 100).map(([id, c]) => ({ id, ...c })); },
      async deleteChats(id) { if (id) chats.delete(id); else chats.clear(); },
      async add(d, fields) { const h = days.get(d) || new Map(); for (const f of fields) if (h.has(f) || h.size < 3000) h.set(f, (h.get(f) || 0) + 1); days.set(d, h); },
      async read(list) { return list.map((d) => Object.fromEntries(days.get(d) || [])); },
    };
  }
  const run = async (commands) => {
    const r = await fetch(`${url}/pipeline`, { method: "POST", headers: { authorization: `Bearer ${token}` }, body: JSON.stringify(commands) });
    if (!r.ok) throw new Error(`database answered ${r.status}`);
    return r.json();
  };
  const key = (id) => `openaip:chat:${id}`, INDEX = "openaip:chats";
  return {
    persistent: true,
    async saveChat(id, chat) { await run([["SET", key(id), JSON.stringify(chat), "EX", CHAT_DAYS * 86400], ["ZADD", INDEX, chat.updated, id], ["ZREMRANGEBYSCORE", INDEX, 0, Date.now() - CHAT_DAYS * 86_400_000], ["ZREMRANGEBYRANK", INDEX, 0, -(MAX_CHATS + 1)]]); },
    async getChat(id) { const [{ result }] = await run([["GET", key(id)]]); return result ? JSON.parse(result) : null; },
    async listChats() {
      const [{ result: ids = [] }] = await run([["ZREVRANGE", INDEX, 0, 99]]);
      if (!ids.length) return [];
      const [{ result = [] }] = await run([["MGET", ...ids.map(key)]]);
      return ids.flatMap((id, i) => (result[i] ? [{ id, ...JSON.parse(result[i]) }] : []));
    },
    async deleteChats(id) {
      const ids = id ? [id] : (await run([["ZRANGE", INDEX, 0, -1]]))[0].result || [];
      if (ids.length) await run([["DEL", ...ids.map(key)], ["ZREM", INDEX, ...ids]]);
    },
    async add(d, fields) { await run([...fields.map((f) => ["HINCRBY", `openaip:${d}`, f, 1]), ["EXPIRE", `openaip:${d}`, KEEP_DAYS * 86400]]); },
    async read(list) {
      return (await run(list.map((d) => ["HGETALL", `openaip:${d}`]))).map(({ result = [] }) => Object.fromEntries(Array.from({ length: result.length / 2 }, (_, i) => [result[2 * i], Number(result[2 * i + 1])])));
    },
  };
}
let shared;
const defaultStore = () => (shared ||= makeStore());

const hits = new Map();
function limited(request, max) { // per server instance
  const who = request.headers.get("x-real-ip") || "local", now = Date.now();
  const recent = (hits.get(who) || []).filter((t) => now - t < 60_000);
  if (hits.size > 5000) hits.clear();
  hits.set(who, [...recent, now]);
  return recent.length >= max;
}

const clean = (v, max) => String(v || "").replace(/[\u0000-\u001f|]/g, "").slice(0, max);

export function makeTrackHandler({ store = defaultStore, env = process.env } = {}) {
  return async (request) => {
    if (request.method === "OPTIONS") return empty();
    if (request.method !== "POST") return json({ error: "Use POST." }, 405);
    if (limited(request, 120)) return empty(429);
    let e;
    try { const body = await request.text(); if (body.length > 2000) return empty(413); e = JSON.parse(body); } catch { return empty(400); }
    const page = clean(e?.path, 120);
    if (!page.startsWith("/")) return empty(400);
    let fields;
    if (e.k === "agent") {
      const who = agentName(String(e.ua || ""));
      if (!who) return empty();
      const c = /^[A-Z]{2}$/.test(e.country) ? e.country : "";
      fields = ["agents", `a|${who}`, `ap|${page}`, ...(c ? [`ac|${c}`] : [])];
    } else if (e.k === "view") {
      const allowed = String(env.OPENAIP_ORIGINS || "").split(",").map((o) => o.trim()).filter(Boolean);
      const origin = request.headers.get("origin");
      if (allowed.length && origin && !allowed.includes(origin)) return empty(403);
      if (agentName(request.headers.get("user-agent") || "")) return empty(); // agents are counted by the middleware
      const c = request.headers.get("x-vercel-ip-country") || request.headers.get("x-country") || "";
      const ref = /^[a-z0-9.-]{3,80}$/i.test(e.ref || "") ? e.ref.toLowerCase() : "";
      fields = ["views", `p|${page}`, `c|${/^[A-Z]{2}$/.test(c) ? c : "??"}`, ...(ref ? [`r|${ref}`] : [])];
    } else return empty(400);
    try { await store().add(day(), fields); } catch { return empty(503); }
    return empty();
  };
}

const same = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
function refuse(request, env) {
  const key = env.OPENAIP_ADMIN_KEY || "";
  if (key.length < 16) return json({ error: "Set OPENAIP_ADMIN_KEY (at least 16 characters) in your host settings." }, 503);
  if (limited(request, 30)) return json({ error: "Too many requests." }, 429);
  const given = Buffer.from(request.headers.get("authorization") || "").toString("base64");
  return same(given, Buffer.from(`Bearer ${key}`).toString("base64")) ? null : json({ error: "Wrong key." }, 401);
}

export function makeStatsHandler({ store = defaultStore, env = process.env } = {}) {
  return async (request) => {
    if (request.method === "OPTIONS") return empty();
    const no = refuse(request, env);
    if (no) return no;
    const n = Math.min(KEEP_DAYS, Math.max(1, Number(new URL(request.url).searchParams.get("days")) || 7));
    const list = Array.from({ length: n }, (_, i) => day(n - 1 - i));
    let data;
    try { data = await store().read(list); } catch (error) { return json({ error: error.message }, 502); }
    const total = {};
    for (const h of data) for (const [k, v] of Object.entries(h)) total[k] = (total[k] || 0) + v;
    const top = (prefix) => Object.entries(total).filter(([k]) => k.startsWith(prefix)).map(([k, v]) => [k.slice(prefix.length), v]).sort((a, b) => b[1] - a[1]).slice(0, 20);
    return json({ days: n, persistent: store().persistent, views: total.views || 0, agentVisits: total.agents || 0, countries: top("c|"), pages: top("p|"), referrers: top("r|"), agents: top("a|"), agentPages: top("ap|"), daily: list.map((d, i) => [d, data[i].views || 0, data[i].agents || 0]) });
  };
}

// Chat logs. The chat window sends its transcript; only the owner can read or delete.
const CHAT_ID = /^[a-z0-9-]{16,40}$/;
const mask = (t) => t.replace(/\b(?:\d[ -]?){13,19}\b/g, "[number removed]"); // card-like numbers

export function makeChatLogHandler({ store = defaultStore, env = process.env } = {}) {
  return async (request) => {
    if (request.method === "OPTIONS") return empty();
    try {
      if (request.method === "POST") {
        if (limited(request, 90)) return empty(429);
        const allowed = String(env.OPENAIP_ORIGINS || "").split(",").map((o) => o.trim()).filter(Boolean);
        const origin = request.headers.get("origin");
        if (allowed.length && !allowed.includes(origin)) return empty(403);
        let body;
        try { const raw = await request.text(); if (raw.length > 60_000) return empty(413); body = JSON.parse(raw); } catch { return empty(400); }
        if (!CHAT_ID.test(body?.id) || !Array.isArray(body.messages)) return empty(400);
        const messages = body.messages.slice(-60).filter((m) => ["user", "bot"].includes(m?.role) && typeof m.text === "string" && m.text).map((m) => ({ role: m.role, text: mask(m.text.slice(0, 2000)) }));
        if (!messages.some((m) => m.role === "user")) return empty(400);
        const before = await store().getChat(body.id);
        await store().saveChat(body.id, { started: before?.started || Date.now(), updated: Date.now(), messages });
        return empty();
      }
      const no = refuse(request, env);
      if (no) return no;
      if (request.method === "GET") return json({ persistent: store().persistent, keptDays: CHAT_DAYS, chats: await store().listChats() });
      if (request.method === "DELETE") {
        const id = new URL(request.url).searchParams.get("id") || "";
        if (id !== "all" && !CHAT_ID.test(id)) return json({ error: "Say which chat to delete." }, 400);
        await store().deleteChats(id === "all" ? "" : id);
        return empty();
      }
      return json({ error: "Method not allowed." }, 405);
    } catch (error) { return json({ error: error.message }, 502); }
  };
}

// MCP over plain HTTP (stateless JSON-RPC). Agents can list content and read what the owner leaves free.
const TOOLS = [
  { name: "list_content", description: "List this site's pages and documents, and whether each is free, paid or blocked.", inputSchema: { type: "object", properties: {} } },
  { name: "read_content", description: "Read one item by id. Paid items return the price and the x402 address to pay at.", inputSchema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] } },
  { name: "get_rights", description: "How this site's content may be reused and credited.", inputSchema: { type: "object", properties: {} } },
];
const strip = (html) => html.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim().slice(0, 8000);

export function makeMcpHandler({ root = process.cwd(), store = defaultStore, fetchPage = fetch } = {}) {
  return async (request) => {
    if (request.method === "OPTIONS") return empty();
    if (request.method !== "POST") return json({ error: "Use POST." }, 405);
    if (limited(request, 60)) return json({ error: "Too many requests." }, 429);
    let msg;
    try { const body = await request.text(); if (body.length > 10_000) throw new Error("large"); msg = JSON.parse(body); } catch { return json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, 400); }
    if (!msg || Array.isArray(msg) || typeof msg.method !== "string") return json({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid request" } }, 400);
    if (msg.id === undefined) return empty(202); // a notification
    const reply = (result) => json({ jsonrpc: "2.0", id: msg.id, result });
    const fail = (code, message) => json({ jsonrpc: "2.0", id: msg.id, error: { code, message } });
    let cfg;
    // owner/access.json is this owner's own list. It is never copied into other people's downloads.
    const load = (file) => readFile(path.join(root, file), "utf8").then(JSON.parse);
    try {
      // A copy of this repo (for example through "Deploy to Vercel") must not serve our list as its own.
      const own = await load("owner/access.json").catch(() => null);
      cfg = own && String(process.env.OPENAIP_ORIGINS || "").split(",").map((o) => o.trim()).includes(own.site) ? own : await load("access.json");
      if (!cfg.site) throw new Error("empty");
    } catch { return fail(-32603, "This server has no content list yet."); }
    if (msg.method === "initialize") return reply({ protocolVersion: msg.params?.protocolVersion || "2025-06-18", capabilities: { tools: {} }, serverInfo: { name: `openaip ${new URL(cfg.site).host}`, version: "1.0.0" } });
    if (msg.method === "ping") return reply({});
    if (msg.method === "tools/list") return reply({ tools: TOOLS });
    if (msg.method !== "tools/call") return fail(-32601, "Unknown method");
    const say = (value, isError = false) => reply({ content: [{ type: "text", text: typeof value === "string" ? value : JSON.stringify(value) }], isError });
    const { name, arguments: args = {} } = msg.params || {};
    const who = agentName(request.headers.get("user-agent") || "") || "MCP client";
    try { await store().add(day(), ["agents", `a|${who}`, `ap|/api/mcp ${clean(name, 30)}`]); } catch { /* counting must not break answers */ }
    if (name === "list_content") return say(cfg.items.map(({ id, title, url, access, price }) => ({ id, title, url, access, price })));
    if (name === "get_rights") return say(cfg.rights);
    if (name !== "read_content") return fail(-32602, "Unknown tool");
    const item = cfg.items.find((i) => i.id === args.id);
    if (!item) return say("No item has that id. Call list_content.", true);
    if (item.access === "blocked") return say("The owner does not allow AI agents to read this item.", true);
    const here = new URL(request.url).origin;
    if (item.access === "paid") return say({ payment_required: true, price: item.price, protocol: "x402", url: `${here}/api/paid/item?id=${item.id}` });
    if (!item.url || !item.url.startsWith(`${cfg.site}/`)) return say("This item has no public page to read.", true);
    try {
      const r = await fetchPage(item.url, { redirect: "error", signal: AbortSignal.timeout(8000) });
      if (!r.ok) throw new Error(`status ${r.status}`);
      return say(`${item.title}\n${item.url}\n\n${strip(await r.text())}`);
    } catch { return say("The page could not be read just now.", true); }
  };
}
