"""Cắt hình chill: chủ quán (3 hàng x 6 khung: câu cá, ném vòng, đá cầu) và 12 đồ vật -> public/art/chill/*.png (nền trong suốt) + chill.json."""
import json, os, numpy as np
from PIL import Image
from scipy import ndimage as ndi
S = "tools/art/chill_src/"; OUT = "public/art/chill/"
def bgmask(a):
    mn, mx = a.min(2), a.max(2)
    light = (mn >= 232) & (mx - mn <= 16)
    lab, k = ndi.label(light)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    return np.isin(lab, list(edge))
def cut(path, dil, minh, big=None):
    """Tách cụm; cụm nhỏ (móc câu, giọt nước, vòng bay, cầu) gộp vào cụm lớn gần nhất để mỗi khung là một ảnh."""
    im = Image.open(path).convert("RGB"); a = np.asarray(im).astype(int)
    bg = bgmask(a)
    pure = a.min(2) >= 250   # trắng tinh bị vòng khép kín (lòng vòng, lòng cần câu): cũng là nền
    pl, pk = ndi.label(pure & ~bg)
    for i, n in enumerate(ndi.sum(pure & ~bg, pl, range(1, pk + 1))):
        if n >= 80: bg |= pl == i + 1
    fg = ndi.binary_erosion(~bg, iterations=1)
    clus, m = ndi.label(ndi.binary_dilation(fg, iterations=dil))
    objs = ndi.find_objects(clus)
    big = big or minh
    groups = {i: [i] for i, sl in enumerate(objs) if sl[0].stop - sl[0].start >= big}
    def dist(a_, b_):
        dy = max(0, a_[0].start - b_[0].stop, b_[0].start - a_[0].stop); dx = max(0, a_[1].start - b_[1].stop, b_[1].start - a_[1].stop)
        return (dx * dx + dy * dy) ** 0.5
    for i, sl in enumerate(objs):
        if i in groups or (sl[0].stop - sl[0].start) * (sl[1].stop - sl[1].start) < 60: continue
        j = min(groups, key=lambda g: dist(sl, objs[g]))
        if dist(sl, objs[j]) < 140: groups[j].append(i)
    out = []
    for g, ids in groups.items():
        y0 = min(objs[i][0].start for i in ids); y1 = max(objs[i][0].stop for i in ids)
        x0 = min(objs[i][1].start for i in ids); x1 = max(objs[i][1].stop for i in ids)
        mask = np.zeros((y1 - y0, x1 - x0), bool)
        for i in ids:
            sl = objs[i]; mask[sl[0].start - y0: sl[0].stop - y0, sl[1].start - x0: sl[1].stop - x0] |= (clus[sl] == i + 1) & fg[sl]
        rgba = np.dstack([np.asarray(im)[y0:y1, x0:x1], (ndi.gaussian_filter(mask.astype(float), 0.7) * 255).astype(np.uint8)])
        out.append((x0, y0, Image.fromarray(rgba, "RGBA")))
    return out
def save(fr, name, maxh):
    s = min(1.0, maxh / fr.height); fr = fr.resize((max(1, round(fr.width * s)), max(1, round(fr.height * s))), Image.LANCZOS); fr.save(OUT + name, optimize=True); return fr
meta = {}
frs = cut(S + "hero_chill.png", 3, 20, 300)
assert len(frs) == 18, len(frs)
frs.sort(key=lambda f: f[1] + f[2].height / 2)
H = max(f[2].height for f in frs)
for r, row in enumerate([frs[:6], frs[6:12], frs[12:]]):
    row.sort(key=lambda f: f[0])
    for k, f in enumerate(row):
        sc = 300 / H   # cùng tỉ lệ cho mọi khung: chiều cao cao nhất = 300 px
        fr = f[2].resize((round(f[2].width * sc), round(f[2].height * sc)), Image.LANCZOS)
        fr.save(OUT + f"hero_{'fish ring kick'.split()[r]}_{k}.png", optimize=True)
        meta[f"hero_{'fish ring kick'.split()[r]}_{k}"] = [fr.width, fr.height]
NAMES = ["rod", "dock", "carp", "fish", "boot", "basket", "ringtable", "rings", "shuttle", "prizes", "board", "reeds"]
pr = cut(S + "props_chill.png", 16, 120, 120)
assert len(pr) == 12, len(pr)
pr.sort(key=lambda f: f[1] + f[2].height / 2)
rows = [sorted(pr[i * 4:(i + 1) * 4], key=lambda f: f[0]) for i in range(3)]
for nm, f in zip(NAMES, [x for r in rows for x in r]):
    fr = save(f[2], f"prop_{nm}.png", 220); meta["prop_" + nm] = [fr.width, fr.height]
json.dump(meta, open(OUT + "chill.json", "w"), indent=1)
sheet = Image.new("RGBA", (2000, 700), (150, 190, 120, 255)); x = y = 0
for fn in sorted(os.listdir(OUT)):
    if not fn.endswith(".png"): continue
    im = Image.open(OUT + fn); im.thumbnail((150, 150))
    if x + im.width > 2000: x = 0; y += 155
    sheet.alpha_composite(im, (x, y)); x += im.width + 6
sheet.crop((0, 0, 2000, y + 155)).save("docs/art/chill_frames.png")
print(sum(os.path.getsize(OUT + p) for p in os.listdir(OUT)) // 1024, "KB")
