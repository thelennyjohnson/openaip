// Local server: public/ plus /api/scan, /api/mcp and the chat relay. Run: node scripts/dev.mjs
import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { scanHandler, mcpHandler } from "../lib/handlers.mjs";
import { bundleHandler } from "../lib/bundle.mjs";
import { chatHandler } from "../lib/chat.mjs";
import { makeTrackHandler, makeStatsHandler, makeChatLogHandler } from "../lib/site.mjs";
const track = makeTrackHandler(), stats = makeStatsHandler(), chatlog = makeChatLogHandler();

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../public");
const { headers: rules } = JSON.parse(await readFile(path.join(root, "../vercel.json"), "utf8"));
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain" };

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
    const handler = { "/api/scan": scanHandler, "/api/mcp": mcpHandler, "/api/v1/chat/completions": chatHandler, "/api/v1/models": chatHandler, "/api/bundle": bundleHandler, "/api/track": track, "/api/stats": stats, "/api/chatlog": chatlog }[url.pathname];
    if (handler) {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const response = await handler(new Request(url, { method: req.method, headers: req.headers, body: chunks.length ? Buffer.concat(chunks) : undefined }));
      res.writeHead(response.status, Object.fromEntries(response.headers));
      return res.end(await response.text());
    }
    const file = path.join(root, decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname));
    if (!file.startsWith(root + path.sep)) throw new Error("outside");
    const body = await readFile(file);
    const extra = rules.filter((r) => new RegExp(`^${r.source}$`).test(url.pathname)).flatMap((r) => r.headers.map((h) => [h.key.toLowerCase(), h.value]));
    res.writeHead(200, { "content-type": types[path.extname(file)] || "application/octet-stream", ...Object.fromEntries(extra) });
    res.end(body);
  } catch {
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("Not found");
  }
}).listen(process.env.PORT || 8080, "127.0.0.1", () => console.log(`http://127.0.0.1:${process.env.PORT || 8080}`));
