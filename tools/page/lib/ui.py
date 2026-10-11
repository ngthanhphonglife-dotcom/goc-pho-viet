"""Giao diện chung (đúng bảng màu và phông của game): thẻ, chữ có viền, chân dung, khung điện thoại."""
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import gamelib as g

PRIMARY = (0xAE, 0x1C, 0x3F); CREAM = (0xF5, 0xED, 0xE0); INK = (0x4B, 0x2E, 0x2E); SUB = (0x6B, 0x70, 0x5C)
GOLD = (0xE6, 0xB3, 0x25); GREEN = (0x79, 0xA8, 0x67); PINK = (0xE5, 0x73, 0x73)
BORDER = (0x4B, 0x2E, 0x2E, 97)
import os
FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "fonts", "BeVietnamPro-Bold.ttf")
_f = {}
def font(size):
    size = int(size)
    if size not in _f: _f[size] = ImageFont.truetype(FONT, size)
    return _f[size]


def text_w(s, size):
    return font(size).getlength(s)


def draw_text(im, xy, s, size, fill=INK, anchor="mm", halo=None, halo_w=None, alpha=255):
    """Chữ có viền (halo) tùy chọn. xy theo anchor PIL ('mm' = giữa, 'lm' = trái-giữa...)."""
    d = ImageDraw.Draw(im, "RGBA")
    f = font(size)
    if halo is not None:
        hw = halo_w if halo_w is not None else max(2, int(size * 0.12))
        d.text(xy, s, font=f, fill=tuple(halo) + (alpha,), anchor=anchor, stroke_width=hw, stroke_fill=tuple(halo) + (alpha,))
    d.text(xy, s, font=f, fill=tuple(fill) + (alpha,), anchor=anchor)


def draw_lines(im, cx, y, lines, size, fill=INK, gap=1.25, halo=None, alpha=255, anchor="mm"):
    for i, l in enumerate(lines):
        draw_text(im, (cx, y + i * size * gap), l, size, fill, anchor, halo, alpha=alpha)


def wrap(s, size, maxw):
    words = s.split(" "); lines = []; cur = ""
    for w in words:
        t = (cur + " " + w).strip()
        if text_w(t, size) <= maxw or not cur: cur = t
        else: lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines


def card(im, box, fill=CREAM, r=36, border=True, shadow=True, alpha=255, bw=4):
    x0, y0, x1, y1 = box
    if shadow:
        sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
        ImageDraw.Draw(sh).rounded_rectangle([x0, y0 + 10, x1, y1 + 10], r, fill=(40, 20, 10, 70))
        sh = sh.filter(ImageFilter.GaussianBlur(10))
        im.alpha_composite(sh)
    d = ImageDraw.Draw(im, "RGBA")
    d.rounded_rectangle(box, r, fill=tuple(fill) + (alpha,), outline=(75, 46, 46, 140) if border else None, width=bw)


def pill(im, cx, cy, s, size, bg=PRIMARY, fg=CREAM, padx=40, pady=20, alpha=255, border=True):
    w = text_w(s, size)
    box = (cx - w / 2 - padx, cy - size * 0.62 - pady, cx + w / 2 + padx, cy + size * 0.62 + pady)
    card(im, box, bg, r=int((box[3] - box[1]) / 2), border=border, alpha=alpha)
    draw_text(im, (cx, cy), s, size, fg, alpha=alpha)
    return box


def svg_img(path, name, w, h=None):
    h = h or w
    return g.png(path, name, w=w, h=h)


def portrait(name, size=300, circle=True, ring=PRIMARY):
    """Chân dung thật của game (SVG) cắt tròn."""
    path = f"{g.ART}/{name}.svg"
    im = g.png(path, f"pt_{name.replace('/', '_')}_{size}", w=size, h=size)
    if not circle: return im
    m = Image.new("L", (size * 2, size * 2), 0); ImageDraw.Draw(m).ellipse([0, 0, size * 2 - 1, size * 2 - 1], fill=255)
    m = m.resize((size, size), Image.LANCZOS)
    bg = Image.new("RGBA", (size, size), (255, 244, 224, 255))
    bg.alpha_composite(im)
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0)); out.paste(bg, (0, 0), m)
    d = ImageDraw.Draw(out, "RGBA"); d.ellipse([2, 2, size - 3, size - 3], outline=ring + (255,), width=max(4, size // 28))
    return out


def paste_center(im, small, cx, cy):
    im.alpha_composite(small, (int(cx - small.width / 2), int(cy - small.height / 2)))


def vignette(im, strength=0.45, top=0.0):
    w, h = im.size
    yy, xx = np.mgrid[0:h, 0:w]
    d = np.sqrt(((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2)
    a = np.clip((d - 0.55) / 0.9, 0, 1) * strength
    ov = Image.fromarray((np.stack([np.zeros_like(a), np.zeros_like(a), np.zeros_like(a), a * 255], -1)).astype(np.uint8), "RGBA")
    im.alpha_composite(ov)


def gradient_band(im, y0, y1, color=(30, 15, 10), a0=0, a1=200):
    w = im.width
    ys = np.linspace(a0, a1, max(1, y1 - y0))
    arr = np.zeros((y1 - y0, w, 4), np.uint8); arr[..., 0], arr[..., 1], arr[..., 2] = color
    arr[..., 3] = ys[:, None].astype(np.uint8)
    im.alpha_composite(Image.fromarray(arr, "RGBA"), (0, y0))


def phone(frame, width, bezel=22, radius=70):
    """Đặt ảnh vào khung điện thoại."""
    fw, fh = frame.size
    k = width / fw; fr = frame.resize((width, int(fh * k)), Image.LANCZOS)
    W, H = fr.width + bezel * 2, fr.height + bezel * 2
    out = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(out)
    d.rounded_rectangle([0, 0, W - 1, H - 1], radius, fill=(28, 24, 26, 255))
    m = Image.new("L", fr.size, 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, fr.width - 1, fr.height - 1], radius - bezel + 6, fill=255)
    out.paste(fr, (bezel, bezel), m)
    return out


def shadow_under(im, base, pos, blur=18, off=(0, 14), alpha=110):
    a = im.split()[3].point(lambda v: int(v * alpha / 255))
    sh = Image.new("RGBA", im.size, (20, 10, 5, 0)); sh.putalpha(a)
    pad = blur * 3
    big = Image.new("RGBA", (im.width + pad * 2, im.height + pad * 2), (0, 0, 0, 0)); big.alpha_composite(sh, (pad, pad))
    big = big.filter(ImageFilter.GaussianBlur(blur))
    base.alpha_composite(big, (int(pos[0] - pad + off[0]), int(pos[1] - pad + off[1])))
    base.alpha_composite(im, (int(pos[0]), int(pos[1])))
