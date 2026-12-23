// Web-standard request handlers, shared by Vercel, Netlify and the local server.
import { scanSite } from "./scan.mjs";
import { powBits, verifyPow } from "./pow.mjs";
import { tokenMatches } from "./bundle.mjs";

const hits = new Map();
// Per server instance only. Add your host's rate limiting for real traffic.
function limited(request) {
  const who = request.headers.get("x-real-ip") || request.headers.get("x-nf-client-connection-ip") || "local";
  const now = Date.now();
  const recent = (hits.get(who) || []).filter((t) => now - t < 60_000);
  if (hits.size > 5000) hits.clear();
  hits.set(who, [...recent, now]);
  return recent.length >= 12;
}

const reply = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers } });

function friendly(error) {
  if (error.code === "ENOTFOUND") return "That domain could not be found. Check the spelling.";
  if (error.code) return "The site could not be reached. Check that it is online and try again.";
  return error.message;
}

async function readJson(request) {
  const text = await request.text();
  if (text.length > 4000) throw new Error("Request is too large.");
  return JSON.parse(text);
}

export async function scanHandler(request) {
  if (request.method !== "POST") return reply({ error: "Use POST." }, 405);
  if (limited(request)) return reply({ error: "Too many scans. Wait a minute and try again." }, 429);
  let body;
  try { body = await readJson(request); } catch { return reply({ error: "Send JSON such as {\"domain\":\"example.com\"}." }, 400); }
  const bits = powBits();
  if (!verifyPow(body?.domain, body?.pow, bits)) return reply({ error: "Quick check needed. Reload the page and try again.", needBits: bits }, 400);
  try { const report = await scanSite(body?.domain, undefined, { relay: body?.relay });
    return reply({ ...report, claimVerified: tokenMatches(process.env.BUNDLE_SECRET, report.domain, report.claimToken) }); } catch (error) { return reply({ error: friendly(error) }, 422); }
}

// A minimal stateless Model Context Protocol server (Streamable HTTP, JSON responses).
const cors = { "access-control-allow-origin": "*", "access-control-allow-methods": "POST, OPTIONS", "access-control-allow-headers": "content-type, mcp-protocol-version, mcp-session-id" };
const TOOL = { name: "scan_site", description: "Scan a public website and report how ready it is for AI agents: structured data, sitemap, feeds, RSL rights and agent manifest.", inputSchema: { type: "object", properties: { domain: { type: "string", description: "A public domain, such as example.com" } }, required: ["domain"] }, annotations: { readOnlyHint: true } };
const VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26"];

export async function mcpHandler(request) {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (request.method !== "POST") return new Response(null, { status: 405, headers: { ...cors, allow: "POST, OPTIONS" } });
  let message;
  try { message = await readJson(request); } catch { return reply({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, 400, cors); }
  const { id, method, params } = message || {};
  if (id === undefined) return new Response(null, { status: 202, headers: cors });
  const result = (value) => reply({ jsonrpc: "2.0", id, result: value }, 200, cors);
  if (method === "initialize") return result({ protocolVersion: VERSIONS.includes(params?.protocolVersion) ? params.protocolVersion : VERSIONS[0], capabilities: { tools: {} }, serverInfo: { name: "open-aip", version: "0.1.0" } });
  if (method === "ping") return result({});
  if (method === "tools/list") return result({ tools: [TOOL] });
  if (method === "tools/call" && params?.name === "scan_site") {
    if (limited(request)) return result({ isError: true, content: [{ type: "text", text: "Too many scans. Wait a minute." }] });
    try {
      const report = await scanSite(params.arguments?.domain);
      return result({ content: [{ type: "text", text: JSON.stringify({ domain: report.domain, score: report.score, checks: report.checks, jsonLdTypes: report.jsonLdTypes }) }] });
    } catch (error) { return result({ isError: true, content: [{ type: "text", text: friendly(error) }] }); }
  }
  return reply({ jsonrpc: "2.0", id, error: { code: -32601, message: "Method not found" } }, 200, cors);
}
