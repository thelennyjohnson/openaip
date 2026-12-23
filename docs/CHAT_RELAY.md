# Chat relay (owner-paid chat)

Lets visitors chat on your site with no key. Your AI key stays on your server. Visitors who prefer can still use their own key.
Code: `lib/chat.mjs`. Routes: `/api/v1/chat/completions` and `/api/v1/models` (Vercel: `api/v1/...`, Netlify: `netlify/functions/chat.mjs`, local: `scripts/dev.mjs`).

## Set up
1. In your Vercel or Netlify project settings, add environment variables, then redeploy:
   - `OPENAIP_API_KEY` (required): your provider key. Set a spending cap on the key at the provider as well.
   - `OPENAIP_MODEL` (required, or use `OPENAIP_MODELS`): the model to use, for example the one your provider calls its small fast model.
   - `OPENAIP_UPSTREAM` (optional): provider base URL. Default `https://api.openai.com/v1`. Any OpenAI-compatible provider works.
   - `OPENAIP_ORIGINS` (optional): origins allowed to call it. Default: your own site.
   - `OPENAIP_MAX_TOKENS` (default 800), `OPENAIP_TOKEN_FIELD` (`max_tokens`, or `max_completion_tokens` for some newer OpenAI models), `OPENAIP_HOURLY` (30 per visitor IP), `OPENAIP_DAILY` (500 per server instance).
2. In `public/agent-manifest.json` set:
   `"llm_router": {"base_url": "https://YOUR-SITE/api/v1", "publisher_funded": true, "mock": false, "byok_router": "https://api.otari.ai/api/v1"}`
   then rebuild with the command at the top of `public/openaip.hocon`. `byok_router` must differ from `base_url`.
3. Open the site with no saved key. Chat should answer. Your provider's dashboard should show the calls.

## What the relay does and does not do
- Does: adds your key server-side, ignores any key from the browser, forces your model, sets the reply cap, limits requests per visitor and per day, answers CORS preflight, returns short plain-text errors the chat shows as written, never returns the key or provider error text.
- Does not: remember conversations, log messages, or share limits across server instances (limits reset on restart or per instance). Treat the provider-side spending cap as the real safeguard.

## Tested
- `npm test` (tests/chat.test.mjs): key handling, origin, model, size, limits, preflight, model override.
- `node tests/relay-e2e.cjs` (needs Playwright): real browser through the real relay to a LOCAL mock provider. The runtime sent no key, the relay added the owner's, a tool call and the reply worked.
- NOT tested: a real provider, a deployed Vercel/Netlify function (streaming through the platform), the `/api/v1/models` route on a platform.
