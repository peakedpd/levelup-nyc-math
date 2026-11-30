# Level Up Videos

Ms. Okafor's teaching videos for the 10 major Grade 4 math concepts in Level Up NYC. The game plays them (see `videos.js`):

- **Watch first**: the first time a student starts a skill lesson (My Path) or a story mission, its video plays first. Students can skip.
- **Reteach**: when a practice set shows the standard was missed (2 or fewer of 5), the results screen offers the video, and it plays again before the next try.
- **Library**: My Path → "🎬 Video lessons" lists all ten.

| # | File | Standard | Length | Skill (My Path) | Story mission |
|---|---|---|---|---|---|
| 1 | `01_times_as_many.mp4` | 4.OA.A.1–2 | 81 s | groups (2nd video) | 3 School Supply Store |
| 2 | `02_equal_groups_and_arrays.mp4` | 4.OA.A.1 | 79 s | groups | 1 Equal Groups, 2 Array Alley |
| 3 | `03_place_value.mp4` | 4.NBT.A.1–2 | 103 s | placevalue | |
| 4 | `04_rounding.mp4` | 4.NBT.A.3 | 104 s | rounding | |
| 5 | `05_add_and_subtract.mp4` | 4.NBT.B.4 | 134 s | addsub | |
| 6 | `06_multi_digit_multiplication.mp4` | 4.NBT.B.5 | 108 s | mult | |
| 7 | `07_division_and_remainders.mp4` | 4.NBT.B.6 | 105 s | divide | 4 Fair Share |
| 8 | `08_factors_and_multiples.mp4` | 4.OA.B.4 | 113 s | factors | |
| 9 | `09_fractions_equivalent_and_comparing.mp4` | 4.NF.A.1–2 | 115 s | fractions | |
| 10 | `10_multi_step_word_problems.mp4` | 4.OA.A.3 | 115 s | multistep | 5 Operation Detective |

All are 960×540, about 2–4 MB each. Every video has a title, worked examples on the board, a "Your turn" problem with a 5 second pause, the answer, and a sign-off.

## Two production styles
- **Explainer (all 10)**: code-animated (`tools/make_videos.py` + `tools/lessons.py`). Ms. Okafor's frames are rendered from her 3D game model (`tools/teacher/`), the board visuals are drawn with Pillow, the voice is offline Piper TTS (en_US-lessac-medium). Free to make and easy to edit.
- **AI intro clip (video 1 so far)**: a 10 s Higgsfield Kling 3.0 clip of Ms. Okafor speaking in the classroom (20 credits each). Video 1 opens with the AI clip, then continues as the explainer, so both styles can be compared in one lesson. A second clip (place value) has been generated on Higgsfield but is not added yet.

The two original pilot files (`01_times_as_many_explainer.mp4`, `01_times_as_many_ai_clip.mp4`) are kept for reference; the game does not use them.

## Re-render
Needs Pillow, ffmpeg, `piper-tts` (pip), Poppins fonts, and the Piper voice files `en_US-lessac-medium.onnx` + `.onnx.json` beside the script.

    cd "Level Up Videos/tools"
    python3 make_videos.py 3 7        # ids; none = all. Writes out/NN_slug.mp4 at 1280x720
    ffmpeg -i out/03_place_value.mp4 -vf scale=960:540 -crf 27 -c:a aac -b:a 64k -ac 1 -movflags +faststart ../03_place_value.mp4

Edit the script for a lesson in `lessons.py` (scenes, narration, `tts` overrides for how numbers are read aloud). To add a video to the game, add it to `V`, `BY_SKILL` or `BY_MISSION` in `videos.js`.
