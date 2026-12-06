# PROJECT.md — handoff for the next session

Live site: https://yana205.github.io/gdh-mobile-research/ (GitHub Pages, branch `main`, root; every push to `main` deploys in about a minute).
Repo: https://github.com/Yana205/gdh-mobile-research

## What the site is

GameDevelopHer's public research site for a 2-week Unity Android game project (brief: 3 levels or endless, 3 mechanics, win + lose states, menu, pop-ups, sound, square board that reflows for portrait and landscape).

1. **Market games, X-rayed** (`index.html`): each hit match/merge game has a glance card (stores, why it works, stats, screenshots, video) and an X-ray: a board stand-in where every player input sends a signal through *input → lookup → action → mechanic → receivers → systems*.
2. **Our proposals** (top of `index.html`): **D Egg Watch (current focus: swipe match-3, egg → chick → bird, 3-level progression, art concepts in progress)**, A Elementals (earlier pick), B Potion Pop (low-risk fallback), C Bloom Bed (art-light). Built from `data/proposals.json`. Egg Watch's full GDD page is `egg-watch.html` ← `data/egg-watch.md`.
3. **Concept Studio** (`studio.html`): edit a proposal into a full game, with a live X-ray preview, brief checklist, uniqueness matrix and steal library; export GDD Markdown, JSON or a share link.
4. **What to steal** (`steal.html` + a tab in every X-ray): concrete ideas to copy, each with a checkable reference (video timestamp, level, screenshot, article).
5. **Report / GDD / Sources** pages render Markdown from `data/`.

## File map

| path | what |
|---|---|
| `index.html`, `assets/js/app.js` | Home: genre filter, glance cards, proposal cards, in-place X-ray detail with tabs (Core loop flow, Rules, Screens, Monetization, What to steal, Sources), deep links `#key`, lightbox |
| `assets/js/xray.js` | Engine (`window.XR`): X-ray diagram, scenes (grid, merge, tray, place, playable grid), hand-coded demos (Match Masters, Travel Town, Elementals, 4 bird variants), player controller |
| `assets/js/shared.js` | `window.GDH`: proposal → card, brief checklist, X-ray validation, steal reference chips, steal inbox (localStorage) |
| `studio.html`, `assets/js/studio.js`, `assets/css/studio.css` | Concept Studio |
| `steal.html`, `assets/js/steal.js` | Steal board |
| `report.html`, `gdd.html`, `egg-watch.html`, `sources.html` | Markdown pages (marked from jsDelivr) and the sources list |
| `assets/css/site.css` | All shared styles, light/dark |
| `data/games.json` | Market games + concept X-rays (schema: `data/SCHEMA.md`) |
| `data/proposals.json` | Proposals A/B/C |
| `data/steal.json` | What-to-steal items (empty until the research pass fills it) |
| `data/report.md`, `data/gdd.md`, `data/egg-watch.md`, `data/sources-extra.md` | Markdown content (`egg-watch.md` is a placeholder until the coordinator adds the definitive GDD) |

## Data files and who fills them

| file | filled by | notes |
|---|---|---|
| `data/games.json` | research passes (glance/details/sources), engine edits (rows/tour) | Built originally by scripts outside the repo; now edit it directly. Run the checks below after edits. |
| `data/proposals.json` | the team, via the Studio's "Submit to repo" | B and C sound lists, levels' win/lose text and art lists were drafted from the 3-concept summary; review them. |
| `data/steal.json` | research pass (YouTube timestamps, level numbers, screenshots) | Every item needs a `ref.verified` value; `unverified` shows in amber. |
| `data/report.md`, `data/gdd.md` | research report and GDD guide | |

## How to

- **Add a market game**: copy a game of the same `scene` in `data/games.json`, follow `data/SCHEMA.md` (valid `fx` per scene, tour keys, counters declared). Fill `glance`, `details`, `sources`.
- **Add a steal item**: append to `items` in `data/steal.json` with an `id` like `rm-07`, `game` = games.json key, `cat`, `steal` (≤90 chars), `why`, `forUs` {A,B,C}, `ref`. It shows up in the game's "What to steal" tab, the glance card count, the Steal board and the Studio library.
- **Edit a proposal**: Studio → edit → "⇪ Submit to repo" (copies the full proposals.json, opens GitHub's editor) or "⬇ JSON". New proposals need a unique `id` and `key`.
- **Add a scene / fx**: implement it in `xray.js` (scene function + `runFx` case + `FX` list), document in `SCHEMA.md`; the Studio's fx dropdowns read `XR.FX` automatically.

## Test commands

```bash
python3 -m json.tool data/games.json > /dev/null && python3 -m json.tool data/proposals.json > /dev/null && python3 -m json.tool data/steal.json > /dev/null
node --check assets/js/xray.js assets/js/app.js assets/js/shared.js assets/js/studio.js assets/js/steal.js
python3 -m http.server 8765   # then open http://localhost:8765/
```

Playwright suites used so far live outside the repo (`/home/claude/tools/test_site_v2.py`, `test_v3.py` in the build session). They open every game, run each walk-through at speed 0.12, check console errors, test 360/375/1280 px overflow, and test the Studio (edit → preview, checklist, MD export, share link round trip, steal inbox). External CDNs (fonts, jsDelivr, ytimg, mzstatic) were blocked in that sandbox and routed to local copies or aborted.

## Open TODOs

- **Egg Watch (focus)**: replace the `data/egg-watch.md` placeholder with the definitive GDD; art concepts; tune the 3-level progression (L1 Hatchery 25 moves / 4 eggs, L2 Meadow 22 / 6, L3 Storm Ridge 20 / 8 incl. 2 Golden Eggs). The site's X-ray is a data-driven stand-in: eggs, chicks and birds are counters plus icon effects, not real tiles. A faithful playable needs a PlayGrid variant (`assets/js/xray.js`, see `VARIANT_DEFS.v2`, which already has 2-hit eggs that hatch) extended with matchable chicks, birds that seek the nearest egg, and the Owl meter.

- Fill `data/steal.json` (research pass). The UI is ready and shows empty states.
- Screenshot URLs from mzstatic could not be checked from the build sandbox; broken ones hide themselves. Check them on the live site.
- Elementals' board is 5×6, so the Studio checklist flags "square board" ✗ for proposal A. Decide: switch to 6×6, or confirm a non-square board is acceptable.
- Proposals B and C: X-ray rows, levels and sound lists were written from the 3-concept summary; the team should review them in the Studio.
- The Elementals card uses the hand-coded demo; its data rows in proposals.json are a simplified mirror for the Studio preview. Keep them in sync if the design changes.
