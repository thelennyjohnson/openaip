// Chat relay: lets visitors chat on a site with no key, paid for by the site owner.
// The owner's key lives in a server environment variable and is never sent to the browser.
// Speaks the OpenAI chat format, so it works with any OpenAI-compatible provider.
//
// Environment variables (all read on every request):
//   OPENAIP_API_KEY    required. The owner's key.
//   OPENAIP_UPSTREAM   provider base URL. Default https://api.openai.com/v1
//   OPENAIP_MODEL      the model to always use, whatever the network file asks for. Simplest option.
//   OPENAIP_MODELS     alternative to OPENAIP_MODEL: comma-separated names; a request for any other model is refused.
//   OPENAIP_ORIGINS    comma-separated origins allowed to call this. Default: this site's own origin.
//   OPENAIP_MAX_TOKENS reply cap the relay sets itself. Default 800.
//   OPENAIP_TOKEN_FIELD "max_tokens" (default) or "max_completion_tokens" for newer OpenAI models.
//   OPENAIP_HOURLY     requests per visitor IP per hour. Default 30.
//   OPENAIP_DAILY      requests per day across all visitors on this server instance. Default 500.
// Limits are per server instance and reset on restart. Also set a spending cap on the provider key itself.

const MAX_BODY = 64_000;
const hits = new Map();
let day = { key: "", count: 0 };

const env = (name, fallback = "") => (process.env[name] ?? fallback).toString().trim();
const list = (text) => text.split(",").map((s) => s.trim()).filter(Boolean);

function cors(request, allowed) {
  const origin = request.headers.get("origin");
  return origin && allowed.includes(origin)
    ? { "access-control-allow-origin": origin, vary: "Origin", "access-control-allow-methods": "GET, POST, OPTIONS", "access-control-allow-headers": "content-type" }
    : { vary: "Origin" };
}
const text = (message, status, headers) => new Response(message, { status, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", ...headers } });

function tooMany(request) {
  const who = request.headers.get("x-real-ip") || request.headers.get("x-nf-client-connection-ip") || (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
  const now = Date.now();
  const recent = (hits.get(who) || []).filter((t) => now - t < 3_600_000);
  if (hits.size > 5000) hits.clear();
  if (recent.length >= Number(env("OPENAIP_HOURLY", "30"))) { hits.set(who, recent); return true; }
  hits.set(who, [...recent, now]);
  return false;
}

function overDaily() {
  const today = new Date().toISOString().slice(0, 10);
  if (day.key !== today) day = { key: today, count: 0 };
  if (day.count >= Number(env("OPENAIP_DAILY", "500"))) return true;
  day.count += 1;
  return false;
}

export async function chatHandler(request) {
  const url = new URL(request.url);
  const allowed = list(env("OPENAIP_ORIGINS")).length ? list(env("OPENAIP_ORIGINS")) : [url.origin];
  const headers = cors(request, allowed);
  const origin = request.headers.get("origin");

  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (origin && !allowed.includes(origin)) return text("This chat is not available from this page.", 403, headers);

  const fixed = env("OPENAIP_MODEL");
  const models = fixed ? [fixed] : list(env("OPENAIP_MODELS"));
  if (request.method === "GET" && url.pathname.endsWith("/models"))
    return new Response(JSON.stringify({ object: "list", data: models.map((id) => ({ id, object: "model" })) }), { headers: { "content-type": "application/json", ...headers } });
  if (request.method !== "POST") return text("Use POST.", 405, headers);

  const key = env("OPENAIP_API_KEY");
  if (!key || !models.length) return text("Chat is not set up on this site. Add your own key in AI model settings.", 503, headers);

  if (tooMany(request)) return text("You have used this site's free chat allowance for now. To keep going, add your own key in AI model settings.", 429, headers);
  if (overDaily()) return text("Today's free allowance on this site is used up. To keep going, add your own key in AI model settings.", 429, headers);

  let body;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY) return text("That request is too large.", 413, headers);
    body = JSON.parse(raw);
  } catch { return text("Send JSON in the OpenAI chat format.", 400, headers); }

  if (!fixed && !models.includes(body?.model)) return text("That model is not available here.", 400, headers);
  if (!Array.isArray(body.messages) || !body.messages.length || body.messages.length > 60) return text("Send between 1 and 60 messages.", 400, headers);

  const forward = { ...body, model: fixed || body.model };
  delete forward.max_tokens; delete forward.max_completion_tokens;
  forward[env("OPENAIP_TOKEN_FIELD", "max_tokens")] = Math.max(1, Number(env("OPENAIP_MAX_TOKENS", "800")));

  let upstream;
  try {
    upstream = await fetch(`${env("OPENAIP_UPSTREAM", "https://api.openai.com/v1").replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify(forward),
    });
  } catch { return text("The AI provider could not be reached. Try again soon.", 502, headers); }

  if (!upstream.ok) return text(upstream.status === 429 ? "The AI provider is busy. Try again soon." : "The AI provider refused the request.", upstream.status === 429 ? 429 : 502, headers);
  return new Response(upstream.body, { status: 200, headers: { "content-type": upstream.headers.get("content-type") || "application/json", "cache-control": "no-store", ...headers } });
}

// For tests.
export const _reset = () => { hits.clear(); day = { key: "", count: 0 }; };
