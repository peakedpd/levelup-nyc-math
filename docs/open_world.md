# LevelUp open world: "the educational GTA"

John's goal (Dec 30, 2026): make LevelUp the educational version of Grand Theft Auto. His choices:

- **Most important GTA features:** a bigger open map, a story with missions and cutscenes, and side jobs/hustles. All of them must teach math.
- **Rule-breaking:** costs XP. Keep it to what a school would accept. Nothing serious.
- **Math is built into everything.** No taxi driving. Making change at a deli, food cart, clothing store and toy store/arcade.
- **Devices:** school Chromebooks for now.

## What is built (Chapter 1: Block Party)

All of it lives in `city3d.js` (world, story, HUD) and `hustle_core.js` (the math), loaded by `street3d.html` after `acting3d.js`.

### Market Street (a second block)
- Walk off the east end of your block (under the red **MARKET ST →** arch) and you are on Market Street. Walk off its west end to go back. There is no loading screen. In code it is the area `market`, a 98 m × 38 m block at z = 1000 (`ROOMS.market`).
- 16 buildings: Marcia's Deli, Toy Town, pizza, bakery, laundromat, sneakers, apartments. The six shop facades are Canva AI art (`tex/mk_<name>.webp`, listed in `CANVA_FAC`). They are 512 px, made from Canva's preview; replace them with full-size downloads when possible.
- Traffic (4 cars) with a real crosswalk signal (WALK / STOP, 16 s cycle). Cars stop at the line on WALK, and they always stop for a person in front of them.
- Pedestrians are 4 hero models, loaded the first time you visit. They become customers.
- Shopkeepers: Ms. Marcia runs the deli, the Arcade Worker runs Toy Town, and Theo's family runs the food cart. The Block Party stage is in a plaza on the north side. The east end is fenced off: "UPTOWN · OPENS IN CHAPTER 2".
- Chromebooks: static meshes are merged by material, so Market Street draws about 130 calls against the first block's 173.

### Inside the shops (`shops3d.js`)
Every Market Street storefront has a walk-in interior through its front door: Marcia's Deli, Toy Town, Pizza, Bakery, Laundromat and Sneakers. If the block has two of the same shop, both doors lead to the same room, and you come back out the door you went in.

| Shop | What's inside | Press E on… |
|---|---|---|
| Marcia's Deli | Checkered floor, deli case, drink fridges, chip rack, bagel rack, coffee machine, window counter with stools, menu board | Fridge (the doors swing; rows × columns), bagels (sharing), chips and coffee (price × quantity), deli case, and the counter (buy lunch) |
| Toy Town | Three stocked toy shelves, a toy train on a track, a bouncy-ball bin, a hanging kite, a marble jar, the Arcade Worker at the register | The train (runs faster; elapsed time), the balls (they bounce; sharing), shelves (arrays), the jar, the kite (feet to inches), the counter (buy a toy) |
| Pizza | Brick oven, counter with whole pies cut in 8, booths, soda fountain, menu board | The oven (roars; elapsed time), the pies (fraction left), a table (sharing), the soda fountain (price), the counter |
| Bakery | Pastry case, a turning tiered cake, bread shelf, cupcake tray, tables | Cake (fractions), cupcake tray (arrays), bread (sharing), pastry case (price), the counter |
| Laundromat | 24 washers and dryers with spinning drums, change machine, folding table, price board | Washers and dryers (drums spin; when is it done?), change machine (dollars to quarters), folding table (sharing) |
| Sneakers | Three sneaker walls, benches, mirror, foot measurer, register | Sneaker wall (arrays), new arrivals (price), foot measurer (cm to mm), mirror, the counter |

- Every room also has wainscoting, a clock, posters and hanging lamps. It is merged by material, so each room draws about 50 calls.
- The questions are `HUSTLE.moment(kind)`: rows, share, price, quarters, pizza, time, mm and feet. First-try right answers give +3 XP once a day per prop, and wrong answers get a hint. They are checked by `tools/verify_hustle.js` (24,000 questions).
- Test: `test/p21shops.js`.

### Side jobs (hustles)
| Job | Where | Boss | Math |
|---|---|---|---|
| Deli counter | Market Street | Ms. Marcia | add prices, make change (4.MD.A.2, 4.NBT.B.4) |
| Food cart | Market Street | Theo's family | the same, plus "3 hot dogs" (4.NBT.B.5) |
| Toy Town register | Market Street | the Arcade Worker | the same |
| Clothing register | your block, Clothing Store | Mr. Sal | sale prices: ½, ¼, ⅕, ⅒ off (4.NF.B.4), then change |

- A shift is 5 customers. For each one you **ring it up** (type the total on the register keypad), then **count back the change** by tapping bills and coins into your hand.
- Wrong answers get a hint that names the slip: you forgot to multiply, forgot the sale, didn't line up the decimal points, or gave too much or not enough. The second miss shows the worked answer. **🧮 Count up** shows the cashier's count-up method, and **📺 Money lesson** opens Ms. Okafor's lesson 12.
- Each finished shift moves that job up a level, 1 to 6: whole dollars → quarters → two items → quantities → three items → customers who pay with extra coins. Mr. Sal starts at level 3, where the sales begin.
- Pay is Block Bucks: $2–$3 per customer, a 50¢ tip when both steps are right the first time, and 25¢ more for the fewest coins (the ⭐ Pro badge). XP also goes to the main game.
- The answer key is `tools/verify_hustle.js`: 72,000 orders, with the fewest-coins answer checked by dynamic programming. It runs in CI.

### Story: Chapter 1 "Block Party" (8 missions)
1. **Big News**: Theo says the DJ's speaker broke. A new one costs $60.
2. **Market Street**: walk east and find Marcia's Deli. Her cutscene starts when you walk up.
3. **Lunch Rush**: a deli shift.
4. **Cart Crew**: a food cart shift.
5. **Toy Town**: a Toy Town shift.
6. **Sal's Big Sale**: Mr. Sal's register with sale prices.
7. **Count the Jar**: a two-step word problem about your real earnings: the total, then left over or still needed.
8. **Block Party!**: the stage lights up, the crowd gathers and cheers, and Theo says even Brock is coming. +100 XP, and Chapter 1 is complete.

Cutscenes use the existing cinematic system (`CINEMA.talk`): letterbox, face close-ups and voices. A yellow GTA-style mission marker (ring, beam and arrow) always shows the next place to go. If the target is in another area, it points to the way there.

### Spending Block Bucks (you are the customer)
- The counters inside Marcia's Deli, Toy Town, Pizza, Bakery and Sneakers sell things for Block Bucks.
- Pick up to 3 items. Then you tell the cashier your total, and say how much change you should get back from the bill you pay with.
- You can't spend more than you have: the store tells you what you can afford. What you buy shows in the phone under **My stuff**.

### HUD
- A minimap that turns with the camera: roads, buildings, you, Theo, cars and the mission marker, with an arrow on the rim when the marker is off the map.
- A Block Bucks + Block Rep chip, and the current objective line.
- **📱 Phone** (J, or tap): mission list, side jobs (level, shifts, best score, set a waypoint) and wallet.

### Rules (kid-safe)
- **Jaywalking**, or crossing on STOP: −5 XP, −1 Rep, a whistle.
- **Opening a register that isn't yours**: −10 XP, −1 Rep, and the shopkeeper tells you to ask for a shift.
- **Rep goes up** for great shifts (4 or more of 5 perfect) and for finishing the chapter.
- These sit alongside the existing rules on your block (litter, Ms. Okafor's desk, shirts, fruit).

### Chapter 2 "The Big Game" (`uptown3d.js`, Jan 1, 2027)
The gate at the east end of Market Street opens after the Block Party. Captain Rivera's Uptown Tigers need help before Saturday:

| Mission | What you do | Math |
|---|---|---|
| The Big Game | Meet Captain Rivera | story |
| Fix the Field | Tarp the infield, fence the bullpen with Jade | area and perimeter (4.MD.A.3) |
| Ticket Booth | Count the seats, plan a family's tickets | rows × seats, a remainder (4.NBT.B.5, 4.OA.A.3) |
| Snack Stand | Work the register | totals and change (4.MD.A.2) |
| Game Time | Post the schedule | elapsed time (4.MD.A.2) |
| Play Ball! | Watch the Tigers win | +120 XP, fireworks |

### Touchable map (`life3d.js`, Jan 1, 2027)
98 more things answer the E key: every lamp, tree, bench, hydrant, meter and buzzer on Market Street, the crosswalk buttons, mailbox, newspaper box, bus stop, hopscotch, drums and DJ booth; 20 spots at the ballfield; the clock and poster in every shop; two rooftop spots. Neighbors say hi.
- **Batting practice**: swing on time at 5 pitches, then name the fraction you missed (uses your real hits).
- **Run the bases**: touch 1st, 2nd, 3rd and home, then find the distance around the diamond.
- **Life skills**: pick up 10 pieces of litter and recycle them, save $1.00 at a time at the savings machine, push the crosswalk button and wait, read a bus schedule.
- **10 Golden Tokens** hidden around the map, counted as tenths.

### Held items (`hold3d.js`, Jan 2, 2027)
Anything you pick up rides on the hero's RightHand bone. Call `HOLD.hand(mesh, "palm" or "hang", name)` every frame while it is held; let go by not calling it. `HOLD.toss` throws a copy into a can, `HOLD.front` gives a spot on the floor in front of you, `HOLD.bat` puts both hands on a bat. Never pin a held item to `P.x + something`. Test: `test/p24hold.js`.

### Teacher Hub
The first try on every order, change, purchase and shop question is saved as evidence. Teacher Hub → "City jobs & shops" shows each student's count, first-try percent, where, and the last miss.

### Saved state
`localStorage.lu_city`: mission, Block Bucks, Rep, shifts per job, money jar. `CITY.reset()` clears it.

### Tests
- `tools/verify_hustle.js` (node job).
- `test/p20city.js` (desktop and phone) and `test/p21shops.js`, in the **open world** CI job.

## Roadmap toward the full "educational GTA"

| Next | What | Math |
|---|---|---|
| More to buy | Outfits, hoodies and room decorations for Theo's apartment (5 shop counters already sell food, toys and accessories) | 4.MD.A.2, 4.OA.A.3 |
| Chapter 3: Grand Opening | Theo's family opens a restaurant: recipes (fractions), shopping list budget, opening hours | 4.NF.B.3–4, 4.MD.A.2 |
| Chapter 4: Subway Series | Subway map, travel times, train patterns | 4.MD.A.2, 4.OA.C.5 |
| Daily hustles | A rotating "job of the day" with a bonus | — |
| More rules | Litter and cutting the line on Market Street | — |
