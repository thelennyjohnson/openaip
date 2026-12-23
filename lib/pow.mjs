// Small proof-of-work for the public scanner. The visitor's browser finds a number n so that
// sha256("<domain>|<time>|<n>") starts with enough zero bits. This is a speed bump for bots, not a lock:
// the per-visitor rate limit is the main defence. No third party and no secret is needed, so it works
// the same on Vercel, Netlify and a home server. Set OPENAIP_POW_BITS=0 to turn it off.
import { createHash } from "node:crypto";

export const powBits = () => { const n = Number(process.env.OPENAIP_POW_BITS ?? 16); return Number.isFinite(n) ? Math.max(0, Math.min(24, Math.floor(n))) : 16; };

export function zeroBits(buffer) {
  let bits = 0;
  for (const byte of buffer) {
    if (byte === 0) { bits += 8; continue; }
    return bits + Math.clz32(byte) - 24;
  }
  return bits;
}

export function verifyPow(domain, pow, bits = powBits(), now = Date.now()) {
  if (bits <= 0) return true;
  if (typeof domain !== "string" || !pow || !Number.isInteger(pow.t) || !Number.isInteger(pow.n) || pow.n < 0) return false;
  if (Math.abs(now - pow.t) > 10 * 60_000) return false;
  const digest = createHash("sha256").update(`${domain.trim().toLowerCase()}|${pow.t}|${pow.n}`).digest();
  return zeroBits(digest) >= bits;
}
