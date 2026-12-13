"""Cắt bảng E (cây, cổng công viên, đài phun nước, lan can, sông, đồi) → public/art/street2d/sc_*.png + scenery.json.
Cổng: sửa chữ "HIỀN NHA" trên ảnh AI thành "HIÊN NHÀ" (vẽ lại theo đường vòm). Chạy: python3 tools/art/street2d_scenery.py"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from matting import matte
import json, math, os
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "street2d_src", "E_scenery.png")
FONT = os.path.join(HERE, "street2d_src", "font.ttf")
OUT = os.path.join(HERE, "..", "..", "public", "art", "street2d")
K = 1.06
sheet = Image.open(SRC).convert("RGB")


def fix_gate_text():
    """xoá chữ cũ (inpaint) rồi viết "CÔNG VIÊN HIÊN NHÀ" dọc đường vòm."""
    global sheet
    ox, oy, w, h = round(1290 * K), round(580 * K), 414, 233
    crop = np.array(sheet.crop((ox, oy, ox + w, oy + h)))
    r, g, b = crop[..., 0].astype(int), crop[..., 1].astype(int), crop[..., 2].astype(int)
    yellow = (r > 190) & (g > 120) & (b < 150) & (r - b > 70)
    reg = np.zeros_like(yellow); reg[70:150, 40:355] = True      # chỉ dải biển đỏ
    mask = ndimage.binary_dilation(yellow & reg, iterations=4)
    # nét viền chữ (đỏ sẫm) quanh chữ vàng
    dark = (r < 140) & (g < 70) & reg & ndimage.binary_dilation(yellow & reg, iterations=7)
    mask |= dark
    mask = (mask * 255).astype(np.uint8)
    inp = cv2.inpaint(cv2.cvtColor(crop, cv2.COLOR_RGB2BGR), mask, 6, cv2.INPAINT_TELEA)
    base = Image.fromarray(cv2.cvtColor(inp, cv2.COLOR_BGR2RGB)).convert("RGBA")
    # chữ mới theo vòm: đường giữa y = 88 + 17*((x-195)/145)^2
    S = 4
    layer = Image.new("RGBA", (w * S, h * S), (0, 0, 0, 0))
    txt = "CÔNG VIÊN HIÊN NHÀ"
    f = ImageFont.truetype(FONT, 24 * S)
    total = sum(f.getlength(c) for c in txt) + 1.5 * S * (len(txt) - 1)
    x = 195 * S - total / 2
    for ch in txt:
        cw = f.getlength(ch)
        if ch != " ":
            cx = (x + cw / 2) / S
            cy = 88 + 17 * ((cx - 195) / 145) ** 2
            slope = math.degrees(math.atan(34 * (cx - 195) / 145 ** 2))
            gl = Image.new("RGBA", (int(cw + 24 * S), 48 * S), (0, 0, 0, 0))
            d = ImageDraw.Draw(gl)
            d.text((12 * S, 6 * S), ch, font=f, fill=(255, 214, 98, 255), stroke_width=2 * S, stroke_fill=(120, 34, 24, 255))
            gl = gl.rotate(-slope, resample=Image.BICUBIC, expand=True)
            layer.alpha_composite(gl, (int(cx * S - gl.width / 2), int(cy * S - gl.height / 2)))
        x += cw + 1.5 * S
    layer = layer.resize((w, h), Image.LANCZOS)
    base.alpha_composite(layer)
    sheet = sheet.copy(); sheet.paste(base.convert("RGB"), (ox, oy))


def cut(box, thr=232, rect=False, holes=False):
    box = tuple(round(v * K) for v in box)
    im = sheet.crop(box)
    if rect:   # dải (sông, đồi, trời): lấy cả khối, không tách nền
        a = np.array(im).astype(int)
        m = a.min(axis=2) < 240
        ys, xs = np.where(ndimage.binary_opening(m, iterations=3))
        return im.crop((xs.min() + 6, ys.min() + 6, xs.max() - 5, ys.max() - 5)).convert("RGBA")
    a = np.array(im).astype(int)
    near = a.min(axis=2) >= thr
    lab, n = ndimage.label(near)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    fg = ~np.isin(lab, list(edge))
    l2, n2 = ndimage.label(ndimage.binary_dilation(fg, iterations=3))
    if n2 > 1:
        sizes = ndimage.sum(fg, l2, range(1, n2 + 1))
        fg &= np.isin(l2, [i + 1 for i, s in enumerate(sizes) if s > 0.02 * sizes.max()])
    if holes:
        w2 = (a.min(axis=2) >= 236) & fg
        hl, hn = ndimage.label(w2)
        if hn:
            sz = ndimage.sum(w2, hl, range(1, hn + 1))
            fg &= ~np.isin(hl, [i + 1 for i, v in enumerate(sz) if v >= 30])
    rgba = matte(np.array(im.convert("RGB")), fg)
    ys, xs = np.where(rgba[..., 3] > 40)
    return Image.fromarray(rgba, "RGBA").crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))


def main():
    fix_gate_text()
    items = {
        "tree_p1": cut((60, 60, 600, 560), holes=True), "tree_p2": cut((610, 130, 1080, 560), holes=True), "tree_p3": cut((1100, 60, 1620, 560), holes=True), "tree_p4": cut((1640, 90, 2150, 560), holes=True),
        "tree_g1": cut((60, 590, 440, 1000), holes=True), "tree_g2": cut((460, 640, 840, 1000), holes=True), "tree_g3": cut((860, 600, 1230, 1000), holes=True),
        "gate": cut((1240, 570, 1730, 1000), holes=True), "fountain": cut((1760, 640, 2150, 1000), holes=True),
        "balus": cut((60, 1040, 1100, 1240), holes=True),
        "river": cut((1130, 1040, 2150, 1230), rect=True), "hills": cut((60, 1250, 2150, 1420)),
    }
    r = items["river"]; a = np.array(r)   # mép trên dải sông mờ dần vào mặt nước vẽ sẵn
    t = np.linspace(0, 1, r.height)[:, None]
    fade = np.clip(t / 0.3, 0, 1) * np.clip((1 - t) / 0.22, 0, 1)
    a[..., 3] = (a[..., 3] * fade).astype(np.uint8)
    items["river"] = Image.fromarray(a)
    for k, im in items.items():
        im.save(os.path.join(OUT, "sc_" + k + ".png"))
    json.dump({k: {"file": "sc_" + k + ".png", "w": im.width, "h": im.height} for k, im in items.items()}, open(os.path.join(OUT, "scenery.json"), "w"), indent=1)
    print({k: im.size for k, im in items.items()})


if __name__ == "__main__":
    main()
