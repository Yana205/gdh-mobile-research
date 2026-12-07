# Egg Watch: GDD + TDD

*Updated Dec 7, 2026 · [▶ Play the prototype](play/egg-watch/) · [What to steal](steal.html)*

## At a glance

A swipe match-3 like Candy Crush. **Birds are the tiles. Eggs are fixed stones.** A match next to an egg cracks it; a second match next to it hatches it and the bird flies away. Hatch the goal number of eggs before moves run out.

| | L1 Hatchery | L2 Meadow | L3 Storm Ridge |
| --- | --- | --- | --- |
| Board | 6×6 | 7×7 | 7×7 |
| Bird types | 4 | 5 | 5 |
| Eggs | 3 normal | 5 normal | 4 normal + 2 big golden |
| Goal · moves | Hatch 3 · 10 | Hatch 5 · 18 | Hatch 6 · 22 |
| New this level | Swipe, crack, hatch | Bigger board, +1 bird, Feather (4 in a line clears its row or column) | Big golden egg (3 hits) |

**Brief check:** 3 levels · 3 mechanics (swipe match, eggs, Feather) · win and lose · menu (Splash, Nest Map, Pause) · pop-ups (Level goal, Win, Out of moves, Starter pack, Pause) · sound · square board that reflows in landscape.

**Every level is fixed:** the same start board and the same refill order every time, so a level plays the same on every playtest and is easy to code and tune (see TDD).

## Level 1 deconstructed

Level 1 is the template. Levels 2 and 3 reuse the same components, behaviours and animation library; only the numbers in the table above change.

### 1. Layout

| 01 Idle board | 02 First match → crack | 03 Second match → hatch |
| --- | --- | --- |
| ![Idle board wireframe](play/egg-watch/wireframes/01-idle-board.png) | ![Crack wireframe](play/egg-watch/wireframes/02-hatch-by-swipe.png) | ![Hatch wireframe](play/egg-watch/wireframes/03-swipe-bird-fledge.png) |

| Item | Where | Value |
| --- | --- | --- |
| Board | Centre, square, as wide as the screen allows | 6×6 cells |
| Eggs (fixed, never move) | Row 3 col 3 · row 4 col 5 · row 5 col 2 | 3 eggs, 2 hits each |
| Birds | Every other cell | 4 types: yellow, blue, green, pink |
| Rule | No egg in a corner (only 2 neighbours, too hard to reach) | |

### 2. UI components

| Component | Shows | Behaviour | Steal |
| --- | --- | --- | --- |
| Pause button | ⏸ | Opens Pause: Resume, Restart, Nest Map, Sound | |
| Moves counter | "10 moves left" | −1 per kept swap; pulses on change; turns red at 3 | [ccs-01](steal.html#item=ccs-01) |
| Goal counter | "3 eggs to hatch" | −1 per hatch; pulses on change | |
| Level tag | "L1 Hatchery" | Static | |
| Egg hit counter | "0/2" on each egg | 0/2 → 1/2 → hatch | [rm-08](steal.html#item=rm-08) |
| Tip bar | One line under the board | L1 tutorial lines, then hidden | [tb-02](steal.html#item=tb-02) |
| Tutorial hand | 👆 sliding between 2 birds | Shows the first swap next to an egg; repeats until the player swipes | [tb-02](steal.html#item=tb-02) |
| Mascot (planned) | Mother bird by the HUD | Idle blink; cheers on a hatch; looks worried at 3 moves left. Cosmetic only, no rules | [rm-03](steal.html#item=rm-03) |

### 3. Touch flow

![What happens when a finger touches the board](play/egg-watch/gdd/touch-flow.svg)

| Input | Rule | What the player sees and hears | Steal |
| --- | --- | --- | --- |
| Touch an egg | Eggs can't move | Egg shakes 300 ms, dull knock; L1 tip "Eggs don't move: match birds next to them" | |
| Drag a bird ≥ 30% of a cell (or tap two neighbours) | Swap with the neighbour | Bird lifts ×1.12, swaps in 170 ms, leaf rustle | [rm-02](steal.html#item=rm-02) |
| Swap makes no line | Swap refused, no move spent | Slides back in 180 ms, wooden knock | |
| Swap makes 3+ in a line | Moves −1, birds clear | Birds pop in 160 ms, feather puff in their colour, pluck sound | [rm-01](steal.html#item=rm-01) |
| Cleared bird was next to a whole egg | 1st hit | Egg wobbles, crack line, 0/2 → 1/2, shell flecks, tick | [rm-08](steal.html#item=rm-08) |
| Cleared bird was next to a cracked egg | 2nd hit: hatch | Shell bursts 450 ms, ring of light, bird flies off the top 700 ms, cell frees, goal −1, cheep | [rm-01](steal.html#item=rm-01) |
| Gaps on the board | Gravity | Birds fall past eggs, new birds drop in from the top 260 ms | |
| New line after the fall | Cascade, free | Same pop; pitch rises each step; "Nice!" / "Great!" text | |
| Input during a cascade | Ignored in the prototype; accept it in Unity | | [rm-02](steal.html#item=rm-02) |
| No touch for 3.5 s | Hint | Two birds of a good swap pulse | |
| No valid swap left | Shuffle | Birds reshuffle with a shake, eggs stay | [rm-11](steal.html#item=rm-11) |

One egg takes at most 1 hit per cascade step, so a big match can't hatch it alone.

### 4. Tutorial beats (L1 only)

| Beat | Tip line | Wireframe |
| --- | --- | --- |
| Start | "Swipe birds to make 3 next to the egg" + hand | 01 |
| First crack | "Cracked! One more match next to it" | 02 |
| First hatch | "It hatched! The bird flies away. Hatch them all" | 03 |

### 5. Animation and sound library (shared by all 3 levels)

| Moment | Animation | Time | Sound | Steal |
| --- | --- | --- | --- | --- |
| Select | Bird scales ×1.12 | instant | soft pop | |
| Swap | Birds trade places | 170 ms | leaf rustle | |
| Swap back | Slide back + small shake | 180 ms | wooden knock | |
| Pop | Bird scales up and fades, 5 puffs | 160 ms | pluck, pitch up per cascade | [rm-01](steal.html#item=rm-01) |
| Crack | Wobble + crack line + 3 flecks | 320 ms | shell tick | |
| Hatch | Shell bursts, ring, bird flies off with a trail | 450 + 700 ms | pop, cheep, flutter | |
| Fall | Drop with a small bounce | 260 ms | none | |
| Egg refuses | Shake | 300 ms | dull knock | |
| Feather (L2+) | Light sweeps the row or column | 400 ms | whoosh | |
| Big golden egg (L3) | Same as crack and hatch, gold flecks, big bird | same | deeper tick | |
| Win | Stars pop in, coins count up | about 1 s | rising jingle | |
| Lose | Pop-up drops in | 280 ms | two falling notes | |

Keep everything short, keep debris "just enough", make pieces fill about 80% of a cell, and use a few saturated colours with distinct shapes ([rm-01](steal.html#item=rm-01), [tb-04](steal.html#item=tb-04)).

## Levels 2 and 3

Same layout, components, touch flow and animation library as level 1. What changes:

| | L2 Meadow | L3 Storm Ridge |
| --- | --- | --- |
| Board | 7×7 | 7×7 |
| Eggs | 5: r2c2, r2c6, r4c4, r6c2, r6c6 | 4 normal: r2c4, r3c2, r3c6, r6c2 · 2 big golden: r5c4, r6c6 |
| New input result | A 4-in-a-line leaves a Feather bird; matching it clears its line and hits every egg on it | A big golden egg needs 3 hits (0/3 → 1/3 → 2/3 → hatch) |
| Goal pop-up teaches | "Match 4 in a row to make a Feather" | "The big golden egg needs 3 matches" |
| Mood | Midday | Dusk |

One new idea per level, at most 3 to 4 element types per level ([gs-01](steal.html#item=gs-01)). Freeze level 1 once it tests well ([rk-03](steal.html#item=rk-03)).

**Bird count:** 4 types is the minimum. With 3, about 3 swipes in 4 set off free matches on their own and the game plays itself; with 4 on 6×6 there are about 13 valid swaps on a fresh board and 56% of swipes cascade; 5 on 7×7 gives the same number of swaps with 40% cascades.

## Screens and pop-ups

| Screen or pop-up | Content |
| --- | --- |
| Splash | Logo, an egg, Tap to start |
| Nest Map | 3 nests on a branch, stars, coins, sound |
| Board + HUD | As in level 1 above |
| Level goal | "Hatch 3 eggs · 10 moves" and what the level teaches |
| Win | 1 to 3 stars by moves left, coins, Next nest |
| Out of moves | +5 moves for a mock ad or 900 coins, or Give up; shows eggs missing ([gs-05](steal.html#item=gs-05), [ccs-01](steal.html#item=ccs-01)) |
| Starter pack | After L1: 2 Feathers on the L2 board, mock price |
| Pause | Resume, Restart, Nest Map, Sound |

## Art

The earlier generated concepts used the old rules (food tiles, chicks), so they are removed. New concepts are pending; paste these into Gemini (one image each) and the results go here.

**Shared style line (add to every prompt):** *Casual mobile puzzle game art, chunky round soft-shaded 2D, thick clean outlines, bright saturated colours on a soft desaturated background, every piece readable at 48 px, no text except the numbers given, no watermark.*

1. **Idle board (portrait phone screen, 9:19.5):** A match-3 game screen. Top HUD bar with four rounded panels: a pause button, a counter "10", a counter "3" with a small egg icon, a level tag "L1". Below it a square 6×6 grid of rounded cells on a morning meadow background with grass and soft clouds. 33 cells hold cute round bird heads in four types: yellow round chick, blue songbird, green parrot, pink flamingo. 3 cells hold large cream speckled eggs sitting in small straw nests; the eggs look heavier and bigger than the birds. A small mother-bird mascot sits on a branch beside the HUD.
2. **Crack moment (same screen):** The same board mid-move. Three yellow chicks in a row have just popped into soft yellow feather puffs right next to one egg. That egg is wobbling with one zigzag crack line and a few shell flecks; its small badge reads "1/2". A thin pink arrow shows the swipe that made the line.
3. **Hatch moment (same screen):** The same board. A second match next to the cracked egg: the shell bursts into pieces with a white ring of light, and a tiny fluffy blue bird flies up out of the board toward the top of the screen with a short sparkle trail. The goal counter reads "2". The mascot cheers.
4. **Asset sheet (white background, grid layout):** Five bird tiles front-facing in rounded squares: yellow round chick, blue songbird, green parrot, pink flamingo, grey penguin. Egg in 3 states: whole, cracked, bursting. Big golden egg in 4 states: whole, 1 crack, 2 cracks, bursting. A hatchling bird in flight and a bigger golden bird in flight. A feather overlay icon. A mother-bird mascot in 3 poses: idle, cheering, worried.

## TDD: technical design

Structure follows the [Game Design Skills TDD guide](https://gamedesignskills.com/game-design/technical-design-document/) (overview, scope, architecture, technical solution, testing, risks, conventions), cut down to what this 2-week build needs.

### Overview and scope

| | |
| --- | --- |
| Engine | Unity 2D (URP), C#, Android APK, portrait + landscape |
| In scope | 3 fixed levels, swipe match, eggs (2 and 3 hits), Feather, the pop-ups above, sound, Nest Map |
| Out of scope | Random levels, other specials (bomb, colour bomb), boosters, Mother Owl meter, real purchases or ads, saving beyond stars and coins |
| Main rule for code | No `Random` in gameplay. Every level is data; the same swipes always give the same board |

### Architecture

| Script | Job | Knows about |
| --- | --- | --- |
| `LevelData` (ScriptableObject) | Size, moves, goal, grid, refill, flags | nothing |
| `Board` | Plain C# grid of `Piece` (Bird or Egg): find lines, apply hits, gravity, refill. No Unity code | `LevelData` |
| `GameController` | State machine: Idle → Swapping → Resolving → Idle / Won / Lost; counts moves and hatches | `Board`, `GameEvents` |
| `InputController` | Touch → cell; drag ≥ 30% of a cell or tap-tap → swap request | `GameController` |
| `BoardView` | Spawns and tweens piece sprites from board changes | `GameEvents` |
| `GameEvents` | C# events: `Swapped`, `SwapRefused`, `Cleared(cells)`, `EggCracked(cell)`, `EggHatched(cell)`, `Fell(moves)`, `Cascade(depth)`, `Won`, `Lost` | nothing |
| `Fx` / `Sfx` | Listen to `GameEvents`; play the animation and sound library | `GameEvents` |
| `HUD`, `Popups`, `NestMap` | UI | `GameEvents`, `GameController` |

Art and tech art only touch `BoardView`, `Fx` and `Sfx`; they can change any animation without touching rules.

### Level data (fixed)

Grid strings, one per row: digit = bird type (0 yellow, 1 blue, 2 green, 3 pink, 4 grey), `E` = egg, `G` = big golden egg. Refill is one fixed string; column *c* reads it from its own pointer (start offset `c × 5`, wraps around).

```
Level 1  6×6  moves 10  goal 3  feather off
303020
132332
21E323
1121E3
2E0221
112001
refill 133213022022111111200103113201233102322032111031

Level 2  7×7  moves 18  goal 5  feather on
0230224
4E233E4
4314301
110E201
4213014
4E442E3
0424243
refill 333113033304211344132313304123332010032011102111

Level 3  7×7  moves 22  goal 6  feather on
1443241
411E342
1E103E4
3131201
144G023
2E133G1
4401133
refill 341241334044020444223130424044222321344240324214
```

Each grid was checked: no line at the start, 10 to 13 valid swaps, at least 5 of them next to an egg. The web prototype still picks bird colours at random around the same egg positions; the Unity build uses these grids. Move counts come from the prototype and should be re-checked in the first playtest of the fixed grids.

### Core loop (Board)

1. **Swap request** (a, b): refuse if either is an egg or they are not neighbours. Swap; if `FindLines()` is empty, swap back and raise `SwapRefused` (no move spent).
2. **Resolve**, repeat while lines exist:
   - `FindLines()`: one horizontal scan and one vertical scan; a run of 3+ of the same bird type; eggs break runs.
   - Feather (L2+): a run of 4+ keeps one bird as a Feather (the swapped cell, else the middle). A Feather in a cleared run clears its row or column too.
   - Collect eggs next to (up, down, left, right) any cleared cell, or on a Feather line; each takes 1 hit this step (a set, so never 2).
   - Clear the birds; raise `Cleared`. Apply hits: `hp − 1`; `hp > 0` → `EggCracked`; `hp = 0` → remove the egg, `EggHatched`, hatched + 1.
   - **Gravity:** per column, from the bottom, list the non-egg cells; move the remaining birds down into them in order; fill the top ones from the refill string. Eggs never move.
3. **End of turn:** hatched ≥ goal → Won; moves = 0 → Lost; no valid swap → shuffle bird types with a fixed seed until there is a swap and no line.

### Testing

| Test | How |
| --- | --- |
| Rules | Edit-mode unit tests on `Board`: a match next to an egg cracks it; two hatch it; a refused swap costs nothing; eggs never move; the same input list gives the same final board |
| Levels | A test plays a fixed list of swaps per level and checks the result never changes (replay test) |
| Balance | Designers play each level 5 times; target L1 always won, L2 about 3 in 4, L3 about half |
| Device | 1 low-end Android phone, portrait and landscape, 60 fps during a 5-step cascade |

### Risks

| Risk | Fallback |
| --- | --- |
| Fixed refill creates a dead board | Fixed-seed shuffle (step 3) |
| Cascades feel slow | Accept input during cascades; keep every tween to the times above |
| Big golden egg in a hard spot | Move it one cell inward; no corners |
| Art late | Ship with greybox sprites like the wireframes |

### Conventions and code management

C# PascalCase for types and methods, camelCase for fields; one class per file; no logic in `Update` except input. Git with `main` always building; one branch per feature, merged after a quick review; level data changes go in their own commits.

### Two-week plan

| Days | Design | Code and tech art | Art |
| --- | --- | --- | --- |
| 1 to 3 | Lock this doc and the 3 grids | `Board` + unit tests, greybox swap and match | Gemini concepts → style lock |
| 4 to 7 | Tutorial script, pop-up copy | Eggs, gravity past eggs, events, HUD; L1 playable | 5 birds, eggs, hatch strip |
| 8 to 10 | Playtest and tune moves | Feather, golden egg, pop-ups, Nest Map, landscape | Backgrounds, UI kit, mascot |
| 11 to 14 | Record win and lose video | Fx and Sfx polish, APK, device test | Animation polish, key art |

## Sources

- Match-3 coding: [Kodeco: how to make a game like Candy Crush, part 3](https://www.raywenderlich.com/?p=132117) · [Azumo: the logic behind match-3 games](https://azumo.com/insights/the-logic-behind-match-3-games) · [Phaser match-3 tutorial](https://generalistprogrammer.com/tutorials/phaser-match-3-puzzle-tutorial) · [CS50 Games match-3 notes](https://cs50.harvard.edu/games/notes/3/)
- Feel: [Juice it or lose it (video)](https://www.youtube.com/watch?v=Fy0aCDmgnxg) · [Royal Match, Deconstructor of Fun](https://www.deconstructoroffun.com/blog/2021/3/21/royal-match-the-new-king-from-turkey) · [5 UX lessons from Royal Match](https://thisweekinliveops.substack.com/p/5-simple-ux-lessons-from-royal-match) · [Time Blast and board readability, Deconstructor of Fun](https://www.deconstructoroffun.com/blog/2024/9/2/time-blast-will-it-revive-the-blast-subgenre)
- Levels: [Playrix level design rules](https://gameworldobserver.com/2019/09/27/playrix-levels-elements-match-3) · [Royal Match obstacle breakdown](https://pranaysarepaka.substack.com/p/royal-match-breakdown-part-3) · [Royal Kingdom, Deconstructor of Fun](https://www.deconstructoroffun.com/blog/2024/07/01/royal-kingdom-will-it-outgrow-its-big-brothers-influence) · [Toon Blast Level 1](https://www.youtube.com/watch?v=Np6E8kFnzz0)
- Monetization: [Candy Crush's 10-year reign, Naavik](https://naavik.co/deep-dives/candy-crush-10-year-reign/) · [Gardenscapes moves pricing](https://www.talkandroid.com/460356-gardenscapes-new-acres-tips-strategies/) · [Royal Match deep dive, Naavik](https://naavik.co/deep-dives/royal-match/)
- Documents: [Technical Design Document guide, Game Design Skills](https://gamedesignskills.com/game-design/technical-design-document/)
