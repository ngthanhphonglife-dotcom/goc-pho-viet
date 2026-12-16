"""Phase 93: cắt các ảnh Gemini trong tools/art/p93_src → icon app, logo, màn tải, nền màn chính, nút màn chính.
Chạy: python3 tools/art/p93_pack.py"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
sys.path.insert(0, os.path.dirname(__file__))
from p92_pack import cutout

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "p93_src")
PUB = os.path.join(HERE, "..", "..", "public")
UI = os.path.join(PUB, "art", "ui"); HUD = os.path.join(PUB, "art", "hud"); ICO = os.path.join(PUB, "icons")

def trim(im, th=20):
    a = np.asarray(im)[..., 3]; ys, xs = np.nonzero(a > th)
    return im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))

def holes(im, rgb_src, minsize=400, region=None):
    """Lỗ trắng kín (ruột chữ O, P, G…) → trong suốt. region(cx, cy) lọc theo tâm vùng (tỉ lệ 0..1) để giữ hơi nước, ruột tách cà phê."""
    a = np.asarray(rgb_src.convert("RGB")).astype(np.float32)
    white = a.min(2) >= 247
    lab, n = ndi.label(white)
    sizes = ndi.sum(white, lab, range(1, n + 1))
    H, W = white.shape
    cm = ndi.center_of_mass(white, lab, range(1, n + 1))
    keep = [i + 1 for i, s in enumerate(sizes) if s >= minsize and (region is None or region(cm[i][1] / W, cm[i][0] / H))]
    big = np.isin(lab, keep)
    arr = np.asarray(im).copy(); arr[big, 3] = 0
    return Image.fromarray(arr, "RGBA")

def bands(im, gap=20):
    a = np.asarray(im)[..., 3] > 20
    rows = a.any(1); res = []; start = None; blank = 0
    for y, v in enumerate(rows):
        if v:
            if start is None: start = y
            blank = 0
        elif start is not None:
            blank += 1
            if blank > gap: res.append((start, y - blank + 1)); start = None
    if start is not None: res.append((start, len(rows)))
    return res

def main():
    # 1) icon app
    ic = Image.open(os.path.join(SRC, "icon.png")).convert("RGB")
    def sq(n): return ic.resize((n, n), Image.LANCZOS)
    def rounded(n):
        im = sq(n).convert("RGBA"); m = Image.new("L", (n * 4, n * 4), 0)
        ImageDraw.Draw(m).rounded_rectangle([0, 0, n * 4 - 1, n * 4 - 1], radius=int(n * 4 * 0.22), fill=255)
        im.putalpha(m.resize((n, n), Image.LANCZOS)); return im
    rounded(512).save(os.path.join(ICO, "icon-512.png")); rounded(192).save(os.path.join(ICO, "icon-192.png")); rounded(64).save(os.path.join(ICO, "favicon-64.png"))
    sq(512).save(os.path.join(ICO, "icon-maskable-512.png")); sq(180).save(os.path.join(ICO, "apple-touch-icon.png")); sq(1024).save(os.path.join(ICO, "icon-1024.png"))
    # 2) logo (bản có chữ, đúng dấu) + bản không chữ
    for nm, out in (("logoA", "logo.png"), ("logoB", "logo_emblem.png")):
        src = Image.open(os.path.join(SRC, nm + ".png")).convert("RGB")
        rgba, alpha, sh = cutout(src)
        rgba = holes(rgba, src, region=lambda x, y: y < 0.5 or x > 0.42)
        im = trim(rgba); im = im.resize((1100, round(im.height * 1100 / im.width)), Image.LANCZOS)
        im.save(os.path.join(UI, out), optimize=True); print(out, im.size)
    # 3) màn tải
    bg = Image.open(os.path.join(SRC, "load_bg.jpg")).convert("RGB"); bg = bg.resize((1080, round(bg.height * 1080 / bg.width)), Image.LANCZOS)
    bg.save(os.path.join(UI, "load_bg.jpg"), quality=84, optimize=True)
    src = Image.open(os.path.join(SRC, "load_parts.jpg")).convert("RGB"); rgba, _, _ = cutout(src)
    W, H = src.size
    b = bands(rgba, gap=20); print("bands", b)
    # hàng 1 thanh khung, hàng 2 thanh xanh, hàng 3 xe (trái) + thẻ mẹo (phải)
    def piece(box, name, width, hole=False):
        c = rgba.crop(box)
        if hole: c = holes(c, src.crop(box), 300)
        c = trim(c); c = c.resize((width, round(c.height * width / c.width)), Image.LANCZOS)
        c.save(os.path.join(UI, name), optimize=True); print(name, c.size); return c
    piece((0, b[0][0] - 4, W, b[0][1] + 4), "load_track.png", 900)
    piece((0, b[1][0] - 4, W, b[1][1] + 4), "load_fill.png", 900)
    piece((0, b[2][0] - 4, 640, b[2][1] + 4), "load_cart.png", 260, True)
    piece((640, b[2][0] - 4, W, b[2][1] + 4), "load_tip.png", 760)
    # 4) nền màn chính
    for nm, out, w in (("menu_p.jpg", "menu_bg_p.jpg", 1080), ("menu_l.jpg", "menu_bg_l.jpg", 2000)):
        im = Image.open(os.path.join(SRC, nm)).convert("RGB"); im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        im.save(os.path.join(UI, out), quality=84, optimize=True); print(out, im.size)
    # 5) nút màn chính (sáu ô, trên xuống dưới)
    src = Image.open(os.path.join(SRC, "buttons.png")).convert("RGB"); rgba, _, _ = cutout(src)
    b = bands(rgba, gap=12); print("btn bands", b)
    names = ["mb_red", "mb_cream", "mb_press", "mb_off", "mb_half", "mb_ribbon"]
    assert len(b) == 6, b
    for (y0, y1), nm in zip(b, names):
        c = trim(rgba.crop((0, y0 - 4, src.width, y1 + 4)))
        s = 0.45; c = c.resize((round(c.width * s), round(c.height * s)), Image.LANCZOS)
        c.save(os.path.join(HUD, nm + ".png"), optimize=True); print(nm, c.size)

if __name__ == "__main__":
    main()
