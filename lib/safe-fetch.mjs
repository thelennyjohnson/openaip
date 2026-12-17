// Fetches public web pages for the scanner without letting a visitor reach private networks.
import http from "node:http";
import https from "node:https";
import dns from "node:dns";
import net from "node:net";
import zlib from "node:zlib";

const blocked = new net.BlockList();
for (const [a, p] of [["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16],
  ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.88.99.0", 24], ["192.168.0.0", 16],
  ["198.18.0.0", 15], ["198.51.100.0", 24], ["203.0.113.0", 24], ["224.0.0.0", 4], ["240.0.0.0", 4]]) blocked.addSubnet(a, p, "ipv4");
// IPv6 is allowlisted to global unicast, minus the ranges that embed or tunnel IPv4.
const global6 = new net.BlockList();
global6.addSubnet("2000::", 3, "ipv6");
for (const [a, p] of [["2001::", 23], ["2001:db8::", 32], ["2002::", 16], ["3fff::", 20]]) blocked.addSubnet(a, p, "ipv6");

export function isPublicAddress(ip) {
  const family = net.isIP(ip);
  if (family === 4) return !blocked.check(ip, "ipv4");
  if (family === 6) return global6.check(ip, "ipv6") && !blocked.check(ip, "ipv6");
  return false;
}

// Checked at connect time, so a DNS answer cannot change between the check and the request.
function guardedLookup(hostname, options, callback) {
  dns.lookup(hostname, { all: true }, (error, addresses) => {
    if (error) return callback(error);
    if (!addresses.length || addresses.some((a) => !isPublicAddress(a.address))) {
      return callback(new Error("That address is not on the public internet."));
    }
    if (options.all) return callback(null, addresses);
    callback(null, addresses[0].address, addresses[0].family);
  });
}

export function checkUrl(value) {
  const url = new URL(value);
  if (!["http:", "https:"].includes(url.protocol)) throw new Error("Only http and https addresses can be scanned.");
  if (url.username || url.password) throw new Error("Remove the username or password from the address.");
  if (url.port) throw new Error("Only the standard web ports can be scanned.");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (net.isIP(host) && !isPublicAddress(host)) throw new Error("That address is not on the public internet.");
  if (!net.isIP(host) && (!host.includes(".") || /\.(local|localhost|internal|home\.arpa)\.?$/i.test(host))) {
    throw new Error("Enter a public domain, such as example.com.");
  }
  return url;
}

function once(url, { timeoutMs, maxBytes }) {
  return new Promise((resolve, reject) => {
    const client = url.protocol === "https:" ? https : http;
    const request = client.get(url, {
      lookup: guardedLookup,
      headers: { "user-agent": "OpenAIP-Scanner/0.1 (site owner requested scan)", accept: "text/html,application/xml,application/json,text/plain;q=0.9,*/*;q=0.5", "accept-encoding": "gzip, br" },
    }, (response) => {
      const encoding = response.headers["content-encoding"];
      let stream = response;
      if (encoding === "gzip") stream = response.pipe(zlib.createGunzip());
      else if (encoding === "br") stream = response.pipe(zlib.createBrotliDecompress());
      const chunks = [];
      let size = 0;
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        resolve({ status: response.statusCode, headers: response.headers, body: Buffer.concat(chunks).toString("utf8"), url: url.href });
        request.destroy();
      };
      stream.on("data", (chunk) => {
        chunks.push(chunk.subarray(0, maxBytes - size));
        size += chunk.length;
        if (size >= maxBytes) finish();
      });
      stream.on("end", finish);
      stream.on("error", reject);
    });
    const timer = setTimeout(() => request.destroy(new Error("The site took too long to answer.")), timeoutMs);
    request.on("error", (error) => { clearTimeout(timer); reject(error); });
  });
}

export async function safeFetch(value, { timeoutMs = 6000, maxBytes = 1_000_000, maxRedirects = 4 } = {}) {
  let url = checkUrl(value);
  for (let hop = 0; hop <= maxRedirects; hop += 1) {
    const response = await once(url, { timeoutMs, maxBytes });
    if (response.status >= 300 && response.status < 400 && response.headers.location) {
      url = checkUrl(new URL(response.headers.location, url).href);
      continue;
    }
    return response;
  }
  throw new Error("The site redirected too many times.");
}
