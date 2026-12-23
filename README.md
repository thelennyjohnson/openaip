# OpenAIP
Helps a website get ready for AI agents: scan it, publish rights and agent files, and keep signed usage receipts.

## Run
    npm install
    node scripts/dev.mjs      # http://127.0.0.1:8080
    npm test

## Publish
Import the repository into Vercel or Netlify; `vercel.json` / `netlify.toml` are ready.
Set `SITE_URL` (for example `https://your-domain.org`) if you use a custom domain.

## Privacy
Console data stays in your browser. Scans send the domain to `/api/scan`. The assistant sends your messages,
and the page data it reads, to the AI provider you choose.

## Limits
No accounts. Paid pages use x402 (USDC) on your own server; test it on Base Sepolia before using real money. A signed receipt shows the body is unchanged since
signing, not who used the content.

Apache-2.0. The agent runtime in `public/runtime/` has its own LICENSE.txt.
