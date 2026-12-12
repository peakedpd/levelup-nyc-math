"""Level Up teaching videos: code-animated explainers for the 10 major Grade 4 concepts.
Ms. Okafor (frames rendered from her 3D game model) teaches beside a board; narration is Kokoro-82M with Ms. Okafor's in-game voice (af_heart, same casting as tools/voice_render.py).
Usage: python3 make_videos.py [id ...]     (no ids = all)     Output: out/<id>_<slug>.mp4
Needs: Pillow, ffmpeg, kokoro-onnx + soundfile (model files in LU_KOKORO), Poppins fonts (LU_FONTS), teacher/*.webp (see tools/README), the game repo for the background."""
import subprocess, wave, math, os, sys, glob
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from lessons import LESSONS

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.environ.get("LU_REPO", os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ""))
W, H, FPS = 1280, 720, 24
FONTS = os.environ.get("LU_FONTS", "/usr/share/fonts/truetype/google-fonts")
FB = os.path.join(FONTS, "Poppins-Bold.ttf")
FR = os.path.join(FONTS, "Poppins-Medium.ttf")
_fc = {}
def F(s, b=True):
    k = (s, b)
    if k not in _fc: _fc[k] = ImageFont.truetype(FB if b else FR, s)
    return _fc[k]
NAVY = (20, 18, 58); GOLD = (255, 210, 63); WHITE = (255, 255, 255); GREEN = (30, 140, 70); PINK = (200, 40, 120); PURPLE = (120, 90, 200); GREY = (90, 90, 120); RED = (220, 60, 40)
MC = [(43, 217, 255), (255, 59, 212), (255, 210, 63), (109, 255, 107), (255, 107, 59), (150, 120, 255)]
COL = {"navy": NAVY, "green": GREEN, "pink": PINK, "purple": PURPLE, "grey": GREY, "red": RED}

bg = Image.open(REPO + "img/lua_classroom.webp").convert("RGB").resize((W, H)).filter(ImageFilter.GaussianBlur(7))
bg = Image.blend(bg, Image.new("RGB", (W, H), (30, 26, 70)), .4)
TEACH = {}
for p in sorted(glob.glob(os.path.join(HERE, "teacher", "*.webp"))):
    n = os.path.basename(p)[:-5]; im = Image.open(p).convert("RGBA")
    im = im.crop((40, 20, 480, 750)); im = im.resize((int(im.width * 650 / im.height), 650), Image.LANCZOS)
    TEACH.setdefault(n.split("_")[0], []).append(im)

BX0, BY0, BX1, BY1 = 420, 50, 1250, 580
CX = (BX0 + BX1) // 2

def ease(t): t = max(0, min(1, t)); return t * t * (3 - 2 * t)
def ctext(d, xy, s, f, fill=NAVY, anchor="mm"): d.text(xy, s, font=f, fill=fill, anchor=anchor)
def wrap(d, s, f, maxw):
    ls, cur = [], ""
    for w_ in s.split():
        if d.textlength((cur + " " + w_).strip(), font=f) > maxw and cur: ls.append(cur); cur = w_
        else: cur = (cur + " " + w_).strip()
    return ls + [cur]
def fit(d, s, size, maxw, bold=True):
    while size > 18 and d.textlength(s, font=F(size, bold)) > maxw: size -= 2
    return F(size, bold)
def dot(d, x, y, r, c):
    d.ellipse([x - r, y - r, x + r, y + r], fill=c, outline=NAVY, width=max(2, r // 7))
    if r > 7: d.ellipse([x - r * .45, y - r * .6, x - r * .05, y - r * .2], fill=WHITE)
def head(d, s, y=105, size=44, fill=NAVY):
    if s: ctext(d, (CX, y), s, fit(d, s, size, BX1 - BX0 - 60), fill)
def caption_line(d, v, p, y=520):
    c = v.get("cap")
    if c and p >= c[1]: ctext(d, (CX, y), c[0], fit(d, c[0], 44, BX1 - BX0 - 60), COL.get(c[2] if len(c) > 2 else "green", GREEN))

# ---------- board primitives. p = progress through the narration (0..1, >1 after it ends) ----------
def v_title(d, v, p, t):
    ctext(d, (CX, 170), "LEVEL UP VIDEOS", F(32), PURPLE)
    sz = 64; ls = wrap(d, v["title"], F(sz), BX1 - BX0 - 80)
    if len(ls) > 2: sz = 52; ls = wrap(d, v["title"], F(sz), BX1 - BX0 - 80)
    lh = int(sz * 1.2); y0 = 300 - (len(ls) - 1) * lh // 2
    for i, l in enumerate(ls): ctext(d, (CX, y0 + i * lh), l, F(sz))
    ctext(d, (CX, y0 + len(ls) * lh + 4), v["std"], fit(d, v["std"], 26, BX1 - BX0 - 80, False), GREY)
    for i in range(6):
        k = ease((t - .4 - i * .2) / .4); dot(d, CX - 200 + i * 80, 525 - 24 * k + 24, int(22 * k) + 1, MC[i])

def v_lines(d, v, p, t):
    head(d, v.get("head"))
    ls = v["lines"]; n = len(ls); gap = min(78, 380 // max(n, 1)); y0 = 190 if v.get("head") else 130
    for i, l in enumerate(ls):
        txt, at = l[0], l[1]; col = COL.get(l[2] if len(l) > 2 else "navy", NAVY)
        if p < at: continue
        k = ease((p - at) * 12)
        size = l[3] if len(l) > 3 else 38
        f = fit(d, txt, size, BX1 - BX0 - 80)
        ctext(d, (CX + int((1 - k) * 40), y0 + i * gap + gap // 2), txt, f, col)

def v_groups(d, v, p, t):
    head(d, v.get("head"))
    n, k_ = v["n"], v["k"]; gw = min(170, (BX1 - BX0 - 60) // n - 14); x0 = CX - (n * (gw + 14) - 14) // 2
    per = min(5, k_); rows = math.ceil(k_ / per); r = max(8, min(18, (gw - 20) // (per * 2 + 1)))
    for g in range(n):
        at = v.get("p0", .15) + g * v.get("dp", .12)
        if p < at: continue
        gx = x0 + g * (gw + 14); hl = v.get("count") and p >= at + .02
        d.rounded_rectangle([gx, 190, gx + gw, 190 + 60 + rows * (r * 2 + 10)], 18, fill=(255, 240, 170) if hl else WHITE, outline=NAVY, width=4)
        for i in range(k_):
            dot(d, gx + gw // 2 - (per - 1) * (r + 4) + (i % per) * (r * 2 + 8), 230 + (i // per) * (r * 2 + 10), r, MC[i % 6] if not v.get("one") else MC[g % 6])
        if v.get("count"): ctext(d, (gx + gw // 2, 190 + 60 + rows * (r * 2 + 10) + 34), str(k_ * (g + 1)), F(36), PINK)
    caption_line(d, v, p)

def v_array(d, v, p, t):
    head(d, v.get("head"))
    R_, C_ = v["rows"], v["cols"]; sx = min(66, 268 // R_, 560 // C_); r = int(sx * .4)
    x0 = CX - (C_ - 1) * sx // 2; y0 = 200 + r
    for i in range(R_):
        at = v.get("p0", .15) + i * v.get("dp", .1)
        if p < at: continue
        for j in range(C_): dot(d, x0 + j * sx, y0 + i * sx, r, MC[i % 6])
        ctext(d, (x0 - r - 50, y0 + i * sx), f"row {i + 1}", F(22, False), GREY)
    if p > v.get("p0", .15): ctext(d, (CX, y0 + R_ * sx + 6), f"{C_} in each row", F(24, False), GREY)
    caption_line(d, v, p)

def v_pv(d, v, p, t):
    head(d, v.get("head"))
    num = str(v["number"]); names = ["ones", "tens", "hundreds", "thousands", "ten thousands", "hundred thousands", "millions"]
    n = len(num); cw = min(118, (BX1 - BX0 - 60) // n); x0 = CX - n * cw // 2; hi = v.get("hi", {})
    for i, ch in enumerate(num):
        place = n - 1 - i; x = x0 + i * cw; at = v.get("p0", .1) + i * v.get("dp", .1)
        on = None
        for k_, at2 in hi.items():
            if place == int(k_) and p >= at2: on = True
        d.rectangle([x, 180, x + cw, 240], fill=(225, 215, 255) if place >= 3 else (210, 240, 255), outline=NAVY, width=3)
        lab = names[place].split()
        for li, w_ in enumerate(lab): ctext(d, (x + cw // 2, 210 - (len(lab) - 1) * 10 + li * 20), w_, F(16 if cw < 110 else 17, False), NAVY)
        d.rectangle([x, 240, x + cw, 340], fill=(255, 235, 150) if on else WHITE, outline=NAVY, width=3)
        if p >= at: ctext(d, (x + cw // 2, 290), ch, F(58), PINK if on else NAVY)
        if p >= at + .03 and v.get("values") and ch != "0":
            val = int(ch) * 10 ** place; ctext(d, (x + cw // 2, 372), f"{val:,}", F(20 if val < 100000 else 17), GREEN)
    for l in v.get("lines", []):
        if p >= l[1]: ctext(d, (CX, l[3] if len(l) > 3 else 450), l[0], fit(d, l[0], 36, BX1 - BX0 - 60), COL.get(l[2] if len(l) > 2 else "navy", NAVY))
    caption_line(d, v, p)

def v_nline(d, v, p, t):
    head(d, v.get("head"))
    lo, hi, x = v["lo"], v["hi"], v["x"]; xa, xb, y = BX0 + 90, BX1 - 90, 330
    d.line([xa - 30, y, xb + 30, y], fill=NAVY, width=6)
    n = v.get("ticks", 10)
    for i in range(n + 1):
        tx = xa + (xb - xa) * i / n; big = i in (0, n // 2, n)
        d.line([tx, y - (22 if big else 12), tx, y + (22 if big else 12)], fill=NAVY, width=4 if big else 3)
    ctext(d, (xa, y + 55), f"{lo:,}", F(34)); ctext(d, (xb, y + 55), f"{hi:,}", F(34))
    if p >= v.get("pm", .25): ctext(d, ((xa + xb) // 2, y + 55), f"{(lo + hi) // 2:,}", F(28), PURPLE); ctext(d, ((xa + xb) // 2, y + 88), "halfway", F(20, False), PURPLE)
    px = xa + (xb - xa) * (x - lo) / (hi - lo)
    if p >= v.get("px", .12):
        k = ease((p - v.get("px", .12)) * 10); dot(d, px, y, int(16 * k) + 2, MC[1]); ctext(d, (px, y - 52), f"{x:,}", F(36), PINK)
    if p >= v.get("pr", .6):
        to = v["to"]; tx = xa if to == lo else xb; k = ease((p - v["pr"]) * 6); ex = px + (tx - px) * k
        d.line([px, y - 90, ex, y - 90], fill=GREEN, width=6)
        s = 1 if tx > px else -1; d.polygon([(ex + s * 4, y - 90), (ex - s * 14, y - 102), (ex - s * 14, y - 78)], fill=GREEN)
        hw = d.textlength(f"{to:,}", font=F(34)) / 2 + 18
        if k >= 1: d.rounded_rectangle([tx - hw, y + 28, tx + hw, y + 84], 26, outline=GREEN, width=5)
    caption_line(d, v, p, 500)

def v_vert(d, v, p, t):
    head(d, v.get("head"))
    a, b, op, res = v["a"], v["b"], v["op"], v["res"]; f = F(64); cw = 52; xr = BX1 - 80; y = 200
    def row(s, yy, col=NAVY):
        for i, ch in enumerate(reversed(s)):
            if ch != " ": ctext(d, (xr - i * cw, yy), ch, f, col)
    row(a, y); row(b, y + 78); ctext(d, (xr - max(len(a), len(b)) * cw - 20, y + 78), op, f, PINK)
    d.line([xr - (max(len(a), len(b), len(res)) + 1) * cw, y + 124, xr + 34, y + 124], fill=NAVY, width=6)
    digs = [c for c in reversed(res)]; cols = v["cols"]   # reveal times per column, ones first (commas share the next digit's time)
    ci = 0
    for i, ch in enumerate(digs):
        if ch == ",": at = cols[min(ci, len(cols) - 1)]
        else: at = cols[min(ci, len(cols) - 1)]; ci += 1
        if p >= at: ctext(d, (xr - i * cw, y + 172), ch, f, GREEN)
    for m in v.get("marks", []):       # small regroup marks: (text, column index from right, p, row 0=above a)
        if p >= m[2]: ctext(d, (xr - m[1] * cw - (m[1] // 3) * 0, y - 52), m[0], F(26), RED)
    nx = BX0 + 190
    for i, l in enumerate(v.get("notes", [])):
        if p >= l[1]:
            for j, w_ in enumerate(wrap(d, l[0], F(23, False), 330)): ctext(d, (nx, 185 + i * 84 + j * 27), w_, F(23, False), COL.get(l[2] if len(l) > 2 else "purple", PURPLE))
    caption_line(d, v, p, 525)

def v_area(d, v, p, t):
    head(d, v.get("head"))
    ap, bp = v["a"], v["b"]; tw, th = 470, 250; x0, y0 = CX - tw // 2 + 30, 205
    wa = [max(.3, x / sum(ap)) for x in ap]; wa = [x / sum(wa) for x in wa]; hb = [max(.3, x / sum(bp)) for x in bp]; hb = [x / sum(hb) for x in hb]
    k = 0; yy = y0; total = 0; shown = []
    for j, bv in enumerate(bp):
        xx = x0; hh = int(th * hb[j])
        for i, av in enumerate(ap):
            ww = int(tw * wa[i]); at = v.get("p0", .2) + k * v.get("dp", .12)
            d.rectangle([xx, yy, xx + ww, yy + hh], fill=tuple(int(c * .45 + 255 * .55) for c in MC[k % 6]) if p >= at else WHITE, outline=NAVY, width=4)
            if p >= at: ctext(d, (xx + ww // 2, yy + hh // 2 - 14), f"{av} × {bv}", F(24, False), NAVY); ctext(d, (xx + ww // 2, yy + hh // 2 + 18), f"{av * bv:,}", F(34), NAVY); shown.append(av * bv)
            if j == 0: ctext(d, (xx + ww // 2, y0 - 26), str(av), F(30), PINK)
            xx += ww; k += 1
        ctext(d, (x0 - 34, yy + hh // 2), str(bv), F(30), PINK); yy += hh
    if p >= v.get("ps", .75) and shown:
        s = " + ".join(f"{x:,}" for x in shown) + f" = {sum(shown):,}"; ctext(d, (CX, y0 + th + 44), s, fit(d, s, 38, BX1 - BX0 - 60), GREEN)
    caption_line(d, v, p, 540)

def v_share(d, v, p, t):
    head(d, v.get("head"))
    tot, g = v["total"], v["groups"]; q, r_ = divmod(tot, g); gw = min(140, (BX1 - BX0 - 80) // g - 12); x0 = CX - (g * (gw + 12) - 12) // 2
    dealt = int(max(0, min(1, (p - v.get("p0", .15)) / v.get("span", .45))) * q * g) if p >= v.get("p0", .15) else 0
    per = 3; r = 13
    for gi in range(g):
        gx = x0 + gi * (gw + 12); d.rounded_rectangle([gx, 200, gx + gw, 360], 18, fill=WHITE, outline=NAVY, width=4)
        cnt = dealt // g + (1 if gi < dealt % g else 0)
        for i in range(cnt): dot(d, gx + gw // 2 - (per - 1) * (r + 3) + (i % per) * (r * 2 + 6), 236 + (i // per) * (r * 2 + 8), r, MC[gi % 6])
        if dealt >= q * g: ctext(d, (gx + gw // 2, 385), str(q), F(30), PINK)
    left = tot - dealt
    ctext(d, (BX0 + 110, 440), "left over:" if dealt >= q * g else "to share:", F(24, False), GREY)
    for i in range(left): dot(d, BX0 + 200 + (i % 20) * 30, 440 + (i // 20) * 30, 11, RED if dealt >= q * g else (180, 180, 190))
    caption_line(d, v, p, 525)

def v_pairs(d, v, p, t):
    head(d, v.get("head"))
    fs = v["factors"]; n = len(fs); sx = min(110, (BX1 - BX0 - 120) // max(n - 1, 1)); x0 = CX - (n - 1) * sx // 2; y = 380
    for i, fv in enumerate(fs):
        shown = any(p >= at for (a, b, at) in v["pairs"] if fv in (a, b))
        d.ellipse([x0 + i * sx - 36, y - 36, x0 + i * sx + 36, y + 36], fill=(255, 235, 150) if shown else WHITE, outline=NAVY, width=4)
        if shown: ctext(d, (x0 + i * sx, y), str(fv), F(34))
    for pi, (a, b, at) in enumerate(v["pairs"]):
        if p < at: continue
        xa, xb = x0 + fs.index(a) * sx, x0 + fs.index(b) * sx; rr = (xb - xa) / 2
        if rr > 0: d.arc([xa, y - 36 - rr * .55, xb, y - 36 + rr * .55], 180, 360, fill=MC[pi % 6], width=6)
        ctext(d, (BX0 + 130 + pi * 190, 190), f"{a} × {b}", F(34), NAVY)
    caption_line(d, v, p, 500)

def v_frac(d, v, p, t):
    head(d, v.get("head"))
    bars = v["bars"]; bw, bh = 520, 58; x0 = CX - bw // 2 + 50; gap = min(96, 330 // len(bars)); y0 = 185
    for i, b in enumerate(bars):
        n, dn, at = b[0], b[1], b[2]
        if p < at: continue
        y = y0 + i * gap; col = MC[i % 6]
        for k in range(dn):
            xa = x0 + bw * k / dn; xb = x0 + bw * (k + 1) / dn
            d.rectangle([xa, y, xb, y + bh], fill=col if k < n else WHITE, outline=NAVY, width=3)
        ctext(d, (x0 - 70, y + bh // 2 - 16), str(n), F(30)); d.line([x0 - 92, y + bh // 2, x0 - 48, y + bh // 2], fill=NAVY, width=4); ctext(d, (x0 - 70, y + bh // 2 + 18), str(dn), F(30))
    if v.get("half") and p >= v["half"]:
        hx = x0 + bw / 2
        for yy in range(y0 - 14, y0 + len(bars) * gap, 16): d.line([hx, yy, hx, yy + 8], fill=RED, width=4)
        ctext(d, (hx, y0 - 28), "1/2", F(24), RED)
    caption_line(d, v, p, 535)

def v_turn(d, v, p, t, dur=0, pause=0):
    ctext(d, (CX, 110), "Your turn!", F(54), PURPLE)
    ls = wrap(d, v["q"], F(36), BX1 - BX0 - 90)
    for i, l in enumerate(ls): ctext(d, (CX, 200 + i * 54), l, F(36))
    left = dur - t
    if left < pause + .2:
        ctext(d, (CX, 455), "Pause and solve!", F(36), RED)
        d.ellipse([CX - 44, 485, CX + 44, 565], fill=GOLD, outline=NAVY, width=4); ctext(d, (CX, 525), str(max(1, math.ceil(left))), F(44))

def v_outro(d, v, p, t):
    ls = v["lines"]
    for i, l in enumerate(ls):
        ctext(d, (CX, 200 + i * 90), l[0], fit(d, l[0], l[1] if len(l) > 1 else 56, BX1 - BX0 - 70), COL.get(l[2] if len(l) > 2 else "navy", NAVY))
    ctext(d, (CX, 500), "Now go play and LEVEL UP!", F(38), PURPLE)
    for i in range(5): d.regular_polygon((CX - 160 + i * 80, 555 - abs(math.sin(t * 3 + i)) * 10, 16), 5, fill=GOLD, outline=NAVY)


# ---------- 11-15 primitives: table, coins, clock, set (part of a group), seq (number pattern) ----------
def v_table(d, v, p, t):
    head(d, v.get("head"))
    c1, c2 = v["cols"]; rows = v["rows"]; n = len(rows); rh = min(58, 270 // max(n, 1)); tw = 560; x0 = CX - tw // 2; xm = x0 + tw // 2; y0 = 170
    d.rounded_rectangle([x0, y0, x0 + tw, y0 + 54], 12, fill=(225, 215, 255), outline=NAVY, width=3)
    ctext(d, ((x0 + xm) // 2, y0 + 27), c1, F(26)); ctext(d, ((xm + x0 + tw) // 2, y0 + 27), c2, F(26))
    for i, r in enumerate(rows):
        if p < r[2]: continue
        y = y0 + 54 + i * rh; k = ease((p - r[2]) * 10)
        d.rectangle([x0, y, x0 + tw, y + rh], fill=WHITE, outline=NAVY, width=3); d.line([xm, y, xm, y + rh], fill=NAVY, width=3)
        f = F(min(34, rh - 18)); ctext(d, ((x0 + xm) // 2, y + rh // 2), r[0], f, NAVY); ctext(d, ((xm + x0 + tw) // 2 + int((1 - k) * 30), y + rh // 2), r[1], f, GREEN)
    caption_line(d, v, p, 540)

def v_coins(d, v, p, t):
    head(d, v.get("head"))
    cs = v["coins"]; n = len(cs); sx = (BX1 - BX0 - 120) // n; x0 = BX0 + 60 + sx // 2
    size = {"quarter": 62, "dime": 46, "nickel": 54, "penny": 48}
    col = {"quarter": (205, 210, 218), "dime": (215, 220, 228), "nickel": (190, 196, 204), "penny": (214, 140, 80)}
    for i, (val, name, at) in enumerate(cs):
        if p < at: continue
        x = x0 + i * sx; r = size.get(name, 52); k = ease((p - at) * 8); rr = int(r * (.6 + .4 * k))
        d.ellipse([x - rr, 290 - rr, x + rr, 290 + rr], fill=col.get(name, GOLD), outline=NAVY, width=4)
        d.ellipse([x - rr + 9, 290 - rr + 9, x + rr - 9, 290 + rr - 9], outline=(120, 120, 130), width=2)
        ctext(d, (x, 290), val, F(30 if len(val) < 4 else 26), NAVY); ctext(d, (x, 290 + r + 30), name, F(26, False), PURPLE)
    for i, l in enumerate(v.get("lines", [])):
        if p >= l[1]: ctext(d, (CX, 470 + i * 56), l[0], fit(d, l[0], l[3] if len(l) > 3 else 40, BX1 - BX0 - 60), COL.get(l[2] if len(l) > 2 else "navy", NAVY))
    caption_line(d, v, p, 540)

def _hands(d, cx, cy, R, h, m, col=NAVY):
    a_m = math.radians(m * 6); a_h = math.radians((h % 12) * 30 + m * .5)
    d.line([cx, cy, cx + math.sin(a_h) * R * .52, cy - math.cos(a_h) * R * .52], fill=col, width=12)
    d.line([cx, cy, cx + math.sin(a_m) * R * .82, cy - math.cos(a_m) * R * .82], fill=PINK, width=7)
    d.ellipse([cx - 10, cy - 10, cx + 10, cy + 10], fill=NAVY)

def v_clock(d, v, p, t):
    head(d, v.get("head"))
    cx, cy, R = BX0 + 230, 330, 165
    h0, m0 = v["h"], v["m"]; tot0 = h0 * 60 + m0
    if v.get("to"):
        h1, m1 = v["to"]; tot1 = h1 * 60 + m1; k = ease((p - v.get("pa", .3)) / max(.05, v.get("pb", .7) - v.get("pa", .3)))
        cur = tot0 + (tot1 - tot0) * k
        if k > 0:   # shade the minutes that have passed
            a0 = (m0 * 6) - 90; a1 = a0 + (cur - tot0) * 6
            d.pieslice([cx - R + 14, cy - R + 14, cx + R - 14, cy + R - 14], a0, a1, fill=(255, 225, 140))
    else: cur = tot0
    d.ellipse([cx - R, cy - R, cx + R, cy + R], outline=NAVY, width=8)
    for i in range(60):
        a = math.radians(i * 6); r0 = R - (20 if i % 5 == 0 else 11)
        d.line([cx + math.sin(a) * r0, cy - math.cos(a) * r0, cx + math.sin(a) * (R - 6), cy - math.cos(a) * (R - 6)], fill=NAVY, width=4 if i % 5 == 0 else 2)
    for i in range(1, 13):
        a = math.radians(i * 30); ctext(d, (cx + math.sin(a) * (R - 42), cy - math.cos(a) * (R - 42)), str(i), F(28), NAVY)
    hh, mm = int(cur // 60), int(round(cur % 60)) % 60
    if round(cur % 60) == 60: hh += 1
    _hands(d, cx, cy, R, hh, mm)
    hd = hh % 12 or 12
    ctext(d, (cx, cy + R + 32), f"{hd}:{mm:02d}", F(36), PINK)
    tx = BX0 + 430 + (BX1 - BX0 - 430) // 2
    for i, l in enumerate(v.get("lines", [])):
        if p >= l[1]: ctext(d, (tx, 205 + i * 78), l[0], fit(d, l[0], l[3] if len(l) > 3 else 34, BX1 - BX0 - 470), COL.get(l[2] if len(l) > 2 else "navy", NAVY))

def v_set(d, v, p, t):
    head(d, v.get("head"))
    cmap = {"red": (230, 50, 60), "blue": (40, 120, 230), "green": (40, 180, 80), "gold": GOLD}
    items = [c for (k, c) in v["dots"] for _ in range(k)]; n = len(items); r = 34; sx = min(96, (BX1 - BX0 - 120) // max(n, 1)); x0 = CX - (n - 1) * sx // 2
    for i, c in enumerate(items):
        at = v.get("p0", .1) + i * v.get("dp", .05)
        if p >= at: dot(d, x0 + i * sx, 270, r, cmap.get(c, MC[i % 6]))
    for i, l in enumerate(v.get("lines", [])):
        if p >= l[1]: ctext(d, (CX, 395 + i * 70), l[0], fit(d, l[0], l[3] if len(l) > 3 else 40, BX1 - BX0 - 60), COL.get(l[2] if len(l) > 2 else "navy", NAVY))

def v_seq(d, v, p, t):
    head(d, v.get("head"))
    ns = v["nums"]; n = len(ns); bw = min(110, (BX1 - BX0 - 80) // n - 26); gap = 26; x0 = CX - (n * (bw + gap) - gap) // 2; y = 250
    for i, x in enumerate(ns):
        at = v.get("p0", .1) + i * v.get("dp", .1)
        if p < at: continue
        bx = x0 + i * (bw + gap); odd = v.get("odd") and p >= v["odd"]
        fill = ((255, 225, 140) if x % 2 else (200, 235, 255)) if odd else WHITE
        d.rounded_rectangle([bx, y, bx + bw, y + bw], 16, fill=fill, outline=NAVY, width=4); ctext(d, (bx + bw // 2, y + bw // 2), str(x), F(40 if x < 100 else 32))
        if odd: ctext(d, (bx + bw // 2, y + bw + 26), "odd" if x % 2 else "even", F(20, False), PURPLE)
        if i > 0:
            ax = bx - gap // 2; d.arc([ax - bw // 2 - gap // 2, y - 70, ax + bw // 2 + gap // 2, y + 10], 200, 340, fill=GREEN, width=5)
            ctext(d, (ax, y - 80), v.get("step", ""), F(28), GREEN)
    caption_line(d, v, p, 500)

VIS = {"title": v_title, "lines": v_lines, "groups": v_groups, "array": v_array, "pv": v_pv, "nline": v_nline, "vert": v_vert, "area": v_area,
       "share": v_share, "pairs": v_pairs, "frac": v_frac, "turn": v_turn, "outro": v_outro,
       "table": v_table, "coins": v_coins, "clock": v_clock, "set": v_set, "seq": v_seq}

def frame(v, t, sd, dur, cap, pause, lesson_no):
    img = bg.copy(); d = ImageDraw.Draw(img)
    d.rounded_rectangle([BX0, BY0, BX1, BY1], 28, fill=(255, 248, 232), outline=NAVY, width=6)
    p = t / max(sd, .1)
    if v["type"] == "turn": v_turn(d, v, p, t, dur, pause)
    else: VIS[v["type"]](d, v, p, t)
    speaking = t < sd
    if v["type"] in ("title", "outro") and t < 3.2: seq, ph = TEACH["wave"], t / 4.1
    elif speaking: seq, ph = TEACH["talk"], (t / 3.97) % 1
    else: seq, ph = TEACH["idle"], (t / 10.0) % 1
    tp = seq[min(len(seq) - 1, int(ph * len(seq)))]
    img.paste(tp, (0, H - tp.height + 6), tp)
    d = ImageDraw.Draw(img, "RGBA")
    if cap:
        ls = wrap(d, cap, F(25, False), 1120)[-2:]
        y0 = H - 30 - 36 * len(ls)
        d.rounded_rectangle([70, y0 - 12, W - 70, H - 16], 16, fill=(20, 18, 58, 225))
        for i, l in enumerate(ls): ctext(d, (W // 2, y0 + 14 + i * 36), l, F(25, False), WHITE)
    d.text((24, 14), f"LEVEL UP VIDEOS  ·  {lesson_no:02d}", font=F(18), fill=GOLD)
    return img

# ---------- narration ----------
# Default: Kokoro-82M with Ms. Okafor's in-game casting (tools/voice_render.py: af_heart, en-us, speed .93, pitch .97, -16 LUFS),
# so the lessons sound like her in the game. LU_TTS=piper uses the older Piper voice (en_US-lessac-medium).
# Kokoro needs: pip install kokoro-onnx soundfile, and kokoro-v1.0.onnx + voices-v1.0.bin in LU_KOKORO (default: this folder).
TTS = os.environ.get("LU_TTS", "kokoro")
OKAFOR = dict(v="af_heart", lang="en-us", speed=.93, pitch=.97, lufs=-16)
_K = None
_DEN = {2: "half", 3: "third", 4: "fourth", 5: "fifth", 6: "sixth", 8: "eighth", 10: "tenth", 12: "twelfth", 100: "hundredth"}
_NUM = "zero one two three four five six seven eight nine ten eleven twelve".split()
def clean(t):
    import re
    def frac(m):
        n, d_ = int(m.group(1)), int(m.group(2))
        if d_ in _DEN and n < len(_NUM): return _NUM[n] + " " + _DEN[d_] + ("s" if n != 1 else "")
        return m.group(0)
    t = t.replace("×", " times ").replace("÷", " divided by ").replace("−", " minus ").replace("=", " equals ").replace("…", "...").replace("—", ", ")
    t = re.sub(r"\bMs\.", "Miz", t); t = re.sub(r"\bMr\.", "Mister", t)
    t = re.sub(r"\b(\d+)/(\d+)\b", frac, t)
    return re.sub(r"\s+", " ", t).strip()
def tts(text, path):
    global _K
    if TTS == "piper":
        subprocess.run(["python3", "-m", "piper", "-m", os.path.join(HERE, "en_US-lessac-medium.onnx"), "-f", path, "--length-scale", "1.1", "--sentence-silence", "0.3"],
                       input=text.encode(), check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    else:
        import soundfile as sf
        from kokoro_onnx import Kokoro
        kd = os.environ.get("LU_KOKORO", HERE)
        if _K is None: _K = Kokoro(os.path.join(kd, "kokoro-v1.0.onnx"), os.path.join(kd, "voices-v1.0.bin"))
        c = OKAFOR; raw = path + ".raw.wav"
        samples, sr = _K.create(clean(text), voice=c["v"], speed=c["speed"], lang=c["lang"])
        sf.write(raw, samples, sr)
        f = c["pitch"]; af = f"asetrate={int(sr * f)},aresample={sr},atempo={1 / f:.4f}" if abs(f - 1) > .005 else "anull"
        af += f",loudnorm=I={c['lufs']}:TP=-1.5:LRA=11,aresample=22050"
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", raw, "-af", af, "-ac", "1", "-ar", "22050", path], check=True); os.remove(raw)
    with wave.open(path) as w: return w.getnframes() / w.getframerate()

def build(L):
    lid, slug = L["id"], L["slug"]; wd = os.path.join(HERE, "work", f"{lid:02d}"); os.makedirs(wd, exist_ok=True); os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
    for f in glob.glob(wd + "/*"): os.remove(f)
    parts, n, total = [], 0, 0
    for si, sc in enumerate(L["scenes"]):
        say = sc["say"]; spoken = sc.get("tts", say); wavp = f"{wd}/s{si}.wav"; sd = tts(spoken, wavp)
        pause = 5.0 if sc["type"] == "turn" else 0; dur = sd + .8 + pause
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wavp, "-af", f"apad=pad_dur={dur - sd}", "-ar", "22050", "-ac", "1", f"{wd}/p{si}.wav"], check=True)
        parts.append(f"{wd}/p{si}.wav"); words = say.split()
        for f in range(int(round(dur * FPS))):
            t = f / FPS
            if t < sd:
                k = min(len(words), int(len(words) * t / sd) + 6); cap = " ".join(words[max(0, k - 20):k])
            else: cap = ""
            frame(sc, t, sd, dur, cap, pause, lid).save(f"{wd}/{n:05d}.jpg", quality=86); n += 1
        total += dur
    with open(f"{wd}/list.txt", "w") as fh:
        for p_ in parts: fh.write(f"file '{p_}'\n")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", f"{wd}/list.txt", f"{wd}/narr.wav"], check=True)
    out = os.path.join(HERE, "out", f"{lid:02d}_{slug}.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", f"{wd}/%05d.jpg", "-i", f"{wd}/narr.wav", "-c:v", "libx264", "-preset", "medium", "-crf", "26",
                    "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "96k", "-shortest", out], check=True)
    for f in glob.glob(wd + "/*.jpg"): os.remove(f)
    print(f"{lid:02d} {slug}: {total:.0f}s, {os.path.getsize(out) / 1e6:.1f} MB", flush=True)

def posters(want):
    """Title-card stills for the lesson list and the classroom Lesson TV: ../posters/NN_slug.webp (640x360)."""
    od = os.path.join(HERE, "..", "posters"); os.makedirs(od, exist_ok=True)
    for L in LESSONS:
        if want and L["id"] not in want: continue
        im = frame(L["scenes"][0], 3.6, 4.0, 4.8, "", 0, L["id"]).resize((640, 360), Image.LANCZOS)
        im.save(os.path.join(od, f"{L['id']:02d}_{L['slug']}.webp"), quality=80, method=6)
        print("poster", L["id"], flush=True)

if __name__ == "__main__":
    if sys.argv[1:2] == ["--posters"]: posters([int(a) for a in sys.argv[2:]]); sys.exit()
    want = [int(a) for a in sys.argv[1:]]
    for L in LESSONS:
        if not want or L["id"] in want: build(L)
