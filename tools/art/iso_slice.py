"""Tách từng vật ra khỏi các tấm AI (tools/art/iso_src/A,B,C.png) -> docs/art/iso_proto/sp/<sheet><n>.png (nền trong suốt)."""
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
OUT = "docs/art/iso_proto/sp/"
sheets = {}
for s in "ABC":
    im = Image.open(f"tools/art/iso_src/{s}.png").convert("RGB"); a = np.array(im).astype(int)
    white = a.min(axis=2) >= 246
    lab, k = ndi.label(white)
    big = np.zeros_like(white)
    for i, sz in enumerate(ndi.sum(white, lab, range(1, k + 1)), 1):
        if sz > 150: big |= lab == i
    fg = ~big
    fg = ndi.binary_opening(fg, iterations=1)
    groups, n = ndi.label(ndi.binary_dilation(fg, iterations=14))
    objs = ndi.find_objects(groups)
    alpha = Image.fromarray((fg * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7))
    rgba = im.convert("RGBA"); rgba.putalpha(alpha)
    items = []
    for i, sl in enumerate(objs, 1):
        h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        if h * w < 4000: continue
        m = Image.fromarray(((groups[sl] == i) * 255).astype(np.uint8))
        crop = rgba.crop((sl[1].start, sl[0].start, sl[1].stop, sl[0].stop)); ca = Image.composite(crop.getchannel("A"), Image.new("L", crop.size, 0), m.filter(ImageFilter.MaxFilter(3)))
        crop.putalpha(ca); items.append((sl[1].start, sl[0].start, crop))
    items.sort(key=lambda t: (round(t[1] / 300), t[0]))
    for j, (_, _, c) in enumerate(items, 1):
        c.save(f"{OUT}{s}{j}.png"); print(s, j, c.size)
