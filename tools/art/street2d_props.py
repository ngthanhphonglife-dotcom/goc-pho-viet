"""Cắt bảng B (đồ vỉa hè) → public/art/street2d/prop_<id>.png + props.json (kích thước theo đơn vị phố).
world.py đọc props.json và thay hình các prop cùng id. Chạy: python3 tools/art/street2d_props.py"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from matting import matte
import json, os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "street2d_src", "B_props.png")
OUT = os.path.join(HERE, "..", "..", "public", "art", "street2d")
K = 1.06
COLS = [(60, 410), (420, 770), (780, 1100), (1110, 1450), (1460, 1790), (1800, 2150)]
ROWS = [(60, 490), (530, 860), (900, 1260), (1330, 1620)]
im0 = Image.open(SRC).convert("RGB")


def cell(r, c, box=None):
    if box:
        return tuple(round(v * K) for v in box)
    return tuple(round(v * K) for v in (COLS[c][0], ROWS[r][0], COLS[c][1], ROWS[r][1]))


def cut(box, thr=232, keep_frac=0.01, holes=False):
    im = im0.crop(box)
    a = np.array(im).astype(int)
    near = a.min(axis=2) >= thr
    lab, n = ndimage.label(near)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    fg = ~np.isin(lab, list(edge))
    l2, n2 = ndimage.label(ndimage.binary_dilation(fg, iterations=3))
    if n2 > 1:
        sizes = ndimage.sum(fg, l2, range(1, n2 + 1))
        keep = [i + 1 for i, s in enumerate(sizes) if s > keep_frac * sizes.max()]
        fg &= np.isin(l2, keep)
    if holes:   # khoảng trắng kín bên trong (nan ghế, nan bàn, nan hoa...) cũng trong suốt
        w2 = (a.min(axis=2) >= 236) & fg
        hl, hn = ndimage.label(w2)
        if hn:
            sz = ndimage.sum(w2, hl, range(1, hn + 1))
            fg &= ~np.isin(hl, [i + 1 for i, v in enumerate(sz) if v >= 30])
    rgba = matte(np.array(im.convert("RGB")), fg)
    ys, xs = np.where(rgba[..., 3] > 40)
    return Image.fromarray(rgba, "RGBA").crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))


def extend(img, band, total_h):
    """kéo dài cột (cột điện, biển): lặp một dải thân cột (band = tỉ lệ y đầu–cuối) cho đủ total_h px."""
    w, h = img.size
    y0, y1 = int(band[0] * h), int(band[1] * h)
    extra = total_h - h
    if extra <= 0:
        return img
    strip = img.crop((0, y0, w, y1))
    sh = strip.height
    out = Image.new("RGBA", (w, total_h), (0, 0, 0, 0))
    out.paste(img.crop((0, 0, w, y1)), (0, 0))
    y = y1
    while y < y1 + extra:
        out.paste(strip, (0, y)); y += sh
    out.paste(img.crop((0, y1, w, h)), (0, y1 + extra))
    return out


def hue_shift(img, to_h, hmin, hmax, smin=0.3):
    import colorsys
    a = np.array(img).astype(np.float32) / 255
    rgb = a[..., :3]
    mx, mn = rgb.max(-1), rgb.min(-1)
    d = mx - mn + 1e-6
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) / 6
    s = d / (mx + 1e-6)
    m = (((h >= hmin) | (h <= hmax)) if hmin > hmax else ((h >= hmin) & (h <= hmax))) & (s >= smin)
    for y, x in np.argwhere(m & (a[..., 3] > 0.5)):
        a[y, x, :3] = colorsys.hsv_to_rgb(to_h, s[y, x], mx[y, x])
    return Image.fromarray((a * 255).astype(np.uint8))


def main():
    os.makedirs(OUT, exist_ok=True)
    res = {}

    def put(pid, img, w=None, h=None):
        """w hoặc h = kích thước đích theo đơn vị phố."""
        if h is None:
            h = round(img.height * w / img.width)
        if w is None:
            w = round(img.width * h / img.height)
        img.save(os.path.join(OUT, "prop_" + pid + ".png"))
        res[pid] = {"file": "prop_" + pid + ".png", "w": round(w), "h": round(h)}

    # --- cột điện: lấy phần đầu cột (xà, dây, hộp công tơ), kéo dài thân tới 1180
    pole = cut(cell(0, 0), keep_frac=0.002)
    pw = 268; s = pw / pole.width
    pole = extend(pole, (0.80, 0.90), round(1180 / s))
    put("pole", pole, w=pw)
    put("street_sign", extend(cut(cell(0, 1)), (0.55, 0.85), round(cut(cell(0, 1)).height * 1.7)), h=640)
    put("bus_stop", extend(cut(cell(0, 2)), (0.55, 0.75), round(cut(cell(0, 2)).height * 1.3)), h=470)
    put("river_sign", cut(cell(0, 3)), h=430)
    put("bin", cut(cell(0, 5)), h=250)
    put("bench", cut(cell(1, 0), holes=True), w=286)
    put("parasol", cut(cell(1, 1)), h=492)
    red_stool = cut(cell(1, 2, (790, 690, 935, 860)), holes=True)
    blue_stack = cut(cell(1, 2, (930, 640, 1090, 860)), holes=True)
    put("stool_red", red_stool, w=116)
    put("stool_blue", hue_shift(red_stool, 0.6, 0.94, 0.06, 0.4), w=116)
    put("stool_stack", blue_stack, w=120)
    put("table", cut(cell(1, 3), holes=True), w=190)
    put("chalkboard", cut(cell(1, 4)), h=290)
    put("board", cut(cell(1, 5)), h=330)
    put("plant_a", cut(cell(2, 0), holes=True), h=170)
    put("plant_b", cut(cell(2, 1), holes=True), h=170)
    put("plant_c", cut(cell(2, 2), holes=True), h=170)
    put("lamp", cut(cell(2, 3)), h=620)
    put("lamp2", cut(cell(2, 4)), h=640)
    put("tyres", cut(cell(2, 5), holes=True), h=190)
    put("scooter_red", cut(cell(3, 0, (60, 1330, 410, 1620)), holes=True), w=296)
    put("scooter_blue", cut(cell(3, 1, (420, 1330, 770, 1620)), holes=True), w=296)
    put("bicycle", cut(cell(3, 2, (780, 1330, 1100, 1620)), holes=True), w=262)
    put("cat", cut(cell(3, 3, (1150, 1330, 1420, 1620))), h=104)
    put("dog", cut(cell(3, 4, (1480, 1330, 1760, 1620))), h=150)
    put("cart", cut(cell(3, 5, (1800, 1330, 2150, 1620)), holes=True), h=430)
    json.dump(res, open(os.path.join(OUT, "props.json"), "w"), ensure_ascii=False, indent=1)
    print({k: (v["w"], v["h"]) for k, v in res.items()})


if __name__ == "__main__":
    main()
