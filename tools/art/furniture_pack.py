"""0.101.13: bảng bàn ghế (street2d_src/stall/furniture.png) → prop PNG vỉa hè + 2 biểu tượng (nước cam, phin cà phê).
6 vật hàng trên: bàn tròn, ghế đỏ, ghế xanh, bàn dài caro, dù, ghế dài; hàng dưới: nước cam, phin.
Ghi đè các mục 'table', 'stool_red', 'stool_blue', 'parasol', 'bench' trong props.json (giữ chiều cao cũ) và thêm 'table_long'.
Chạy SAU street2d_props.py:  python3 tools/art/furniture_pack.py"""
import os, json, sys
import numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from matting import matte

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "street2d_src", "stall", "furniture.png")
S2D = os.path.join(HERE, "..", "..", "public", "art", "street2d")
ITEMS = os.path.join(HERE, "..", "..", "public", "art", "items")

im = Image.open(SRC).convert("RGB")
a = np.array(im).astype(int)
near = a.min(axis=2) >= 236
lab, _ = ndimage.label(near)
edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
fg = ~np.isin(lab, list(edge))
fg = ndimage.binary_opening(fg, iterations=1) | fg
l2, _ = ndimage.label(ndimage.binary_dilation(fg, iterations=26))
boxes = []
for i, sl in enumerate(ndimage.find_objects(l2)):
    m = (l2[sl] == i + 1) & fg[sl]
    if m.sum() > 2500:
        boxes.append((sl, m))
boxes.sort(key=lambda b: -b[1].sum())
boxes = boxes[:8]
assert len(boxes) == 8, len(boxes)
boxes.sort(key=lambda b: (b[0][0].start + b[0][0].stop) / 2)
row1 = sorted(boxes[:6], key=lambda b: b[0][1].start)
row2 = sorted(boxes[6:], key=lambda b: b[0][1].start)
rgb = np.array(im)


def cut(b):
    sl, m = b
    sub = rgb[sl]
    keep = ndimage.binary_dilation(m, iterations=2) & (sub.min(axis=2) < 250) | m
    r = Image.fromarray(matte(sub, keep))
    return r.crop(r.getbbox())


names = ["table_round", "stool_red", "stool_blue", "table_long", "parasol", "bench"]
props = json.load(open(os.path.join(S2D, "props.json")))
OLD_H = {k: props[k]["h"] for k in ("table", "stool_red", "stool_blue", "parasol", "bench")}
for nm, b in zip(names, row1):
    r = cut(b)
    f = "prop_%s.png" % nm
    r.save(os.path.join(S2D, f), optimize=True)
    key = {"table_round": "table"}.get(nm, nm)
    h = OLD_H.get(key, OLD_H["table"] * 1.0)
    props[key] = {"file": f, "w": round(h * r.width / r.height), "h": round(h)}
    print(nm, r.size, props[key])
json.dump(props, open(os.path.join(S2D, "props.json"), "w"), ensure_ascii=False)


def icon(r, name, size=256, fill=0.86):
    s = size * fill / max(r.size)
    r = r.resize((max(1, round(r.width * s)), max(1, round(r.height * s))), Image.LANCZOS)
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    out.alpha_composite(r, ((size - r.width) // 2, (size - r.height) // 2))
    out.save(os.path.join(ITEMS, name + ".png"), optimize=True)


icon(cut(row2[0]), "drink_camep")
icon(cut(row2[1]), "tool_coffee")
print("icons: drink_camep, tool_coffee")

# xoá túi trắng sót + ghi danh sách icon PNG
from clean_white import clean
for nm in names:
    clean(os.path.join(S2D, "prop_%s.png" % nm))
import re
ts = os.path.join(HERE, "..", "..", "src", "data", "itemIcons.ts")
t = open(ts).read()
m = re.search(r"new Set<string>\((\[.*?\])\)", t)
ids = sorted(set(json.loads(m.group(1))) | {"drink_camep", "tool_coffee"})
open(ts, "w").write(t[:m.start(1)] + json.dumps(ids) + t[m.end(1):])
