"""Phase 94: vỉa hè, đường nhựa, vạch qua đường, decal mặt đất (ảnh Gemini trong tools/art/p94_src).
Chỉ ghi lại sidewalk.jpg, brick.jpg, road.jpg, zebra.png, decal_*.png và các mục mặt đất trong street2d.json (không đụng nhà / prop).
Chạy: python3 tools/art/p94_pack.py   rồi: python3 tools/art/world.py"""
import os, sys, json
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
sys.path.insert(0, os.path.dirname(__file__))
from p92_pack import cutout

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "p94_src")
OUT = os.path.join(HERE, "..", "..", "public", "art", "street2d")
SIDE_H, ROAD_H = 530, 540

def trim(im, th=20):
    a = np.asarray(im)[..., 3]; ys, xs = np.nonzero(a > th)
    return im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))

def main():
    meta = json.load(open(os.path.join(OUT, "street2d.json"), encoding="utf-8"))
    # 1) vỉa hè: gạch + bó vỉa (đáy)
    S = Image.open(os.path.join(SRC, "sidewalk.png")).convert("RGB")
    y0, y1 = 380, 1245
    k = SIDE_H / (y1 - y0)
    tile = S.crop((0, y0, S.width, y1)).resize((round(S.width * k), SIDE_H), Image.LANCZOS)
    tile.save(os.path.join(OUT, "sidewalk.jpg"), quality=90, optimize=True)
    bh = 135
    by0 = 560
    band = S.crop((0, by0, S.width, by0 + round(bh / k))).resize((tile.width, bh), Image.LANCZOS)
    band.save(os.path.join(OUT, "brick.jpg"), quality=90, optimize=True)
    meta["ground"]["sidewalk"] = {"w": tile.width, "h": SIDE_H}
    meta["ground"]["brick"] = {"w": tile.width, "h": bh}
    # 2) đường: cắt đúng 8 chu kỳ vạch kẻ, mép giữa hai nét → lật gương liền mạch
    R = Image.open(os.path.join(SRC, "road.png")).convert("RGB")
    per = (2963 - 239) / 9
    x0 = 470; x1 = round(x0 + 8 * per)
    cy = 661; ry0 = cy - 450
    rk = ROAD_H / 900
    road = R.crop((x0, ry0, x1, ry0 + 900)).resize((round((x1 - x0) * rk), ROAD_H), Image.LANCZOS)
    road.save(os.path.join(OUT, "road.jpg"), quality=90, optimize=True)
    meta["ground"]["road"] = {"w": road.width, "h": ROAD_H}
    # 3) vạch qua đường: phần kem sáng + viền nâu
    Z = Image.open(os.path.join(SRC, "zebra.png")).convert("RGB")
    a = np.asarray(Z).astype(int)
    mask = a.min(axis=2) > 185
    mask = ndi.binary_closing(mask, iterations=3)
    mask = ndi.binary_fill_holes(mask)
    lab, n = ndi.label(mask)
    sizes = ndi.sum(mask, lab, range(1, n + 1))
    keep = [i + 1 for i, s in enumerate(sizes) if s > 20000]
    mask = ndi.binary_dilation(np.isin(lab, keep), iterations=5)
    ys, xs = np.where(mask)
    full = Z.convert("RGBA")
    full.putalpha(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5)))
    # vạch trong ảnh gốc dựng đứng, hơi nghiêng kiểu xoè quạt; người đi bộ băng ngang từ vỉa hè xuống → vạch phải nằm ngang.
    # Tách từng vạch, nắn thẳng theo trục chính, xoay 90°, rồi xếp lại đều nhau.
    lab2, n2 = ndi.label(np.isin(lab, keep))
    bars = []
    for i in range(1, n2 + 1):
        m = ndi.binary_dilation(lab2 == i, iterations=5)
        yy, xx = np.where(m)
        c = np.cov(np.vstack([xx, yy])); w, v = np.linalg.eigh(c)
        vx, vy = v[:, 1]
        ang = np.degrees(np.arctan2(vx, vy))            # độ lệch so với phương thẳng đứng
        ang = ang - 180 if ang > 90 else (ang + 180 if ang < -90 else ang)
        piece = full.crop((xx.min() - 6, yy.min() - 6, xx.max() + 7, yy.max() + 7))
        am = Image.fromarray((m[yy.min() - 6:yy.max() + 7, xx.min() - 6:xx.max() + 7] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5))
        piece.putalpha(am)
        piece = trim(piece.rotate(-ang, resample=Image.BICUBIC, expand=True).rotate(90, expand=True))
        bars.append((xx.mean(), piece))
    bars.sort(key=lambda t: t[0])                         # trái → phải = trên → dưới sau khi xoay
    L = int(np.median([p.width for _, p in bars]))
    pcs = [p.resize((L, p.height), Image.LANCZOS) for _, p in bars]
    bh = int(np.mean([p.height for p in pcs])); gap = round(bh * 1.0)
    zim = Image.new("RGBA", (L, bh * len(pcs) + gap * (len(pcs) - 1)), (0, 0, 0, 0))
    for i, p in enumerate(pcs):
        zim.alpha_composite(p, (0, i * (bh + gap) + (bh - p.height) // 2))
    zim = zim.resize((round(zim.width * 0.5), round(zim.height * 0.5)), Image.LANCZOS)
    zim.save(os.path.join(OUT, "zebra.png"), optimize=True)
    meta["ground"]["zebra"] = {"w": zim.width, "h": zim.height}
    print("zebra", zim.size, len(keep), "vạch")
    # 4) decal: 12 ô trên nền trắng
    D = Image.open(os.path.join(SRC, "decals.png")).convert("RGB")
    names = ["petals", "leaves", "puddle", "moss", "crack", "hopscotch", "pebbles1", "manhole", "tactile", "pkline", "pebbles2", "coffee"]
    cw, ch = D.width / 4, D.height / 3
    sizes_out = {}
    for i, nm in enumerate(names):
        cell = D.crop((round((i % 4) * cw), round((i // 4) * ch), round((i % 4 + 1) * cw), round((i // 4 + 1) * ch)))
        rgba, _, _ = cutout(cell)
        im = trim(rgba)
        im.save(os.path.join(OUT, f"decal_{nm}.png"), optimize=True)
        sizes_out[nm] = im.size
    print(sizes_out)
    meta["decals"] = {nm: {"w": s[0], "h": s[1]} for nm, s in sizes_out.items()}
    json.dump(meta, open(os.path.join(OUT, "street2d.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    relayout(meta)

# vị trí decal (toạ độ thế giới; vỉa hè y 1270..1800 – bó vỉa ~1745; đường 1800..2340). Cỡ = chiều rộng hiển thị.
DECALS = [
    ("petals", 300, 1560, 150), ("leaves", 760, 1640, 120), ("moss", 1180, 1700, 140), ("coffee", 1500, 1590, 70),
    ("crack", 2250, 1620, 200), ("hopscotch", 2700, 1560, 240), ("pebbles1", 3300, 1690, 100), ("petals", 3820, 1610, 130),
    ("leaves", 4350, 1660, 110), ("pebbles2", 4800, 1580, 110), ("moss", 5300, 1710, 130), ("coffee", 5900, 1650, 70),
    ("crack", 6450, 1600, 190), ("petals", 7050, 1700, 140), ("leaves", 7600, 1570, 120), ("hopscotch", 8200, 1680, 220),
    ("puddle", 900, 2150, 230), ("manhole", 3000, 2080, 180), ("puddle", 5600, 2200, 240), ("manhole", 7300, 2120, 180),
    ("tactile", 1640, 1735, 180), ("tactile", 2070, 1735, 180),
]

def relayout(meta):
    ww = 8820
    out = [e for e in meta["layout"] if e["file"] not in ("sidewalk.jpg", "road.jpg", "zebra.png") and not e["file"].startswith("decal_")]
    ground = []
    for fn, y, hh, key in (("sidewalk.jpg", 1270, SIDE_H, "sidewalk"), ("road.jpg", 1800, ROAD_H, "road")):
        tw = meta["ground"][key]["w"]
        x, k = 0, 0
        while x < ww:
            ground.append({"file": fn, "x": x, "y": y, "w": tw, "h": hh, "flip": bool(k % 2)}); x += tw; k += 1
    zw, zh = meta["ground"]["zebra"]["w"], meta["ground"]["zebra"]["h"]
    ZH = 470; ZW = round(zw * ZH / zh)
    ground.append({"file": "zebra.png", "x": 1855 - ZW // 2, "y": 1840, "w": ZW, "h": ZH})
    for nm, cx, cyy, w in DECALS:
        d = meta["decals"][nm]
        h = round(d["h"] * w / d["w"])
        ground.append({"file": f"decal_{nm}.png", "x": cx - w // 2, "y": cyy - h // 2, "w": w, "h": h})
    meta["layout"] = ground + out
    json.dump(meta, open(os.path.join(OUT, "street2d.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)

if __name__ == "__main__":
    main()
