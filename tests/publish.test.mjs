import test from "node:test";
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

test("CSP allows the homepage's inline script (rerun scripts/publish.mjs if this fails)", () => {
  const html = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
  const config = readFileSync(new URL("../vercel.json", import.meta.url), "utf8");
  for (const [, code] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))
    assert.ok(config.includes(`sha256-${createHash("sha256").update(code).digest("base64")}`));
});
