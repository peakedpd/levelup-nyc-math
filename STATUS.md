# Level Up NYC — roadmap status

Live: https://peakedpd.github.io/levelup-nyc-math/ · Repo: https://github.com/peakedpd/levelup-nyc-math

## P1 — i-Ready-style diagnostic ✅ (2026-11-14)
- Bayesian adaptive Placement Quest, 3–6 items/skill (~28–37 total), 5 formats (MC, keypad, fraction entry, array builder, story problems), save & resume.
- Prerequisite-gap detection (skill graph), misconceptions from tagged distractors + typed-slip rules, start level + confidence per skill, scale score 380–560.
- Check-Ups every 14 days / 10 lessons; retakes keep full history; growth in results, dashboard, CSV.
- Tests: verify_assess (3,000 simulated students, 88.4% within ±1 level, exact when noiseless), p1diag e2e desktop + phone + live: PASS, 0 errors.
- Blocker: token lacks "Workflows" permission → CI workflow stored at docs/ci/test.yml (John deciding).

## P2 — meaningful mastery ✅ (2026-11-14)
- Level passed only with ≥80% first-attempt accuracy over 5, correct in ≥2 representations (picture / typed / story / transfer), ≥1 independent (no hint, no picture) answer.
- Tower Climb plan: picture, picture, typed, new-situation transfer, solo. Lightning Round counts as independent.
- Spaced Memory Checks at +3 / +7 / +21 days after each passed level; failing sends the student back to that level.
- Mastered = L6 secured + delayed Memory Check passed + unfamiliar-context transfer solved independently.
- Diagnostic retakes never erase practice evidence or mastery; a much lower retake schedules a Memory Check instead.
- Dashboard + CSV: status, first-try %, representations, solo %, memory checks, transfer.
- Tests: verify_mastery (rules + 20,400 transfer items) PASS; p2mastery e2e PASS; p1diag regression PASS; verify_learn/verify_assess/verify_math PASS.
- Live: P2 verified on GitHub Pages (phone 390×844, touch): p2mastery PASS, 0 errors.

## P3 — educator verification ✅ (2026-11-14)
- `item_bank.json`: 208 records covering every question source (67 generator templates, 38 transfer contexts, 40 story-mission items, 51 Practice Lab templates, 12 boss templates).
- Each record: verified answer (independent answer key / hand-made mission key), verified explanation (every equation re-computed, answer stated), CCSS standard, difficulty (level + band), misconception tags (583 tags, 13 codes), review status = "pending review".
- `review.html`: Grade 4 educator approves / flags (note required) each item, filters, bulk-approve shown, export/import `approvals.json` + CSV. `tools/build_itembank.js` merges approvals without overwriting.
- Verification scripts + tests committed: tools/verify_itembank.js, answer_key.js, eqcheck.js, test/p3review.js.
- Tests: verify_itembank PASS (81,000 fresh instances rechecked), p3review PASS, merge test PASS.
- Needs John: actual Grade 4 educator approval — all 208 items are "pending review" until he reviews them at /review.html and sends the exported approvals.json.
- Live: P3 verified on GitHub Pages — review.html 200, p3review PASS against the live site, game phone smoke PASS.

## P4 — instructional depth ✅ (2026-11-14)
- Student explanations: "Why does it work?" after Tower Climb Q2 — pick the sound reason (vs two misconception-based ones) or write your own; wrong reasons log a misconception.
- Multi-step reasoning: 3-step Multi-Step Quests in 5 real-world contexts (school-store budget, bakery recipe, basketball season, community garden, field trip), each step with tagged distractors.
- Strategy comparisons: Strategy Showdown — area model vs partial products, standard algorithm vs compensation, common denominator vs benchmark ½; find the strategy and step with the mistake or explain why they agree.
- Open-ended responses: Explain It prompts (write a story problem, explain fractions, remainders, rounding, error analysis) auto-scored 0–3 by rubric; teacher re-scores in the dashboard.
- Targeted intervention missions: 12 missions (mini-lesson + 4 items whose distractors target that misconception); auto-assigned when a misconception repeats (≥2 in 2 weeks) or flagged by the diagnostic; complete at 3/4 first-try. Diagnostic no longer overwrites mission history.
- Tests: verify_depth PASS (15,000 multi-step tasks, 9,000 strategy comparisons), p4depth e2e PASS, p2mastery regression PASS, item bank / mastery / assess / learn verifiers PASS.
- Live: P4 verified on GitHub Pages — p4depth e2e PASS against https://peakedpd.github.io/levelup-nyc-math/.

## CI — GitHub Actions ✅ (2026-11-14)
- Token got Workflows: RW (John approved). Workflow moved from docs/ci/test.yml to .github/workflows/test.yml; publish.sh now always ships it there.
- First run on push (af7f79d): https://github.com/peakedpd/levelup-nyc-math/actions/runs/43633817635 — **success** (verify job: assess, mastery, learn, item bank, depth, build consistency; e2e job: answer key, Placement Quest, Tower Climb/Memory Checks, depth, review page, 3D street phone smoke).
- Fixed before push: verifiers needed tools/answer_key.js + tools/eqcheck.js, which the ship list had excluded.

## P5 — real teacher platform ✅ (client + sync layer; cloud backend waits on John)
- Teacher Hub (Teacher view → Teacher Hub): create class → class code (LUC-…); roster = students on this device + progress codes/files from other devices; heatmap of 9 skills × L1–L6, class means, average scale score and growth, needs-attention list, top misconceptions with one-tap "assign mission to them", suggested small groups, class CSV, print.
- Individual intervention recommendations per student (missions for repeated misconceptions, prerequisite building blocks, due Memory Checks, practice, 1:1 conference when first-try < 60%) → assign checked items.
- Teacher-assigned missions: mission / skill practice / Check-Up with due date and note; delivered instantly to on-device profiles, by assignment code (LUA-…) elsewhere, or via cloud; completion tracked per student.
- Student growth reports: scale-score trend chart, placed→now per skill with change, status, first-try, Memory Checks, missions, next steps; printable / PDF.
- Students: My Path → My Class — join with class code, see teacher assignments, share progress code/file, combine progress from another device (merge never loses answers; slips on the newer device are respected).
- Pluggable sync (src_learn/classroom.js ADAPTERS): local + file/codes work now; Supabase adapter (anonymous student sign-in, teacher magic link, join_class RPC, merge-before-push, class pull, assignments) plus docs/backend/schema.sql (tables + Row Level Security) and docs/backend/SETUP.md.
- Tests: verify_classroom PASS (200 code round-trips + tamper detection, 200 two-device merges, 29-student class analytics, recommendations, assignments, growth reports, CSV, Supabase adapter vs mock REST), p5class e2e PASS, p4depth regression PASS. Both added to CI.
- Live: P5 verified on GitHub Pages — p5class e2e PASS against the live site, 3D street phone smoke (390×844, touch) PASS with 0 errors; CI run https://github.com/peakedpd/levelup-nyc-math/actions/runs/43635064429 success (includes the new P5 checks).
- **Blocker (needs John):** centralized accounts / automatic cross-device sync need a free Supabase project — John signs up (≈10 min, steps in docs/backend/SETUP.md) and pastes Project URL + anon key into Teacher Hub → Sync & accounts. No external accounts were created. The live Supabase path is untested until that project exists.

## P6 — auto Reteach Plan (Teacher Hub) ✅ (2026-11-14)
- Teacher view → Teacher Hub → 🧭 Reteach Plan. Built only from the class's real logged answers (last 60 days); no data → empty state with 3 steps + an optional clearly-labeled DEMO (simulated, not saved, assign disabled).
- (a) Top-3 misconceptions by distinct students (% of students with data, real sample wrong answers, ties flagged); (b) top-3 CCSS Grade 4 standards by students below grade level (L1–L2), then % below, mean level, first-try accuracy.
- Each plan: goal, why students make the error, 3-part mini-lesson (concrete/visual → guided → independent), 3–5 question exit ticket + answer key, small groups, matching in-game mission, one-tap assign (now assigns a Brock challenge + the mission). Print/PDF + CSV.
- Content for all 13 misconceptions and 9 skills; tools/verify_reteach.js recomputes every worked equation and ticket key, 150 simulated classes, planted-error self-test. test/p6reteach.js e2e. Both in CI.

## P7 — Weakness Challenges: "Brock the Block" boss ✅ (2026-11-14)
- Each student's weakest skill / repeated misconception becomes today's challenge: biggest gaps and prerequisite building blocks first; reteach (Ms. Okafor/Theo) → 2 guided tries (hints) → boss battle (no hints, 20 s ⚡ bonus) → Memory Check rematch 3 days later. Difficulty adapts in battle (2 first-try in a row → level up, miss → down).
- Brock: a smug neighborhood kid blocking an NYC spot per skill, taunting with the wrong "trick" for that misconception; correct answers drain his confidence bar; wrong answer → "Quick reteach — no penalty!"; when beaten he's redeemed/friendly. Variants per skill/misconception; badges (first win, 3/7-day streak, climber, gap-closed per skill after Memory Check); coins + streaks.
- Home 3D street: ⚔️ Challenge HUD button (pulses until done) + once-a-day greeting; My Path and the activities list lead with "Your Challenge today"; everything else stays open after.
- Teacher: Reteach Plan assign queues challenges for the small group (shows "Assigned by …", leads even after today's challenge); Teacher Hub "📉 Closing the gap" table — below grade level per skill at placement vs now, and how many closed their gap.
- Art: Canva AI (https://www.canva.com/M/MAHa838oT5U), cut into tex/brock_{cross,taunt,hit,friend}.webp by tools/brock_cut.py. Canva reference-image upload was blocked by safety review, so art was generated from a text description of the hero style. Note: sneakers show a swoosh-like mark — regenerate if wanted.
- tools/verify_challenge.js (3,200 simulated battles, kid-appropriate wording, selection/priority, memory, streak, assignment, gap report) + test/p7challenge.js e2e. Both in CI.
- Live: P6 + P7 published (9091927); CI https://github.com/peakedpd/levelup-nyc-math/actions/runs/43675419638 success; p6reteach, p7challenge and phone smoke PASS against the live site.

## P7 polish ✅ (2026-11-14)
- Brock redrawn in Canva AI with plain generic red sneakers, no swoosh or brand-like logo (https://www.canva.com/M/MAHa9Oc_ZMg, edited from MAHa838oT5U; raw sheet art/brock/brock_raw_v3.png, cut by tools/brock_cut.py).
- Boss battle "x/5 hits" counter updates the moment a hit lands (#chHits); p7 asserts it.
- Brock in the 3D street (src_parts/w2h.js → world2.js): camera-facing billboard (crossed arms far, taunting near, friendly once beaten) at the NYC spot of the current challenge — 9 sidewalk spots with a labeled stand (🍎 Fruit Stand, 🍕 Pizza Shop, …). Speech bubble shows his trick; walking up to him (or E) starts that challenge; after defeat he steps aside, waves, and offers a bonus round on E (no auto-start). Hidden until the Placement Quest. Parent ↔ street via postMessage (brock / brockreq / brock_go).
- Tests: verify_challenge now checks every skill has a 3D spot + stand clear of doors / Ms. Marcia / spawn; new test/p8brock.js e2e (in CI).
- Live: polish published (f9e085b); CI https://github.com/peakedpd/levelup-nyc-math/actions/runs/43681334572 success; p8brock, p7challenge, phone smoke PASS on the live site.

## 3D-only world + stuck-avatar fix ✅ (2026-11-15)
- Root cause (stuck avatar): the spawn / default return point (-52, -6.5) by the school steps sat inside Ms. Okafor's street collider (0.6 m box at -52.3, -6.3 + body radius), so every move was blocked. Also: keys typed while the page (not the 3D frame) had focus went to the hidden 2D map.
- Fix: spawn moved to open sidewalk (SPAWN -49.6, -6.4); moveBody lets you walk out of any overlap; held keys cleared on blur; the page forwards walk keys to the 3D street.
- 2D map removed: no toggle, menu button, loop or keyboard path; Go to… / Take me there / place buttons jump the avatar in 3D; no-WebGL → friendly message card.
- test/p9move.js (real keyboard: after load, after Today + challenge popups, next to Theo, Brock walk-up + quit, old spawn spot, Go to ×5, no 2D UI, no-WebGL) in CI.

## Latest from Claude + CI fix ✅ (2026-11-27)
- GitHub main was 3 commits ahead of the local source (Claude, same day / Nov 16 videos). Local now includes all of it; world2.js is rebuilt from src_parts so a later build won't drop his work.
- **Level Up Videos:** `Level Up Videos/` has two pilot "Times As Many" teaching clips (a code explainer and an AI clip) plus the make-video script (08066f6, Nov 15 9:23 PM ET).
- **Canva room art + new rooms + interactives (35ba6c6, Nov 27 3:03 PM ET):** a 16:9 Canva Dream Lab wall panel in every room; new gym and cafeteria off the hallway, with Gym Math / Lunch Line Math with Theo; lockers, a trophy case, desk drawer, gym chest (some locked, a few hide XP); cafeteria fruit you can pick up, put back, or eat; street litter to throw away; apartment toys / fridge / lamp / couch-cushion coin; arcade cabinets (one has a stuck token); clothing-store shirts you must put back; a mailbox and a bench coin. XP cannot go below 0.
- **Cinematic zoom-ins (f4f29f9, Nov 27 3:47 PM ET):** letterbox close-ups with spoken lines on Ms. Okafor, Theo, secret finds, locked lockers, and the fridge.
- **CI was red on those commits** (and already on the earlier 3D-only movement test): p8 failed because the new mailbox sat on the Fruit Stand sidewalk, so after beating Brock the E prompt said "Press E to mail a letter" instead of offering his bonus round. Street props no longer steal E from Brock, NPCs, or doors; the mailbox and a couple of litter piles moved off his challenge spots. p9 failed on CI next to Theo because a 700 ms walk only moved 0.21 units (under a 0.3 cutoff) even though the avatar was walking — hold is now 1500 ms and the cutoff is 0.18 so a slow CI frame rate is not a false "stuck" fail. Avatar still moves; 3D street is still the only map.
- Published to GitHub main (fast-forward, no force-push) as bddd5b9. Live: https://peakedpd.github.io/levelup-nyc-math/
- CI: tests https://github.com/peakedpd/levelup-nyc-math/actions/runs/46071879713 success (verify + p1–p9, review, phone smoke); pages https://github.com/peakedpd/levelup-nyc-math/actions/runs/46071878926 success.
- Local beforehand: all node verifiers PASS; p8brock PASS (bonus-round prompt restored); p9move PASS (movement, Go to in 3D, no 2D map). Live Playwright check: avatar walked, no 2D map, gym + cafeteria room art visible, locked-locker cinematic letterbox fired. Shots: shots/live_sync/.

## John's Canva arcade redesign ✅ (2026-11-27)
- John redesigned the arcade in Canva (Nov 22). It was never in the game; Claude's earlier update only added clickable cabinets to the old room.
- **"Arcade image landscape page" (DAHbrDGkWtg):** a full interior — dark room, purple neon cove lights, SPACE BLASTERS / RACER X / JUMP HERO on the left, HOOP SHOT / PRIZE CLAW on the right, GALAXY PINS pinball, foosball, air hockey, and a neon ARCADE sign. This is now the arcade's back-wall art (`tex/room_arcade.webp`). The old "Gotham Pixel Arcade" mural and the full-wall Prize Corner photo were covering that wall, so the Prize Corner (and the Arcade Worker) moved to the entrance-left. Cabinets, foosball, air hockey, and pinball in the room follow his layout. Ticket Blaster and prize-ticket math still work.
- **"Arcade game" / Neon Coin Rush (DAHbq31X4qY):** a Pixel Palace start screen (Theo as the player, 45-second coin-and-bomb reflex game). Press E on the Neon Coin Rush cabinet to open that screen and play a short 3-lane version. PNG export is not supported for this Canva file type, so the art was exported as a PDF and converted.
- Nearby Canva albums (DAHbrN3lc1Q, DAHbrIoDr64, DAHbrAqCiLk, DAHbrIGehoI) are generic landscape/image albums (garden, city, sci-fi), not more arcade pages.

## Arcade worker, 3D Prize Corner, EXIT door, Surprise-me names (2026-11-27)
- Arcade Worker now stands on the floor in the aisle behind an open-legged counter, so his feet are visible and nothing pokes out in front. Cause: he was placed inside the solid desk box.
- Prize Corner is real 3D shelves (not a flat photo) with candy, slime, fidget spinners, squishy toys, and remote-control cars, plus a glass case, neon PRIZE CORNER sign, and a ticket machine. Prize catalog matches those five items.
- The plain blue indoor door is a real exit: frame, panel, handle, and a glowing red EXIT sign. It returns you to the open sidewalk in front of that building, never onto a roof or inside a wall. Arcade / clothing / apartment exits were being stripped (no `R.exits`), so the blue door had no safe street target — now they exit to the street. Classroom exits to the hallway. If you ever end up on a building roof, you are snapped back to the sidewalk. Playwright: `test/p11exit.js`.
- "Surprise me" now picks from 2,507 kid-safe nicknames (was 12).

## Ticket Blaster VR — Fraction Frenzy (arcade pod) ✅ (2026-11-27)
- John's ask: turn the purple Ticket Blaster box into a VR game you sit in and put goggles on, aligned to a grade 4 standard, fun for Gen Alpha.
- Standard: **CCSS 4.NF.A.1** (equivalent fractions), named on the start screen and in code (`src_learn/tbvr.js` STD). Fractions stay inside the grade 4 denominators (2, 3, 4, 5, 6, 8, 10, 12, 100).
- Pod (`src_parts/w2k.js`, own part so other arcade work doesn't collide): egg-shaped neon shell, gamer seat with joystick arms, VR headset on a hook, TICKET BLASTER VR marquee with chaser bulbs, ticket output slot (tickets slide out after a round), attract screen with John's Canva AI art (`img/tbvr_title.webp`, Canva media MAHcKo7oukI), floor glow.
- E → walk up, sit, headset lifts off the hook and lowers, first-person visor slides down + "GOGGLES ON" glitch → start screen → 75 s round in a separate Three.js scene (synthwave sun, scrolling neon grid, stars, speed streaks, twin blasters). Four numbered fraction targets fly in; blast the one that matches the mission. Mouse/tap aims and fires; arrows/WASD + Space; 1–4 lock-on; ✕ always visible.
- Correct: particles, shockwave, screen shake, emoji reactions, combo streaks (x3 2× points, x5 slow-mo, x8 shield), bonus stars, rank-ups Bronze → Silver → Gold → Platinum → Diamond. Wrong: combo resets (score/progress kept) + the misconception reason; 2 misses on a question → "Quick reteach — no penalty!" fraction-bar card, then the question comes back. Adaptive level 1–6 (2 first-try right → up, reteach → down).
- Tickets = (4 per right + level) × accuracy multiplier (≥90% 2×, ≥75% 1.5×, ≥50% 1×, else 0.5×) + streak bonus → added to the arcade ticket counter (Prize Corner). First-try results post `skillres` (sk fractions) to the learning record.
- Tests: `tools/verify_tbvr.js` (24,000 items re-keyed from the question text by cross-multiplying, one right answer, reasons for every wrong choice, denominators, reteach bars, payout monotonic, planted-error self-test); `test/p12vr.js` e2e on desktop and phone (390×844 touch) in CI.

## Arcade cabinets are real 3D, not a painted wall (2026-11-27)
- John's rule: a character should never walk up to a flat wall that is really a 3D object. The Canva arcade interior (`tex/room_arcade.webp`) was a painting of the whole room on the back wall, so walking up to SPACE BLASTERS / RACER X / JUMP HERO / HOOP SHOT / PRIZE CLAW / pinball hit a flat mural.
- Those machines are now real 3D cabinets along the left and right walls. His Canva art is on the screens, marquees and side art (cropped from DAHbrDGkWtg). Neon Coin Rush is a 3D cabinet too, with his start-screen art (DAHbq31X4qY). Prize Claw is a glass case you can walk around, with a hanging claw and prizes inside, plus his PRIZE CLAW marquee. Galaxy Pins is a 3D pinball table.
- The back wall is no longer a picture of the room: a 3D alcove, a neon ARCADE sign (his letters), and two framed posters (flat art is OK for posters). Confetti carpet from his interior. Foosball and air hockey are 3D tables (rods, figures, glowing rails, strikers, puck).
- Ticket Blaster VR pod, 3D Prize Corner, Arcade Worker, and the EXIT door back to the street are unchanged. Cabinet positions still match the existing E-to-play prompts.
- The old mural file is kept in `tex/room_arcade.webp` but is not used as a wall.


## Prize Corner prizes you can actually recognize (2026-11-27)
- Shelves are packed with bigger 3D prizes, one category per shelf with a big label and ticket price: squishy toys (round plush cat/bear/bunny/frog with faces) 45, slime tubs with bright goo and SLIME labels 30, candy (jars of candy, lollipop cups, GUMMY bags) 15, fidget spinners hanging on a pegboard 80, RC cars (wheels, spoiler, antenna), a remote and a boxed RC TURBO 200.
- Warm LED strips under each shelf and two spotlights so it reads from the doorway. Arcade Worker still stands in the aisle with his feet visible under the counter. Shots: shots/prize_corner_3d/.
- Published: 79db276 (tests run 46102144215 ✅, pages ✅) and 9600a63 (tests run 46103599058 ✅, pages ✅). Live p12 Playwright PASS on desktop and phone; shots in shots/live_ticket_blaster/ (+ /phone). Pod checked from front/sides/back: solid 3D lathe shell, no flat stand-ins (the Canva art sits on a 3D attract-screen monitor).
- Open: avatar stands (no sit pose) in the seat during the 0.7 s sit beat before the camera goes first-person; run 46103701056 (170f647, cabinets update by the other worker) failed p8 Brock walk-up — not VR code (9600a63 with the same VR code passed p8).

## Arcade cabinets are math games (2026-11-27)
- Every arcade machine except Ticket Blaster VR opens a grade-4 math game on E (phones: the E button). Each machine has one standard:
  Space Blasters (multiply, 4.NBT.B.5), Racer X (divide with remainders, 4.NBT.B.6), Jump Hero (place value, 4.NBT.A.2–3),
  Hoop Shot (measurement conversions, 4.MD.A.1), Neon Coin Rush (money, 4.MD.A.2), Galaxy Pins (add/subtract, 4.NBT.B.4),
  Foosball (times as many, 4.OA.A.2), Air Hockey (factors/multiples, 4.OA.B.4), Prize Claw (fractions, 4.NF.A.2 · 4.NF.B.3).
- Rounds are 3 questions. Right on the first try pays +3 tickets; right on the second try pays +1. A miss shows a reteach hint and gives one retry. Results go to mastery, and the level adapts (1–3).
- Prize Claw is an XP bet: 5, 10 or 25 XP, capped at ¼ of your XP. Practice mode (no bet) is always available. A right answer drops the 3D claw and wins 2× the bet; a wrong one loses the bet and shows a hint. XP never goes below 0.
- Generator: `src_learn/cabinets.js`. The independent checker `tools/verify_cabinets.js` recomputes every answer key from the question text: 0 math errors across 96k items. e2e test: `test/p13cabinets.js` runs on desktop and on a phone.
- Perf fix: lights for rooms you aren't in are now turned off. On the street, the arcade/Prize Corner lights had been costing frames (CI fps 3 → 2), which made the Brock walk-up test time out.

## Universe 3D detail + interactivity pass (2026-11-27)
- New parts: `src_parts/w2u.js` (merged-geometry kit, colliders, particles, optional grade-4 "Math moment" cards, `flatAudit()`), `w2v.js` (street), `w2w.js` (Mr. Sal's + apartment), `w2x.js` (lobby, hallway, gym, cafeteria, rooftop).
- Street: NYC trash baskets with hinged lids and real contents (2 hide a coin), hydrants that spray, lamps that switch on/off, trees that shake, benches, USPS mailbox, newsstand, subway entrance with real stairs, fruit stand, detailed taxis you can wave down, 3D shop windows.
- The 16:9 painted room-art walls were removed in every area I own and replaced with real 3D objects. Posters, signs and menus are the only flat art left. `flatAudit()` + `test/p13universe.js` fail CI if a panel that fakes a 3D object comes back (`UNI_DONE` lists the checked areas).
- Math moments: optional, +3 XP on a first-try correct answer, max 3 per object per day, never lose XP. `tools/verify_universe.js`: 13 generators × 3000 seeds, 0 errors.
- Not touched: arcade (inside or storefront) and Ms. Okafor's classroom. Other workers own them.
- All new geometry is procedural (no external models; credits in docs/CREDITS.md).

## Cinematic conversations ✅ (2026-11-27)
- Every contact with a person is a short movie scene (cine3d.js + cine_lines.js): talk (Q/💬/E), walk-up greetings (Ms. Okafor street, Mr. Sal, Arcade Worker; once per visit), math-challenge start (Ms. Marcia / Ms. Okafor / Theo: the question waits behind the scene) and the XP hand-off, Ms. Okafor/Theo reactions (desk, litter, fruit, shoplifting), Arcade Worker Prize Corner, Mr. Sal shop, Number Muncher intro, Brock face-off before every challenge (low angle, shake, red flash, hero reaction beat) and Brock's reaction after the battle (challenge_ui posts lv3d:"brock_result").
- Camera: collision-aware over-the-shoulder / two-shot / single, framed on the model's Head bone (billboards: estimated head), rejects shots inside walls/props, outside the room, or with the student's head within 0.42 m of the line of sight (fixes the back-of-the-head close-up). Both characters turn to face each other; the speaker nods while talking.
- Voices: 82 pre-recorded lines (1.6 MB, loaded only when spoken) made with Kokoro-82M (Apache-2.0), one cast voice per character (docs/CREDITS.md); lines with names/numbers use the browser voice with a per-character pitch/rate. Subtitles always. Tap/E/Space/Enter = next, Esc/Skip; top-bar settings 🔊 voices on/off and 🎥 reduced motion (saved in localStorage lu3d_cine; defaults to the OS reduce-motion setting).
- Automated browsers keep the old instant behaviour unless a test sets window.__cineTest (like the daily greeting), so older e2e tests are unaffected. Public API window.CINEMA.play / CINEMA.talk / CINEMA.register for new NPCs.
- Tests: test/p13cine.js (desktop + phone 390×844 touch) in CI: scenes for Theo, Ms. Marcia (start + win), Ms. Okafor up close, Arcade Worker, Mr. Sal, Brock; asserts letterbox, subtitle, own recorded voice, head projected near screen centre in front of the camera, camera not inside geometry, student's head not blocking, settings persist, avatar walks after.
## Classroom 3D pilot (2026-11-27) — real CC0 models + PBR textures in Ms. Okafor's room
- `classroom3d.js` (loaded after world2.js): Kenney Furniture Kit (CC0) desks, chairs, bookcases, plants, rug, bench, coat rack, lamp, fans, laptop, trash can (models/classroom/*.glb, 407 KB, 21 files, no Draco needed); Poly Haven (CC0) laminate floor + plaster normal + oak veneer textures (tex/classroom, ~125 KB WebP). Credits in CREDITS.txt.
- John's rule: nothing that is an object is painted on a wall. The flat Canva mural is gone; whiteboard (frame, tray, markers, eraser), ticking clock, waving flag, windows and framed posters are real 3D; only whiteboard writing / poster art / the window view are flat images.
- Old student desks/chairs kept as invisible colliders; teacher desk, drawer, desk items, Ms. Okafor, cinematic, exits untouched. Test: test/p13classroom.js.
