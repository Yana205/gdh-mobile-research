# Egg Watch: GDD and 3-level progression

*Focus proposal · updated Dec 7, 2026 (v3 rules) · [▶ Play the prototype](play/egg-watch/) · editable version: [Concept Studio](studio.html)*

## Overview

Egg Watch is a swipe match-3 in the Candy Crush mould. The tiles are birds; the eggs are fixed stones on the board. Match birds next to an egg to crack it, match next to it again to hatch it, and the new bird flies away. Three levels, three mechanics, playable in 2 to 4 minutes a level.

**Pitch:** Swipe birds into lines of 3 around speckled eggs. Two matches crack and hatch each egg, and every hatchling flies off to join the flock.

**Fantasy:** a gentle nest-sitter. You are not fighting anything; you are helping a clutch of eggs become a flock.

**Why it is easy to build:** the egg is a standard multi-hit blocker (the Royal Match box or Candy Crush jelly pattern): it never moves, it only counts hits. There are no chicks, no flying targets and no meter, so the whole game is one match-3 loop plus a hit counter.

| Brief requirement | How Egg Watch meets it |
| --- | --- |
| 3 levels | Hatchery (tutorial), Meadow (normal), Storm Ridge (hard) |
| 3 mechanics | Swipe match · Eggs that crack and hatch · Feather special (4 in a line) |
| Win and lose states | Win: hatch the goal number of eggs. Lose: out of moves |
| Menu | Splash, Nest Map, Pause |
| Pop-ups | Level goal, Win, Out of moves, Starter pack, Pause |
| Sound | 9 events, listed under Screens, pop-ups and sound |
| Square board, reflows | 6×6 and 7×7 boards; the HUD moves to a side column in landscape |

**Design pillars**

1. **Read at a glance.** Birds are birds, eggs are eggs. Eggs are the only piece that never moves.
2. **Every hatch is a party.** Crack and hatch each get their own sound and animation; the hatch, with the bird flying off, is the biggest one.
3. **Few elements, clear rules.** 4 to 5 bird types, 1 to 2 egg types, 1 special.
4. **Fail close, retry fast.** A lost level should usually end one egg short, and retry has no loading screen.

## Core rules

The player swipes to swap two neighbouring birds; a swap that makes a line of 3 or more is kept and costs one move, any other swap slides back for free. Eggs can't be swiped: trying it shakes the egg and, in level 1, shows the tip "Eggs don't move: match birds next to them".

**Board:** square, gravity down, refill from the top. Eggs stay in their cell; birds above an egg fall past it into the free cells below. When an egg hatches its cell becomes free and birds fall into it.

**Mechanic 1: Swipe match.** 3 or more birds of one type in a row or column clear. Cascades from refills are free.

**Mechanic 2: Eggs (the goal)**

| Stage | What the player sees | Trigger |
| --- | --- | --- |
| Whole egg | Speckled egg, counter 0/2 | Level start |
| Stage 1: cracked | One crack line, wobble, counter 1/2 | A match in a cell next to it (up, down, left or right) |
| Stage 2: hatched | Shell bursts, a chick flies off the top of the board, the cell frees | A second match next to it |

An egg takes at most 1 hit per cascade step, so one big match can't hatch it alone. The HUD shows two requirements: moves left and eggs left to hatch.

**Mechanic 3: Feather (from level 2).** A line of 4 leaves a Feather bird on the swapped cell. When that bird is matched, the Feather clears its whole row (or column) and hits every egg on that line once. This is the answer to eggs that are hard to reach.

**New egg in level 3: Big golden egg.** Needs 3 matches next to it (0/3 → 1/3 → 2/3 → hatch) and releases a bigger bird. Same rule as the normal egg, one more hit, so it adds difficulty without new code.

**Win:** the goal number of eggs hatched. **Lose:** moves reach 0 with the goal unmet; the Out of moves pop-up offers +5 moves.

## How many bird types?

The bird count is the main difficulty dial. A simulation of 400 random boards per case (tools/egg-watch-bird-count-sim.py) measured how many swaps are available and how often the board plays itself through free cascades:

| Board | Bird types | Valid swaps on a fresh board | Swipes that trigger a free cascade | Boards with no move |
| --- | --- | --- | --- | --- |
| 6×6 | 3 | 19.9 | 72% | 0% |
| 6×6 | **4** | **13.3** | **56%** | **0%** |
| 6×6 | 5 | 9.1 | 38% | 0% |
| 7×7 | 4 | 19.4 | 61% | 0% |
| 7×7 | **5** | **13.6** | **40%** | **0%** |
| 7×7 | 6 | 10.4 | 32% | 0% |

**Minimum is 4 bird types.** With 3 types about three swipes in four cascade on their own, so the board plays itself and the player's choice doesn't matter. 4 types on 6×6 keeps plenty of moves for a tutorial; 5 types on 7×7 gives the same number of moves on a bigger board with fewer free cascades. 6 types starts producing dead boards on small grids, so the game never goes above 5.

## Three-level progression

Each level adds one thing: level 2 a bigger board, one more bird and the Feather; level 3 the big golden egg.

| | 1 Hatchery | 2 Meadow | 3 Storm Ridge |
| --- | --- | --- | --- |
| Difficulty | Tutorial, easy | Normal | Hard |
| Board | 6×6 | 7×7 | 7×7 |
| Bird types | 4 | 5 | 5 |
| Eggs | 3 normal | 5 normal | 4 normal + 2 big golden |
| Goal | Hatch 3 | Hatch 5 | Hatch 6 |
| Moves | 10 | 18 | 22 |
| New element | Egg (crack, hatch) | Feather, +1 bird, bigger board | Big golden egg (3 hits) |
| Bot playtest | Won every run, 8 to 10 moves left | Won 6 of 8 | Won 5 of 8 |
| Mood | Morning | Midday | Dusk |

The playtest bot plays the first move it finds next to any egg and does not aim; real players aim, so expect slightly better results than the bot. Rule found while tuning: never put an egg in a corner. A corner egg has only 2 neighbours and was the egg left unhatched in almost every lost run.

**Level 1: Hatchery (tutorial).** A hand shows the first swap next to an egg. Tips, one at a time: "Swipe birds to make 3 next to the egg" → "Cracked! One more match next to it" → "It hatched! The bird flies away. Hatch them all". Almost unloseable; lock it once it tests well.

**Level 2: Meadow.** Bigger board, a fifth bird type, five eggs spread across the board. The goal pop-up introduces the Feather: match 4 in a line.

**Level 3: Storm Ridge.** Two big golden eggs among four normal ones; the golden eggs are where the moves run out.

**What to borrow, with references**

- Max 3 to 4 element types per level, new ideas early: [Playrix level design rules](https://gameworldobserver.com/2019/09/27/playrix-levels-elements-match-3)
- Multi-hit blockers as the difficulty lever: [Royal Match obstacle breakdown](https://pranaysarepaka.substack.com/p/royal-match-breakdown-part-3)
- Level 1 as a scripted, unloseable tutorial: [Toon Blast Level 1](https://www.youtube.com/watch?v=Np6E8kFnzz0) and [Gardenscapes Level 1](https://www.youtube.com/watch?v=cqS_iKKShtM)
- Freeze the first levels once they test well: [Royal Kingdom analysis](https://www.deconstructoroffun.com/blog/2024/07/01/royal-kingdom-will-it-outgrow-its-big-brothers-influence)

## Screens, pop-ups and sound

| Screen | What is on it |
| --- | --- |
| Splash | Logo, an egg, Tap to start |
| Nest Map | 3 nests along a branch (one per level) with stars, coins, Sources and Sound buttons |
| Board + HUD | Board; pause; moves left; eggs left to hatch; level name. Portrait: HUD on top. Landscape: HUD beside the board |

| Pop-up | When | Offer or content |
| --- | --- | --- |
| Level goal | Level start | "Hatch 5 eggs · 18 moves" and what the level teaches |
| Win | Goal met | 1 to 3 stars by moves left, coins, Next nest |
| Out of moves | Moves reach 0 | Watch an ad (mock, 3 seconds) for +5 moves, 900 coins for +5 moves, or Give up. Shows how many eggs were missing |
| Starter pack | After winning level 1 | 2 Feathers placed on the level 2 board, one mock price, close button visible |
| Pause | Pause button | Resume, Restart level, Nest Map, Sound on/off |

**Mock monetization:** the Out of moves pop-up is the main sink, as in every top match-3; [about 95% of match-3 revenue comes from extra moves after a fail](https://naavik.co/deep-dives/candy-crush-10-year-reign/), and [Gardenscapes prices +5 moves at 900 coins](https://www.talkandroid.com/460356-gardenscapes-new-acres-tips-strategies/). Buying is mocked: tapping a price grants the item.

| Sound event | Sound |
| --- | --- |
| Swap | Soft leaf rustle |
| Swap back | Short wooden knock |
| Tap an egg | Dull knock (it doesn't move) |
| Match | Light pluck, pitch rises with cascade depth |
| Crack | Small eggshell tick |
| Hatch | Shell pop, a cheep, wing flutter |
| Feather | Whoosh along the line |
| Win | Rising dawn-chorus jingle |
| Lose | Two falling notes, no harsh buzz |

## Wireframes and art

Three moments from the playable build (Level 1, 390×844), as greybox wireframes. Pink labels name each UI element; dashed ovals are eggs with their hit counter; the pink arrow is the player's swipe.

| Moment | Wireframe | Generated art |
| --- | --- | --- |
| **01 Idle board, no player input** | ![Idle board wireframe](play/egg-watch/wireframes/01-idle-board.png) | ![Idle board generated art](play/egg-watch/art/01-idle-board-art.png) |
| **02 First match next to an egg → it cracks (stage 1)** | ![Crack wireframe](play/egg-watch/wireframes/02-hatch-by-swipe.png) | ![Hatch by swipe generated art](play/egg-watch/art/02-hatch-by-swipe-art.png) |
| **03 Second match next to the cracked egg → it hatches and the bird flies away** | ![Hatch wireframe](play/egg-watch/wireframes/03-swipe-bird-fledge.png) | ![Hatch generated art](play/egg-watch/art/03-swipe-bird-fledge-art.png) |

**Art status:** the two generated concepts were made for the earlier rules (food tiles, chicks that move). Keep their style, logo, HUD frame and egg look; the board tiles need to be redrawn as 5 birds. A third concept is still to come.

**Concept sheets** from the earlier round (style reference only):

| 01 Idle board sheet | 02 Hatch by swipe sheet |
| --- | --- |
| ![Idle board concept sheet](play/egg-watch/art/01-idle-board-sheet.png) | ![Hatch by swipe concept sheet](play/egg-watch/art/02-hatch-by-swipe-sheet.png) |

## Art concept brief

Chunky, round, soft-shaded 2D with one strong silhouette per bird and a palette that shifts from morning to dusk across the levels. About 20 sprites in total.

- Birds: 5 types that differ in both colour and shape (round chick, small songbird, parrot, long-legged flamingo, penguin), so colour-blind players can tell them apart. Each fills about 80% of its cell.
- Eggs: tall speckled ovals on a nest base, clearly different from every bird. They must look heavy and fixed.
- The hatch is the hero moment: shell bursts, a small bird pops out and flies off the top.

**Three concept questions for the artists to answer first**

1. A 6×6 board mock-up at phone size with 4 birds and 1 egg in each stage: does every piece read at 48 px?
2. Egg whole → cracked → hatching → bird flying off, as a 4-frame strip: does it feel like a reward?
3. The Nest Map in three moods (morning, midday, dusk): does it read as one journey?

| Asset group | Items | Count |
| --- | --- | --- |
| Bird tiles | Yellow chick, blue songbird, green parrot, pink flamingo, grey penguin | 5 |
| Feather overlay | Row and column versions | 2 |
| Normal egg | Whole, cracked | 2 |
| Big golden egg | Whole, 1 crack, 2 cracks | 3 |
| Hatchlings in flight | Small bird, big golden bird | 2 |
| Backgrounds | Morning, midday, dusk | 3 |
| Screens | Splash art, Nest Map | 2 |
| UI kit | Buttons, pop-up panel, counters, stars, coin, icons | 1 kit |

| Moment | Animation | VFX |
| --- | --- | --- |
| Match | Birds squash and pop | Feather puff in the bird's colour |
| Crack | Egg wobbles, crack line appears | 2 to 3 shell flecks |
| Hatch | Shell bursts, bird pops out and flies off the top | Shell pieces, a ring of light, a trail behind the bird |
| Tap an egg | Short shake | none |
| Feather | Line sweeps the row or column | Wind streak |
| Win | Leftover moves become birds flying off | Confetti feathers |

Keep every animation short and don't make the player wait ([5 UX lessons from Royal Match](https://thisweekinliveops.substack.com/p/5-simple-ux-lessons-from-royal-match)).

## Removed: Mother Owl

The Mother Owl meter (charge with matches, tap to hit every egg) is cut. It isn't needed: the Feather already solves hard-to-reach eggs, and level tuning plus not placing eggs in corners does the rest. Cutting it removes a meter, a tap target, 4 sprites and a tutorial step, and keeps the screen to board + HUD.

## Two-week plan

| Days | Producer and game designer | Developer and tech art | 2D artists |
| --- | --- | --- | --- |
| 1 to 2 | Lock rules and level table, pop-up copy | Swap, match, cascade with grey squares | Concept round: the 3 questions above |
| 3 to 4 | Level 1 layout and tutorial script | Fixed eggs, hit counter, gravity past eggs, hatch | Lock style; 5 birds and the egg |
| 5 to 7 | Levels 2 and 3 layouts, first playtests | Feather, big egg, goal and moves | Golden egg, hatchlings, Feather |
| 8 to 10 | Tune moves from playtests | Pop-ups, Nest Map, shop mock, landscape layout | Backgrounds, map, UI kit |
| 11 to 12 | Bug triage, sound list final | Juice: VFX, sound hookup | Animation frames, polish |
| 13 to 14 | Record win and lose video, slides | APK build, device test | Key art for the slides |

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
