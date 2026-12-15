"""Bảng UI s6 (3 bong bóng nói, khay gỗ, 2 ô tròn) → public/art/hud/bub_*.png, tray.png, slot*.png.
Chạy: python3 tools/art/bubble_pack.py"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
sys.path.insert(0, os.path.dirname(__file__))
from hud_pack import cutout   # nền trắng → trong suốt, bỏ quầng trắng

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "public", "art", "hud")
im = Image.open(os.path.join(HERE, "hud_src", "s6.png"))
rgba, alpha = cutout(im)
lab, n = ndi.label(ndi.binary_dilation(alpha > 0.5, iterations=6))
objs = ndi.find_objects(lab)
# thứ tự: hàng trên 3 bong bóng (trái → phải), hàng dưới khay, ô tròn, ô tròn có dấu tích
items = sorted(objs, key=lambda sl: (0 if sl[0].start < 700 else 1, sl[1].start))
names = ["bub_cream", "bub_yellow", "bub_red", "tray", "slot", "slot_done"]
widths = {"bub_cream": 331, "bub_yellow": 331, "bub_red": 331, "tray": 336, "slot": 256, "slot_done": 256}
for nm, sl in zip(names, items):
    m = lab[sl] > 0
    crop = rgba.crop((sl[1].start, sl[0].start, sl[1].stop, sl[0].stop))
    bb = crop.getbbox(); crop = crop.crop(bb)
    w = widths[nm]; h = round(crop.height * w / crop.width)
    crop.resize((w, h), Image.LANCZOS).save(os.path.join(OUT, nm + ".png"))
    print(nm, w, h)
