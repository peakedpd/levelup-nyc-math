# LevelUp: audit of the Nov 28 build and next steps (2026-11-29)

## What the audit found and what was fixed (this change)

| # | Finding | Fix |
|---|---|---|
| 1 | Prop prompts never showed while Theo was nearby. Theo follows the player everywhere, and a guard hid litter, toys, taps and other objects whenever any NPC was in the prompt list. | `w2i.js`: an NPC or door only wins when it is really in range and closer than the object. |
| 2 | Reaction scenes ("Please put that back." / "Are you serious?") were wide over-the-shoulder shots, and Theo often stood in front of the speaker. | `cine3d.js`: reaction beats use a face close-up first; a bystander in the line of sight rejects the shot. "Are you serious?" plays as a `confront` beat. |
| 3 | Theo vanished in his own close-ups (the game hides him when the camera is within 1.4 m). | `w2e.js`: he stays visible while he is the one being filmed. |
| 4 | Faces never moved: no rig has face bones, so nobody's mouth moved and Ms. Okafor smiled through "Are you serious?". | New `acting3d.js`: the face part of each character's texture is repainted at run time. All 18 characters get talking mouths; an upset face (frown, lowered brows, head shake) is used for Ms. Okafor's desk scene. Tuning table: `ACTING.FACES`. |
| 5 | The 3D city rendered at full speed behind the title screen, menus and missions. | `index.html` posts `{lv3d:"vis"}`; the city idles at about 5 fps when it is not on screen. |
| 6 | Seven characters downloaded at once on start, competing with the player's hero. | `chars3d.js`: only the hero, Theo and Ms. Marcia load up front. The rest load when you enter their area, or one at a time in the background. Ms. Okafor's file is fetched once, not twice. |
| 7 | No way to turn quality down on a slow device. | Settings → "Low graphics" (no shadows, 1x pixels). The automatic low-FPS mode gained a second step (1x pixels). |
| 8 | Store shoes only changed the 2D picture. | `hoodie.js`: Timberland boots (150 XP) and red sneakers now recolor the 3D hero's shoes, live. |
| 9 | Hero 08 lost his headphones in the 3D model. | A small headphone set is pinned to his neck bone (world and picker). |

## Still open

1. **Test on real student devices** (John). Check the Chromebook/iPad frame rate with and without "Low graphics".
2. **Teaching videos: done for all 15 kinds of problems (Dec 12).** Files and the mapping are in `Level Up Videos/README.md`; the game hookup is `videos.js` (`LUVID`): "watch first" before a skill lesson or story mission, reteach after a practice set of 2 or fewer out of 5, and a library in My Path. Left to do:
   - **AI intro clips: retired (Dec 12).** John asked that Ms. Okafor always sound the same, so video 1 no longer opens with the Higgsfield clip (it had its own voice). Don't add clips unless their audio is her Kokoro voice.
   - The voice is Kokoro (af_heart), the same voice Ms. Okafor has in the game.
   - Ms. Okafor has one voice everywhere (Dec 12): recorded lines in `voice/okafor/`, the 15 lessons, and her changing challenge lines made live in the browser by `okafor_voice.js` (same Kokoro af_heart casting; one-time ~90 MB model download from Hugging Face, cached). Test: `test/p19okvoice.js` (stub) and the `e2e-okvoice-real` CI job (real model).
   - No closed-caption track (captions are burned into the picture). No Spanish version.
   - The automatic "watch first" is off under `navigator.webdriver` unless `window.__vidTest` is set, so there is no CI browser test for it yet.
3. **Rooftop**: on hold by John's choice.
4. **Swinging doors on the Meshy lockers and cafeteria fridge** (single meshes; needs a clip-plane door or new models).
5. **Hero 08's portrait thumbnail** (`img/hero_portraits3d/hero08.webp`) was rendered before the headphones; re-render with `tools/render_hero_portraits.js`.
6. **Upset faces for other characters** exist in the code (`ACTING.mood(key,"upset")`) but only Ms. Okafor's scene uses one.
7. **Console noise**: `MeshBasicMaterial` is given `roughness`/`metalness` in a few prop materials (harmless warnings).
8. **Student privacy review and a small pilot** before real classroom use (John).

## Open world (Dec 30, 2026)

Market Street, the four side jobs and Chapter 1 "Block Party" are in. See `docs/open_world.md`. Open items:

1. **Full-size Canva storefronts.** The six Market Street facades are in at 512 px (from Canva's preview). For sharper art, download the full-size images (Canva media MAHfQb9nFy0 deli, MAHfQeu09UA Toy Town, MAHfQZUL2os pizza, MAHfQRxHIJY bakery, MAHfQX05wJ8 laundromat, MAHfQdapp5E sneakers) while signed in to Canva, and replace `tex/mk_*.webp`.
2. **Real-device check (John):** frame rate on a school Chromebook on Market Street. It draws fewer calls than the first block, but has 4 cars and up to 6 extra characters.
3. **Side-job results in the Teacher Hub.** They give XP but are not yet recorded as evidence in the learning engine.
4. **More to buy** (Pizza, Bakery and Sneakers shops are in), then Chapter 2 (Uptown, the fenced-off east end). The roadmap is in `docs/open_world.md`.
5. Ms. Marcia and the Arcade Worker play the shopkeepers. New Meshy characters for these jobs would help.
