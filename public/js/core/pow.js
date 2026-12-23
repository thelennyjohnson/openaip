// Browser side of lib/pow.mjs: finds a number that makes the hash start with `bits` zero bits.
const enc = new TextEncoder();
function zeroBits(bytes) {
  let bits = 0;
  for (const b of bytes) { if (b === 0) { bits += 8; continue; } return bits + Math.clz32(b) - 24; }
  return bits;
}
export async function solve(domain, bits = 16) {
  const t = Date.now(), d = domain.trim().toLowerCase();
  for (let n = 0; ; n++) {
    const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(`${d}|${t}|${n}`)));
    if (zeroBits(hash) >= bits) return { t, n };
    if (n % 2000 === 1999) await new Promise((r) => setTimeout(r)); // let the page breathe
  }
}
