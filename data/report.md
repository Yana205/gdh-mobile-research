# Proven cores, single twists win match games

The five games not yet in the X-ray (Royal Kingdom, Gardenscapes, Homescapes, Candy Crush Soda Saga and Match Factory!) share one formula. Each takes a proven matching core almost unchanged, adds **one** structural twist, and wraps it in the same fail economy: 5 lives, paid continues, coin-bought boosters, and a light meta that turns wins into visible progress. Royal Kingdom copies Royal Match's engine and first 13 levels and adds an enemy army that acts every move. It earned **$301.1M in its first year, ahead of Royal Match's $296.4M** ([PocketGamer.biz](https://www.pocketgamer.biz/royal-kingdom-surpasses-300m-in-first-year-beating-royal-match)). Gardenscapes and Homescapes are the evergreen "match-3 + renovation" pair; Homescapes alone has **$3.6B lifetime net revenue** ([Mobilegamer.biz](https://mobilegamer.biz/data-digest-big-numbers-from-clash-royale-homescapes-and-pokemon-go-financials-from-playtika-applovin-sega-more/)). Soda changes one physics rule, and Match Factory! won the Match-3D subgenre on polish rather than novelty. The market is unforgiving: match-3 is flat at **$4.8B in 2025**, and **only 4 of 367 new match-3 launches ever passed $100K a month** ([Mobidictum/AppMagic](https://mobidictum.com/appmagic-casual-games-report-2025-summary/)). For GameDevelopHer, a small team whose first game should teach the craft and ship, this report recommends a **match-2 (tap-blast)** core with a fill-in GDD below. The theme should be built from **five elements that interact, not fifty that sit side by side**. The recommendation and the theme method are partly the writer's judgment, and they are marked as such where they go beyond the sources.

## Five games, three design families, one fail economy

The five titles fall into three mechanical families. Royal Kingdom, Homescapes and Candy Crush Soda Saga are **swap match-3 where the shape of a match decides the power-up**. Gardenscapes is swap match-3 where **the size of a match climbs a power-up ladder**. Match Factory! **drops the grid entirely**: players pick items from a 3D pile into a tray. The table below condenses the flow, rules and screens. Prose on why each works follows.

| | Royal Kingdom | Gardenscapes | Homescapes | Candy Crush Soda Saga | Match Factory! |
|---|---|---|---|---|---|
| Studio, launch | Dream Games, global Nov 2024 | Playrix, 2016 | Playrix, 2017 | King, Nov 2014 | Peak/Zynga, Nov 2023 |
| Input | Swap 3+ | Swap 3+ | Swap 3+ | Swap 3+ or 2x2 | Tap item into tray, 3 identical clear |
| Power-up rule | Shape: line-4 Rocket, 2x2 Spinner, L/T Dynamite, line-5 Electro Ball | Size ladder: 4 Firecracker → 5 Bomb → 6 Dynamite → 7 TNT, plus meter-charged Rainbow Blast | Shape: line-4 Rocket, 2x2 Paper Plane, L/T Bomb, line-5 Rainbow Ball | Shape: 4 Striped, 2x2 Fish, L/T Wrapped, line-5 Color Bomb, 6–7 T Coloring Candy | None on board; 6 boosters |
| Limit / fail | Moves | Moves | Moves | Moves | Timer **and** tray full |
| The twist | Dark King's army acts each move | Rainbow meter; garden restoration story | Same base, indoor mansion and family story | Soda: below the line, refills float **up** | Two fail axes, 3D physics pile |
| Meta | Potions build districts across themed kingdoms | 1 star per win, restore garden, choose 1 of 3 decor | Same, renovate rooms | Saga map, Reward Pass | Item packs as progression |
| Lives | 5, 1 per 30 min | 5 (8 with Pass) | 5, 1 per ~25 min (2017) | 5, ~15 min | 5 |
| Continue | Coins for extra moves | +5 moves for 900 coins | +5 moves ≈ 900 coins (2017) | Gold bars for extra moves | ≈$2 equivalent; or 1 hour of boosters |
| Core screens | Kingdom map, level popup with Magic Pots streak, board, win, continue, shop, events, Kingdom Pass, team | Garden scene, level popup, board with Rainbow Bar, win, continue, decor picker, shop, Pass, mailbox, teams | Same as Gardenscapes, mansion rooms | Saga map, level popup, board with soda line, win, continue, shop, Reward Pass | Map, level start, HUD (goal cards + timer top, pile, tray, booster row), win, fail, shop, Factory Pass, teams |

Sources for the table: Royal Kingdom ([Dream Games Help Center](https://dreamgames.helpshift.com/hc/en/6-royal-kingdom-1676903479/faq/305-royal-kingdom-basics/), [GamingOnPhone](https://gamingonphone.com/guides/royal-kingdom-beginners-guide-and-tips), [Deconstructor of Fun](https://www.deconstructoroffun.com/blog/2024/07/01/royal-kingdom-will-it-outgrow-its-big-brothers-influence)); Gardenscapes ([BlueStacks](https://www.bluestacks.com/blog/game-guides/gardenscapes/gs-advanced-mechanics-en.html), [TalkAndroid](https://www.talkandroid.com/460356-gardenscapes-new-acres-tips-strategies/), [Playrix Helpshift](https://playrix.helpshift.com/hc/en/5-gardenscapes/faq/15118-garden-pass)); Homescapes ([Playrix Helpshift](https://playrix.helpshift.com/hc/en/14-homescapes/faq/1088-power-ups-and-how-to-use-them), [PocketGamer.biz IAP Inspector](https://www.pocketgamer.biz/the-iap-inspector/66779/how-does-homescapes-monetise/)); Soda ([Candy Crush Soda Wiki](https://candycrushsoda.fandom.com/wiki/Candies), [TouchArcade](https://toucharcade.com/2014/11/12/candy-crush-soda-saga-review/)); Match Factory! ([Industry.co.id](https://www.industry.co.id/read/159856/sering-kehabisan-tempat-di-match-factory-coba-strategi-mencocokkan-tiga-objek-ini), [Naavik](https://naavik.co/digest/match-factory-pays-off/), [Gamigion](https://www.gamigion.com/?p=16835)). The screen lists come from combining FAQ topics, guides and store listings. **No source gave a verified screen-by-screen walkthrough for any of the five**, so treat the screen rows as reconstructions. Match Factory's 7-slot tray is the genre standard but **was not confirmed in a text source**.

### Royal Kingdom: a villain that fights back

Dream Games reused Royal Match's engine and level design so closely that the **first 13 levels were preserved "down to the last item on the board"**. The change is the frame. Special levels arrive every 10 levels. The soft launch first tried pseudo-PvP, then replaced it with a PvE villain, the Dark King, whose Golems **step down one tile per player move and spread ivy** ([Deconstructor of Fun](https://www.deconstructoroffun.com/blog/2024/07/01/royal-kingdom-will-it-outgrow-its-big-brothers-influence)). The flow runs: play a level → swap → build power-ups → clear goals or the Dark King's army within moves → win potions plus coins for unused moves → spend potions on district tasks → District Chests → coins → boosters, lives and extra moves. The **Magic Pots streak unlocks at level 32**. After five straight wins it grants a Rocket, Spinner, 2 Dynamite, an Electro Ball and two x2 event multipliers, and **one loss wipes it**, which raises the value of a paid continue ([GamingOnPhone](https://gamingonphone.com/guides/royal-kingdom-beginners-guide-and-tips)). Monetization is IAP built on coins, a Kingdom Pass and team events, and **63% of lifetime spend comes from the App Store** ([Outlook Respawn](https://respawn.outlookindia.com/gaming/gaming-news/royal-kingdom-hits-750m-milestone-dream-games-mobile-hit-soars)).

The success story is about patience. The soft launch peaked at about **$35K a day with UK ARPDAU around $0.14**, and analysts doubted it would "pop" ([Deconstructor of Fun](https://www.deconstructoroffun.com/blog/2024/07/01/royal-kingdom-will-it-outgrow-its-big-brothers-influence)). After 19 months of pivots it reached **$766.1M lifetime by July 2026, with more than $50M every month in H1 2026** ([Outlook Respawn](https://respawn.outlookindia.com/gaming/gaming-news/royal-kingdom-hits-750m-milestone-dream-games-mobile-hit-soars)). The design lesson for a small team is that a visible antagonist turns obstacle-clearing into a turn-based fight with no new input. Dream Games' UA budget and cross-promotion from Royal Match are advantages no indie shares (writer's inference).

### Gardenscapes and Homescapes: every win builds something

Playrix's pair runs one loop. Win a move-limited level, earn **1 star, which cannot be bought**, and spend stars on renovation tasks that advance the story of Austin the butler ([PocketGamer.biz](https://www.pocketgamer.biz/the-iap-inspector/66779/how-does-homescapes-monetise/), [Udonis](https://www.blog.udonis.co/mobile-marketing/mobile-games/homescapes-analysis)). Gardenscapes offers a **choice of three decor styles** per customisation ([Critical Play](https://medium.com/game-design-fundamentals/critical-play-gardenscapes-bbddd429bf6)). Homescapes was a deliberate spin-off on "the same match-3 base", built over 18 months as the team grew from about 10 to 60+ people, with **one currency (coins) chosen for simplicity** ([PocketGamer.biz](https://www.pocketgamer.biz/the-making-of-homescapes/)). The fail flow is the money moment: **+5 moves or a full life refill each cost 900 coins**, and a level pays about 50 coins ([TalkAndroid](https://www.talkandroid.com/460356-gardenscapes-new-acres-tips-strategies/)). The Garden Pass, available from level 35, raises lives from **5 to 8** and adds extra moves on hard levels ([Playrix Helpshift](https://playrix.helpshift.com/hc/en/5-gardenscapes/faq/15118-garden-pass)).

Both games are mature cash cows rather than growth stories. Gardenscapes peaked in 2020 at $668M and has fallen to **$436M in 2025** (Udonis, tax-inclusive) or **$396M** (AppMagic net) ([Udonis](https://www.blog.udonis.co/statistics/gardenscapes), [Mobilegamer.biz](https://mobilegamer.biz/the-top-grossing-mobile-games-of-2025/)). Its monthly downloads are **down 89% from peak**. Homescapes is still growing at nine years old: **+8% YoY in H1 2026** against flat Gardenscapes ([Gamigion](https://www.gamigion.com/top-10-grossing-casual-games-h1-2026-match-3-domination/)), and **773.5M installs** with 21K+ levels ([Mobilegamer.biz](https://mobilegamer.biz/data-digest-top-ad-spender-stats-arrow-game-analysis-homescapes-hits-774m-installs-more/)). Part of the reach came from pin-pull ads that the **UK ASA banned as misleading in 2020** ([PocketGamer.biz](https://www.pocketgamer.biz/news/74862/master-the-meta-why-playrixs-misleading-ads-finally-got-banned/)). Playrix's design lesson is that an emotional meta widens the audience beyond puzzle fans. Its UA lesson is one to avoid.

### Candy Crush Soda Saga: one physics rule refreshes a ruleset

Soda keeps Candy Crush's swap-3 rules and adds two specials: a **2x2 Fish that seeks a goal tile** and a **6–7-candy Coloring Candy**. Its key twist is the Soda level, where popping bottles raises a liquid line and **candies below the line refill from the bottom and float up** ([TouchArcade](https://toucharcade.com/2014/11/12/candy-crush-soda-saga-review/)). Seven level types (Soda, Frosting, Bubble, Honey, Chocolate, Bubble Gum, Jam) are introduced in a staircase from level 1 to level 256 ([Wiki, flagged outdated 2022](https://candycrushsoda.fandom.com/wiki/Level_types)). The economy is classic King: 5 lives at about 15 minutes each, and gold-bar continues. Live-ops include a Free/Deluxe **Reward Pass** ([King Community](https://community.king.com/en/candy-crush-soda-saga/kb/articles/1388-reward-pass)) and the month-long Soda Cup ([Bleeding Cool](https://bleedingcool.com/games/candy-crush-soda-saga-celebrates-its-10th-anniversary)). The most recent hard figure is **$2B+ lifetime by Q3 2019, when it made 19% of King's quarterly revenue** ([Sensor Tower](https://sensortower.com/blog/candy-crush-soda-saga-two-billion-revenue)). It is still updated (v1.328.3, September 2026), with **4.72★ from about 776K US ratings** ([iTunes Lookup](https://itunes.apple.com/lookup?id=850417475&country=us)). For an indie, the reusable idea is the Soda line itself: **changing one board rule creates a new level family without new art-heavy blockers**.

### Match Factory!: polish and pressure beat novelty

Match Factory's flow is: tap items in a timed 3D pile → they drop into a bottom tray → 3 identical clear → collect all goal cards. **The level fails if the timer runs out or the tray fills** ([Industry.co.id](https://www.industry.co.id/read/159856/sering-kehabisan-tempat-di-match-factory-coba-strategi-mencocokkan-tiga-objek-ini)). Its six boosters each act on one of the two fail axes. Sandglass (+30 s) and Icegun (freeze 10 s) buy time. Spring (undo) and Vacuum (remove 3 goal items) relieve the tray. Rocket and Fan clean up the pile. After a fail, the retry is **slightly easier**, a form of adaptive difficulty ([Udonis](https://www.blog.udonis.co/mobile-marketing/mobile-games/match-factory)). The game is **ad-free**, and a continue costs about $2 ([Naavik](https://naavik.co/digest/match-factory-pays-off/)). Bundles run **$9.99–$29.99** and the Factory Pass $14.99 ([App Store](https://apps.apple.com/au/app/match-factory/id6449094229)). Compared with the subgenre's earlier leader Triple Match 3D at day 100, Match Factory had **US iOS D1 retention of 45% against 27%** and **$4.55 against $3.07 revenue per download** ([Naavik](https://naavik.co/digest/match-factory-pays-off/)). Even so, AppMagic noted it lacked "any revolutionary innovations" ([PocketGamer.biz](https://www.pocketgamer.biz/news/83366/match-factory-surpasses-20m-with-99-coming-from-ios/)). It held **56% of Match-3D revenue in H1 2025** ([GameDevReports](https://gamedevreports.substack.com/p/appmagic-mobile-casual-games-in-h125?open=false)). Lifetime estimates range from **$308M** ([Udonis](https://www.blog.udonis.co/mobile-marketing/mobile-games/match-factory)) to **$432M+** ([Mobidictum](https://mobidictum.com/appmagic-turkiye-mobile-gaming-landscape-2026/)), probably net versus gross.

### What all five have in common

Across all five, **no game won on a new core**. Each won on a proven core, one twist (villain, renovation story, soda physics, dual fail), extreme polish, and a fail economy that monetizes near-misses. This matches the Deconstructor of Fun verdict on Royal Match that **"Nothing that Royal Match does is new"**. That game's edge was speed, readability, generous power-ups and engineered near-wins ([Deconstructor of Fun, 2021](https://www.deconstructoroffun.com/blog/2021/3/21/royal-match-the-new-king-from-turkey)).

## A flat $4.8B match-3 market owned by veterans

Puzzle is the only top casual genre still growing: **$8.2B in 2025, +7.6%** ([Mobidictum/AppMagic](https://mobidictum.com/appmagic-casual-games-report-2025-summary/)). Another AppMagic report puts it at $8.7B, a definitional difference ([AppMagic](https://appmagic.rocks/blog/puzzles-in-2026)). The growth comes from new subgenres, not from match-3. Match-3 itself has **"flatlined at just under $5B annually"** and its top titles are all 5+ years old ([AppMagic](https://appmagic.rocks/blog/puzzles-in-2026)). **Dream Games holds over 30% of match-3 revenue** ([Mobidictum](https://mobidictum.com/appmagic-casual-games-report-2025-summary/)). In H1 2026, **only one of 120 new match-3 releases passed $100K a month, and it was a Vietnamese Gardenscapes** ([AppMagic H1 2026](https://appmagic.rocks/research/casual-report-H12026)). Match-2 Blast is a tenth the size, at **$466M in 2025 with downloads down 32%**, and AppMagic's advice is to **"let the subgenre rest"** ([AppMagic](https://appmagic.rocks/blog/puzzles-in-2026)). Downloads did tick up 35% in H1 2026 from a small base ([AppMagic H1 2026](https://appmagic.rocks/research/casual-report-H12026)). The growth is in hybridcasual sort, screw and block puzzles, which together made **nearly $600M IAP in H1 2026**, and in merge, at **$1.4B in 2025, +80%** ([AppMagic H1 2026](https://appmagic.rocks/research/casual-report-H12026), [Mobidictum](https://mobidictum.com/appmagic-casual-games-report-2025-summary/)).

The table places the five new games next to the nine already covered. Revenue sources differ (AppMagic net IAP, gross estimates, company claims), so treat rows as orders of magnitude, not a strict ranking.

| Game | Covered? | Type | Latest revenue signal | Trend | Design role in the landscape |
|---|---|---|---|---|---|
| Royal Match | Yes | Match-3 | $1.37bn net 2025, #5 overall ([Mobilegamer.biz](https://mobilegamer.biz/the-top-grossing-mobile-games-of-2025/)); ≈$1.9B gross ([PocketGamer.biz](https://www.pocketgamer.biz/the-top-grossing-mobile-games-of-2025/)) | −18% YoY H1 2026 ([Gamigion](https://www.gamigion.com/top-10-grossing-casual-games-h1-2026-match-3-domination/)) | Polish benchmark |
| Candy Crush Saga | Yes | Match-3 | >$1bn AppMagic 2025; ≈$876.5M Business of Apps ([TechSpot](https://techspot.com/news/113475-candy-crush-generates-nearly-1-billion-annually-14.html)) | #2 match-3 H1 2026 | Genre founder, 23K+ levels |
| **Royal Kingdom** | **New** | Match-3 + PvE | $246m net 2025 (#35); $766.1M lifetime | **+188% H1 2026**, #3 match-3 | Fastest-growing match-3 |
| **Gardenscapes** | **New** | Match-3 + renovate | $396m net 2025 (#17) | Flat, downloads −89% vs peak | Set the decorate-meta trend |
| **Homescapes** | **New** | Match-3 + renovate | $3.6B lifetime net (Aug 2025) | +8% H1 2026 | Story meta, still growing |
| **Candy Crush Soda Saga** | **New** | Match-3 | $2B+ lifetime (2019); no recent figure | Unknown | Physics-twist variant |
| **Match Factory!** | **New** | Match-3D / triple | $15–17M/month; 56% of Match-3D | Stable | Subgenre leader, ad-free |
| Toon Blast | Yes | Match-2 blast | >$20M/month ([AppMagic](https://appmagic.rocks/blog/puzzles-in-2026)) | Blast declining since 2023 | Blast benchmark |
| Match Masters | Yes | PvP match-3 | $7–8M/month, $200M lifetime (2023) ([Mobilegamer.biz](https://mobilegamer.biz/candivores-match-masters-passes-200m-50m-installs-as-it-sets-sights-on-us-market/)) | Stale data | Real-time PvP niche |
| Best Fiends | Yes | Match-3 + RPG | ≈$100M run rate (2019) ([GamesBeat](https://gamesbeat.com/playtika-acquires-best-fiends-mobile-game-publisher-seriously/)) | Stale data | Character/IP-led |
| Gossip Harbor | Yes | Merge-2 | $550m net 2025, #11 overall ([Mobilegamer.biz](https://mobilegamer.biz/the-top-grossing-mobile-games-of-2025/)) | Top merge since end-2024 | Story-merge leader |
| Merge Mansion | Yes | Merge-2 | $490M (AppMagic) to $700M+ (company) lifetime | Record ≈$12M/month Dec 2024 ([AppMagic](https://appmagic.rocks/blog/merge-mansion-reclaiming-top-spot)) | Mystery-merge pioneer |
| Love & Pies | Yes | Merge-2 | No figure found | Live, Supercell-majority ([PocketGamer.biz](https://www.pocketgamer.biz/trailmix-on-five-years-of-love-and-pies-there-is-no-status-quo-in-live-service/)) | Story template others copied |
| Cash Cow | Yes | Group-clear arcade | None; $0.99, 12 ratings, not updated since 2019 ([iTunes](https://itunes.apple.com/lookup?id=1456291876&country=us)) | Abandoned | Only collapse/group-clear reference in the X-ray |

Sources for rows without an inline link: Royal Kingdom, Gardenscapes and Homescapes as cited in the section above; Match Factory! ([Udonis](https://www.blog.udonis.co/mobile-marketing/mobile-games/match-factory), [GameDevReports](https://gamedevreports.substack.com/p/appmagic-mobile-casual-games-in-h125?open=false)); Candy Crush Saga rank ([Outlook Respawn](https://respawn.outlookindia.com/gaming/gaming-news/top-mobile-puzzle-games-ruling-the-global-grossing-charts-in-2026)).

With the new five added, the X-ray covers every top-grossing match-3 archetype: polish leader, genre founder, villain-framed fast-follow, renovation meta, PvP and RPG hybrids, plus the Match-3D leader and the main merge story games. It still lacks **tile-match**, the download giant. Vita Mahjong, Tile Explore and Tile Club drew **121.9M, 92.4M and 86.6M downloads in 2025** ([PocketGamer.biz](https://www.pocketgamer.biz/the-most-downloaded-mobile-games-of-2025)). It also lacks a second match-2 reference beyond Toon Blast.

## Soda is the weakest pick, and the data has holes

The researcher's suggestion should be taken seriously. Candy Crush Soda Saga is a second King title sitting next to the already-covered Candy Crush Saga, and **no 2024–2026 revenue or download figure for it was found**. Its latest hard number is from 2019. Its main design contribution, the soda line, can be captured in one paragraph (as above) rather than a full X-ray. The researcher proposed two replacements depending on what the series is for. **For breadth**, swap in Tile Explore or Vita Mahjong, which represent the download-leading tile-match subgenre that nothing on the list covers. **To feed the match-2 GDD decision**, swap in **Angry Birds Dream Blast**, which pairs with Toon Blast as a contrasting blast design: free-moving, physics-driven pieces, and a game cited as having **no meta layer** ([GameRefinery](https://gamerefinery.com/match3-meta-layers-matching-types)). Since this report recommends match-2, **the writer's judgment is to favour Dream Blast**, or Toy Blast (#2 in Blast) if Dream Blast proves too hard to document.

On Homescapes, the market-scan note said no 2025–26 figures were found. The Playrix deep dive did find an August 2025 lifetime figure, the October 2026 install count and the H1 2026 growth rate, so **Homescapes is better evidenced than first reported** and should stay. The open gaps are these. There is no full-year 2025 figure for Homescapes, Soda, Toon Blast, Match Factory!, Match Masters or Best Fiends. There are no IAP price lists for Royal Kingdom or Soda, no continue prices for Royal Kingdom, Soda or Match Factory! in coins, no verified screen walkthroughs, and no unverified power-up combo tables (Royal Kingdom, Soda). Match Factory's 7-slot tray is unconfirmed. There is **no published numeric win-rate target per level band and no authoritative public match-3 GDD template**. The template below is assembled from Playrix, King and analyst practice. Sources also conflict on Royal Match 2025 ($1.37bn net vs ≈$1.9B gross), Candy Crush Saga 2025 (>$1bn vs ≈$876.5M), Gardenscapes 2025 ($396M vs $436M) and Match Factory! lifetime ($308M vs $432M+). Nearly all of these look like net-versus-gross or tax-inclusive differences. Finally, the X-ray's "Cash Cow" resolved to Webkinz: Cash Cow, an abandoned $0.99 iOS app. **If the team meant a different game, the card needs re-checking.**

## (1) Recommendation: build a match-2 tap-blast first

**Recommendation (writer's judgment, grounded in the sources below): GameDevelopHer's first game should be a match-2 tap-blast.** The deciding factor is the team's goal. A first game for a small nonprofit team is about learning the full production loop (core, levels, economy, ship) and showing a finished, polished product. Neither subgenre is a realistic commercial opening, and match-2 gets the team to "finished and polished" faster.

The reasons, in order of weight:

1. **Less to build before it is fun.** Blast has no swap gesture, no invalid moves, no L/T pattern detection and no cascade chains to validate. One tap on any group of 2+ is the whole input. This is the writer's engineering judgment and is not sourced. The research found **no postmortem comparing prototype cost**. As a rough estimate, a playable blast core takes about 1–2 weeks against about 2–4 for swap.
2. **More readable and more strategic.** In Blast a move affects only the blasted pieces and the board shifts less, so play is **more deterministic and strategic**. Match-3 relies more on lucky cascades ([Deconstructor of Fun](https://www.deconstructoroffun.com/blog/2024/9/2/time-blast-will-it-revive-the-blast-subgenre)). Toon Blast ranks near the top for **visual clarity** (same source). That suits younger and newer players, and an education-focused audience.
3. **The level-design craft transfers.** Element budgets, staircases, saw-tooth difficulty and KPI tuning apply equally to both types. A team that ships blast can move to swap later.
4. **The theme carries more weight.** With a simpler input, distinctiveness has to come from the element set and the world, which is the point of section (3).

**The counter-argument, stated as strongly as possible:** match-3 swap is the **10x bigger market** ($4.8B against $466M in 2025) and the dominant input: **59% of top-500 match games used swapping in 2020, against 22% for collapse/blast** ([GameRefinery](https://gamerefinery.com/match3-meta-layers-matching-types)). Players arrive already trained. Almost all public design knowledge (Playrix's element talks, King's staircase, Gamigion's level rules) is written for swap. Blast has been in decline since 2023, and AppMagic's advice is to let it rest. Blast also carries a known design hazard: **levels get stuck more easily because a bad board often means certain defeat** ([Deconstructor of Fun](https://www.deconstructoroffun.com/blog/2024/9/2/time-blast-will-it-revive-the-blast-subgenre)), so tuning is harder. **If the team's goal changes to commercial traction or publisher interest, swap match-3 is the better bet.** Even then, the odds are extremely poor (4 of 367 launches).

**Mitigations if choosing blast:** ship a homing "rescue" power-up (Propeller-style) to reduce dead boards. Toon Blast's competitor Time Blast added power-up swapping and a smart Propeller to become "more of a hybrid" (same source). Allow a free reshuffle when no group of 2+ exists.

## (2) Fill-in GDD template: match-2 tap-blast

How to use it: copy the template and replace the example values. **[S]** marks a value backed by a source (listed at the end of the standalone page). **[J]** marks the writer's judgment, to be validated by playtests. Where a number comes from a swap match-3 source, it is marked **[S, match-3]**: apply it to blast as a starting point, not a rule.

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
| Compatibility matrix | Master list of allowed pairs (Playrix never puts Ivy with Honey) [S] | See section (3) matrix |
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

## (3) Theme layer: five elements, many interactions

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

Both directions keep to five elements, need only one piece set plus four special sprites, and give the team a distinct identity without a large art budget. That is the trade the five games studied here make at scale: **a known core, one memorable rule, and relentless polish**.
