"""Cắt 3 bảng tư thế chủ quán (đi từ trước, đi từ sau, 8 động tác) -> public/art/iso/pose_*.png + poses.json (đơn vị phòng)."""
import json, os, numpy as np
from PIL import Image
from scipy import ndimage as ndi
SRC = "tools/art/pose_src/"; OUT = "public/art/iso/"
HERO_H = 220.0           # chiều cao chủ quán (đơn vị phòng), khớp HeroAI

def cut(path, n, rows=1):
    im = Image.open(path).convert("RGB"); a = np.asarray(im).astype(int)
    mn, mx = a.min(2), a.max(2)
    light = (mn >= 236) & (mx - mn <= 14)
    lab, k = ndi.label(light); sizes = ndi.sum(light, lab, range(1, k + 1))
    bg = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s > 120])
    fg = ndi.binary_erosion(~bg, iterations=1)
    clus, m = ndi.label(ndi.binary_dilation(fg, iterations=2))
    frames = []
    for i, sl in enumerate(ndi.find_objects(clus)):
        if sl[0].stop - sl[0].start < 150: continue            # bỏ chữ số
        mask = (clus[sl] == i + 1) & fg[sl]
        rgba = np.dstack([np.asarray(im)[sl], (ndi.gaussian_filter(mask.astype(float), 0.7) * 255).astype(np.uint8)])
        frames.append((sl[1].start, sl[0].start, Image.fromarray(rgba, "RGBA")))
    if rows == 1: frames.sort(key=lambda f: f[0])
    else:
        mid = Image.open(path).height / 2
        frames.sort(key=lambda f: (f[1] + f[2].height / 2 > mid, f[0]))
    assert len(frames) == n, (path, len(frames))
    return [f[2] for f in frames]

def anchor(fr):
    al = np.asarray(fr)[:, :, 3] > 40; ys, xs = np.nonzero(al)
    top = ys.min(); band = al[top: top + int((ys.max() - top) * 0.5)]
    cx = np.nonzero(band.any(0))[0]; return (cx.min() + cx.max()) / 2, ys.max() + 1

def drop_table(fr):
    """Khung lau bàn: bỏ cái bàn trong ảnh (trong game đã có bàn thật), giữ người + khăn."""
    a = np.array(fr); h, w = a.shape[:2]; yy, xx = np.mgrid[0:h, 0:w]
    X, Y = xx / w, yy / h
    a[..., 3][((X > 0.30) & (Y > 0.665) & (Y < 0.82)) | ((X > 0.47) & (Y >= 0.82)) | ((X > 0.66) & (Y > 0.5) & (Y <= 0.665))] = 0
    r, g, b = a[..., 0].astype(int), a[..., 1].astype(int), a[..., 2].astype(int)
    wood = (r > 90) & (r < 215) & (g > 50) & (g < 150) & (b > 15) & (b < 100) & (r - b > 60)
    zone = ((X > 0.40) & (Y > 0.57) & (Y < 0.69)) | ((X > 0.22) & (Y > 0.80))
    a[..., 3][ndi.binary_dilation(wood & zone, iterations=2) & zone] = 0
    lab, k = ndi.label(a[..., 3] > 40); sizes = ndi.sum(a[..., 3] > 40, lab, range(1, k + 1))
    a[..., 3][lab != (1 + int(np.argmax(sizes)))] = 0
    return Image.fromarray(a, "RGBA")

meta = {}; dbg = []
for name, n, rows, ref in [("walkF", 6, 1, None), ("walkB", 6, 1, None), ("work", 8, 2, 0)]:
    frs = cut(SRC + {"walkF": "walk_front", "walkB": "walk_back", "work": "work"}[name] + ".png", n, rows)
    hs = [f.height for f in frs]; unit = HERO_H / (hs[ref] if ref is not None else float(np.median(hs)))
    for i, fr in enumerate(frs):
        if name == "work" and i == 5: fr = drop_table(fr)
        ax, ay = anchor(fr); key = f"{name}{i}"
        k = unit * 1.9
        fr.resize((max(1, round(fr.width * k)), max(1, round(fr.height * k))), Image.LANCZOS).save(OUT + f"pose_{key}.png", optimize=True)
        meta[key] = {"w": round(fr.width * unit, 1), "h": round(fr.height * unit, 1), "ax": round(ax * unit, 1), "ay": round(ay * unit, 1)}
        dbg.append((key, fr))
json.dump(meta, open(OUT + "poses.json", "w"), indent=1)
sheet = Image.new("RGBA", (1800, 700), (240, 235, 220, 255)); x = y = 0
for _, f in dbg:
    if x + f.width > 1800: x = 0; y += 330
    f2 = f.copy(); f2.thumbnail((300, 320)); sheet.alpha_composite(f2, (x, y)); x += f2.width + 6
sheet.save("docs/art/pose_frames.png")
print(sum(os.path.getsize(OUT + p) for p in os.listdir(OUT) if p.startswith("pose_")) // 1024, "KB", len(meta))
