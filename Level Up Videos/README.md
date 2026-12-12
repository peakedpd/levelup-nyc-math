# Level Up Videos

Ms. Okafor's 15 teaching videos, one for every kind of Grade 4 math problem in Level Up NYC. The game plays them (see `videos.js`):

- **Watch first**: the first time a student starts a skill lesson (My Path) or a story mission, its video plays first. Students can skip.
- **Reteach**: when a practice set shows the standard was missed (2 or fewer of 5), the results screen offers the video, and it plays again before the next try.
- **Library**: My Path → "🎬 Video lessons" lists all fifteen.
- **In the school**: the Lesson TV in Ms. Okafor's classroom plays any lesson, and every problem has a 🎬 Lesson button.

| # | File | Standard | Length | Skill (My Path) | Story mission |
|---|---|---|---|---|---|
| 1 | `01_times_as_many.mp4` | 4.OA.A.1–2 | 66 s | groups (2nd video) | 3 School Supply Store |
| 2 | `02_equal_groups_and_arrays.mp4` | 4.OA.A.1 | 76 s | groups | 1 Equal Groups, 2 Array Alley |
| 3 | `03_place_value.mp4` | 4.NBT.A.1–2 | 104 s | placevalue | |
| 4 | `04_rounding.mp4` | 4.NBT.A.3 | 105 s | rounding | |
| 5 | `05_add_and_subtract.mp4` | 4.NBT.B.4 | 133 s | addsub | |
| 6 | `06_multi_digit_multiplication.mp4` | 4.NBT.B.5 | 104 s | mult | |
| 7 | `07_division_and_remainders.mp4` | 4.NBT.B.6 | 103 s | divide | 4 Fair Share |
| 8 | `08_factors_and_multiples.mp4` | 4.OA.B.4 | 110 s | factors | |
| 9 | `09_fractions_equivalent_and_comparing.mp4` | 4.NF.A.1–2 | 113 s | fractions | |
| 10 | `10_multi_step_word_problems.mp4` | 4.OA.A.3 | 111 s | multistep | 5 Operation Detective |
| 11 | `11_measurement_conversions.mp4` | 4.MD.A.1 | 93 s | | arcade measurement, meter math moments |
| 12 | `12_money.mp4` | 4.MD.A.2 | 109 s | | Neon Coin Rush, hot dog, change, fruit, phone |
| 13 | `13_elapsed_time.mp4` | 4.MD.A.2 | 86 s | | clock, jukebox, parking meter |
| 14 | `14_adding_fractions.mp4` | 4.NF.B.3 | 100 s | | Prize Claw, gumball |
| 15 | `15_number_patterns.mp4` | 4.OA.C.5 | 75 s | | lockers |

All are 960×540, about 2–4 MB each. Every video has a title, worked examples on the board, a "Your turn" problem with a 5 second pause, the answer, and a sign-off.

## Two production styles
- **Explainer (all 15)**: code-animated (`tools/make_videos.py` + `tools/lessons.py`). Ms. Okafor's frames are rendered from her 3D game model (`tools/teacher/`), the board visuals are drawn with Pillow, and the narration is Kokoro-82M with her in-game voice (af_heart, speed .93, pitch .97, the same casting as `tools/voice_render.py`), so she sounds the same in the lessons as in the game.
- **AI intro clip (retired Dec 12)**: video 1 used to open with a 10 s Higgsfield Kling clip of Ms. Okafor, which had its own voice. It was taken out so every lesson uses her one game voice; video 1 now opens with her own title-card introduction.

The two original pilot files (`01_times_as_many_explainer.mp4`, `01_times_as_many_ai_clip.mp4`) are kept for reference; the game does not use them.

## Re-render
Needs Pillow, ffmpeg, `kokoro-onnx` + `soundfile` (pip) with `kokoro-v1.0.onnx` and `voices-v1.0.bin` in `LU_KOKORO` (the kokoro-onnx model-files-v1.0 release), and Poppins fonts in `LU_FONTS`. `LU_TTS=piper` still renders the old Piper voice.

    cd "Level Up Videos/tools"
    LU_KOKORO=/path/to/kokoro LU_FONTS=/path/to/fonts python3 make_videos.py 3 7        # ids; none = all. Writes out/NN_slug.mp4 at 1280x720
    ffmpeg -i out/03_place_value.mp4 -vf scale=960:540 -crf 27 -c:a aac -b:a 64k -ac 1 -movflags +faststart ../03_place_value.mp4

Edit the script for a lesson in `lessons.py` (scenes, narration, `tts` overrides for how numbers are read aloud). To add a video to the game, add it to `V`, `BY_SKILL` or `BY_MISSION` in `videos.js`.
