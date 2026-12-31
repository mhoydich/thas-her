# THAS HER

The ladies pickleball monthly. El Segundo, CA. Twenty-one issues so far.
**LIVE at https://thasher.xyz** (Cloudflare Pages project `thasher`,
DNS at Namecheap — see Deploy notes).

`public/` is the live site. Notes on issues 016 to 021 are in `docs/ISSUES.md`.

## Put a change live

1. Change the page. For a new issue, also add its line to `discovery.json`.
2. `npm run discovery` writes the titles, JSON-LD, sitemap, robots.txt and
   llms.txt from `discovery.json`. `npm test` checks them. Neither needs
   anything installed.
3. Merge to `main` here.
4. In mhoydich/pointcast, set `commit` in `sister-sites/thasher.json` to the
   full hash of that commit and merge. GitHub tries it at a test address,
   compares every file, and then does the same at thasher.xyz.
   (pointcast `sister-sites/README.md` has the whole story.)

A riso-print zine with **SLSaaS™ — Self Level Setting as a Service**:
connect a Tezos wallet, slide to the level she is this week, sign the
attestation, and it files to THE LADDER — the global roster. DUPR is a
number somebody's algorithm gives you; this is a number she gives herself.

## Layout

- `public/tools/` — THE PRO SHOP: the permanent collection. All seven
  interactives from the run on one page (trainer, planner, metronome, judge,
  vows, scout desk, ladder-read-live), each linking back to its source issue.
  New issues' tools should be added here when they ship.
- `public/index.html` — the CURRENT issue. Nine shipped, each with its own
  interactive and a one-ink "plate swap" (h2 shadow + accents):
  - 001 THE KITCHEN IS HERS (coral) — the SLSaaS desk itself
  - 002 THE THIRD SHOT (rose) — field guide to bangers
  - 003 HANDS (deep) — THE FIREFIGHT TRAINER (canvas reflex game; rally →
    suggested level → files into the SLSaaS slider; record in
    localStorage `thasher-firefight-best`; rAF-driven, freezes in hidden tabs)
  - 004 THE MIDDLE (acid) — THE STACK PLANNER (canvas; both partners'
    handedness → forehands-in-the-middle formation, redraw on toggle)
  - 005 SOFT (ink) — THE KITCHEN METRONOME (WebAudio dink-tempo trainer;
    lookahead scheduler; presets 52/64/84/104; stops itself on tab-hide)
  - 006 YEAR-END DOUBLE (coral, full circle) — THE LADDER: YEAR IN REVIEW
    reads live /api/ladder → canvas histogram + roster + stats, with a
    "0 SIGNATURES — be Nº 1" empty state
  - 007 THE SERVE (sunrise: acid h2 over coral) — THE SERVE JUDGE (two-tap
    depth meter; deep +2, short +1, net/long ends the hold;
    `thasher-serve-best`)
  - 008 THE PARTNER ISSUE (rose) — THE DOUBLES VOWS (ceremony generator)
  - 009 TOURNAMENT SEASON (deep) — THE SCOUT DESK (species + venue + wind +
    paddle → match-plan card; built on the 002 field guide). Opened /tools/.
  - 010-012 THE ODE TO VOGUE trilogy: Anton masthead stays, everything else
    sets in Bodoni Moda for the quarter. 010 THE STYLE ISSUE (couture plate)
    — THE COVER SHOOT, a downloadable canvas cover generator; 011
    73 QUESTIONS (interview plate) — the walking interview → profile card;
    012 THE NET GALA (gala plate, acid-as-gold) — the red carpet critic,
    rated in pickleballs out of five.
  - 013-015 THE 80s PARTY trilogy ("the zine plugged in"): dark grounds,
    VHS scanlines (cheap ::after gradient, no blend modes), neon-glow
    headlines. 013 SIDE A (neon plate) — THE MIXTAPE DECK, a 3-track
    WebAudio step-sequencer; 014 THE ARCADE ISSUE (CRT plate) — PADDLE
    QUEST, breakout with `thasher-arcade-best`; 015 THE PROM ISSUE (laser
    plate) — THE YEARBOOK PORTRAIT, downloadable laser-grid photo day.
    The party closes in 015; the next issue returns to daylight riso.
- `public/issue-00N/` — back issues; each gets a back-issue banner, its own
  canonical/og:url, and a footer link from the current issue

Testing the canvas/audio interactives headless: the preview pane's screenshot
wedges intermittently — verify by driving the DOM and pixel-sampling
`canvas.getContext('2d').getImageData(...)` instead of screenshotting.
- `public/404.html`, `public/og.png` (card for the current issue)
- `functions/api/ladder.js` — Pages Function: GET roster / POST attestation
  (KV-backed, validated, IP rate-limited 1/min, capped at 500 entries)
- `wrangler.jsonc` — Pages config + `LADDER` KV binding (id 935dfca2…)
- `og-gen.html` — canvas generator for `og.png` (not deployed; edit the
  issue line/tag, cp into public/, open it, export the canvas, rm the copy)

## Publishing a new issue

1. `cp public/index.html public/issue-NNN/index.html`, then stamp the copy:
   back-issue banner strip after `</header>`, canonical + og:url → `/issue-NNN/`.
   Then give it a line in `discovery.json` (name, title, what it says, its tool, the day it went out)
   and run `npm run discovery`, which writes its title, description and JSON-LD.
2. Rewrite `public/index.html` with the new issue. Keep the reader services
   (SLSaaS desk + ladder script, wind report) — they carry across issues.
   Swap one plate ink per issue (Nº 002 put the rose plate on h2/pull/stamps).
3. Update og-gen.html issue line, regenerate og.png.
4. Add the back-issue link to the new footer. Deploy.

## Run locally

```sh
npx wrangler pages dev --port 5186 --kv LADDER
# or: preview server "thas-her" in ~/.claude/launch.json
```

The `--kv LADDER` flag matters: `wrangler pages dev --cwd` does not pick up
the KV binding from wrangler.jsonc (local KV is a separate throwaway store).
Beacon SDK + Anton load from CDN, so it needs network (and a real http://
origin — file:// won't pair with wallets).

## Deploy

```sh
npx wrangler pages deploy --branch=main --commit-dirty=true
```

Deploys `public/` + the Functions bundle + the KV binding. Domain notes:
thasher.xyz is registered at Namecheap, NOT a Cloudflare zone. DNS is a
literal `CNAME @ -> thasher.pages.dev` (+ same for www) in Namecheap
Advanced DNS — Namecheap ALIAS won't work: Cloudflare's Pages ownership
check needs a visible CNAME and ALIAS flattens it away.

## Stack

- One HTML file. Anton (Google Fonts) + Georgia + system mono.
- Palette lifted from the Issue 001 cover art: court teal `#5F9EAE`, deep
  teal ink `#33646F`, acid yellow `#DCCE52`, coral `#D94F38`, cream
  `#F2E8D0`, floral pink `#D96A8A`, key black `#1C1B17`.
- Riso grain = tiled 280px feTurbulence data-URI on `body::before`.
  **Do not** swap it back to a full-viewport live SVG filter or a
  `mix-blend-mode` overlay — both wedge the compositor on long pages.
- Single theme on purpose: it's a print object; riso has no dark mode.

## SLSaaS v0.2

- `@airgap/beacon-sdk@4.5.1` browser bundle from jsdelivr, global `beacon`.
  Beacon v4: network goes on the `DAppClient` constructor
  (`{ type: NetworkType.MAINNET }`), featured wallets kukai/temple/umami.
- Signing uses `requestSignPayload` (never `wallet.sign()`) with a
  Micheline-packed string: `05` `01` + 4-byte big-endian length + utf8 hex of
  `Tezos Signed Message: thasher.press <ISO-8601> I set her level: <L.LL>. THAS HER.`
- Signed attestations (address, level, date, message, signature, publicKey)
  POST to `/api/ladder` → THE LADDER, the global roster (KV). A local copy
  also persists in localStorage (`thasher-slsaas-v1`) and renders as HER
  RATING CARD. Signature-only — no gas, no contract calls. The API validates
  shape, not signatures — attestations remain client-verifiable against the
  stored publicKey.
- Also live: THE WIND REPORT (open-meteo, Hollyglen coords, lob verdicts)
  and the DEAR THAS HER advice desk.

## v0.3 ladder (not built)

- Verify signatures server-side (needs blake2b + ed25519/secp256k1 —
  tz1 works with WebCrypto Ed25519; tz2 needs a lib) or move the roster
  on-chain (simple map contract or FA2 metadata; `~/tez-experiments` has
  compile/deploy patterns, LIGO 1.15.6, Shadownet for rehearsal).
- `/verify` page that checks a pasted attestation against the signer's key.
