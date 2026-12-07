# PROJECT.md — handoff for the next session

Live site: https://yana205.github.io/gdh-mobile-research/ (GitHub Pages, branch `main`, root; every push to `main` deploys in about a minute).
Repo: https://github.com/Yana205/gdh-mobile-research

## What the site is

GameDevelopHer's public site for a 2-week Unity Android game project (brief: 3 levels or endless, 3 mechanics, win + lose states, menu, pop-ups, sound, square board that reflows for portrait and landscape). **We chose Egg Watch** (swipe match-3: birds are the tiles, eggs are fixed blockers that crack on the 1st adjacent match and hatch on the 2nd). The site has two halves, mirrored in the shared top navigation (`assets/js/nav.js`):

| Nav group | Page | What |
|---|---|---|
| **Our game · Egg Watch** | `egg-watch.html` | Proposal hub: renders `data/egg-watch.md` with an auto table of contents (anchors = slugified `##` headings, e.g. `#level-1-deconstructed`, was `#wireframes-and-art`), big ▶ Play button |
| | `play/egg-watch/` | Playable prototype (owned by the coordinator; see the section below) |
| | `egg-watch.html#level-1-deconstructed` · `#tdd-technical-design` | Level 1 deconstructed (layout, UI, touch flow, animation library) and the TDD |
| | `studio.html` | Concept Studio: edit Egg Watch's structured design (`data/proposals.json`), live X-ray preview, brief checklist, steal library, GDD/JSON/share-link export |
| **Market research** | `index.html` | Egg Watch banner on top, then 15 hit games: glance cards + X-ray detail (tabs: Core loop flow, Rules, Screens, Monetization, What to steal, Sources) |
| | `steal.html` | What to steal: 199 ideas with checkable references, filters (category, game, "useful for Egg Watch") |
| | `report.html` | Research report (`data/report.md`) |
| | `gdd.html` | Match-3 GDD template (`data/gdd.md`) |
| | `sources.html` | Every source from games.json, the report and the GDD guide |

**Removed on Dec 7** (decision: "we chose the GDD game"): proposals A Elementals, B Potion Pop, C Bloom Bed, the "Our merge game" and "Our concepts" groups (b1–b4 idea cards, v1–v4 playable bird variants incl. Rising Flock) and their engine code (Elementals demo, PlayGrid, bird variants). **There is no archive page: git history is the archive** (last commit with them: `ce9e10c`).

## File map

| path | what |
|---|---|
| `assets/js/nav.js` | The one shared top navigation (edit the `NAV` list) + colour-theme toggle; injected on every page except `play/` |
| `index.html`, `assets/js/app.js` | Home: Egg Watch banner (from `data/proposals.json`), genre filter, glance cards, X-ray detail, deep links `#key`, lightbox |
| `assets/js/xray.js` | Engine (`window.XR`): X-ray diagram, scenes (grid, merge, tray, place), hand-coded demos (Match Masters, Travel Town), player controller |
| `assets/js/shared.js` | `window.GDH`: proposal → game, brief checklist, X-ray validation, steal reference chips, steal inbox (localStorage) |
| `studio.html`, `assets/js/studio.js`, `assets/css/studio.css` | Concept Studio |
| `steal.html`, `assets/js/steal.js` | Steal board |
| `egg-watch.html`, `report.html`, `gdd.html`, `sources.html` | Markdown pages (marked from jsDelivr) and the sources list |
| `assets/css/site.css` | Shared styles, light/dark, nav, banner, hub |
| `data/games.json` | 15 market games (schema: `data/SCHEMA.md`) |
| `data/proposals.json` | Our game: one proposal, D · Egg Watch (incl. `sideSuggestions`) |
| `data/steal.json` | What-to-steal items; `forUs` only has `D` |
| `data/egg-watch.md`, `data/report.md`, `data/gdd.md`, `data/sources-extra.md` | Markdown content |
| `play/egg-watch/`, `tools/egg-watch-*.py` | Playable prototype, wireframes and its tools (coordinator-owned) |

## Data files and who fills them

| file | filled by | notes |
|---|---|---|
| `data/games.json` | research passes, engine edits | **Hand-edited source of truth.** Never regenerate it from old build scripts (a regeneration once reverted other people's stat edits). |
| `data/proposals.json` | the team, via the Studio's "Submit to repo" | Keep it in sync with `data/egg-watch.md` (levels, mechanics). |
| `data/egg-watch.md` | coordinator / design | The definitive Egg Watch GDD. Short GDD + TDD (Dec 7 rewrite). Keep the `## Level 1 deconstructed` and `## TDD: technical design` headings so the nav links land. Steal references use `steal.html#item=<id>` deep links. Old generated art (play/egg-watch/art/) was for the pre-v3 rules and is no longer shown; Gemini prompts for new art are in the Art section. Fixed-level grids for Unity live in the TDD; an unapplied prototype version is in `git stash` (user asked not to change the prototype). |
| `data/steal.json` | research pass | Every item needs `ref.verified`; `unverified` shows in amber. |

## How to

- **Change the menu**: edit `NAV` in `assets/js/nav.js` (all pages update).
- **Add a market game**: copy a game of the same `scene` in `data/games.json`, follow `data/SCHEMA.md` (valid `fx` per scene, tour keys, counters declared). Fill `glance`, `details`, `sources`.
- **Add a steal item**: append to `items` in `data/steal.json` (`id` like `rm-07`, `game`, `cat`, `steal` ≤90 chars, `why`, `forUs: {"D": "..."}` or `{}`, `ref`).
- **Edit Egg Watch's structured design**: Studio → edit → "⇪ Submit to repo" or "⬇ JSON".
- **Release**: bump the `?v=` cache-bust tags on every page: `sed -i 's/v=20261207c/v=NEW/g' *.html`.

## Test commands

```bash
for f in data/*.json; do python3 -m json.tool "$f" > /dev/null || echo "BAD $f"; done
for f in assets/js/*.js; do node --check "$f"; done
python3 -m http.server 8765   # then open http://localhost:8765/
```

Playwright suites live outside the repo in the build sessions (`/home/claude/tools/test_v4.py` this round): every page at 375 and 1280 px with 0 console errors and no horizontal scroll, nav highlight and mobile menu, every market game's walk-through, Studio opens D with 9/9, Steal filter. External CDNs (fonts, jsDelivr, ytimg, mzstatic) were blocked in that sandbox and routed to local copies or aborted.

## Open TODOs

- Egg Watch's site X-ray (Studio preview) is a data-driven stand-in on a 6×6 grid: eggs, cracks and hatches are counters plus icon effects. The real thing is `play/egg-watch/`.
- `data/egg-watch.md` needs a `## Wireframes and art` heading for the nav anchor (owned by the coordinator).
- 42 steal items are about 6 reference games that were picked for the removed proposals (Triple Town 9, Tile Busters 8, Triple Match 3D 7, Little Alchemy 2 7, 2048 6, Zen Match 5; listed in `steal.json` `refGames`). They stay on the Steal board as market ideas; their A/B/C `forUs` notes and `refGames[].for` tags were removed. Decide whether to keep them.
- Screenshot URLs from mzstatic could not be checked from the build sandbox; broken ones hide themselves.

## Egg Watch playable prototype (play/egg-watch/)
- One self-contained file: `play/egg-watch/index.html` (no libraries). Levels are the `LEVELS` array at the top of the script: board size `n`, bird types `birds`, moves, goal, `feather` on/off, eggs (row, col, `big`). v3 rules (Dec 7): eggs never move or fall, birds fall past them; 1 hit per cascade step; no chicks, no Owl. Never place an egg in a corner (bot playtest: corner eggs were the one left unhatched in almost every loss). Tune with `python3 tools/egg-watch-playtest.py 1,2,3 8` and recapture art-director wireframes with `tools/egg-watch-wireframes.py` (both need `python3 -m http.server 8799` at the repo root). Bird-count reasoning: `tools/egg-watch-bird-count-sim.py`.
- HUD requirements: moves left + eggs left to hatch. Win = all goal eggs hatched; lose = 0 moves → Out of moves pop-up (mock ad / 900 coins / give up).
- Sources (mechanic, animation, match-3 code) are in the game's Sources screen and in `data/egg-watch.md`.
- URL flags: `?level=1..3` start a level · `?seed=N` repeatable board · `?wire=1` greybox mode · `?wire=1&screen=map|board|lose&level=N&title=...` wireframe captures.
- Playtest bot: `python3 tools/egg-watch-playtest.py 1,2,3 5` (needs a local server on :8799 serving the repo root). Last tuning (Dec 7): L1 won using 2–5 moves; L2 1–10 of 14 left; L3 0–5 of 12 left, 1 loss in 6.
- Wireframes for art: `python3 tools/egg-watch-wireframes.py` → `play/egg-watch/wireframes/01-idle-board.png`, `02-hatch-by-swipe.png`, `03-swipe-bird-fledge.png` (390×844 @2x, Level 2, captured mid-animation with a swipe arrow; uses `EW.arrow` / `EW.callout` hooks).
- Next steps: art pass on top of the wireframes; real 7×7 Egg Watch in the site X-ray is still a 6×6 stand-in.
