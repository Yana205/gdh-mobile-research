# A first match game for small teams: type, GDD template and theme

*GameDevelopHer design guide, December 2026. Based on a deep dive into Royal Kingdom, Gardenscapes, Homescapes, Candy Crush Soda Saga and Match Factory!, plus 2025–2026 market data.*

This page answers three questions for a small team making its first mobile match game. Should it be **match-3 (swap two pieces)** or **match-2 (tap a group to blast it)**? What should the game design document (GDD) contain? How do you give it a theme that feels unique without drawing fifty different blockers?

**The short answer:** build a match-2 tap-blast first. Use the fill-in GDD below. Design the world around **five elements that interact in many ways**, not many elements that each do one isolated thing.

**Context in four facts.**

- **Most of the money is in match-3, and it is closed to newcomers.** Match-3 earned **$4.8B in 2025** with flat growth, and **only 4 of 367 new match-3 launches ever passed $100K a month** ([Mobidictum/AppMagic](https://mobidictum.com/appmagic-casual-games-report-2025-summary/)).
- **Match-2 blast is far smaller and shrinking.** It made **$466M** in 2025 (same source).
- **The hits did not win with new ideas.** They win with a proven core, one twist and heavy polish. One analysis of Royal Match put it bluntly: "Nothing that Royal Match does is new" ([Deconstructor of Fun](https://www.deconstructoroffun.com/blog/2021/3/21/royal-match-the-new-king-from-turkey)).
- **So a first indie game should aim to learn and ship well, not to out-earn the leaders.**

**How to read the labels.** Throughout, **[S]** means a sourced finding and **[J]** means the writer's judgment. **[S, match-3]** means a sourced rule written for swap games, applied here to blast as a starting point.

## 1. Match-3 or match-2? Build a match-2 tap-blast first

**Recommendation (writer's judgment, grounded in the sources below): GameDevelopHer's first game should be a match-2 tap-blast.** The deciding factor is the team's goal. A first game for a small nonprofit team is about learning the full production loop (core, levels, economy, ship) and showing a finished, polished product. Neither subgenre is a realistic commercial opening, and match-2 gets the team to "finished and polished" faster.

The reasons, in order of weight:

1. **Less to build before it is fun.** Blast has no swap gesture, no invalid moves, no L/T pattern detection and no cascade chains to validate. One tap on any group of 2+ is the whole input. This is the writer's engineering judgment and is not sourced. The research found **no postmortem comparing prototype cost**. As a rough estimate, a playable blast core takes about 1–2 weeks against about 2–4 for swap.
2. **More readable and more strategic.** In Blast a move affects only the blasted pieces and the board shifts less, so play is **more deterministic and strategic**. Match-3 relies more on lucky cascades ([Deconstructor of Fun](https://www.deconstructoroffun.com/blog/2024/9/2/time-blast-will-it-revive-the-blast-subgenre)). Toon Blast ranks near the top for **visual clarity** (same source). That suits younger and newer players, and an education-focused audience.
3. **The level-design craft transfers.** Element budgets, staircases, saw-tooth difficulty and KPI tuning apply equally to both types. A team that ships blast can move to swap later.
4. **The theme carries more weight.** With a simpler input, distinctiveness has to come from the element set and the world, which is the point of section 3.

**The counter-argument, stated as strongly as possible:** match-3 swap is the **10x bigger market** ($4.8B against $466M in 2025) and the dominant input: **59% of top-500 match games used swapping in 2020, against 22% for collapse/blast** ([GameRefinery](https://gamerefinery.com/match3-meta-layers-matching-types)). Players arrive already trained. Almost all public design knowledge (Playrix's element talks, King's staircase, Gamigion's level rules) is written for swap. Blast has been in decline since 2023, and AppMagic's advice is to let it rest. Blast also carries a known design hazard: **levels get stuck more easily because a bad board often means certain defeat** ([Deconstructor of Fun](https://www.deconstructoroffun.com/blog/2024/9/2/time-blast-will-it-revive-the-blast-subgenre)), so tuning is harder. **If the team's goal changes to commercial traction or publisher interest, swap match-3 is the better bet.** Even then, the odds are extremely poor (4 of 367 launches).

**Mitigations if choosing blast:** ship a homing "rescue" power-up (Propeller-style) to reduce dead boards. Toon Blast's competitor Time Blast added power-up swapping and a smart Propeller to become "more of a hybrid" (same source). Allow a free reshuffle when no group of 2+ exists.

## 2. Fill-in GDD template: match-2 tap-blast

How to use it: copy the template and replace the example values. **[S]** marks a value backed by a source (see Sources at the end of this page). **[J]** marks the writer's judgment, to be validated by playtests. Where a number comes from a swap match-3 source, it is marked **[S, match-3]**: apply it to blast as a starting point, not a rule.

### 0. Document control
| Field | Guidance | Example |
|---|---|---|
| Working title | Short, theme-led | *Tide Pool* |
| Version / date / owner | Update every milestone | v0.3, 2027-01-15, design lead |
| One-line pitch | Verb + world + hook in ≤20 words | "Tap groups of shells to raise the tide and float lost pearls home." |

### 1. Vision and pillars
| Field | Guidance | Example |
|---|---|---|
| Pillars (3 max) | Each must veto features. Royal Match's edge was speed, readability and generosity, not novelty [S] | Fast (no loading between retries [S]), Readable (big, distinct pieces that contrast with the board [S]), Fair (every level beatable without boosters [S]) |
| What we will not build | Name the cuts up front. Threes' creators cut 6+ months of obstacles and monsters to keep the core [S] | No PvP, no deep decorate meta, no gacha in v1 [J] |

### 2. Target player and platform
| Field | Guidance | Example |
|---|---|---|
| Player | Who and in what session | Casual players and families; 2–5 minute sessions [J] |
| Platform | Portrait, one-thumb | Android + iOS portrait; plays offline (Homescapes advertises offline play [S]) |
| Accessibility | Colour is never the only cue | Each colour has a unique silhouette [J] |

### 3. Core rules
| Field | Guidance | Example |
|---|---|---|
| Input | One tap | Tap a group of ≥2 orthogonally connected same-colour pieces to clear it [J; genre convention] |
| Single piece tap | Decide: no effect, no move spent | Shake animation, no move used [J] |
| Gravity / refill | Down, refill from top. Optional board-rule twist (see Soda's reversed refill below a line [S]) | Default down; Tide levels reverse below the waterline [J] |
| Colours per level | Fewer colours = bigger groups = easier | 4 early, 5 standard, 6 for hard (Homescapes uses a 6-colour set [S]) [J] |
| Board size | Max grid; holes allowed | ≤9×10 in portrait [J] |
| Move limit | Modern levels are short | 15–20 moves typical [S, match-3]; tutorial levels 25+ [J] |
| No-move state | Blast dead-ends are a known risk [S] | Auto-reshuffle free; log it, because 2 reshuffles in one attempt = rework the level [S, match-3] |

### 4. Board and level geometry
| Field | Guidance | Example |
|---|---|---|
| Shapes | Change the shape between consecutive levels [S, match-3] | Rectangle, diamond, two islands, funnel |
| Spawners | Where pieces and goal items enter | Top row; pearl spawner on row 1 in Pearl levels |

### 5. Power-ups (specials)
| Field | Guidance | Example |
|---|---|---|
| Creation thresholds | Group size → power-up. Keep to 3 types in v1 | 5–6 → Line (row or column), 7–8 → Bomb (3×3), 9+ → Colour Orb (clears a colour) [J; genre convention, not verified] |
| Rescue power-up | Homing piece that targets goals, to fight dead boards [S] | 2×2 group → Gull that flies to a goal tile [J] |
| Combos | Blast convention: touching power-ups merge into one combo with the strongest effect [S] | Line+Line = cross; Line+Bomb = 3-wide cross; Orb+any = every piece of that colour becomes that power-up [J] |
| Activation | Tap to fire; costs a move [J] | — |

### 6. Blockers and goal items
| Field | Guidance | Example |
|---|---|---|
| Rule per element | Each element earns its place with one distinct behaviour, and behaviour matches appearance [S] | Sand: 1 hit from an adjacent blast. Crate: 2 layers. |
| Behaviour vocabulary | Pick from: explodes, blocks, falls, rises, colour-only, power-up-only [S, match-3] | Pearl rises underwater |
| Total in v1 | Small set, introduced slowly | 4–6 blockers across the first 100 levels [J] |
| Per level | Hard cap [S] | ≤3–4 element types per level [S, match-3] |
| Compatibility matrix | Master list of allowed pairs (Playrix never puts Ivy with Honey) [S] | See the matrix in section 3 |
| Introduction pace | Playrix adds 1–2 mechanics per update [S] | 1 new element every 10–15 levels for levels 1–60 [J] |

### 7. Goal types
| Field | Guidance | Example |
|---|---|---|
| Types | Collect, clear, bring down or float up. Later levels combine two goals [S] | Collect 30 blue; clear 12 sand; float 3 pearls |
| Central idea | Every level has one central idea [S] | "Wall of sand guards the pearls" |

### 8. Level design and difficulty curve
| Field | Guidance | Example |
|---|---|---|
| Shape of curve | Saw-tooth. Follow hard levels with lighter ones [S] | Every 10th level hard, next 2 easy [J] |
| Veteran difficulty | Come from objectives, constraints and layouts, not from flooding the board with blockers [S] | Fewer moves, split boards |
| Booster rule | Every level beatable without boosters [S] | Designer must beat each level unaided |
| Danger zone | Runs of consecutive 92–95%-difficulty levels drive quits [S] | Never place 2 levels above 90% loss rate back to back [J] |
| Target loss rate by band | No published targets exist [gap] | L1–20: <10%; L21–60: 20–40%; hard spikes ≤70% [J] |
| Content volume | Playrix soft-launched with 300 levels and 16 mechanics [S] | Indie launch: 60–100 levels, 5 elements [J] |

### 9. Tuning and testing
| Field | Guidance | Example |
|---|---|---|
| Human playtests | 10 plays per level; log goals left on losses, moves left on wins [S, match-3] | Spreadsheet per level |
| Bots | Simulate large numbers of plays for difficulty estimates; a support tool, not a replacement for judgement (King) [S] | Random-greedy bot, 1,000 runs/level [J] |
| Adaptive help | Match Factory makes the retry slightly easier after a fail [S] | +1 move per consecutive fail, max +3 [J] |

### 10. Economy
| Field | Guidance | Example |
|---|---|---|
| Lives | 5 max is universal across the five games [S] | 5 |
| Regen | 15–30 min per life [S] (Soda ~15, Homescapes ~25, Royal Kingdom 30) | 20 min [J] |
| Currency | One soft currency keeps it simple (Homescapes' deliberate choice) [S] | Coins only |
| Coins per win | Gardenscapes about 50 per level [S] | 50 + 10 per unused move [J] |
| Continue | +5 moves for 900 coins (Gardenscapes) [S] | +5 moves for 900 coins, or one rewarded ad per level [J] |
| Progress token | Stars earned only by winning, never sold [S] | 1 star per win |

### 11. Meta layer
| Field | Guidance | Example |
|---|---|---|
| Depth | 46% of top-500 puzzle games had no meta and 31% used decorate/build (2020) [S] | Light: one place restored over 60 levels [J] |
| Choice | Gardenscapes offers 1 of 3 decor styles per task [S] | 3 styles per object |
| Story | Optional; Playrix uses a single mascot (Austin) [S] | One guide character, 1 line per task [J] |

### 12. Live-ops (post-launch)
| Field | Guidance | Example |
|---|---|---|
| Win streak | Royal Kingdom unlocks at level 32; Time Blast at level 100 against ~300 for most competitors [S] | Streak of 3 → free Line at start, unlocks level 30 [J] |
| Season pass | Gardenscapes from level 35 [S] | Not in v1 [J] |

### 13. Screens and UX flow
| Screen | Must contain | Notes |
|---|---|---|
| Home / place | Play button with level number, lives, coins, star task list | One tap to play [J] |
| Level popup | Goals, move count, pre-level booster toggles | — |
| Board / HUD | Goals top, moves counter, in-level boosters | Goals top-middle (Royal Kingdom) [S] |
| Win | Leftover moves fire as power-ups for coins, +1 star [S] | Skippable |
| Out of moves | +5 moves offer, then life lost [S] | Show the remaining goal clearly |
| Restore / decor picker | 3 choices [S] | — |
| Shop, settings | Coin packs or ad rewards; sound, colour-blind mode | — |

### 14. Monetization
| Field | Guidance | Example |
|---|---|---|
| Model | IAP-only is possible (Match Factory is ad-free [S]); rewarded ads add an estimated 15–20% on top of IAP in Gossip Harbor [S] | Free + rewarded ads for continue and lives; no interstitials in v1 [J] |
| Price anchors | Coin packs from $2.99, bundles $9.99–29.99, pass $14.99 (Match Factory) [S] | One $1.99 "remove ads + 1,000 coins" pack [J] |

### 15. Analytics and KPIs
| KPI | Definition [S] | Target |
|---|---|---|
| Difficulty | Losses ÷ attempts per level | See section 8 |
| Dropout | Stuck on a level and inactive for 7 days | Flag any level with >5% [J] |
| Attempts to win | Mean attempts before first win | — |
| Retention | D1 / D3 | Benchmark: Match Factory 45% / 32% US iOS; Triple Match 3D 27% / 19% [S]. Indie goal: D1 ≥35% [J] |

### 16. Art and audio direction
| Field | Guidance | Example |
|---|---|---|
| Pieces | Big, saturated, distinct; contrast with the board [S] | 5 shells, each with its own silhouette |
| Speed | Short animations, no loading between retries [S] | Clear animation ≤0.3 s [J] |

### 17. Scope and milestones
| Milestone | Exit criterion | Example timing [J] |
|---|---|---|
| Core prototype | Tap, clear, gravity, 1 power-up, 5 test levels | Weeks 1–2 |
| Vertical slice | 3 elements, 20 levels, win/lose/continue, 1 restored object | Weeks 3–8 |
| Content complete | 5 elements, 60–100 levels, tuned with KPIs | Weeks 9–16 |
| Soft launch | Analytics live, 1 country | Week 18 |

## 3. Theme layer: five elements, many interactions

**This whole section is the writer's method.** It is built from sourced principles: King's rule that every element must earn its place with one distinct behaviour that matches its look ([PocketGamer.biz](https://www.pocketgamer.biz/crafting-candy-crushs-difficulty-blockers-level-design-ai-and-the-complexity-staircase)); Playrix's compatibility master list and cap of 3–4 element types per level ([Game World Observer](https://gameworldobserver.com/2019/09/27/playrix-levels-elements-match-3)); Soda's proof that one rule change creates a level family ([TouchArcade](https://toucharcade.com/2014/11/12/candy-crush-soda-saga-review/)); Royal Kingdom's villain that acts each move ([Deconstructor of Fun](https://www.deconstructoroffun.com/blog/2024/07/01/royal-kingdom-will-it-outgrow-its-big-brothers-influence)); and Threes' lesson that cutting beats adding ([Game Developer](https://gamedeveloper.com/design/-i-threes-i-co-creator-wohlwend-on-the-value-of-minimalist-game-design)).

**The method has five steps.**

**Step 1: write the fantasy as a single verb.** "Raise the tide", or "light the night". Every element must serve that verb.

**Step 2: fill five fixed roles, and only five.**

| Role | Job |
|---|---|
| **Matter** | The tappable piece |
| **Force** | The one power-up family |
| **Obstacle** | The blocker |
| **Treasure** | The goal item that moves |
| **Condition** | A board-wide rule that changes physics, like Soda's waterline |

**Step 3: give each element exactly one behaviour that a player can guess from its look.**

**Step 4: fill the 5×5 interaction matrix.** Five elements give **15 unique pairs**, counting each element with itself. Every cell must have a readable outcome or a deliberate "no effect". A cell that would confuse players goes on the forbidden list, as Playrix keeps Ivy and Honey apart.

**Step 5: mine the matrix for levels.** Each interesting cell is a level's "central idea". With at most 3–4 elements per level there are dozens of distinct pairings and triples, which is enough for about 100 levels before a sixth element is needed. The combinatorial count is arithmetic; "enough for 100 levels" is judgment. Introduce elements on a staircase, one at a time.

The test of elegance: **can a new player predict the result of any cell after seeing each element alone once?** If not, simplify the behaviour, not the matrix.

### Direction A: Tide Pool (full matrix)

**Verb:** raise the tide, float the pearls home. The core twist borrows Soda's reversed refill and makes it the theme, so the goal and the physics are the same idea.

The five elements:

| Element | Role | Behaviour |
|---|---|---|
| **Shells** | Matter | 5 colours |
| **Wave** | Force | Group of ≥5 creates a Wave. It clears its row and raises the Tide by 1 row |
| **Sand** | Obstacle | Cleared by 1 adjacent blast |
| **Pearl** | Treasure | Collected when it reaches the waterline from below |
| **Tide** | Condition | Below the line, gravity reverses and refills enter from the bottom |

Interaction matrix (row × column; the matrix is symmetric, so only the upper half is filled):

| × | Shells | Wave | Sand | Pearl | Tide |
|---|---|---|---|---|---|
| **Shells** | Group ≥2 clears; ≥5 makes a Wave | Wave clears every shell in its row | Blasting next to Sand cracks it | Clearing shells opens a path, so the Pearl moves into the gap | Underwater shells float up instead of falling |
| **Wave** | — | Touching Waves merge into a Surge: row + column, Tide +2 | Wave washes away all Sand in its row | Wave lifts a Pearl in its row up 1 tile | Every Wave raises the Tide 1 row (the main way to win) |
| **Sand** | — | — | Sand stacks into walls (no effect, deliberate) | Pearls rest on Sand and cannot pass it | Sand that the rising Tide covers dissolves |
| **Pearl** | — | — | — | Pearls stack (no effect, deliberate) | Above the line Pearls sink; below it they float up and are collected at the surface |
| **Tide** | — | — | — | — | Single board rule (n/a) |

Of the 15 cells, **12 produce a distinct, readable outcome and 3 are deliberate "no effect" cells**. Some of the level ideas that fall out of the matrix:

| Elements used | Level idea |
|---|---|
| Shell + Wave | "Make one Wave", level 3 |
| Pearl + Tide | "Raise the water under the pearls", level 12 |
| Sand + Pearl | "Pearls trapped on a sand shelf", level 20 |
| Wave + Sand + Tide | "Flood the dunes", level 35 |

The forbidden-pairs list starts empty and grows from playtests.

### Direction B: Lantern Night (sketch)

**Verb:** light the night before the dark spreads. The core twist borrows Royal Kingdom's "enemy acts every move" in a single element.

The five elements:

| Element | Role | Behaviour |
|---|---|---|
| **Lanterns** | Matter | 4–5 colours |
| **Spark** | Force | Group of ≥5. Lights a 3×3 area |
| **Shadow** | Obstacle | Spreads to 1 adjacent tile each move unless a blast touched it that move |
| **Moth** | Treasure | Moves 1 tile toward the most recent blast; collected at a lit edge |
| **Darkness** | Condition | Unlit tiles hide their piece colour until a neighbouring blast lights them |

The key matrix cells:

| Pair | Outcome |
|---|---|
| Spark × Shadow | Burns all Shadow in its 3×3 |
| Spark × Darkness | Permanently lights its area |
| Shadow × Darkness | Shadow spreads twice as fast in unlit areas |
| Moth × Spark | Moths fly 2 tiles toward a Spark |
| Moth × Shadow | A Moth touched by Shadow stops moving until freed |
| Lantern × Darkness | Hidden colours turn each tap into a small gamble that rewards lighting first |
| Spark × Spark | Merged Sparks make a Flare that lights a full row and column |

This direction is more tense and more strategic than Tide Pool. It carries more blast dead-end risk (hidden colours plus spreading Shadow). The safeguard is to introduce Darkness late, around level 40 or later, and never pair it with Shadow before level 60.

Both directions keep to five elements, need only one piece set plus four special sprites, and give the team a distinct identity without a large art budget. That is the same trade the biggest match games make at scale: **a known core, one memorable rule, and relentless polish**.

## Sources

- AppMagic, "Casual Puzzles in 2026" (May 2026): https://appmagic.rocks/blog/puzzles-in-2026
- AppMagic, Casual Report H1 2026: https://appmagic.rocks/research/casual-report-H12026
- Mobidictum, AppMagic Casual Games Report 2025 summary: https://mobidictum.com/appmagic-casual-games-report-2025-summary/
- Deconstructor of Fun, "Time Blast: will it revive the Blast subgenre?" (Sep 2024): https://www.deconstructoroffun.com/blog/2024/9/2/time-blast-will-it-revive-the-blast-subgenre
- Deconstructor of Fun, "Royal Match: the new king from Turkey" (Mar 2021): https://www.deconstructoroffun.com/blog/2021/3/21/royal-match-the-new-king-from-turkey
- Deconstructor of Fun, Royal Kingdom soft-launch analysis (Jul 2024): https://www.deconstructoroffun.com/blog/2024/07/01/royal-kingdom-will-it-outgrow-its-big-brothers-influence
- GameRefinery, match-3 meta layers and matching types (Mar 2020): https://gamerefinery.com/match3-meta-layers-matching-types
- Game World Observer, Playrix on levels and elements (Sep 2019): https://gameworldobserver.com/2019/09/27/playrix-levels-elements-match-3
- PocketGamer.biz, King on Candy Crush difficulty and the complexity staircase (Jan 2026): https://www.pocketgamer.biz/crafting-candy-crushs-difficulty-blockers-level-design-ai-and-the-complexity-staircase
- Gamigion, match-3 level design principles (May 2025): https://www.gamigion.com/match-3-level-design-principles/
- Game Developer, Threes co-creator on minimalist design (Feb 2014): https://gamedeveloper.com/design/-i-threes-i-co-creator-wohlwend-on-the-value-of-minimalist-game-design
- TouchArcade, Candy Crush Soda Saga review (Nov 2014): https://toucharcade.com/2014/11/12/candy-crush-soda-saga-review/
- GamingOnPhone, Royal Kingdom beginner's guide: https://gamingonphone.com/guides/royal-kingdom-beginners-guide-and-tips
- Dream Games Help Center, Royal Kingdom basics: https://dreamgames.helpshift.com/hc/en/6-royal-kingdom-1676903479/faq/305-royal-kingdom-basics/
- TalkAndroid, Gardenscapes tips: https://www.talkandroid.com/460356-gardenscapes-new-acres-tips-strategies/
- Playrix Helpshift, Garden Pass: https://playrix.helpshift.com/hc/en/5-gardenscapes/faq/15118-garden-pass
- Playrix Helpshift, Homescapes power-ups: https://playrix.helpshift.com/hc/en/14-homescapes/faq/1088-power-ups-and-how-to-use-them
- PocketGamer.biz, The making of Homescapes (Nov 2017): https://www.pocketgamer.biz/the-making-of-homescapes/
- PocketGamer.biz, How does Homescapes monetise? (Oct 2017): https://www.pocketgamer.biz/the-iap-inspector/66779/how-does-homescapes-monetise/
- Critical Play: Gardenscapes (Apr 2020): https://medium.com/game-design-fundamentals/critical-play-gardenscapes-bbddd429bf6
- Industry.co.id, Match Factory rules and boosters (Nov 2026): https://www.industry.co.id/read/159856/sering-kehabisan-tempat-di-match-factory-coba-strategi-mencocokkan-tiga-objek-ini
- Udonis, Match Factory analysis (Jun 2026): https://www.blog.udonis.co/mobile-marketing/mobile-games/match-factory
- Naavik, "Match Factory pays off" (Feb 2024): https://naavik.co/digest/match-factory-pays-off/
- App Store, Match Factory! listing: https://apps.apple.com/au/app/match-factory/id6449094229
- Naavik, Gossip Harbor's rise in merge (Jun 2025): https://naavik.co/digest/gossip-harbors-meteoric-rise-in-merge/

*Known gaps: no published GDD template from a major studio, no published win-rate targets per level band, and no postmortem comparing swap vs tap production cost. Values marked [J] fill those gaps and should be validated in playtests.*
