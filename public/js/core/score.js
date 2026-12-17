// Readiness checks. Each one is something the scanner can observe, with its weight and fix.
export const CHECKS = [
  ["https", "Served over HTTPS", 8, (r) => r.https, "Serve the site over HTTPS."],
  ["title", "Page title and description", 8, (r) => r.title && r.description, "Add a <title> and a meta description."],
  ["text", "Readable text in the HTML", 10, (r) => r.textLength > 300, "Put key content in the HTML. Many agents do not run JavaScript."],
  ["jsonld", "Schema.org structured data", 18, (r) => r.jsonLdTypes.length && !r.jsonLdInvalid, "Add the generated JSON-LD to your page head."],
  ["canonical", "Canonical address and Open Graph", 6, (r) => r.canonical && r.openGraph, "Add a canonical link and Open Graph tags."],
  ["robots", "robots.txt", 6, (r) => r.robots, "Publish robots.txt."],
  ["sitemap", "Sitemap", 10, (r) => r.sitemap, "Publish sitemap.xml and name it in robots.txt."],
  ["feed", "RSS or Atom feed", 6, (r) => r.feeds.length, "Publish a feed if you post updates."],
  ["rights", "Machine-readable rights (RSL)", 14, (r) => r.robotsLicense || r.linkHeaderLicense || r.inlineRsl || r.licenseLinks.some((l) => /rsl/.test(l.type)), "Publish the generated license.xml and link it."],
  ["manifest", "Agent manifest", 14, (r) => r.agentManifest, "Publish agent-manifest.json and a network file."],
];

export function scoreReport(report) {
  const checks = CHECKS.map(([id, label, weight, test, fix]) => ({ id, label, weight, ok: Boolean(test(report)), fix }));
  return { checks, score: checks.reduce((n, c) => n + (c.ok ? c.weight : 0), 0) };
}
