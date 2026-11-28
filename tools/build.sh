#!/bin/bash
set -e; cd "$(dirname "$0")/.."
cat $(ls src_parts/w2[a-z].js | sort) > world2.js
cp src_learn/core.js learn_core.js; cp src_learn/ui.js learn_ui.js; cp src_learn/scenes.js learn_scenes.js; cp src_learn/assess.js learn_assess.js; cp src_learn/diag.js learn_diag.js; cp src_learn/mastery.js learn_mastery.js; cp src_learn/depth.js learn_depth.js; cp src_learn/classroom.js learn_classroom.js; cp src_learn/reteach.js learn_reteach.js; cp src_learn/challenge.js learn_challenge.js; cp src_learn/challenge_ui.js learn_challenge_ui.js; cp src_learn/classroom_ui.js learn_classroom_ui.js; cp src_learn/depth_ui.js learn_depth_ui.js; cp src_learn/tbvr.js learn_tbvr.js; cp src_learn/cabinets.js learn_cabinets.js
bash tools/syncheck.sh
