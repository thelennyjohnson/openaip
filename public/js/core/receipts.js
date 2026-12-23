// Usage receipts signed in the browser with the owner's own key (ECDSA P-256).
const b64 = (buffer) => btoa(String.fromCharCode(...new Uint8Array(buffer)));
const bytes = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
const ALG = { name: "ECDSA", namedCurve: "P-256" };
const SIGN = { name: "ECDSA", hash: "SHA-256" };

export const canonical = (v) => Array.isArray(v) ? `[${v.map(canonical).join(",")}]`
  : v && typeof v === "object" ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonical(v[k])}`).join(",")}}`
  : JSON.stringify(v);

export async function createKey() {
  const pair = await crypto.subtle.generateKey(ALG, true, ["sign", "verify"]);
  return { privateKey: await crypto.subtle.exportKey("jwk", pair.privateKey), publicKey: await crypto.subtle.exportKey("jwk", pair.publicKey) };
}

export async function signReceipt(body, key) {
  const privateKey = await crypto.subtle.importKey("jwk", key.privateKey, ALG, false, ["sign"]);
  const signature = await crypto.subtle.sign(SIGN, privateKey, new TextEncoder().encode(canonical(body)));
  return { body, publicKey: key.publicKey, signature: b64(signature) };
}

// Proves the body was not changed after the holder of publicKey signed it. It does not prove who holds the key.
export async function verifyReceipt(receipt) {
  try {
    const publicKey = await crypto.subtle.importKey("jwk", receipt.publicKey, ALG, false, ["verify"]);
    return await crypto.subtle.verify(SIGN, publicKey, bytes(receipt.signature), new TextEncoder().encode(canonical(receipt.body)));
  } catch { return false; }
}
