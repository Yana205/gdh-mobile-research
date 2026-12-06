# data/games.json schema

The whole site is driven by `data/games.json`. No build step: edit the JSON, commit, and GitHub Pages serves it.
Validate before committing: `python3 -m json.tool data/games.json > /dev/null`.

## Top level

```json
{ "version": 1, "groups": [ Group, ... ] }
```

### Group

| field | type | notes |
|---|---|---|
| `id` | string | Stable id, used by the filter chips. Current ids: `proposals`, `swap`, `reno`, `blast`, `chain`, `rising`, `merge2`, `tray`, `concepts`. |
| `label` | string | Chip + section heading. |
| `blurb` | string | One-line description under the heading. |
| `games` | Game[] | Order = card order. An empty array shows a "research in progress" placeholder. |
| `concept` | bool, optional | `true` for original GameDevelopHer ideas. Every game in the group is badged "Original idea · not a market game". |
| `source` | `"proposals.json"`, optional | The group's cards are built at runtime from `data/proposals.json` (its `games` array stays empty). Used by the `proposals` group. |

## Game

Fields marked **engine** drive the X-ray demo; change them carefully.

| field | type | notes |
|---|---|---|
| `key` | string | Unique, URL-safe. Used as the card id and deep link: `index.html#rm`. |
| `tab` | string | Game name shown on the card. |
| `studio` | string | `"Studio · genre"`. The part before `·` is the studio, the part after is the genre chip. |
| `scene` | string | **engine.** Board stand-in, see [Scenes](#scenes-and-fx). |
| `custom` | string, optional | **engine.** Use a hand-coded demo in `assets/js/xray.js` instead of the data-driven one. Values: `"matchMasters"` (JS holds the input logic; `rows`/`tour` in JSON give labels and the walk-through), `"travelTown"` and `"elementals"` (rows, tour and logic all in JS), `"birdVariant"` (playable PlayGrid prototype, see `variant`). For the last three, JSON `rows`/`tour` are ignored. |
| `variant` | `"v1"`–`"v4"` | **engine.** With `custom: "birdVariant"`: which playable bird prototype (Updraft, Egg Watch, Hungry Beaks, Rising Flock). Its `skin`, `pitch` and `vids` come from this JSON entry. |
| `playable` | bool, optional | Card shows a "Playable prototype" badge; the Walk-through button becomes "Bot plays" and you can play on the board. |
| `new` | bool, optional | Card shows a "New" badge. |
| `fun` | `{hook, decision, wow, edge, risk}`, optional | "Why it's fun" box in the detail view (HTML `<b>` allowed). |
| `vidsLabel` | string, optional | Heading above the video links (default "Watch it played", or "Inspired by" for concepts). |
| `traySlots` | number, optional | **engine.** `tray` scene: number of tray slots (4–9, default 7). `traySlotsNote` is free text. |
| `title` | string | Heading of the X-ray diagram. |
| `intro` | string (HTML allowed: `<b>`) | Lead paragraph in the detail view and the first narration line. |
| `counters` | `[{k, label, v}]` | **engine.** HUD numbers. `k` is the state key used by `delta`/`needs`, `v` the start value. Every key used in a `delta` or `needs` must be declared here. |
| `meter` | `{k, label, max}`, optional | **engine.** Shows counter `k` as a progress bar instead of a pill. |
| `skin` | `{r,b,g,y,p}` emoji map, optional | **engine.** Grid scenes: draw these emoji on the five tile colours. |
| `items` | string[], optional | **engine.** `tray` scene: emoji used for the item pile (default 7 items). Needs at least 4 for `trayfull`. |
| `rows` | Row[] | **engine.** One row per player input. |
| `tour` | `[[rowId, branchKey, caption?, holdMs?], ...]` | **engine.** Walk-through steps. Unknown `rowId` is skipped; unknown `branchKey` falls back to the row's first button. |
| `takes` | string[] | "We take →" chips (mechanics worth copying). Also the fallback for "Why it works". |
| `vids` | `[{t, s, u, doc?}]` | Watch / read links. `s` = site label, `doc: true` = article icon instead of video. First YouTube link gives the card thumbnail. |
| `pitch` | `{oneLiner, twist, booster, goal, art}`, optional | Concepts only: the pitch shown on the card. |
| `concept` | bool, optional | Set automatically for games in a `concept` group. |
| `glance` | Glance | At-a-glance card content (all optional, use `null` / `[]` when unknown). |
| `details` | Details | Detail tabs (all optional). |
| `sources` | `[{t, u}]` | Research sources; listed in the Sources tab and on `sources.html`. |

### Row (engine)

```json
{ "id": "swipe", "input": "Swipe tile", "ctx": "match shape?" | null, "branches": [Branch, ...] }
```

- `input`: the input node (purple). `ctx`: the lookup node (green); `null` means no lookup, the input goes straight to the action.
- Each **branch** is one outcome of that input:

| field | notes |
|---|---|
| `key` | Unique within the row. Referenced by `tour`. |
| `action` | Action node text. |
| `mech`, `recv`, `sys[0]`, `sys[1]` | Mechanic → receivers → systems nodes (yellow). Omit any you don't need. |
| `blocked` | `true` = the lookup refuses (pink node). Blocked branches get no button unless `button: true`. A row's first non-button blocked branch is what plays when another branch's `needs` are not met. A `tour` step that names a button-less blocked branch falls back to the row's first button (so it shows the block only if that button's `needs` fail at that moment); give the branch `button: true` to show it directly. |
| `button` | Show a button for a blocked branch (e.g. "No match: swap back"). |
| `fx` | Board animation to play, see below. Unknown names are ignored safely (the X-ray still runs). |
| `delta` | `{counterKey: number | "=N"}` applied after the fx. Numbers add, `"=N"` sets. Values never go below 0. |
| `needs` | `{counterKey: condition}`; if not met, the row's blocked branch plays instead (if the row has none, the branch plays anyway). A number means *at least N*. Strings allow `">=N"`, `">N"`, `"<=N"`, `"<N"`, and `"=N"` or `"N"` for *exactly N*. `null` = always allowed. |
| `say` | Narration (HTML `<b>` allowed). |
| `from` | Small purple tag above the action node, e.g. `"from Royal Match"`. |

## Scenes and fx

| `scene` | Board | fx values it understands |
|---|---|---|
| `swap` | 6×6 gem grid (swap match-3) | `match3`, `match4`, `match5`, `matchL`, `star`, `swapback`, `rowclear`, `rocket`, `colclear`, `bomb`, `colorclear`, `smash`, `shuffle`, plus any grid fx below |
| `blast` | 6×6 cube grid (tap-blast, rising stack) | `blast` (2–4), `blast3` (3–4), `blast5`, `blast7`, `blast9`, `blastbig` (5–9), `tapsingle`, `rise`, plus any grid fx |
| `chain` | 6×6 grid (connect / draw a line) | `chain` (3–4), `chain5`, `chain8`, `tapsingle`, plus any grid fx |
| `merge` | 6×5 merge board with a generator | `spawn`, `spawn2`, `merge`, `bigmerge`, `fuse`, `move`, `snap`, `deliver`, `build`, `zap3`, `toggle` |
| `tray` | Item pile + 7-slot collection tray (triple / tile match) | `pick`, `triple`, `trayfull`, `magnet`, `undo`, `shuffle` |
| `place` | Square bed + 2-seed queue + snails (place & merge-3, Triple Town style) | `place`, `merge3`, `snail`, `trap`, `tool`, `bedfull` |

`swap`, `blast` and `chain` share one grid engine, so every grid fx works on all three (the scene only changes the tile look).

Egg-lifecycle grid fx (added for Egg Watch): `crack` (🥚 lands on a tile), `hatch` (🐣 + burst), `fledge` (🐦 flies across a row, then cracks a tile), `owl` (🦉 hits 4 tiles). These are stand-ins: the data-driven grid has no persistent egg/chick tiles, so eggs, cracks, chicks and birds live in the counters.

**Generic fx (every scene):** `nope` (shake the board), `win` (level-clear banner), `gameover` (game-over banner), `none` (no board change).

### Place fx in detail (`place` scene, used by Bloom Bed)

| fx | what it shows |
|---|---|
| `place` | The next seed from the 2-seed queue is planted on a free plot. |
| `merge3` | A seed lands next to two alike; all three collapse into the next plant tier on the planted cell. |
| `snail` | The snail crawls to a free neighbouring plot (if it has none, it gets trapped). |
| `trap` | The snail's free neighbours fill up and it hardens into a stone. |
| `tool` | Watering can lands on a plant and grows it one tier. |
| `bedfull` | Every plot fills, "Bed full" banner, then a fresh bed. |

Optional game fields for this scene: `placeSize` (4–7, default 5 or `board.cols` for proposals), `tiers` (emoji list, default 🌱 🌿 🌷 🌳 🏡). `win` and `nope` work as everywhere.

### Tray fx in detail

| fx | what it shows |
|---|---|
| `pick` | Tap one item: it flies into the tray, next to its twins. |
| `triple` | Items land until three match, then the three clear with a burst. |
| `trayfull` | Fills all 7 slots without a triple, shows the "Tray full" fail banner, then empties the tray. |
| `magnet` | Booster: pulls three of one kind out of the pile and clears them. |
| `undo` | The last item put in the tray goes back to its spot in the pile. |
| `shuffle` | The pile reshuffles. |

Example tray game (add to the `tray` group):

```json
{ "key": "mf", "tab": "Match Factory!", "studio": "Peak · triple match", "scene": "tray", "title": "Tap three, clear the tray",
  "intro": "Tap items off the pile into a 7-slot tray. Three of a kind clear; a full tray fails the level.",
  "counters": [{"k":"slots","label":"free slots","v":7},{"k":"goal","label":"goal items","v":0}],
  "rows": [{"id":"tap","input":"Tap item","ctx":"triple in tray?","branches":[
    {"key":"pick","action":"Into the tray","mech":"Fill a slot","recv":"Tray","sys":["Slot −1"],"fx":"pick","delta":{"slots":-1}},
    {"key":"triple","action":"Third of a kind","mech":"Clear triple","recv":"Tray · Goals","sys":["Slots +3","Goal +3"],"fx":"triple","delta":{"goal":3}},
    {"key":"full","action":"Tray full: fail","blocked":true,"button":true,"fx":"trayfull"}]}],
  "tour": [["tap","pick"],["tap","triple"],["tap","full"]],
  "takes": [], "vids": [], "sources": [] }
```

(Add `glance` and `details` objects as described below.)

## Glance

```json
{
  "stores": { "ios": "https://apps.apple.com/..." | null, "android": "https://play.google.com/..." | null },
  "studio": "Dream Games" | null,        // overrides the studio part of `studio`
  "launched": "2021" | null,             // shown next to the studio
  "why": ["short bullet", "...", "..."], // 3 bullets; falls back to `takes`
  "stats": [{ "label": "downloads", "value": "200M+" }], // first 3 shown
  "shots": ["https://.../screenshot1.jpg"],  // portrait phone screenshots, lazy-loaded, tap to enlarge
  "gif": "https://.../loop.gif" | null,      // replaces the YouTube thumbnail
  "video": { "t": "Gameplay", "u": "https://www.youtube.com/watch?v=..." } | null // preferred video, listed first
}
```

## Details

```json
{
  "rules": ["One rule per line"],
  "screens": [{ "name": "Map", "desc": "What the player sees and does here" }],
  "monetization": { "currencies": [], "iap": [], "ads": "string or null", "sinks": [], "liveops": [], "social": [] },
  "flow": ["Ordered", "core-loop", "steps"]
}
```

Empty fields show a "not researched yet" note. Only `http(s)` URLs are rendered as links or images.


---

# data/proposals.json

Our game proposals (A, B, C). The `proposals` group on the home page, the Concept Studio (`studio.html`) and the Studio's GDD export all read this file.

```json
{ "version": 1, "brief": {"summary": "...", "checklist": ["..."]}, "recommendation": "...", "proposals": [Proposal, ...] }
```

### Proposal

| field | type | notes |
|---|---|---|
| `id` | `"A"`, `"B"`, `"C"` … | Short id; the Studio deep link is `studio.html#p=A`. |
| `key` | string | Card key / deep link on the home page (`#ours`, `#pp`, `#bb`). Must not clash with a games.json key. |
| `name`, `core`, `pitch`, `fantasy` | string | Title, core genre, 1–2 sentence pitch, player fantasy. |
| `status` | `"focus"`, `"recommended"`, `"earlier-pick"`, `"fallback"`, `"art-light"`, optional | Badge on the card. `focus` = featured: first card, ★ Focus badge, and the Studio opens it by default. |
| `gddUrl` | string, optional | Adds a "📄 Full GDD" button (e.g. `egg-watch.html`, which renders `data/egg-watch.md`). |
| `verbs` | string[] (≤3) | Touch verbs. |
| `loops` | `[{scale, challenge, action, reward}]` | Seconds / minutes / level / days. |
| `mechanics` | `[{name, desc}]` | Exactly 3 for the brief. |
| `twist` | string | What makes the concept unique. |
| `interactions` | `{elements: string[≤5], cells: {"A|B": "outcome"}}`, optional | Theme-layer matrix; a cell is the outcome text, or `"none"`. Order of the pair does not matter. |
| `levels` | `[{name, desc, teaches, winCondition, loseCondition}]` | ≥3, or `endless: true`. |
| `endless` | bool | |
| `board` | `{cols, rows, square, reflow}` | The brief asks for a square board that reflows (`cols === rows`, both flags true). |
| `tools` | `[{name, desc}]` | Boosters / tools. |
| `obstacles` | string[] | |
| `obstacleToolMatrix` | `{obstacle: {tool: "outcome"}}` | Obstacles × tools chart. |
| `screens` | `[{name, desc, isMenu, isPopup}]` | One must be the menu. |
| `popups` | `[{name, trigger, offer}]` | |
| `sound` | `[{event, desc}]` | ≥3 for the checklist. |
| `monetizationMock` | `{currencies: string[], moments: [{moment, offer}], notes}` | Fake store / ads only. |
| `skillRpsRng` | `{skill, rps, rng}` | Must add up to 100. |
| `values` | `{name: rank}` | Course "values" ranking (1–10). |
| `artList`, `cutForScope` | string[] | |
| `references` | `[{gameKey, name, borrow, change}]` | `gameKey` links to that game's card when it is on the site, else `null`. |
| `steals` | string[] | Ids from `data/steal.json`. |
| `vids` | same as games | Links shown on the card (e.g. our artifacts). |
| `xray` | object | Same fields as a game's engine fields: `scene`, `title`, `counters`, `meter`, `skin`, `items`, `traySlots`, `placeSize`, `rows`, `tour`, plus optional `custom` (hand-coded demo, e.g. `"elementals"`). When `custom` is set, the site shows the hand-coded demo and the rows are what the Studio previews when "use hand-coded demo" is unticked. |

### Brief checklist (computed, never stored)

≥3 levels or endless · exactly 3 mechanics · every level has win and lose conditions · a screen with `isMenu` · ≥1 pop-up (`popups` or a screen with `isPopup`) · ≥3 `sound` events · board square (`square`, `reflow`, `cols === rows`) · 1–3 verbs · skill + rps + rng = 100.

---

# data/steal.json

"What to steal" ideas with checkable references. Filled by the research pass; an empty `items` array is fine (every UI shows an empty state).

```json
{"version": 1,
 "categories": [{"id": "techart", "label": "Tech art & juice"}, {"id": "levels", "label": "Level progression"}, {"id": "monetization", "label": "Monetization"},
                {"id": "popups", "label": "Pop-ups & offers"}, {"id": "ux", "label": "UX & onboarding"}, {"id": "meta", "label": "Meta & retention"}],
 "items": [Item, ...]}
```

### Item

| field | type | notes |
|---|---|---|
| `id` | string | Unique, e.g. `"rm-01"` (game key + number). Proposals reference it in `steals`. |
| `game` | string | A games.json key (or a proposal key). |
| `cat` | category id | |
| `steal` | string (≤90 chars) | What to copy. |
| `why` | string | Why it works. |
| `forUs` | `{A, B, C}` strings | How each proposal would use it; empty string = not useful for that one. Drives the "Useful for" filter. |
| `ref.type` | `"video"`, `"level"`, `"screenshot"`, `"article"` | |
| `ref.url` | URL | For `video`, a YouTube URL; with `t` the chip links to `https://youtu.be/ID?t=SEC` and shows mm:ss. For `screenshot`, the image URL (opens in the lightbox). |
| `ref.t` | seconds or `null` | Video timestamp. |
| `ref.level` | number or `null` | Level number for `level` references. |
| `ref.label` | string | e.g. `"Level 31 · Honey introduced"`, `"04:12 · out-of-moves offer"`. |
| `ref.verified` | `"chapter"`, `"title"`, `"description"`, `"transcript"`, `"wiki"`, `"article"`, `"store"`, `"unverified"` | How the reference was checked. `unverified` shows in amber. |
