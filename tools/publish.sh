#!/bin/bash
# rebuild the deployable copy and push it to peakedpd/levelup-nyc-math main (token read from file, never stored)
set -e
MSG="${1:-update}"
# SRC: which checkout to ship (default the main working copy; a git worktree ships only its own files)
SRC="${SRC:-/workspace/levelup}"
cd "$SRC" && bash tools/build.sh >/dev/null
D=/workspace/levelup-pages; mkdir -p $D; cd $D
[ -d .git ] || { git init -q -b main; git config user.name "Grok Bot"; git config user.email "bot@levelup.local"; git remote add origin https://github.com/peakedpd/levelup-nyc-math.git; }
find . -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
# ship: the game + sources (src_learn, src_parts) + all tools/ scripts + docs/ (including curated screenshots) + STATUS.md + browser tests + CI workflow. Never: shots/, art/, node_modules, meshy_raw, secrets (API keys, gh token).
cd "$SRC" && git ls-files -co --exclude-standard | python3 tools/ship_list.py | tar -cf - -T - | tar -xf - -C $D
# token has Workflows: RW (approved by John 2026-11-14) — CI ships to .github/workflows/
rm -rf $D/.github $D/docs/ci; mkdir -p $D/.github/workflows && cp .github/workflows/test.yml $D/.github/workflows/; cp package.json $D/
cp "$SRC"/tools/README_pages.md $D/README.md; touch $D/.nojekyll
cd $D; find . -path ./.git -prune -o -size +95M -print | grep . && { echo "file too big"; exit 1; } || true
TOKEN=$(cat /workspace/.gh_levelup_token)
# stay a fast-forward of whatever is on GitHub (never force-push)
git -c http.extraheader="Authorization: Basic $(printf 'x-access-token:%s' "$TOKEN" | base64 -w0)" fetch -q origin main 2>&1 | sed 's/gh[pousr]_[A-Za-z0-9_]*/***/g'; git rev-parse -q --verify origin/main >/dev/null && git reset -q --soft origin/main
git add -A; git commit -qm "$MSG" || echo "nothing to commit"
git -c http.extraheader="Authorization: Basic $(printf 'x-access-token:%s' "$TOKEN" | base64 -w0)" push -q origin main 2>&1 | sed 's/gh[pousr]_[A-Za-z0-9_]*/***/g'
git log --oneline | head -1
