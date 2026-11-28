# prints the files that go to the public GitHub Pages repo (read from git ls-files on stdin)
import re, sys, os
KEEP_TEST = re.compile(r'^test/[a-z0-9_]+\.js$')
# never ship secrets, install trees, or the raw iteration shot folders
DROP = re.compile(
    r'node_modules/|(^|/)meshy_raw/|\.meshy_api_key|\.gh_levelup_token|'
    r'(^|/)\.env($|\.)|^\.gitignore$|^(shots|art)/'
)
# markdown outside docs/ that should still be public
EXTRA_MD = {
    'STATUS.md',
    'img/characters_3d/README.md',
    'Level Up Videos/README.md',
}
for f in sys.stdin.read().split('\n'):
    if not f or not os.path.isfile(f):
        continue
    if DROP.search(f):
        continue
    if f.startswith('.github/'):
        continue  # publish.sh copies the workflow file itself
    if f.startswith('test/') and not KEEP_TEST.match(f):
        continue
    if f.endswith('.md') and not f.startswith('docs/') and f not in EXTRA_MD:
        continue
    print(f)
