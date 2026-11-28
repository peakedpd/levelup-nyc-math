import sys
def patch(path, pairs):
    s = open(path, encoding='utf-8').read()
    for old, new in pairs:
        n = s.count(old)
        if n != 1:
            sys.exit(f"PATCH FAIL in {path}: found {n}x: {old[:90]!r}")
        s = s.replace(old, new)
    open(path, 'w', encoding='utf-8').write(s)
    print("patched", path, len(pairs))
