// Pay-per-use endpoints on OpenAIP's own site, using the open x402 standard (exact scheme, v2) with a
// facilitator that runs INSIDE this server (self-facilitation). No outside facilitator is called.
// The payer signs an authorization; this server submits it and pays the network fee from a small gas wallet.
// The gas wallet can pay fees but cannot move the payer's USDC anywhere except to the payTo address they signed for.
import { x402ResourceServer, x402HTTPResourceServer } from "@x402/core/server";
import { x402Facilitator } from "@x402/core/facilitator";
import { toFacilitatorEvmSigner } from "@x402/evm";
import { ExactEvmScheme as ServerScheme } from "@x402/evm/exact/server";
import { registerExactEvmScheme } from "@x402/evm/exact/facilitator";

export const NETWORKS = {
  "eip155:8453": { name: "Base", chain: "base", rpc: "https://mainnet.base.org" },
  "eip155:84532": { name: "Base Sepolia (test, no real money)", chain: "baseSepolia", rpc: "https://sepolia.base.org" },
};
const EVM_ADDRESS = /^0x[0-9a-fA-F]{40}$/;
const EVM_KEY = /^0x[0-9a-fA-F]{64}$/;

// Settings come from the host's environment, never from files. Test network by default.
export function gateConfig(env = process.env) {
  const network = env.X402_NETWORK || "eip155:84532";
  const cfg = { network, payTo: env.X402_PAY_TO || "", key: env.X402_FACILITATOR_KEY || "", price: env.X402_PRICE || "$0.02", rpc: env.X402_RPC_URL || NETWORKS[network]?.rpc || "" };
  cfg.ready = Boolean(NETWORKS[network] && EVM_ADDRESS.test(cfg.payTo) && EVM_KEY.test(cfg.key) && /^\$\d+(\.\d+)?$/.test(cfg.price));
  return cfg;
}

// The gas wallet signer, built on viem. Only used with a real key.
export async function viemFacilitatorSigner(cfg) {
  const { createWalletClient, http, publicActions } = await import("viem");
  const { privateKeyToAccount } = await import("viem/accounts");
  const chains = await import("viem/chains");
  const account = privateKeyToAccount(cfg.key);
  const client = createWalletClient({ account, chain: chains[NETWORKS[cfg.network].chain], transport: http(cfg.rpc) }).extend(publicActions);
  return toFacilitatorEvmSigner({
    address: account.address,
    getCode: (a) => client.getCode(a),
    readContract: (a) => client.readContract(a),
    verifyTypedData: (a) => client.verifyTypedData(a),
    writeContract: (a) => client.writeContract(a),
    sendTransaction: (a) => client.sendTransaction(a),
    waitForTransactionReceipt: (a) => client.waitForTransactionReceipt(a),
  }, { confirmationTimeoutMs: 20_000 }); // keep below the host's function time limit
}

// Builds the paywall for one route. `signer` is injectable so tests need no blockchain.
export async function createGate({ network, payTo, price, signer, path, description }) {
  const facilitator = registerExactEvmScheme(new x402Facilitator(), { signer, networks: network });
  const server = new x402ResourceServer(facilitator).register(network, new ServerScheme());
  const gate = new x402HTTPResourceServer(server, {
    [`GET ${path}`]: { accepts: [{ scheme: "exact", price, network, payTo }], description, mimeType: "application/json" },
  });
  await gate.initialize();
  return gate;
}

const CORS = { "access-control-allow-origin": "*", "access-control-allow-methods": "GET, OPTIONS", "access-control-allow-headers": "payment-signature, content-type", "access-control-expose-headers": "PAYMENT-REQUIRED, PAYMENT-RESPONSE" };
const send = (body, status, headers = {}) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store", ...CORS, ...headers } });
const fromInstructions = (r) => send(r.body ?? {}, r.status, r.headers);

// Runs the x402 flow around `produce`. Nothing is charged unless produce succeeds: the payment is verified first,
// the work is done, and only then is it settled.
export async function paidHandler(request, { gate, produce, validate }) {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  const url = new URL(request.url);
  const invalid = validate ? validate(url) : null; // reject bad input before asking for money
  if (invalid) return send({ error: invalid }, 400);
  const h = (n) => request.headers.get(n) ?? undefined;
  const adapter = {
    getHeader: h, getMethod: () => request.method, getPath: () => url.pathname, getUrl: () => request.url,
    getAcceptHeader: () => h("accept") || "", getUserAgent: () => h("user-agent") || "",
    getQueryParams: () => Object.fromEntries(url.searchParams), getQueryParam: (n) => url.searchParams.get(n) ?? undefined,
  };
  const result = await gate.processHTTPRequest({ adapter, path: url.pathname, method: request.method, paymentHeader: h("payment-signature") });
  if (result.type === "payment-error") return fromInstructions(result.response);
  let body;
  try { body = await produce(url); } catch (error) { return send({ error: "Could not produce the result. You were not charged.", detail: String(error.message || error).slice(0, 200) }, 502); }
  if (result.type === "no-payment-required") return send(body, 200);
  const settled = await gate.processSettlement(result.paymentPayload, result.paymentRequirements, result.declaredExtensions);
  if (!settled.success) return fromInstructions(settled.response);
  return send(body, 200, settled.headers);
}
