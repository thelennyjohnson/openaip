// Run at build time (and after `python3 scripts/home.py`): node scripts/publish.mjs
// Writes vercel.json and netlify.toml. With a site URL it also writes license.xml, sitemap.xml and JSON-LD.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { rslDocument, jsonLd, DEFAULT_RIGHTS } from "../public/js/core/generate.js";

const at = (p) => new URL(`../${p}`, import.meta.url);
const read = (p) => readFileSync(at(p), "utf8");
const write = (p, s) => writeFileSync(at(p), s);

// Only executable inline scripts need a hash; JSON-LD is data.
const hashes = ["public/index.html", "public/console.html"].flatMap((p) =>
  [...read(p).matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => `'sha256-${createHash("sha256").update(m[1]).digest("base64")}'`));

const csp = ["default-src 'self'", `script-src 'self' blob: ${hashes.join(" ")}`, "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:", "font-src 'self'", "connect-src 'self' https:", "worker-src 'self' blob:", "frame-src 'self'",
  "object-src 'none'", "base-uri 'self'", "form-action 'self'"].join("; ");
const open = ["/agent-manifest.json", "/openaip.network.json", "/openaip.hocon", "/links.json", "/agent-mcp.json",
  "/.well-known/nsdeploy.json", "/.well-known/nsdeploy-agent.json"];
// No frame-ancestors or X-Frame-Options: partner sites frame bridge/. Later rules override earlier ones.
const rules = [
  ["/(.*)", { "Content-Security-Policy": csp, "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin" }],
  ...open.map((p) => [p, { "Access-Control-Allow-Origin": "*" }]),
  ["/runtime/sandbox-worker.js", { "Content-Security-Policy": "default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'" }],
];

write("vercel.json", JSON.stringify({
  framework: null, buildCommand: "node scripts/publish.mjs", outputDirectory: "public",
  functions: { "api/paid/*.mjs": { maxDuration: 30 }, "api/bundle.mjs": { maxDuration: 30, includeFiles: "{public/openaip/**,public/runtime/**,public/openaip-server/**}" } }, // settlement waits for the blockchain
  headers: rules.map(([source, h]) => ({ source, headers: Object.entries(h).map(([key, value]) => ({ key, value })) })),
}, null, 2) + "\n");

write("netlify.toml", `[build]\n  command = "node scripts/publish.mjs"\n  publish = "public"\n  functions = "netlify/functions"\n\n[functions]\n  included_files = ["public/openaip/**", "public/runtime/**", "public/openaip-server/**"]\n` +
  rules.map(([source, h]) => `\n[[headers]]\n  for = "${source.replace("(.*)", "*")}"\n  [headers.values]\n` +
    Object.entries(h).map(([k, v]) => `    ${k} = ${JSON.stringify(v)}\n`).join("")).join(""));

// SITE_URL wins; otherwise the production address Vercel or Netlify provides.
const env = process.env;
const given = env.SITE_URL || (env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`) || env.URL;
if (!given) {
  write("public/robots.txt", "User-agent: *\nAllow: /\n");
  console.log("No SITE_URL: skipped license.xml, sitemap.xml and JSON-LD.");
} else {
  const origin = new URL(given).origin;
  const report = { origin, domain: new URL(origin).host, siteName: "OpenAIP", language: "en",
    description: "Open-source infrastructure that helps AI agents discover your content and credit your work." };
  const rights = { ...DEFAULT_RIGHTS, credit: "OpenAIP" };
  write("public/robots.txt", `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\nLicense: ${origin}/license.xml\n`);
  write("public/license.xml", rslDocument(report, rights));
  write("public/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${origin}/</loc></url>\n  <url><loc>${origin}/console.html</loc></url>\n</urlset>\n`);
  const ld = `<script type="application/ld+json">${JSON.stringify(jsonLd(report, rights)).replace(/</g, "\\u003c")}</script>`;
  const html = read("public/index.html").replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, "");
  write("public/index.html", html.replace("</head>", () => `${ld}</head>`));
  console.log(`Published files written for ${origin}`);
}

// OpenAIP's own assistant: when the build knows the site address, use our own chat relay so visitors can chat
// without a key (the relay holds our key in the host's environment settings). Otherwise visitors bring their own.
{
  const url = fileURLToPath(at("public/agent-manifest.json"));
  const manifest = JSON.parse(readFileSync(url, "utf8"));
  const byok = "https://api.otari.ai/api/v1";
  manifest.llm_router = given
    ? { base_url: `${given.replace(/\/+$/, "")}/api/v1`, publisher_funded: true, mock: false, byok_router: byok }
    : { base_url: byok, mock: false, byok_router: byok };
  writeFileSync(url, JSON.stringify(manifest, null, 2) + "\n");
}

// The owner-paid chat server as a ready-to-deploy folder (copied from the real relay so it cannot drift).
const pack = (rel, text) => { mkdirSync(path.dirname(fileURLToPath(at(`public/openaip-server/${rel}`))), { recursive: true }); write(`public/openaip-server/${rel}`, text); };
pack("lib/chat.mjs", readFileSync(fileURLToPath(at("lib/chat.mjs")), "utf8"));
pack("api/v1/chat/completions.mjs", 'import { chatHandler } from "../../../lib/chat.mjs";\nexport const POST = chatHandler;\nexport const OPTIONS = chatHandler;\n');
pack("api/v1/models.mjs", readFileSync(fileURLToPath(at("api/v1/models.mjs")), "utf8"));
const rootPkg = JSON.parse(readFileSync(fileURLToPath(at("package.json")), "utf8"));
pack("package.json", JSON.stringify({ name: "openaip-server", private: true, type: "module", engines: { node: ">=20" }, dependencies: Object.fromEntries(["@x402/core", "@x402/evm", "viem"].map((k) => [k, rootPkg.dependencies[k]])) }, null, 2) + "\n");
pack("lib/x402.mjs", readFileSync(fileURLToPath(at("lib/x402.mjs")), "utf8"));
pack("lib/gate.mjs", readFileSync(fileURLToPath(at("lib/gate.mjs")), "utf8"));
pack("api/paid/item.mjs", 'import { fileURLToPath } from "node:url";\nimport { makeItemHandler } from "../../lib/gate.mjs";\n// Naming the files here makes the host upload them with this function.\nexport const files = [new URL("../../paid.config.json", import.meta.url), new URL("../../private/sample.txt", import.meta.url)];\nconst root = fileURLToPath(new URL("../../", import.meta.url));\nconst handler = makeItemHandler({ root });\nexport const GET = handler;\nexport const OPTIONS = handler;\n');
pack("api/paid/status.mjs", 'import { fileURLToPath } from "node:url";\nimport { makeStatusHandler } from "../../lib/gate.mjs";\n// Naming the files here makes the host upload them with this function.\nexport const files = [new URL("../../paid.config.json", import.meta.url), new URL("../../private/sample.txt", import.meta.url)];\nconst root = fileURLToPath(new URL("../../", import.meta.url));\nexport const GET = makeStatusHandler({ root });\n');
pack("lib/traffic.js", read("public/js/core/traffic.js"));
pack("lib/site.mjs", read("lib/site.mjs").replace("../public/js/core/traffic.js", "./traffic.js"));
pack("api/track.mjs", 'import { makeTrackHandler } from "../lib/site.mjs";\nconst handler = makeTrackHandler();\nexport const POST = handler;\nexport const OPTIONS = handler;\n');
pack("api/stats.mjs", 'import { makeStatsHandler } from "../lib/site.mjs";\nconst handler = makeStatsHandler();\nexport const GET = handler;\nexport const OPTIONS = handler;\n');
pack("api/mcp.mjs", 'import { fileURLToPath } from "node:url";\nimport { makeMcpHandler } from "../lib/site.mjs";\n// Naming the files here makes the host upload them with this function.\nexport const files = [new URL("../access.json", import.meta.url), new URL("../owner/access.json", import.meta.url)];\nconst handler = makeMcpHandler({ root: fileURLToPath(new URL("../", import.meta.url)) });\nexport const POST = handler;\nexport const OPTIONS = handler;\n');
pack("api/chatlog.mjs", 'import { makeChatLogHandler } from "../lib/site.mjs";\nconst handler = makeChatLogHandler();\nexport const GET = handler;\nexport const POST = handler;\nexport const DELETE = handler;\nexport const OPTIONS = handler;\n');
pack("access.json", JSON.stringify({ site: "", rights: {}, items: [] }, null, 2) + "\n");
pack("paid.config.json", JSON.stringify({ items: [{ id: "sample", title: "Sample file", price: "$0.10", file: "private/sample.txt" }] }, null, 2) + "\n");
pack("private/sample.txt", "This is a sample paid file. Put the files you want to sell in this folder (small text, JSON or CSV files, up to 1 MB each) and list them in paid.config.json.\n");
// With a public/ folder, the host serves only that folder as files. Without it, private/ could be opened without paying.
pack("public/index.html", "<!doctype html><title>OpenAIP server</title><p>OpenAIP server is running.</p>\n");
pack("vercel.json", JSON.stringify({ functions: { "api/paid/*.mjs": { maxDuration: 30, includeFiles: "{paid.config.json,private/**}" }, "api/mcp.mjs": { includeFiles: "{access.json,owner/**}" } } }, null, 2) + "\n");
pack("README.txt", "OpenAIP server (owner-paid chat and payment gate). Deploy this folder to your own Vercel account.\nSee INSTALL-SERVER-WITH-AI.md in the download. Settings are in openaip.env.example. Never put a key in a file.\nChat: /api/v1/models and /api/v1/chat/completions. Gate: /api/paid/status and /api/paid/item?id=sample. Files you sell live in private/ and are listed in paid.config.json.\n");

// The chat widget and its engine, listed so the console can add them to the ZIP it builds.
const listFiles = (dir) => readdirSync(fileURLToPath(at(`public/${dir}`)), { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile()).map((e) => `${dir}/${path.relative(fileURLToPath(at(`public/${dir}`)), path.join(e.parentPath, e.name)).split(path.sep).join("/")}`);
const bundle = [...listFiles("openaip").filter((f) => f !== "openaip/bundle.json"), ...listFiles("runtime"), ...listFiles("openaip-server").filter((f) => !f.startsWith("openaip-server/owner/"))].sort();
write("public/openaip/bundle.json", JSON.stringify({ files: bundle }, null, 2) + "\n");
