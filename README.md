# Level Up NYC — 4th-grade math adventure

Play: https://peakedpd.github.io/levelup-nyc-math/

A 3D New York street where 4th graders learn math by playing. Pick a hero, walk the block, and solve
real-world problems with Ms. Okafor (teacher), Theo, Ms. Marcia, Mr. Sal (clothing store) and the Arcade Worker.

- **Placement Quest (adaptive diagnostic)** — Bayesian adaptive placement, 3–6 items per skill (~28–37 total), in five
  formats: multiple choice, number keypad, fraction entry, tap/drag array builder and story problems. Detects
  prerequisite gaps from a skill dependency graph, flags specific misconceptions from tagged distractors and typed-answer
  slips, sets an instructional starting level per skill with a confidence rating, and reports a scale score (380–560).
  Save & resume mid-quest. **Check-Ups** come due every 14 days or 10 lessons; retakes keep full history and show growth.
- **My Path + meaningful mastery** — a level is passed only with ≥80% first-attempt accuracy, success in ≥2
  representations (picture, typed, story, new-situation transfer) and at least one solo answer (no hints, no pictures).
  Passed levels get spaced **Memory Checks** (+3, +7, +21 days); forgetting sends the student back. A skill is
  **mastered** only after L6 + a delayed Memory Check + an unfamiliar-context transfer problem. Diagnostic retakes never
  erase practice evidence.
- **Teach Me** — mini-lessons with worked examples and 3D desk demos
- **Mini-games** — Ticket Blaster, Tower Climb, Lightning Round, rooftop boss fight (Number Muncher)
- **Educator verification** — `item_bank.json` lists every question template and fixed item (208 records: generator
  templates, transfer contexts, story missions, Practice Lab, boss problems) with a machine-verified answer and explanation,
  CCSS standard, difficulty, misconception tags and an educator review status (default **pending review**).
  [`review.html`](https://peakedpd.github.io/levelup-nyc-math/review.html) lets a Grade 4 educator approve or flag each
  item with notes and export `approvals.json`; `tools/build_itembank.js` merges approvals back without overwriting them.
- **Think Deeper (instructional depth)** — "Why does it work?" reasoning after Tower Climb answers (pick a reason or
  write your own), 3-step **Multi-Step Quests** in real-world contexts (budget, recipe, sports, garden, field trip),
  **Strategy Showdown** (area model vs partial products, standard algorithm vs compensation, common denominator vs
  benchmark ½ — find the strategy with the mistake), **Explain It** open responses auto-scored 0–3 by rubric and
  re-scored by the teacher, and **Intervention Missions** (mini-lesson + targeted items) assigned automatically when a
  misconception repeats.
- **Teacher Hub (teacher platform)** — create a class (class code `LUC-…`), roster from this device plus progress
  codes/files collected from other devices, class heatmap (9 skills × L1–L6), average scale score and growth,
  students needing attention, most common misconceptions with one-tap mission assignment, suggested small groups,
  per-student recommended next steps, teacher-assigned missions (delivered instantly on this device, by assignment
  code `LUA-…` elsewhere) with completion tracking, printable growth reports, class CSV. Students use **My Path → My
  Class** to join, see assignments, share their progress code, and combine progress from another device (merge never
  loses answers). Sync is pluggable: local + codes work now; Supabase accounts/sync switch on with a project URL +
  anon key — see [docs/backend/SETUP.md](docs/backend/SETUP.md).
- **Reteach Plan (Teacher Hub → 🧭 Reteach Plan)** — from the class's real results only: (a) the misconception most
  students have (students, % of class, error count, sample wrong answers) and (b) the CCSS standard most students are
  below grade level on, each with the top 3 and ties called out. Every plan has a goal, why students make the error, a
  3-part mini-lesson (concrete/visual model → guided practice → independent check), a 3–5 question exit ticket with
  key, small groups (≤6), and one-tap assign of the matching Brock challenge + mission. Print/PDF and CSV. Empty
  classes get a clear "no results yet" with how to get data; a demo preview is clearly labeled and never saved.
- **Weakness Challenges vs Brock "The Block"** — every student's home screen and My Path lead with **Your Challenge
  today**, picked from their biggest gaps (prerequisite building blocks first), repeated misconceptions, due Memory
  Checks and teacher assignments. Brock, a smug-but-harmless neighborhood kid, blocks an NYC spot with a math "trick"
  matching the misconception; the student learns the trick-buster (reteach), does 2 guided tries, then a boss battle
  where first-try answers drain Brock's confidence and wrong answers trigger a quick reteach (no penalty). Difficulty
  adapts during the battle; a Memory Check rematch comes 3 days later. Rewards: coins, streaks, badges ("Block
  Buster" when a gap is closed); Brock is redeemed and becomes a friend. Teacher Hub shows **Closing the gap**: below
  grade level per skill at placement vs now and who closed it. Brock art: Canva AI.
- **Teacher/parent dashboard** — mastery, accuracy, time on task, growth, misconception flags, CSV/print
- Grade-4 coverage: multiplication & division, place value, rounding, multi-digit add/sub, factors &
  multiples, multi-step word problems, fractions. Every generated item is checked by a verification script.

Works on desktop (WASD/mouse) and phones (touch joystick). Static site — no install, no login; progress saves in the browser.

## What's new (Jan 1, 2027): Uptown and the touchable map
- **Chapter 2, The Big Game**: a ballfield past Market Street with six missions (area, perimeter, rows × seats, remainders, change, elapsed time).
- **98 more things to press E on**, batting practice, run the bases, recycling, a savings machine and 10 Golden Tokens.
- **High-res storefronts** and a **City jobs & shops** table in the Teacher Hub.
- Details: `docs/open_world.md`. Video scripts and costs: `docs/video_scripts.md`.

## What's new (Dec 30, 2026): the open world

LevelUp is growing into an "educational GTA": a bigger map, a story with missions and cutscenes, and side jobs. All of them teach math. Full notes: [docs/open_world.md](docs/open_world.md).

- **Market Street**: walk off the east end of your block onto a second NYC block. It has traffic and a working crosswalk, pedestrians, Marcia's Deli, Toy Town, Theo's family food cart and the Block Party stage.
- **Walk-in shops**: every Market Street storefront opens into a detailed 3D interior: deli, Toy Town with a toy train, pizza with a brick oven, bakery, a laundromat with spinning washers, and a sneaker store. Press E on things and they do something, and most ask a quick math question about what you see.
- **Side jobs**: work the register at the deli, the food cart, Toy Town and Mr. Sal's clothing store. Ring up the order, then count back the change with bills and coins. Sale prices (½ and ¼ off) come in at Mr. Sal's. There are 6 levels per job. Pay is Block Bucks and XP. Answer key: `tools/verify_hustle.js`.
- **Chapter 1, "Block Party"**: 8 missions with cutscenes to raise $60 for the DJ's new speaker. It ends with a word problem about the money jar and a party.
- **Spend Block Bucks**: at the Pizza, Bakery and Sneakers shops you're the customer. You add up your own total and check your change.
- **HUD**: minimap, mission marker, objective line, Block Bucks, Block Rep stars, and a 📱 phone (J) with missions, jobs and a wallet.
- **Kid-safe rules**: jaywalking or opening a register that isn't yours costs XP and Rep. Cars always stop for you.

## What's new (Nov 28, 2026)

Today's update is live at [peakedpd.github.io/levelup-nyc-math](https://peakedpd.github.io/levelup-nyc-math/). All 18 characters are now rigged 3D models, every major area has real 3D detail you can interact with, and the character picker shows the same heroes that walk the street — including a hoodie color you can change.

### 3D characters

The 12 hero avatars, Theo, Ms. Marcia, Ms. Okafor and the Arcade Worker were built in Meshy from the Canva art in `img/characters_3d/`. Mr. Sal and Brock were built the same way from their existing art. Everyone has walk, idle, talk, wave and cheer animations, and close-ups aim at the character's head.

![All 16 Meshy 3D characters](docs/screenshots/characters_3d/meshy_grid.webp)

More stills: [desktop](docs/screenshots/characters_3d/live_desktop/) · [phone](docs/screenshots/characters_3d/live_phone/)

### Street, arcade, school, shops and home

All 24 street buildings have real 3D upper floors (windows, sills, curtains, flower boxes, AC units) and fire escapes with a ladder you can pull down. Looking up at a wall offers a windows-times-rows math moment; opening a trash can swings the camera over the rim.

Thirty Meshy props are placed across the city and load when you enter a room. Each one does something when you press E or tap it, and most offer a short, answer-checked math question.

- **Street:** hot-dog and ice-cream carts, newspaper boxes, a payphone, parking meters
- **Arcade:** gumball, popcorn, skee-ball, jukebox, claw machine, basketball game, photo booth, plus neon strips, hanging rings and a NEON color switch
- **School:** a real 3D teacher's desk, globe, bookcase, backpacks, cubbies, hallway bulletin boards and a water fountain, gym lockers and bleachers, cafeteria fridge and lunch-menu TV, lobby couch and trophy case
- **Clothing store:** mannequins, a rolling rack, folded-shirt table, sneaker wall, register, fitting room and mirror
- **Theo's apartment:** a rug, wall shelves with books and a toy robot, a floor lamp you can switch, and a plant

While you're inside a room, the street facades and street props are hidden so phones stay smoother.

![Before and after, desktop and phone](docs/screenshots/env3d/final_grid.webp)

More area shots: [desktop](docs/screenshots/env3d/final/desktop/) · [phone](docs/screenshots/env3d/final/phone/). Progress notes: [docs/env3d_progress.md](docs/env3d_progress.md).

### Character select and hoodie color

The picker is a live Three.js preview of the hero's rigged model (idle, drag to spin, Walk / Wave). The hero you pick is the same model that appears in the city.

![Character select](docs/screenshots/charsel/desktop/01_select_default.webp)

The old backdrop-color row is gone. Kids now pick a hoodie color (10 colors plus the original). Only the hoodie changes, the color follows the hero into the world and the portraits, and it is saved with the profile.

![Hoodie colors on all 12 heroes](docs/screenshots/charsel/hoodie/contact_sheet_all_12_heroes.webp)

More: [select, desktop](docs/screenshots/charsel/desktop/) · [phone](docs/screenshots/charsel/phone/) · [hoodie colors](docs/screenshots/charsel/hoodie/)

### Tests

GitHub Actions (`.github/workflows/test.yml`) now runs the browser play-tests as **three parallel jobs** after the math verifiers (core, arcade/rooms, characters/street), each with a 50-minute timeout, so the suite finishes inside GitHub's one-hour job limit. New checks cover the 3D characters (p14), street environment (p15), interactive props (p16) and character select (p17).


## Tests

`.github/workflows/test.yml` (GitHub Actions) runs on every push:

| Script | What it checks |
|---|---|
| `tools/verify_assess.js` | 3,000 simulated students (5% slip / 20% guess): placement within ±1 level, exact recovery for noiseless students, all 5 formats used, prerequisite graph acyclic, gap detection, misconception tagging of every distractor, entry checking, reassessment schedule, growth |
| `tools/verify_mastery.js` | mastery rules (first-try, representations, independence, spaced retention, transfer, retake handling) + 20,400 transfer items keep the source answer, choices and numbers |
| `tools/verify_learn.js` | every item generator: 9 skills × 6 levels × 3,000 seeds (answers recomputed independently) |
| `tools/verify_math.js` | every story-mission item against an independent hand-made answer key (headless Chrome) |
| `tools/verify_itembank.js` | every bank item has verified answer + explanation, CCSS code, difficulty, misconception codes, valid review status; 81,000 fresh generator instances map to a bank template and pass the answer key |
| `test/p3review.js` | review page: approve, flag (note required), persist, filter, export + import approvals.json |
| `tools/verify_depth.js` | 15,000 multi-step tasks (every step equation re-computed, numbers traceable to the story), 9,000 strategy comparisons (error flags + wrong step correct), reasoning prompts for every item type, rubric sanity, intervention targeting |
| `test/p4depth.js` | reasoning prompt, Multi-Step Quest, Strategy Showdown, Explain It, misconception-triggered mission, teacher scoring |
| `tools/verify_classroom.js` | class/progress/assignment codes (round-trip, tamper detection), cross-device merge (no lost evidence, idempotent, order-independent, slips respected), class analytics, recommendations, assignment delivery/status, growth reports, CSV, Supabase adapter against a mock REST server |
| `test/p5class.js` | Teacher Hub end-to-end: create class, import progress codes, heatmap, assign mission (on-device + code), student plan, growth report; student joins, shares, merges progress, opens assigned mission |
| `tools/verify_reteach.js` | reteach content for all 13 misconceptions + 9 standards, every equation in lessons (eqcheck) and every exit-ticket answer (independent key), ranking/ties/groups/samples vs brute force on 150 simulated classes, empty state, no invented data |
| `tools/verify_challenge.js` | challenge selection (building blocks first, biggest gap, repeated misconceptions, Memory Check due, teacher assigned, cool-down, stretch), adaptive difficulty, 3,200 simulated battles, rewards/streaks/badges, gap report, kid-appropriate Brock text |
| `test/p6reteach.js`, `test/p7challenge.js` | Reteach Plan and Weakness Challenge end-to-end in the browser |
| `tools/verify_hustle.js` | side jobs: 4 jobs × 6 levels × 3,000 orders — totals, sales, change, fewest coins (checked by dynamic programming), count-up hints, hint wording |
| `test/p21shops.js` | shop interiors: every door leads in, every prop works, math moments, counters sell, back out the same door |
| `test/p20city.js` | open world: Market Street, Marcia's cutscene, all four side jobs (wrong then right), crosswalk and register rules, Count the Jar, Block Party, phone; desktop + phone |
| `tools/check_dist.js` | shipped files match their sources, scripts wired in order, no file over 95 MB |
| `test/play.js` (+ `test/p1diag.js`) | headless play-test: hero → 3D street → rooms → games, then a full Placement Quest, pause/resume, Check-Up and dashboard (`p1diag.js`), Tower Climb evidence, Memory Checks and mastery (`p2mastery.js`); fails on any console error or failed request |

Run locally: `npm i --no-save playwright`, serve the folder on port 8765, then `node tools/verify_assess.js` etc.

### Brock in the 3D street
Brock stands at the street spot of the student's current challenge (src_parts/w2h.js, part of world2.js). Walking up to him starts the challenge; once beaten he turns friendly and steps aside. Test: `TAG=p8 HOOK=./p8brock.js node test/play.js`.
