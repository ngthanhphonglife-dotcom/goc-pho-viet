"""0.101.13: cắt 4 bảng mèo / chó (đi 6 khung + 5 dáng) → public/art/walk/pet_cat*.png, pet_dog*.png và thêm vào walk.json.
Chạy SAU walk_pack.py (walk_pack ghi lại walk.json từ đầu).  python3 tools/art/pets_pack.py"""
import os, json, sys
import numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from matting import matte

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "street2d_src", "pets")
OUT = os.path.join(HERE, "..", "..", "public", "art", "walk")
POSES = {"cat": ["sit", "lick", "sleep", "stretch", "jump"], "dog": ["sit", "wag", "lie", "sleep", "sniff"]}
WORLD_H = {"cat": 104, "dog": 150}      # chiều cao dáng ngồi trong phố (đơn vị phố), bằng ảnh tĩnh cũ


def frames(file, n):
    im = Image.open(os.path.join(SRC, file)).convert("RGB")
    a = np.array(im).astype(int)
    near = a.min(axis=2) >= 236
    lab, _ = ndimage.label(near)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    fg = ~np.isin(lab, list(edge))
    fg = ndimage.binary_opening(fg, iterations=1) | fg
    l2, _ = ndimage.label(ndimage.binary_dilation(fg, iterations=22))
    boxes = []
    for i, sl in enumerate(ndimage.find_objects(l2)):
        m = (l2[sl] == i + 1) & fg[sl]
        if m.sum() > 1500:
            boxes.append((sl, m))
    boxes.sort(key=lambda b: -b[1].sum())
    boxes = sorted(boxes[:n], key=lambda b: b[0][1].start)
    assert len(boxes) == n, (file, len(boxes))
    out = []
    rgb = np.array(im)
    for sl, m in boxes:
        sub = rgb[sl]
        keep = ndimage.binary_dilation(m, iterations=2) & (sub.min(axis=2) < 250) | m
        out.append(Image.fromarray(matte(sub, keep)))
    return out


def strip(fr, k, cw, ch):
    sheet = Image.new("RGBA", (cw * len(fr), ch), (0, 0, 0, 0))
    for i, f in enumerate(fr):
        f = f.resize((max(1, round(f.width * k)), max(1, round(f.height * k))), Image.LANCZOS)
        sheet.alpha_composite(f, (i * cw + (cw - f.width) // 2, ch - f.height))
    return sheet


meta = json.load(open(os.path.join(OUT, "walk.json")))
for an in ("cat", "dog"):
    walk = frames(an + "_walk.png", 6)
    poses = frames(an + "_poses.png", 5)
    k = 300 / poses[0].height                       # dáng ngồi cao 300 px
    cw = max(round(f.width * k) for f in walk + poses) + 4
    ch = max(round(f.height * k) for f in walk + poses) + 4
    strip(walk, k, cw, ch).save(os.path.join(OUT, "pet_%s.png" % an), optimize=True)
    strip(poses, k, cw, ch).save(os.path.join(OUT, "pet_%s_poses.png" % an), optimize=True)
    meta["pet_" + an] = {"file": "pet_%s.png" % an, "n": 6, "w": cw, "h": ch, "body": 300, "stand": 0, "wh": WORLD_H[an],
                         "poses": {"file": "pet_%s_poses.png" % an, "n": 5, "w": cw, "h": ch, "order": POSES[an]}}
    print(an, cw, ch)
json.dump(meta, open(os.path.join(OUT, "walk.json"), "w"), ensure_ascii=False, separators=(",", ":"))
