> **REMINDER (owner to do): add the GitHub link.** Set `REPO` in `scripts/home.py` to the public repository address, then run `python3 scripts/home.py && node scripts/publish.mjs`. Until then the "View on GitHub" button does nothing.

# Open AIP: handoff (16 December 2026)

## Update 17 Dec (later): sector selector and gradient accents
- "Built for everyone" is now a one-row tab strip (Creators, Researchers, Businesses, Publishers), labels only. Panels are stacked in one grid cell so the section height never changes. Image left, text right; 20 s autoplay loop with hold-to-pause kept; arrow keys work.
- Gradient system: `--grad` and per-sector pairs (creators blue-violet, researchers blue-cyan, businesses blue-green, publishers indigo-rose). Used on: tab progress line, tick circles, a gradient jigsaw piece behind each illustration, soft washes in #who, step numbers in #how, and the top-right deco piece in light sections (`assets/deco-piece-grad.svg`). Buttons, nav and hero stay solid blue.
- Source: scripts/home.py only (CSS block starting "Who it's for", JS near `js +=`, `seg()`/`blob()`).


Read this first. Then `docs/BRIEF.md` (the owner's full product and design brief).

## Update 17 Dec: design round and new direction applied to the homepage (overrides older notes)
- Self-hosted first; OpenAIP Hosted (links and rules only) is "coming soon". No accounts, no reward pools, no token.
- Homepage: jigsaw logo, headline "Find your place in the new web", "Install OpenAIP" + "Dashboard", install window,
  "Your server. Your keys. Your money.", example wallet card, doodle icons and faint section doodles.
- NOT BUILT, labelled "coming" on the page: payments/toll, visitor chat with the owner's key, one-step installer,
  public repository (set REPO in scripts/home.py), hosted option.
- Next build: installable package (runtime + chat in other people's sites), test-money toll, two-site demo.
  Visitors and agents need no AI key; "paste your own key" sits under Advanced for judges. Check the runtime
  supports model calls through the owner's server. Hero art placeholder: see docs/DOODLE_PROMPTS.md.
- Mozilla Letter of Intent closes 18 December, 08:59 West Africa Time. The owner writes it.

## Update: homepage built and restyled (owner feedback, overrides docs/BRIEF.md where they differ)
- Name "OpenAIP" (one word). Headline "Are you AI ready?". Chainlink-inspired: bright blue #0847F7, deep navy #06102B,
  high contrast, hexagons, dark bands. Do not copy Chainlink's logo or artwork.
- Sticky nav with no divider; "Log in" only. The hero "Sign Up" button flies into the nav on scroll.
- Source: scripts/home.py generates public/index.html and public/css/site.css. Edit the script, not the outputs.
  `python3 scripts/home.py` then `python3 scripts/preview.py preview.html`.
- Chunk 1 is done except: console.html (Sign Up / Log in) does not exist, and accounts/login are not designed.
  The product so far has no accounts (data stays in the browser), so decide what Log in means before building it.
- Chunk 2 (doodles) is done. Chunks 3 and 4 are done; next is Chunk 5.

## Status after Chunk 3
Run `npm install && node scripts/dev.mjs`, open http://127.0.0.1:8080/console.html. Tested in Chromium with a
stubbed scan result: scan, resources, rights, ZIP (10 files), demo log, receipt sign/verify, pledge, reload, 390px width.
/api/scan worked once against github.com; /api/mcp answered tools/list (not yet tried with an MCP client).
Not tested: ownership verification on a real site, backup restore, real access logs.
"Log in" opens the console; there are no accounts. Generated site networks have no chat UI of their own.

## Status after Chunk 4
Agent network on console.html: public/openaip.hocon (openaip_guide + rights_advisor), site-actions.js, site.js.
Rebuild with the command at the top of the .hocon; never edit generated JSON. Tested: network builds with no warnings; in
Chromium with a dummy key and SCRIPTED model replies, a message called get_site_state and showed the reply.
Not tested: a real model, the other four actions through chat, the sign-receipt confirmation dialog, rights_advisor
delegation, peer sites loading this network. Demo-store shopping actions were not built.

## Status after Chunk 5 (16 Dec): config done, NOT deployed
scripts/publish.mjs writes vercel.json, netlify.toml, robots.txt and, with a site URL, license.xml, sitemap.xml and
homepage JSON-LD. dev.mjs applies the same headers. 6 tests pass. In Chromium with the CSP on: homepage button docks,
chat calls a tool and replies (SCRIPTED model, dummy key). Left: deploy, check headers on the real host, scan 3 real
sites, spec section 6 checks, confirm our default rights (AI training: no; credit: OpenAIP).

**URGENT, Mozilla:** Letter of Intent closes 17 Dec 2026 23:59 Pacific (18 Dec 08:59 WAT). Individuals only.
RFP read: its AI policy says answers must be the applicant's own work.

## Homepage update (owner request)
"Built for everyone" is now four tabs: 60 s each, loops, hold to pause, image side alternates. Edit scripts/home.py, then
run it and `node scripts/publish.mjs` (the CSP hash changes with the inline script).

## Goal: one service, two applications
Loop: register site -> make agent-ready -> set rights -> agent uses work -> signed receipt -> creator rewarded.
- **Hackathon** (Cognizant Open Agentic Web Challenge): deadline **11 January 2027, 16:00 UTC**, submitted on Devpost.
- **Mozilla Foundation Fellowship**, focus "Business models for a post-agentic web". RFP:
  https://assets.mofoprod.net/network/documents/PUBLIC_2027_2028_Fellowship_RFP-3.pdf
  Read 16 Dec; see the urgent note above.

## Decisions already made
Built from scratch; host on Vercel or Netlify; demo journey = register and scan a site; plain HTML/CSS/ES modules
(no framework); official Apache-2.0 browser runtime, unchanged; data stays in the visitor's browser.

## Done (4 unit tests pass: `npm install && npm test`)
| File | What it does |
|---|---|
| lib/safe-fetch.mjs | Public-web-only fetch (blocks private addresses, checks redirects) |
| lib/scan.mjs, public/js/core/score.js | Scan and readiness score out of 100 |
| public/js/core/generate.js | RSL, JSON-LD, feed, manifest, two-agent network, ownership token, install notes |
| public/js/core/traffic.js | Classifies AI crawlers and referrals from an access log, in the browser |
| public/js/core/receipts.js | Signs and verifies usage receipts (ECDSA P-256) |
| public/js/core/zip.js | ZIP export |
| lib/handlers.mjs, api/, netlify/functions/ | /api/scan and a small /api/mcp server (scan_site tool) |
| public/runtime/, public/assets/fonts/ | Agent runtime and Inter font |

**Not yet done or checked:** only the homepage exists. No live site has been
scanned. /api/mcp has not been tried with an MCP client. ZIP output is untested. Generated networks have not been
validated by the runtime's parser. Nothing is deployed.

## To do, in chunks
Do one chunk per session. After each: run `npm test`, tick the box, note anything changed, save a zip or commit.

### [x] Chunk 1: design system and homepage
- public/css/site.css: #155E75 #123B50 #318BA5 #DCEFF4 #F3F9FB #FFFFFF #172B36 #637783 #E5EDF0; Inter from assets/fonts.
- public/index.html: the 8 sections in docs/BRIEF.md, with its exact headlines and CTAs. Responsive, accessible.
- Links: register -> console.html; creator/researcher/business/publisher CTAs -> console.html?type=...
- Done when: looks right at 390px and 1440px, no dead links.

### [x] Chunk 2 (done; edit scripts/doodles.py, then run it): doodle illustrations
- Hand-drawn blue line SVGs in public/assets/illustrations/: hero, creators, researchers, businesses, publishers,
  how-it-works x3, value flow. One stroke style, transparent. Optional PNG export. Can also come from an image tool.

### [x] Chunk 3 (done): console and registration flow
- public/console.html + public/js/console.js: domain -> POST /api/scan -> score and missing items -> resources
  (editable) -> rights -> preview files -> download ZIP (core/zip.js) -> verify ownership (rescan, compare claimToken).
- Tabs: overview, resources and feeds, manifest, rights, activity (log upload, SAMPLE_LOG clearly labelled demo),
  receipts, rewards (pledge ledger only; say no payments are connected).
- localStorage, with export and delete. Loading, error and empty states.
- scripts/dev.mjs: local server for public/ plus /api/*.

### [x] Chunk 4 (done): our own agent network (hackathon requirement, do not skip)
Follow reference/agentify-website/SKILL.md, using its templates.
- public/openaip.hocon: front agent `openaip_guide`, specialist `rights_advisor`.
- public/site-actions.js: scan_site, get_report, get_file (read); set_rights (write); sign_receipt (irreversible).
- Optional, for the fellowship story: search_demo_stores and place_demo_order (irreversible), labelled demo.
- public/site.js, agent-manifest.json, links.json, assistant section on console.html.
- Build: `node reference/agentify-website/scripts/build_network.mjs public/openaip.hocon --manifest public/agent-manifest.json`
- Done when: the chat loads, asks for a key (Otari default) and calls a website_* tool. Needs a real key to confirm.

### [ ] Chunk 5: publish
- vercel.json and netlify.toml: publish public/, CORS on manifest, network, links and .well-known files;
  headers from reference/agentify-website/references/bundle_and_hosting.md; restrictive CSP (BYOK needs https: in connect-src).
- Our own robots.txt, sitemap.xml, license.xml, JSON-LD. README.
- Deploy, scan 3 real sites, fix what breaks, check the public URL against spec section 6.

### [ ] Chunk 6: submissions
- Devpost: public URL, description, screenshots, video under 2 minutes, public on YouTube. **The owner must do the
  explaining (not AI voice).** No third-party trademarks or unlicensed music in the video.
- If Otari is used: account email, plus one problem faced and a suggested improvement.
- Fellowship: read the RFP, then draft around the loop above (who gets paid, by whom, and why).

## Honesty rules (from the brief)
Label demo data. Claim only what works: RSL export, Schema.org, sitemap/feed detection, MCP scan tool (after testing).
WebMCP and x402 are **planned**, not supported. A signed receipt shows the body was unchanged since signing, not who
used the content, and no money moves. User-agent strings can be spoofed.

## Prompt for the next AI
> Read HANDOFF.md and docs/BRIEF.md. Do only Chunk N. Do not edit public/runtime/. Run npm test, update HANDOFF.md,
> and give me the changed project as a zip.

## Sources
- Spec copy: reference/worldwide_agentic_web_mvp_spec.md, from https://github.com/cognizant-ai-labs/agentic-web (commit 329ed5c, Apache-2.0)
- Hackathon page: https://worldwideagenticweb.org/
- RSL 1.0: https://rslstandard.org/rsl

Doodle prompts for the owner to regenerate the art: docs/DOODLE_PROMPTS.md (PNGs override the SVGs).

## TODO: owner's design round (17 Dec), not built yet
1. Logo and motif: two hand-drawn jigsaw pieces joining, replacing the hexagon.
2. Hero: headline "Find your place in the new web". Website, store and research joined to an AI agent as puzzle pieces.
   Placeholder art for now, plus an image prompt for ChatGPT.
3. examplestore.com card: wallet balance ($168) after signed receipts; AI caller visits about 21,000 (not a round number);
   "agent visited" row of small rounded icons (ChatGPT, Claude, Manus, DeepSeek, Grok, +6). Label the card as an example.
   Use official logo files per each brand's rules, or neutral initials until then.
4. "Learn more" button under the card, opening sign-up.
5. Sign-up window. Identity method still under discussion (see below).
6. Hand-drawn icons: open source, user controlled, interoperable, "No middleman" (renamed from "no mandatory intermediate"),
   sign-up, buttons, corners of "The next internet is being built for agents".
7. That section's buttons: "Get started" and "View on GitHub".
8. No blank section backgrounds, including the console and "open internet should be fair" sections: faint puzzle pieces,
   globe, magnifying glass and similar doodles.
9. Copy: "Your webmaster console for AI discovery. Register your site, see what agents do, set your rights,
   keep a record of use, and get compensated." Payments are not built, so mark compensation as coming.
10. Positioning: an intellectual property layer for the new internet, so you get credited for your work.

Under discussion: email sign-up vs open protocol. Proposal: prove ownership with your domain (a file on your site);
passkey for people without one; email optional, for alerts only.

## Update 17 Dec (second design round)
- Smaller headline; hero is one screen tall. Smoother Install button pick-up (transform only).
- "Who it's for": image on the left, professions stacked on the right, click to switch, 20s auto-advance.
- How it works: one row of three cards. Floating motifs (assets/float-*.svg) on dark and blue sections.
- Console demo: ultrapcmax.com, labelled "Demo", with bar and donut charts. All figures are made up.
- New flat icons (assets/flat-*.svg). All of this is generated by scripts/home.py: edit that, then run it and scripts/publish.mjs.
