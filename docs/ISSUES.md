# THAS HER production source

Static source for [thasher.xyz](https://thasher.xyz), deployed to the existing
Cloudflare Pages project `thasher`.

The prior production deployment did not have a connected Git repository. This
directory preserves the fifteen live issues and Pro Shop recovered from the
canonical site on July 29, 2026, plus the `/listening-rooms/` and `/thursday/`
sections.

## Publish

From this directory:

```sh
npx --yes wrangler@latest pages deploy . \
  --project-name thasher \
  --branch main \
  --commit-hash "$(git rev-parse HEAD)" \
  --commit-message "$(git log -1 --pretty=%s)"
```

Every deployment replaces the full Pages asset set. Do not deploy only one
route.

## Deploy notes (2026-09-11)

- `functions/api/ladder.js` is the SLSaaS ladder (KV binding `LADDER`, see
  `wrangler.jsonc`). It was missing from the July recovery deploys, so
  `/api/ladder` 404'd from 2026-07-29 until this restore. Always deploy from
  this directory root so `functions/` ships with the assets.
- The publish command above still applies; `wrangler.jsonc` now sets
  `pages_build_output_dir: "."` so the KV binding syncs on deploy.
- `~/thas-her` is the ORIGINAL checkout (issues 001-015, og-gen.html). It is
  superseded by this directory; the OG-card generator used for 016-018 lives in
  the session scratchpad and is reproducible from `~/thas-her/og-gen.html`.

## Issue 021 — THE LATE LIGHT ISSUE (March 2028)

Second issue sponsored by Office Noun; same rules as 020. Late-light plate (ink
h2, acid shadow, coral em). New cast: the Arizonan, whose Phoenix watch is an
hour early all winter and right from March. The Snowbirds went home and left a
visor. Next month teased: April, rain delay.

- **THE LATE LIGHT**: city (or her own spot, rounded to a tenth of a degree and
  kept in the browser), when work ends, the trip, minutes a game → games before
  sunset (or the end of civil twilight) on the last weekday before the clocks go
  forward and the first one after. Also a chart of the year and the 15th of each
  month. NOAA solar equations; checked against the US Naval Observatory in
  `test/latelight.test.mjs`. No network.
- Change dates come from the browser's own time zone data, never from a rule in
  the code. Congress was still arguing about ending the change when this went
  out. Phoenix and Honolulu get their own answer.
- State in localStorage `thasher-late-light-v1`, shared with `/tools/#latelight`.
- "The hour, on the record" is fact, with sources.

## Issue 020 — THE MIXED DRAW ISSUE (February 2028)

The zine's first sponsored issue. Two-hats plate (deep-teal h2, pink shadow,
coral em). New cast: the Milliner. The Commissioner blew the whistle, once.
Next month teased: March, the hour she loses.

- **THE DRAW**: two lists (2 to 16 names each) → random mixed pairs → knockout
  bracket. The same line in both hats means "came together", and those two are
  never drawn as partners (they can still meet as opponents). Every legal set
  of pairs is equally likely. Byes go by luck. First-match losers are paired
  for a lemonade match. State in localStorage `thasher-draw-v1`, shared with
  `/tools/#draw`. The script is the same in all three pages, and
  `test/draw.test.mjs` checks that and the bracket.
- **Sponsor**: Office Noun has the same owner as the zine, so every credit says
  so: under the masthead, on the ad, on the tool and on the printed card. Links
  use `rel="sponsored"`. The ad sits on its own paper and starts with the word
  Advertisement. No coin talk. Whether money changed hands isn't stated.
- "The hat, on the record" is fact, with sources. The rest of the league isn't.

## Issue 019 — THE ROUND ROBIN ISSUE (shipped 2026-09-22)

January 2028, after the almanac. Clipboard plate (pink h2, ink shadow,
deep-teal em). THE ROTATION: names (4–24), courts (1–4), rounds (4–12) →
doubles round-robin schedule. 40 seeded greedy passes × 160 shuffles per
round, cost = 10 per repeat partner + 2 per repeat opponent; fewest-byes sit
first. Scores per court, standings by wins then point differential, printable
plate. State in localStorage `thasher-rotation-v1` (shared with /tools/).
Eight names on two courts for seven rounds finds a perfect schedule.
New cast: the Commissioner. Next month teased: the mixed doubles draw.

Also 2026-09-22: every page now has `[hidden]{ display:none !important; }`.
Before this, `.btn{display:inline-block}` beat the hidden attribute, so the
SLSaaS "Disconnect" button and the download links showed on every issue.

iCloud gotcha: 23 files in this folder (and 4 in .git) went "dataless" even
though the folder is .nosync and not in an iCloud zone (`brctl` says "Client
zone not found"). Reads hang forever, which hangs git. Fix: `find . -flags
+dataless`, then `rm` each and `git show HEAD:path > path`.

## The almanac trilogy (issues 016-018, shipped 2026-09-11)

Daylight riso returns after the 80s party trilogy. Body on paper stock, one
plate per issue, one instrument per issue, all three added to `/tools/`.

- **016 THE MORNING ISSUE** (Oct 2027) — marine-layer plate (deep-teal h2,
  teal shadow). THE PLAY WINDOW: open-meteo hourly (temp/wind/gusts/cloud/
  rain/is_day + sunrise/sunset) for Hollyglen → canvas strip of 6 AM-8 PM
  scored 0-100 for dinkability, best two-hour window circled, "the lift"
  detected from cloud cover. Today/Tomorrow + runs-cold/mild/hot chips.
- **017 THE FIELD NOTES ISSUE** (Nov 2027) — noon plate (ink h2, acid shadow).
  THE LIFE LIST: twelve species of the Tuesday league (common → vagrant) with
  field marks and calls; "Log a sighting" keeps counts + first-seen dates in
  localStorage `thasher-lifelist-v1`; "Print the plate" renders a 630x840
  checklist canvas, downloadable.
- **018 THE GOLDEN HOUR ISSUE** (Dec 2027) — golden plate (coral h2,
  deep-teal shadow). THE SUNDIAL: NOAA solar position for 33.9164N 118.3526W
  with LA wall-clock → UTC via Intl (DST-safe); overhead court on a compass
  ring, net shadow = 3 ft ÷ tan(alt) to scale, orientation chips (N-S / E-W /
  NE-SW), rules which end squints (alt < 35°, within 70° of facing) and scans
  the day for the treaty window. No network.

Ritual per issue is unchanged: front page is current, archive to
`/issue-NNN/` with the back-issue banner + own canonical, regen `og.png`,
link back-issues in the footer, add the tool to `/tools/`, bump `sitemap.xml`.

## Current additions

- `/thursday/` — ten public Spotify playlists with original covers, measurable
  per-playlist outbound routes, and a flagship growth focus on **Lights Left
  On**.
- `/listening-rooms/` — four Spotify rooms, four Pinterest board structures,
  and the THAS HER Recommends equipment table.
- `/issue-015/` — repairs the archive target that previously returned 404 by
  preserving the Prom Issue front page at its numbered route.
- The front page and Issue 015 footer both link to Listening Rooms.

The directory intentionally persists as the deployed-source copy of the site.
It contains no build dependencies or generated `node_modules`.
