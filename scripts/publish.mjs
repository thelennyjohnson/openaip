// Run at build time (and after `python3 scripts/home.py`): node scripts/publish.mjs
// Writes vercel.json and netlify.toml. With a site URL it also writes license.xml, sitemap.xml and JSON-LD.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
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
  headers: rules.map(([source, h]) => ({ source, headers: Object.entries(h).map(([key, value]) => ({ key, value })) })),
}, null, 2) + "\n");

write("netlify.toml", `[build]\n  command = "node scripts/publish.mjs"\n  publish = "public"\n  functions = "netlify/functions"\n` +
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
