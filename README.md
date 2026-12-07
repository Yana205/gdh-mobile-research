# Match & Merge X-ray — GameDevelopHer mobile research

**Live site: https://yana205.github.io/gdh-mobile-research/**

A public research site by [GameDevelopHer](https://github.com/Yana205/gdh-mobile-research) that X-rays the mechanics of hit mobile match and merge games (Royal Match, Royal Kingdom, Candy Crush Saga, Candy Crush Soda, Match Masters, Gardenscapes, Homescapes, Toon Blast, Best Fiends, Cash Cow, Merge Mansion, Gossip Harbor, Love & Pies, Travel Town, Match Factory!) plus **our own game, Egg Watch**: a swipe match-3 where eggs hatch into chicks and chicks fledge into birds ([overview](https://yana205.github.io/gdh-mobile-research/egg-watch.html) · [play](https://yana205.github.io/gdh-mobile-research/play/egg-watch/)).

The top navigation has two groups: **Our game · Egg Watch** (overview & GDD, play, wireframes, Studio) and **Market research** (game X-rays, what to steal, report, GDD template, sources). Each market game card works in two steps:

1. **At a glance**: studio, store links, why it works, key stats, screenshots, a gameplay clip and videos.
2. **Open X-ray ▸**: a live board stand-in with the player's inputs. Every input sends a signal through the flow
   *input → lookup → action → mechanic → receivers → systems*, so you can see what a single tap does in the game. Tabs below cover core loop, rules, screens, monetization and sources.

Deep link to any game with its key, e.g. `#rm` (Royal Match) or `#mm` (Match Masters).

## Pages and files

| path | what |
|---|---|
| `index.html` | Egg Watch banner + 15 market game cards with X-ray detail |
| `assets/js/nav.js` | Shared top navigation on every page (edit its `NAV` list) |
| `play/egg-watch/` | Playable Egg Watch prototype + wireframes |
| `studio.html` | **Concept Studio**: edit Egg Watch's structured design (mechanics, levels, screens, pop-ups, X-ray rows) with a live X-ray preview and brief checklist; export GDD Markdown / JSON / share link |
| `steal.html` | **What to steal** board: ideas per game with timestamp / level / screenshot references, filterable, add to Egg Watch in the Studio |
| `egg-watch.html` | Egg Watch hub: GDD (renders `data/egg-watch.md`) with contents list and ▶ Play |
| `report.html` | Renders `data/report.md` (full research report: top match games deep dive) |
| `gdd.html` | Renders `data/gdd.md` (GDD template and design guide) |
| `sources.html` | All sources from `games.json`, every link cited in the report and GDD, plus `data/sources-extra.md` |
| `data/games.json` | **All game content.** See `data/SCHEMA.md` |
| `data/proposals.json` | Our game, D · Egg Watch, as structured data. See `data/SCHEMA.md` |
| `data/steal.json` | What-to-steal items (filled by research). See `data/SCHEMA.md` |
| `data/SCHEMA.md` | Every field, the allowed `scene` values and `fx` values per scene |
| `assets/js/xray.js` | X-ray engine, board scenes (grid, merge, tray, place) and the hand-coded demos (Match Masters, Travel Town) |
| `assets/js/shared.js` | Proposal → card, brief checklist, X-ray validation, steal reference chips |
| `assets/js/studio.js`, `assets/js/steal.js` | Concept Studio and Steal board |
| `docs/PROJECT.md` | Handoff doc for the next session: file map, data owners, how-tos, tests, TODOs |
| `assets/js/app.js` | Page shell: filters, cards, detail view, deep links, lightbox |
| `assets/css/site.css` | Styles (light/dark) |

No build step: plain HTML, CSS and JS. Fonts come from Google Fonts and Markdown rendering from `marked` on jsDelivr.

## Add or edit a game

1. Open `data/games.json` and find the right group (`swap`, `reno`, `blast`, `chain`, `rising`, `merge2`, `tray`). Egg Watch lives in `data/proposals.json`.
2. Copy an existing game of the same scene type and change it. Read `data/SCHEMA.md` first: `scene`, `rows`, `fx`, `delta`, `needs` and `tour` drive the animation, so use only the listed fx names.
3. Fill `glance`, `details` and `sources` as you research. Anything left `null` / `[]` shows a placeholder.
4. Check the JSON is valid: `python3 -m json.tool data/games.json > /dev/null`
5. Preview locally: `python3 -m http.server 8000`, then open http://localhost:8000/ and press **Open X-ray ▸ → Walk-through** on your game.
6. Commit and push to `main`. GitHub Pages republishes in about a minute.

Earlier concepts (Elementals, Potion Pop, Bloom Bed, the bird ideas and playable variants) were removed on Dec 7, 2026; git history is the archive.

## Edit Egg Watch's design data

Open **Concept Studio** (`studio.html`, opens Egg Watch), edit, then **⇪ Submit to repo**: it copies the whole updated `proposals.json` and opens GitHub's editor for that file; paste and commit. Edits are also autosaved in your browser, and **🔗 Copy share link** puts the whole concept in the URL.

## Credits

Research and design by the GameDevelopHer team. Board stand-ins are simplified models of each mechanic, not the real games. Game names and trademarks belong to their owners.
