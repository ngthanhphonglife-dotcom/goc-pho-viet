"""Mặt tiền 4 quán của chuỗi (phase 108): cắt phần dưới của tiệm bánh h10, tô lại tường và mái hiên, xoá chữ trên bảng, đặt đồ trước cửa. Ra public/art/chain/<id>.webp"""
from PIL import Image, ImageChops, ImageDraw, ImageEnhance
import colorsys, os
import numpy as np
D = 'public/art/street2d/'; OUT = 'public/art/chain/'; os.makedirs(OUT, exist_ok=True)
load = lambda n: Image.open(n).convert('RGBA')
base = load(D + 'h10.png')   # 471×678
S = 471 / 695
def hue(im, wall, awn, sat=1.0):
    a = np.asarray(im).astype(float); rgb = a[..., :3] / 255
    mx, mn = rgb.max(-1), rgb.min(-1); d = mx - mn + 1e-6
    h = np.where(mx == rgb[..., 0], ((rgb[..., 1] - rgb[..., 2]) / d) % 6, np.where(mx == rgb[..., 1], (rgb[..., 2] - rgb[..., 0]) / d + 2, (rgb[..., 0] - rgb[..., 1]) / d + 4)) / 6
    s = d / (mx + 1e-6); y = np.arange(a.shape[0])[:, None] * np.ones(a.shape[1])
    warm = ((h < .11) | (h > .93))
    aw = warm & (y > 612 * S) & (y < 728 * S); w = warm & ~aw & ~((y > 940 * S) & (np.arange(a.shape[1])[None, :] < 140 * S))
    def soft(lo, hi): q = np.clip((s - lo) / (hi - lo), 0, 1); return q * q * (3 - 2 * q)
    def shift(mask, to, wt):
        k = to[0]; ss = np.clip(s * to[1], 0, 1); v = np.clip(mx * to[2], 0, 1)
        i = (k * 6) % 6; f = i - int(i); p, q, t = v * (1 - ss), v * (1 - ss * f), v * (1 - ss * (1 - f))
        tri = [(v, t, p), (q, v, p), (p, v, t), (p, q, v), (t, p, v), (v, p, q)][int(i)]
        for c in range(3): rgb[..., c] = np.where(mask, tri[c] * wt + rgb[..., c] * (1 - wt), rgb[..., c])
    if wall: shift(w, wall, soft(.3, .46))
    if awn: shift(aw, awn, soft(.34, .52))
    a[..., :3] = rgb * 255
    return Image.fromarray(a.astype('uint8'))
def put(im, name, x, h, y=676, flip=False):
    p = load(name); p = p.resize((round(p.width * h / p.height), h), Image.LANCZOS)
    if flip: p = p.transpose(Image.FLIP_LEFT_RIGHT)
    im.alpha_composite(p, (round(x - p.width / 2), y - h))
def site(name, wall, awn, props, bg, night=False):
    im = hue(base, wall, awn)
    d = ImageDraw.Draw(im); x0, y0, x1, y1 = [round(v * S) for v in (222, 540, 474, 572)]
    d.rectangle((x0, y0, x1, y1), fill=im.getpixel((round(345 * S), round(534 * S))))
    cup = load('public/art/items/drink_den.png'); cup = cup.crop(cup.getbbox()); cup.thumbnail((60, 46), Image.LANCZOS)
    im.alpha_composite(cup, (round(348 * S - cup.width / 2), round(556 * S - cup.height / 2)))
    W = Image.new('RGBA', (560, 420), bg)
    g = ImageDraw.Draw(W); g.rectangle((0, 372, 560, 420), fill='#d9c7a6'); g.line((0, 372, 560, 372), fill='#8a6a4c', width=3)
    cut = im.crop((0, 292, 471, 672)); W.alpha_composite(cut, (45, 6))
    for p in props: put(W, *p)
    if night:
        W = Image.alpha_composite(W, Image.new('RGBA', W.size, (30, 22, 70, 84)))
        glow = Image.new('RGBA', W.size, (0, 0, 0, 0)); gd = ImageDraw.Draw(glow)
        for r in range(170, 0, -6): gd.ellipse((280 - r * 1.3, 285 - r * .8, 280 + r * 1.3, 285 + r * .8), fill=(255, 205, 110, int(130 * (1 - r / 170) ** 1.3)))
        W = Image.alpha_composite(W, glow)
    W.convert('RGB').save(OUT + name + '.webp', quality=86)
site('truong', (.36, .62, .98), (.60, .8, .95), [(D + 'prop_bicycle.png', 455, 96, 408), (D + 'prop_stool_blue.png', 330, 62, 408), (D + 'prop_stool_blue.png', 275, 62, 410)], '#dcebdc')
site('benxe', (.14, .82, 1.06), (.42, .75, .72), [(D + 'prop_scooter_red.png', 440, 120, 410), (D + 'prop_board.png', 130, 104, 408)], '#f3e3c0')
site('chodem', (.92, .5, .95), None, [(D + 'prop_parasol.png', 440, 236, 410), (D + 'prop_stool_red.png', 392, 62, 410), (D + 'prop_stool_red.png', 490, 62, 410)], '#cfd0e6', True)
site('trungtam', (.58, .28, .98), (.03, .55, .5), [(D + 'prop_chalkboard.png', 410, 108, 410), (D + 'prop_plant_a.png', 490, 122, 410)], '#dbe6ee')
