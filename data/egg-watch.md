# Egg Watch: GDD and 3-level progression

*Focus proposal · updated Dec 7, 2026 · [▶ Play the prototype](play/egg-watch/) · editable version: [Concept Studio](studio.html)*

## Overview

Egg Watch is a swipe match-3 in the Candy Crush mould where every level is won by hatching eggs and fledging the chicks into birds. Three levels, three mechanics, one 7×7 board, playable in 3 to 5 minutes a level.

**Pitch:** Match berries and seeds next to speckled eggs to crack them, match the chicks that hatch, and watch each new bird fly off to crack the next egg for you.

**Fantasy:** a gentle meadow nest-sitter. You are not fighting anything; you are helping a clutch of eggs become a flock.

**The one thing that makes it ours:** birds you raise help raise the next ones. A fledged bird flies to the nearest egg and cracks it, so a good move can set off a hatch chain across the board. That is the moment the trailer and the recording are built around.

| Brief requirement | How Egg Watch meets it |
| --- | --- |
| 3 levels | Hatchery (tutorial), Meadow (normal), Storm Ridge (hard) |
| 3 mechanics | Swipe match and specials · Egg → chick → bird · Golden eggs |
| Win and lose states | Win: hatch the goal number of eggs. Lose: out of moves |
| Menu | Splash, Nest Map, Pause |
| Pop-ups | Level goal, Win, Out of moves, Starter pack, Pause |
| Sound | 10 events, listed under Screens, pop-ups and sound |
| Square board, reflows | 7×7 board; the HUD moves to a column on the left in landscape |

**Design pillars**

1. **Read at a glance.** Tiles are food, eggs are eggs, chicks are chicks. Nothing on the board shares a silhouette.
2. **Every hatch is a party.** Crack, hatch and fledge each get their own sound and animation; the fledge is the biggest one.
3. **Few elements, many interactions.** Five elements, and almost every pair of them does something (see the interaction matrix).
4. **Fail close, retry fast.** Levels are tuned to end one or two birds short, and retry has no loading screen.

## Core rules

The player swipes to swap two neighbouring tiles; a swap that makes a line of 3 or more is kept and costs one move, any other swap slides back for free. One verb: swipe (tapping two neighbours one after the other also works).

**Board:** 7×7, square, gravity down, refill from the top. Tiles are five foods so they never read as birds: red berry, blue berry, green seed, yellow corn, purple plum. Level 1 uses four of them.

**Mechanic 1: Match and specials**

| Match shape | Result | Effect when matched or swapped |
| --- | --- | --- |
| 3 in a line | Clear | Hits every egg next to the cleared tiles |
| 4 in a line | Feather | Gusts along its row or column, hitting everything in it |
| L or T | Nest Bomb | Clears a 3×3 area |
| 5 in a line | Sunburst | Swap with any tile: clears every tile of that colour |

Two specials swapped together combine (Feather + Feather = cross, Feather + Nest Bomb = 3 rows, Sunburst + anything = all of that colour become that special). This follows the Homescapes combination rule.

**Mechanic 2: Egg → Chick → Bird**

1. **Egg.** A speckled egg in one of the five colours falls with gravity like a tile but can't be matched. It takes 2 hits: the first cracks it, the second hatches it.
2. **Chick.** The egg becomes a chick tile of the egg's colour. A chick falls and swaps like any tile.
3. **Bird.** When a chick is part of a match, or caught in a special, it fledges: it becomes a bird, flies to the nearest egg and hits it once. If no eggs are left, the bird flies off the top.
4. **Goal.** The HUD shows two requirements: moves left, and eggs left to hatch. Hatching the last egg wins the level.

A hit is any match touching the egg, any special whose area covers it, or a bird landing on it. Golden eggs (level 3 only) need 3 hits and hatch a golden chick whose bird clears a cross (its row and column).

**Mechanic 3: Golden eggs (new in level 3)**

A golden egg takes 3 hits instead of 2 and hatches a golden chick. When the golden chick fledges, its bird cracks two eggs instead of one, so one swipe can put several birds in the air. It is the egg version level 3 adds; the asset cost is 4 sprites (golden egg in three crack states and a golden chick).

**Win:** the goal number of eggs hatched. Leftover moves turn into birds that fly off the top for bonus coins (the Gardenscapes leftover-moves payout).

**Lose:** moves reach 0 with the goal unmet. The Out of moves pop-up offers +5 moves.

## Interaction matrix

Five elements produce 12 distinct interactions out of 15 pairs; the three blanks are deliberate so each element keeps one clear job. No new blocker is added in the three levels, only new ways for these five to meet.

| × | Tile | Special | Egg | Chick | Golden egg |
| --- | --- | --- | --- | --- | --- |
| **Tile** | 3+ in a line clear | Matching a special fires it | Match next to egg = 1 hit | Chick in a match fledges | Match next to it = 1 of 3 hits |
| **Special** |  | Two swapped = combo | Every egg in the area takes 1 hit | Chick in the area fledges | 1 of 3 hits if in the area |
| **Egg** |  |  | none (eggs never affect eggs) | Its bird flies to the nearest egg: 1 hit | none |
| **Chick** |  |  |  | 3 chicks matched = 3 birds at once | A golden chick's bird cracks 2 eggs |
| **Golden egg** |  |  |  |  | none |

**The chain this creates:** a match cracks an egg, a second match hatches it, matching the chick sends a bird to crack the next egg. On a well-set board one swap can hatch two eggs and fledge three birds. Every level should leave room for that moment, and level 3 should be impossible to finish without at least one chain.

## Three-level progression

Each level adds exactly one new idea and removes one safety net: level 1 teaches the lifecycle, level 2 adds reach (the Nest Bomb and corner eggs), level 3 adds golden eggs and demands chains. Element types stay at 3 or 4 per level, inside the Playrix limit.

| | 1 Hatchery | 2 Meadow | 3 Storm Ridge |
| --- | --- | --- | --- |
| Difficulty | Tutorial, easy | Normal | Hard |
| Teaches | Crack, hatch, fledge | Reach corner eggs with specials | Golden eggs and chains |
| Tile colours | 4 | 5 | 5 |
| Eggs on the board | 3, one type (blue) | 7 in two colours, 2 in corners | 8, including 2 golden |
| Goal: eggs to hatch | 3 | 6 of the 7 | 8 |
| Moves | 15 | 16 | 13 |
| Specials on | Feather | Feather, Nest Bomb | Feather, Nest Bomb, Sunburst |
| New element | Egg, chick, bird | Nest Bomb, second egg colour | Golden egg |
| Bot playtest | Won using 2 to 5 moves | Won 7 of 8, usually 5 to 12 moves left | Won 4 of 6, 0 to 4 moves left |
| Mood | Morning, calm | Midday, breezy | Dusk, wind and rain |

Move counts were tuned with an automated playtest bot that always picks a move next to an egg; human players are less efficient, so expect more losses on levels 2 and 3. Tune moves so a lost level usually ends one or two birds short.

**Level 1: Hatchery (tutorial)**

- Board opens with a pre-set swap highlighted next to the first egg (a scripted first move, as in Toon Blast and Gardenscapes level 1).
- Pop-up beats, one at a time: "Match next to the egg" → egg cracks → "Again!" → egg hatches → "Match the chick" → bird flies off.
- The fourth egg is placed so the third bird lands on it: the player sees a bird crack an egg before they are told it can.
- Generous on purpose: 25 moves for 4 birds means the level is almost unloseable. Lock this level early and stop changing it (Royal Kingdom kept its first 13 levels identical through a full reset).

**Level 2: Meadow**

- Seven eggs in two colours (blue and yellow); the goal is 6 of them, so the hardest corner egg can be skipped.
- Two eggs sit in the bottom corners where plain matches rarely reach. The answer is a Feather, or the new Nest Bomb from an L or T match.
- Second idea: specials hit eggs in their whole area. A Feather along the bottom row hitting two eggs at once is the "aha".

**Level 3: Storm Ridge**

- New egg version: two golden eggs need 3 hits and hatch golden chicks. A golden chick's bird cracks two eggs instead of one, so more birds are in the air at once.
- Eggs sit on all four edges, and 12 moves for 8 eggs means at least one bird-cracks-egg chain is needed.
- Sunburst is unlocked; swapping it with a chick's colour fledges every chick of that colour at once.
- The last bird of the level flies to the Nest Map and unlocks the Aviary page.

**What to borrow, with references**

- Max 3 to 4 element types per level, every level beatable without boosters: [Playrix level design rules](https://gameworldobserver.com/2019/09/27/playrix-levels-elements-match-3)
- New ideas fast early, and no two hard levels in a row: same source
- Level 1 as a scripted, unloseable tutorial: [Toon Blast Level 1, full video](https://www.youtube.com/watch?v=Np6E8kFnzz0) and [Gardenscapes Level 1](https://www.youtube.com/watch?v=cqS_iKKShtM)
- Freeze the first levels once they test well: [Royal Kingdom analysis, Deconstructor of Fun](https://www.deconstructoroffun.com/blog/2024/07/01/royal-kingdom-will-it-outgrow-its-big-brothers-influence)
- Single-hit vs multi-hit blockers as a difficulty lever: [Royal Match obstacle breakdown](https://pranaysarepaka.substack.com/p/royal-match-breakdown-part-3)

## Screens, pop-ups and sound

Six screens and five pop-ups cover the brief; the board screen is the only one that needs both portrait and landscape layouts.

| Screen | What is on it |
| --- | --- |
| Splash | Logo, a mother bird over a nest, Tap to start |
| Nest Map | 3 nests along a branch (one per level) with stars, coins, Sources and Sound buttons |
| Board + HUD | 7×7 board; pause; moves left; eggs left to hatch (of the goal); level name. Portrait: HUD on top. Landscape: HUD in a column on the left |
| Aviary | Album of the birds raised, one card per colour plus the golden bird |
| Shop (mock) | 3 coin packs with fake prices, Feathers, Nest Bombs |
| Settings | Sound, music, vibration, language |

| Pop-up | When | Offer or content |
| --- | --- | --- |
| Level goal | Level start | "Hatch 6 eggs · 16 moves" and what the level teaches |
| Win | Goal met | 1 to 3 stars by moves left, coins, Next nest |
| Out of moves | Moves reach 0 | Watch an ad (fake, 3 seconds) for +5 moves, or 900 coins for +5 moves, or Give up. Shows how many eggs were missing |
| Starter pack | After winning level 1 | 2 Feathers + 1 Nest Bomb placed on the level 2 board, one fake price, close button visible |
| Pause | Pause button | Resume, Restart level, Nest Map, Sound on/off |

**Mock monetization:** the Out of moves pop-up is the main sink, as in every top match-3; [about 95% of match-3 revenue comes from extra moves after a fail](https://naavik.co/deep-dives/candy-crush-10-year-reign/), and [Gardenscapes prices +5 moves at 900 coins](https://www.talkandroid.com/460356-gardenscapes-new-acres-tips-strategies/). Buying is mocked: tapping a price grants the item.

**Sound events**

| Event | Sound |
| --- | --- |
| Swap | Soft leaf rustle |
| Match | Light pluck, pitch rises with cascade depth |
| Swap back | Short wooden knock |
| Crack | Small eggshell tick |
| Hatch | Shell pop and a single cheep |
| Fledge | Wing flutter and a bird call per colour |
| Golden egg hit | Deeper bell-like tick |
| Win | Rising dawn-chorus jingle |
| Lose | Two falling notes, no harsh buzz |
| UI tap | Soft pop |

## Wireframes and art

Three moments from the playable build (Level 2, 390×844), each as a greybox wireframe beside its generated art concept. Pink labels name each UI element; dashed ovals are eggs, thick circles are chicks, thick squares are specials; the pink arrow is the player's swipe. The art is an AI-generated concept (Canva) for the art director to react to, not final art.

| Moment | Wireframe | Generated art |
| --- | --- | --- |
| **01 Idle board, no player input** | ![Idle board wireframe](play/egg-watch/wireframes/01-idle-board.png) | ![Idle board generated art](play/egg-watch/art/01-idle-board-art.png) |
| **02 Swipe next to an egg → it hatches** | ![Hatch by swipe wireframe](play/egg-watch/wireframes/02-hatch-by-swipe.png) | ![Hatch by swipe generated art](play/egg-watch/art/02-hatch-by-swipe-art.png) |
| **03 Swipe a chick into a match → a regular bird flies to the next egg** | ![Chick to bird wireframe](play/egg-watch/wireframes/03-swipe-bird-fledge.png) | ![Chick to bird generated art](play/egg-watch/art/03-swipe-bird-fledge-art.png) |

**Concept sheets** (the full generated sheets, with the element set and the egg → cracking → hatching → bird animation strip):

| 01 Idle board sheet | 02 Hatch by swipe sheet |
| --- | --- |
| ![Idle board concept sheet](play/egg-watch/art/01-idle-board-sheet.png) | ![Hatch by swipe concept sheet](play/egg-watch/art/02-hatch-by-swipe-sheet.png) |

**Art notes for the art director:** sheet 01 has the cleanest board: tiles read clearly at phone size and each egg shows its "0/2" hit counter. Sheet 02 has the stronger logo and HUD frame, but several of its board tiles carry garbled text and mixed shapes, so use its layout, not its tiles. Both use a blue bird as the result of a hatch, which matches the colour rule (a blue egg makes a blue chick and a blue bird). Art for moment 03 is still to come.

## Art concept brief

The art goal is instant readability at phone size: chunky, round, soft-shaded 2D with one strong silhouette per element and a palette that shifts from morning to dusk across the three levels. About 41 sprites in total.

**Style direction for the concept round**

- Shapes: round and squat, no thin parts. Every board piece fills about 80% of its cell (Royal Match uses bigger pieces than other swap games).
- Silhouettes: food tiles are round or oval; eggs are tall ovals with speckles; chicks are a round body with a beak; birds are shown in flight with wings out. No two elements share an outline.
- Colour: five saturated tile hues on a desaturated meadow background, so the board pops. Each egg, chick and bird shares its tile colour so the player can see which colour hatches which chick.
- Faces: chicks and birds have simple dot eyes; the moves counter turns red in the last 5 moves.
- Accessibility: each colour also has a speckle pattern on its egg, so colour-blind players can tell eggs apart.

**Three concept questions for the artists to answer first**

1. One board mock-up at phone size with 5 tiles, 1 egg in each state and 1 chick: does every piece read at 48 px?
2. Egg to chick to bird as a 3-frame strip in one colour: does the change feel like growing up?
3. The Nest Map in three moods (morning, midday, dusk): does it read as one journey?

**Asset list**

| Group | Items | Count |
| --- | --- | --- |
| Tiles | Red berry, blue berry, green seed, yellow corn, purple plum | 5 |
| Eggs | 5 colours × whole and cracked, plus golden whole, cracked twice and cracked once | 13 |
| Chicks | 5 colours + golden | 6 |
| Birds in flight | 5 colours + golden | 6 |
| Specials | Feather, Nest Bomb, Sunburst | 3 |
| Backgrounds | Hatchery morning, Meadow midday, Storm Ridge dusk | 3 |
| Screens | Splash art, Nest Map, Aviary frame | 3 |
| UI kit | Buttons, pop-up panel, moves and goal counters, stars, coin, icons | 1 kit |

**Animation and VFX list**

| Moment | Animation | VFX |
| --- | --- | --- |
| Match | Tiles squash and pop | Small petal burst in tile colour |
| Crack | Egg wobbles, crack line appears | 2 to 3 shell flecks |
| Hatch | Shell splits, chick pops up with a bounce | Shell pieces, a ring of light |
| Fledge | Chick flaps and lifts off | Feather trail along the flight path to the next egg |
| Bird hits egg | Short dive | Impact star |
| Golden egg hit | Heavier wobble than a normal egg | Gold sparkle, a shell chip per hit |
| Specials | Feather gust / bomb thump / sunburst rays | Line, ring and radial effects |
| Win | Leftover moves become birds flying off the top | Confetti feathers |

Keep every animation short and let the player swipe again while cascades are still playing; both are among Royal Match's most cited speed lessons ([Deconstructor of Fun](https://www.deconstructoroffun.com/blog/2021/3/21/royal-match-the-new-king-from-turkey), [5 UX lessons from Royal Match](https://thisweekinliveops.substack.com/p/5-simple-ux-lessons-from-royal-match)). Use few, saturated, chunky colours with distinct shapes; Toon Blast is the usual example of board clarity ([Deconstructor of Fun](https://www.deconstructoroffun.com/blog/2024/9/2/time-blast-will-it-revive-the-blast-subgenre)).

## Side suggestion: Mother Owl (not in scope)

The Mother Owl is parked as an optional booster for after the 2-week build; the prototype keeps it switched off. [Try it in the prototype](play/egg-watch/?owl=1&level=2).

- **What it is:** a meter under the board. Each match adds 1 charge, each special adds 2; it is full at 10.
- **What it does:** tap the full Owl and every egg on the board takes one hit, without using a move.
- **Why it might come back:** a comeback tool for corner eggs, and a natural shop item (a full Owl in the starter pack). The idea comes from [Match Masters' charge-up booster](https://naavik.co/deep-dives/match-masters-deconstruction/).
- **Why it is out for now:** it reads as an unrelated bar in the wireframes, adds 4 sprites and a tutorial pop-up, and the 3 mechanics are already covered by golden eggs.
- **If it returns:** show it as the mother bird on the nest rather than a separate owl, so it fits the theme.

## Two-week plan

The lifecycle must be playable with grey boxes by day 4, because it is the riskiest part; art concepts run in parallel and lock on day 3.

| Days | Producer and game designer | Developer and tech art | 2D artists |
| --- | --- | --- | --- |
| 1 to 2 | Lock rules and level table, pop-up copy | 7×7 swap, match, cascade with squares | Concept round: the 3 questions above |
| 3 to 4 | Level 1 layout and script | Eggs, hits, chicks, birds flying to eggs | Lock style; tiles and eggs |
| 5 to 7 | Levels 2 and 3 layouts, first playtests | Specials, combos, golden eggs, goal and moves | Chicks, birds, golden egg set, specials |
| 8 to 10 | Tune moves from playtests | Pop-ups, map, Aviary, shop mock, landscape layout | Backgrounds, map, UI kit |
| 11 to 12 | Bug triage, sound list final | Juice: VFX, sound hookup, no-wait input | Animation frames, polish |
| 13 to 14 | Record win and lose video, slides | APK build, device test | Key art for the slides |

**Open questions**

- Who draws the concept round, and by which day?
- Should a lost level show how many birds were missing, to make the near-miss visible?

## Sources

**Coding the match-3 and feel (used in the prototype):** [How to make a game like Candy Crush, part 3 (Kodeco)](https://www.raywenderlich.com/?p=132117) · [The logic behind match-3 games (Azumo)](https://azumo.com/insights/the-logic-behind-match-3-games) · [Phaser match-3 tutorial](https://generalistprogrammer.com/tutorials/phaser-match-3-puzzle-tutorial) · [Six Match postmortem: junction matches](https://gamedeveloper.com/design/six-match-or-how-i-learned-to-stop-worrying-and-finish-the-game) · [CS50 Games match-3 notes](https://cs50.harvard.edu/games/notes/3/) · [Juice it or lose it (video)](https://www.youtube.com/watch?v=Fy0aCDmgnxg) · [Angry Birds Match hatchlings (App Store story)](https://apps.apple.com/us/story/id1293104353)


- [Playrix level design rules](https://gameworldobserver.com/2019/09/27/playrix-levels-elements-match-3), Game World Observer
- [Royal Match: the new king from Turkey](https://www.deconstructoroffun.com/blog/2021/3/21/royal-match-the-new-king-from-turkey), Deconstructor of Fun
- [5 simple UX lessons from Royal Match](https://thisweekinliveops.substack.com/p/5-simple-ux-lessons-from-royal-match)
- [Royal Match deep dive](https://naavik.co/deep-dives/royal-match/), Naavik
- [Royal Kingdom: will it outgrow its big brother](https://www.deconstructoroffun.com/blog/2024/07/01/royal-kingdom-will-it-outgrow-its-big-brothers-influence), Deconstructor of Fun
- [Royal Match obstacle breakdown](https://pranaysarepaka.substack.com/p/royal-match-breakdown-part-3)
- [Candy Crush's 10-year reign](https://naavik.co/deep-dives/candy-crush-10-year-reign/), Naavik
- [Homescapes power-up combinations](https://playrix.helpshift.com/hc/a/14-homescapes/faq/16363-what-power-up-combinations-are-available-in-the-game), Playrix FAQ
- [Gardenscapes tips: moves and leftover moves](https://www.talkandroid.com/460356-gardenscapes-new-acres-tips-strategies/), TalkAndroid
- [Time Blast and blast readability](https://www.deconstructoroffun.com/blog/2024/9/2/time-blast-will-it-revive-the-blast-subgenre), Deconstructor of Fun
- [Toon Blast Level 1](https://www.youtube.com/watch?v=Np6E8kFnzz0) and [Gardenscapes Level 1](https://www.youtube.com/watch?v=cqS_iKKShtM), YouTube
