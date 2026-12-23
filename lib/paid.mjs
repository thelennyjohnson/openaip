// The paid endpoint: the AI-ready files for any public site, generated from a fresh scan.
import { scanSite } from "./scan.mjs";
import { buildFiles, DEFAULT_RIGHTS } from "../public/js/core/generate.js";
import { gateConfig, createGate, viemFacilitatorSigner, paidHandler } from "./x402.mjs";

const PATH = "/api/paid/ready-files";
const DOMAIN = /^(?=.{4,253}$)([a-z0-9-]+\.)+[a-z]{2,}$/i;
export const validate = (url) => (DOMAIN.test(url.searchParams.get("domain") || "") ? null : "Add ?domain=example.com (a public website name).");
export const produce = async (url) => {
  const report = await scanSite(url.searchParams.get("domain").toLowerCase());
  return { domain: report.domain, score: report.score, files: buildFiles(report, report.resources || [], DEFAULT_RIGHTS, "") };
};

let cached;
async function gateFor(cfg) { return (cached ||= createGate({ network: cfg.network, payTo: cfg.payTo, price: cfg.price, signer: await viemFacilitatorSigner(cfg), path: PATH, description: "AI-ready files for a website: rights, manifest, links and install instructions." })); }

export async function readyFilesHandler(request) {
  const cfg = gateConfig();
  if (request.method === "OPTIONS") return paidHandler(request, {});
  if (!cfg.ready) return new Response(JSON.stringify({ error: "Payments are not set up on this server." }), { status: 503, headers: { "content-type": "application/json" } });
  return paidHandler(request, { gate: await gateFor(cfg), produce, validate });
}
