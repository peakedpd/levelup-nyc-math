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
2. **Teaching videos.** Concepts 02 to 10 are not made yet. Plan: alternate the two pilot styles, play as a "watch first" step before a mission and as reteaching when a standard is missed. The AI-clip style needs Higgsfield credits (about 25 left, 20 per clip).
3. **Rooftop**: on hold by John's choice.
4. **Swinging doors on the Meshy lockers and cafeteria fridge** (single meshes; needs a clip-plane door or new models).
5. **Hero 08's portrait thumbnail** (`img/hero_portraits3d/hero08.webp`) was rendered before the headphones; re-render with `tools/render_hero_portraits.js`.
6. **Upset faces for other characters** exist in the code (`ACTING.mood(key,"upset")`) but only Ms. Okafor's scene uses one.
7. **Console noise**: `MeshBasicMaterial` is given `roughness`/`metalness` in a few prop materials (harmless warnings).
8. **Student privacy review and a small pilot** before real classroom use (John).
