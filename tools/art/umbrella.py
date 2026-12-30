"""Dù cầm tay lúc trời mưa (0.115.0). Tán dù lấy từ tranh public/art/street2d/prop_parasol.png rồi đổi màu, tay cầm cắt từ dải đi bộ của cậu bé (tay trần) và nhân viên văn phòng (tay áo dài),
nên cùng nét với nhân vật. Ra public/art/walk/umbrella.png (một dải) và ghi vào walk.json: vị trí đầu từng khung ("head") để dù đi theo đầu.
Dùng: python3 tools/art/umbrella.py [ảnh xem thử]"""
import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
W = "public/art/walk/"
CAN_W, CAN_H, CELL_H = 316, 128, 420           # tán dù trong dải (px của khung nhân vật cao 442)
COLS = [("#c9553f", "#e08a70"), ("#557b98", "#86a8bd"), ("#cf9c45", "#e6c484"), ("#558877", "#8ab3a3"), ("#806588", "#a88fb0"), ("#b96f80", "#d9a0a9")]
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)

def canopy():
    im = Image.open("public/art/street2d/prop_parasol.png").convert("RGBA").crop((0, 0, 495, 212))
    a = np.asarray(im).astype(float).copy()
    a[176:206, 240:262] = a[176:206, 214:236]                       # bỏ đoạn cán dính dưới tán
    a[206:, :, 3] = np.where(a[206:, :, 3] > 0, a[206:, :, 3], 0)
    a[206:, 236:266, 3] = 0
    a[..., 3] = np.where(a[..., 3] < 110, 0, np.clip((a[..., 3] - 110) * 1.75, 0, 255))
    return a
def paint(a, c1, c2):
    p = a[..., :3]; lum = p @ np.array([.3, .59, .11]); mx, mn = p.max(-1), p.min(-1); sat = (mx - mn) / np.maximum(mx, 1)
    ink = np.clip((118 - lum) / 45, 0, 1)                            # nét viền nâu giữ nguyên
    red = np.clip((sat - .36) / .14, 0, 1)                          # nan đỏ → màu 1, nan kem → màu 2
    k1 = np.clip(lum / 138, .45, 1.3)[..., None]; k2 = np.clip(lum / 222, .5, 1.1)[..., None]
    c = rgb(c1) * k1 * red[..., None] + rgb(c2) * k2 * (1 - red[..., None])
    grey = (sat < .16) & (np.arange(a.shape[0])[:, None] < 26)       # chóp kim loại
    c = np.where(grey[..., None], p, c)
    out = a.copy(); out[..., :3] = np.clip(c * (1 - ink[..., None]) + p * ink[..., None], 0, 255)
    return Image.fromarray(out.astype("uint8")).resize((CAN_W, CAN_H + 12), Image.LANCZOS)

def frame(k, i=None):
    v = M[k]; im = Image.open(W + v["file"]).convert("RGBA"); i = v.get("stand", 0) if i is None else i
    return im.crop((i * v["w"], 0, (i + 1) * v["w"], v["h"]))
def arm(k, poly, elbow, fist, deg, skin=None):
    f = frame(k); mask = Image.new("L", (f.width * 4, f.height * 4)); ImageDraw.Draw(mask).polygon([(x * 4, y * 4) for x, y in poly], fill=255)
    mask = mask.resize(f.size, Image.LANCZOS); al = Image.fromarray(np.minimum(np.asarray(f.getchannel("A")), np.asarray(mask))); f.putalpha(al)
    S = 260; c = Image.new("RGBA", (S, S)); c.paste(f, (S // 2 - elbow[0], S // 2 - elbow[1]), f)
    c = c.rotate(deg, Image.BICUBIC)
    t = np.radians(-deg); dx, dy = fist[0] - elbow[0], fist[1] - elbow[1]
    return c, (dx * np.cos(t) - dy * np.sin(t), dx * np.sin(t) + dy * np.cos(t))

def shaft():
    s = 4; im = Image.new("RGBA", (60 * s, 400 * s)); d = ImageDraw.Draw(im); ink = (75, 46, 42, 255); x = 24 * s
    d.line((x, 0, x, 330 * s), fill=ink, width=9 * s); d.line((x, 0, x, 330 * s), fill=(186, 172, 164, 255), width=5 * s); d.line((x - 1.2 * s, 0, x - 1.2 * s, 330 * s), fill=(222, 212, 204, 255), width=int(1.6 * s))
    for w, c in ((14, ink), (9, (176, 108, 62, 255))):              # tay nắm chữ J bằng gỗ
        d.line((x, 300 * s, x, 352 * s), fill=c, width=w * s); d.arc((x - w * s / 2, 352 * s - 13 * s - w * s / 2, x + 26 * s + w * s / 2, 352 * s + 13 * s + w * s / 2), 0, 180, fill=c, width=w * s)
        r = w * s / 2; d.ellipse((x + 26 * s - r, 352 * s - r, x + 26 * s + r, 352 * s + r), fill=c); d.ellipse((x - r, 300 * s - r, x + r, 300 * s + r), fill=c)
    d.line((x - 2 * s, 304 * s, x - 2 * s, 350 * s), fill=(206, 146, 98, 255), width=2 * s)
    return im.resize((60, 400), Image.LANCZOS)

M = json.load(open(W + "walk.json"))
for k, v in M.items():                                             # đầu nhân vật ở từng khung: [x so với giữa khung, y đỉnh đầu]
    if k.startswith("pet"): continue
    im = Image.open(W + v["file"]).convert("RGBA"); out = []
    for i in range(v["n"]):
        a = np.asarray(im.crop((i * v["w"], 0, (i + 1) * v["w"], v["h"])).getchannel("A")).astype(float); a[a < 60] = 0
        top = int(np.argmax(a.sum(1) > 255 * 6)); part = a[top:top + 150]
        out.append([round(float((part.sum(0) * np.arange(v["w"])).sum() / part.sum()) - v["w"] / 2), top])
    v["head"] = out
json.dump(M, open(W + "walk.json", "w"), ensure_ascii=False, separators=(",", ":"))
can = canopy(); cans = [paint(can, *c) for c in COLS]; sh = shaft()
bare, f1 = arm("boy", [(121, 263), (149, 246), (161, 259), (180, 275), (197, 275), (208, 291), (203, 304), (187, 313), (171, 301), (156, 292), (138, 282)], (135, 256), (188, 292), 68)
slv, f2 = arm("office", [(130, 262), (158, 249), (168, 261), (181, 276), (191, 284), (206, 285), (216, 306), (212, 315), (197, 328), (181, 320), (167, 309), (158, 303), (141, 288)], (146, 258), (194, 302), 72)
strip = Image.new("RGBA", (CAN_W * 6 + 60 + 260 * 2, CELL_H)); x = 0
for c in cans: strip.paste(c, (x, 0)); x += CAN_W
strip.paste(sh, (x, 0)); x += 60
for a in (bare, slv): strip.paste(a, (x, 0)); x += 260
strip.save(W + "umbrella.png"); print("umbrella.png", strip.size, "nắm tay", f1, f2)

if len(sys.argv) > 1:
    ks = ["office", "boy", "girl", "mai", "mother", "chutu", "coba", "ongbay", "dulich", "doctor", "anhphong", "khang", "inspector", "police", "dongnat", "hanh"]
    P = Image.new("RGB", (8 * 330, 2 * 640), "#8f9a9e")
    for i, k in enumerate(ks):
        n = i % M[k]["n"]; f = frame(k, n); hx, hy = M[k]["head"][n]; ox, oy = (i % 8) * 330 + 165, (i // 8 + 1) * 640 - 20
        cx = ox + hx; top = oy - 442 + hy; hand = (cx + 74, oy - 214 + hy); long = k in ("office", "doctor")
        tipx, tipy = cx + 14, top - 120
        ang = np.degrees(np.arctan2(hand[0] - tipx, hand[1] - tipy)); s = sh.copy(); big = Image.new("RGBA", (900, 900)); big.paste(s, (450 - 24, 450 - 318)); big = big.rotate(ang, Image.BICUBIC)
        P.paste(big, (int(hand[0]) - 450, int(hand[1]) - 450), big)
        a, fp = (slv, f2) if long else (bare, f1); P.paste(a, (int(hand[0] - fp[0]) - 130, int(hand[1] - fp[1]) - 130), a)
        P.paste(f, (ox - f.width // 2, oy - 442), f)
        c = cans[i % 6].rotate(ang * .5, Image.BICUBIC, expand=True); P.paste(c, (int(tipx - c.width / 2), int(top - 146)), c)
    P.save(sys.argv[1], quality=88)
