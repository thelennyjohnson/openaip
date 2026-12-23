// Reads a site's public files and reports what an AI agent can already understand.
import { parse } from "node-html-parser";
import { safeFetch } from "./safe-fetch.mjs";
import { scoreReport } from "../public/js/core/score.js";

export function normaliseTarget(input) {
  const text = String(input || "").trim();
  if (!text || text.length > 300 || /\s/.test(text)) throw new Error("Enter a domain, such as example.com.");
  const url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(text) ? text : `https://${text}`);
  url.hash = "";
  url.search = "";
  return url;
}

const clean = (s, n = 240) => String(s || "").replace(/\s+/g, " ").trim().slice(0, n);

function jsonLdNodes(root) {
  const nodes = [];
  let invalid = 0;
  const walk = (value, depth) => {
    if (!value || typeof value !== "object" || depth > 5 || nodes.length >= 100) return;
    if (Array.isArray(value)) return value.forEach((v) => walk(v, depth + 1));
    if (value["@type"]) nodes.push(value);
    Object.values(value).forEach((v) => walk(v, depth + 1));
  };
  for (const script of root.querySelectorAll('script[type="application/ld+json"]')) {
    try { walk(JSON.parse(script.rawText), 0); } catch { invalid += 1; }
  }
  return { nodes, invalid };
}

const KINDS = [
  ["product", /(product|shop|store|item|collections?|cart)/i, /^(Product|Offer|ProductGroup)$/],
  ["article", /(blog|news|article|post|stories|journal|publication|paper|research)/i, /^(Article|NewsArticle|BlogPosting|ScholarlyArticle|Dataset|Report)$/],
  ["service", /(service|booking|book-|appointment|pricing|plans|menu)/i, /^(Service|LocalBusiness|Reservation|Restaurant|Store)$/],
];
export function kindOf(path, label = "", type = "") {
  for (const [kind, words, types] of KINDS) if (types.test(type)) return kind;
  for (const [kind, words] of KINDS) if (words.test(`${path} ${label}`)) return kind;
  return "resource";
}

export function analysePage(html, pageUrl) {
  const root = parse(html, { blockTextElements: { script: true, style: true } });
  const attr = (selector, name = "content") => root.querySelector(selector)?.getAttribute(name) || "";
  const { nodes, invalid } = jsonLdNodes(root);
  const types = [...new Set(nodes.flatMap((n) => [].concat(n["@type"])).filter((t) => typeof t === "string"))].slice(0, 30);
  const links = (rel) => root.querySelectorAll("link").filter((l) => (l.getAttribute("rel") || "").toLowerCase().split(/\s+/).includes(rel));
  const resources = new Map();
  const add = (href, title, type = "", source = "link") => {
    try {
      const url = new URL(href, pageUrl);
      url.hash = "";
      if (url.origin !== new URL(pageUrl).origin || !/^https?:$/.test(url.protocol)) return;
      if (/\.(png|jpe?g|gif|svg|webp|css|js|ico|woff2?)$/i.test(url.pathname)) return;
      if (/\/(login|signin|signup|register|account|logout|privacy|terms|cookies?)\b/i.test(url.pathname)) return;
      const existing = resources.get(url.href);
      if (existing && source !== "structured") return;
      resources.set(url.href, { url: url.href, title: clean(title, 120) || url.pathname, type: kindOf(url.pathname, title, type), source });
    } catch { /* not a usable address */ }
  };
  for (const node of nodes) {
    const type = [].concat(node["@type"])[0];
    if (node.url && (node.name || node.headline) && typeof node.url === "string") add(node.url, node.name || node.headline, type, "structured");
  }
  for (const a of root.querySelectorAll("a[href]")) if (resources.size < 60) add(a.getAttribute("href"), a.text || a.getAttribute("aria-label"));

  return {
    title: clean(root.querySelector("title")?.text, 160),
    description: clean(attr('meta[name="description"]') || attr('meta[property="og:description"]')),
    siteName: clean(attr('meta[property="og:site_name"]'), 80),
    language: clean(root.querySelector("html")?.getAttribute("lang"), 20),
    canonical: links("canonical")[0]?.getAttribute("href") || "",
    openGraph: Boolean(attr('meta[property="og:title"]')),
    headings: root.querySelectorAll("h1, h2").map((h) => clean(h.text, 120)).filter(Boolean).slice(0, 12),
    jsonLdTypes: types,
    jsonLdInvalid: invalid,
    feeds: links("alternate").filter((l) => /(rss|atom|feed\+json)/i.test(l.getAttribute("type") || "")).map((l) => l.getAttribute("href")).slice(0, 5),
    licenseLinks: links("license").map((l) => ({ href: l.getAttribute("href"), type: l.getAttribute("type") || "" })),
    inlineRsl: Boolean(root.querySelector('script[type="application/rsl+xml"]')),
    forms: root.querySelectorAll("form").length,
    textLength: clean(root.querySelector("body")?.structuredText, 100000).length,
    resources: [...resources.values()].slice(0, 40),
  };
}

export async function scanSite(input, fetcher = safeFetch, opts = {}) {
  const target = normaliseTarget(input);
  const home = await fetcher(target.href);
  if (home.status >= 400) throw new Error(`The site answered with HTTP ${home.status}. Check the address and try again.`);
  if (!/html/i.test(home.headers["content-type"] || "")) throw new Error("That address did not return a web page.");
  const origin = new URL(home.url).origin;
  const optional = async (path) => {
    try {
      const res = await fetcher(new URL(path, origin).href, { maxBytes: 300_000, timeoutMs: 4000 });
      const html = /^\s*<(!doctype|html)/i.test(res.body);
      return res.status === 200 && !html ? res : null;
    } catch { return null; }
  };
  const page = analysePage(home.body, home.url);
  // Install check: is the chat widget on the page, and are its files public? (SPAs can answer 200 to any path, so check the content.)
  const probe = async (path) => {
    try { const res = await fetcher(new URL(path, origin).href, { maxBytes: 80_000, timeoutMs: 4000 }); return res.status === 200 ? res : null; } catch { return null; }
  };
  const [embedFile, chatPage, chatConfigFile, payFile] = await Promise.all(["/openaip/embed.js", "/openaip/chat.html", "/openaip.config.json", "/.well-known/openaip-pay.json"].map(probe));
  // Optional: does the owner's own chat server answer? Plain request from here, so no browser cross-site rules apply.
  let relay, gate;
  if (typeof opts.relay === "string" && /^https:\/\/[^\s]{4,200}$/.test(opts.relay)) {
    try {
      const res = await fetcher(`${opts.relay.replace(/\/+$/, "")}/models`, { maxBytes: 80_000, timeoutMs: 5000 });
      let models = 0;
      try { const j = JSON.parse(res.body); models = (j.data || j.models || []).length; } catch { /* not JSON */ }
      relay = { ok: res.status === 200 && models > 0, models };
    } catch { relay = { ok: false, models: 0 }; }
    // The owner's payment gate has a public status page (no secrets).
    try {
      const base = opts.relay.replace(/\/+$/, "").replace(/\/api\/v1$/, "");
      const res = await fetcher(`${base}/api/paid/status`, { maxBytes: 20_000, timeoutMs: 5000 });
      const j = JSON.parse(res.body);
      gate = { ok: res.status === 200 && j?.openaip === "gate" && j.ready === true, network: String(j?.networkName || "").slice(0, 60), items: Array.isArray(j?.items) ? j.items.length : 0 };
    } catch { gate = { ok: false, network: "", items: 0 }; }
  }
  const parses = (res, test) => { try { return test(JSON.parse(res.body)); } catch { return false; } };
  const [robots, sitemap, manifest, llms, claim] = await Promise.all(
    ["/robots.txt", "/sitemap.xml", "/agent-manifest.json", "/llms.txt", "/.well-known/openaip.json"].map(optional));

  const robotsText = robots?.body || "";
  const json = (res) => { try { return JSON.parse(res.body); } catch { return null; } };
  const sitemapUrls = [...(sitemap?.body || "").matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]).slice(0, 40);
  const known = new Set(page.resources.map((r) => r.url));
  for (const url of sitemapUrls) {
    if (page.resources.length >= 60) break;
    try {
      const u = new URL(url);
      if (u.origin === origin && !known.has(u.href) && !u.pathname.endsWith(".xml")) {
        page.resources.push({ url: u.href, title: u.pathname, type: kindOf(u.pathname), source: "sitemap" });
      }
    } catch { /* skip */ }
  }
  const manifestJson = manifest && json(manifest);
  const linkHeader = String(home.headers.link || "");
  const report = {
    domain: new URL(origin).hostname,
    origin,
    pageUrl: home.url,
    scannedAt: new Date().toISOString(),
    https: origin.startsWith("https:"),
    ...page,
    robots: Boolean(robots),
    robotsLicense: /^\s*License\s*:/im.test(robotsText),
    sitemap: Boolean(sitemap && /<(urlset|sitemapindex)/.test(sitemap.body)) || /^\s*Sitemap\s*:/im.test(robotsText),
    linkHeaderLicense: /rel="?license/i.test(linkHeader),
    agentManifest: Boolean(manifestJson && Array.isArray(manifestJson.networks) && manifestJson.networks.length),
    llmsTxt: Boolean(llms),
    claimToken: String((claim && json(claim))?.token || "").slice(0, 80),
    install: {
      widgetScript: /openaip\/embed\.js/.test(home.body),
      widgetFile: Boolean(embedFile && !/^\s*<(!doctype|html)/i.test(embedFile.body) && /__openaipChat/.test(embedFile.body)),
      chatPage: Boolean(chatPage && /id="oc-brand"/.test(chatPage.body)),
      chatConfig: Boolean(chatConfigFile && parses(chatConfigFile, (j) => j?.version === 1)),
      payTerms: Boolean(payFile && parses(payFile, (j) => j?.version === 1 && Array.isArray(j.methods))),
      ...(relay && { relay }),
      ...(gate && { gate }),
    },
  };
  return { ...report, ...scoreReport(report) };
}
