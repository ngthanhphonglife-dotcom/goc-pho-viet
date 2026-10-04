#!/usr/bin/env python3
"""Xe cộ chạy trên đường (Phase 18) — vẽ vector gốc, nhìn ngang, đầu xe hướng sang phải.
Mỗi xe vẽ với điểm giữa hai bánh trên mặt đất tại (FX, FY) rồi cắt sát. Kết quả: public/art/vehicles/<id>.svg + vehicles.json."""
import io
import json
import os

import cairosvg
from PIL import Image

from svgkit import O, circle, ellipse, line, outlined, path, poly, rect, text
from world import STEEL, motorbike

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "public", "art", "vehicles")
CW, CH, FX, FY = 1100, 520, 550, 480


def wheel(x, r=40):
    return [outlined([circle(x, FY - r, r, "#2E2B2B")], 4), circle(x, FY - r, r * 0.45, "#BDB8B0"), circle(x, FY - r, r * 0.14, STEEL)]


def rider(jacket, helmet):
    """Người lái ngồi trên xe máy (giản lược)."""
    x, y = FX - 30, FY
    return [outlined([poly([(x - 6, y - 110), (x + 44, y - 104), (x + 58, y - 62), (x + 20, y - 58)], "#3B3F4A")], 3),                       # chân
            outlined([path("M%d,%d Q%d,%d %d,%d L%d,%d L%d,%d Z" % (x - 34, y - 112, x - 40, y - 220, x + 14, y - 222, x + 34, y - 120, x - 30, y - 108), jacket)], 3),
            outlined([poly([(x + 6, y - 196), (x + 78, y - 160), (x + 72, y - 144), (x - 2, y - 172)], jacket)], 3),                   # tay cầm lái
            outlined([circle(x + 4, y - 252, 34, "#F6C9A0")], 3),
            outlined([path("M%d,%d Q%d,%d %d,%d Q%d,%d %d,%d Z" % (x - 32, y - 252, x - 34, y - 296, x + 6, y - 296, x + 44, y - 294, x + 42, y - 256), helmet)], 3),
            circle(x + 20, y - 248, 4, "#3B2A28")]


def v_moto(col, jacket, helmet):
    return [motorbike(FX, FY, col)] + rider(jacket, helmet)


def v_car(body, glass="#CFE8F3", label=None):
    b = [ellipse(FX, FY, 250, 14, "#000000", 'opacity="0.16"'),
         outlined([path("M%d,%d L%d,%d Q%d,%d %d,%d L%d,%d Q%d,%d %d,%d L%d,%d Q%d,%d %d,%d L%d,%d Q%d,%d %d,%d Z" % (
             FX - 240, FY - 40, FX - 240, FY - 110, FX - 236, FY - 136, FX - 190, FY - 140, FX - 130, FY - 200, FX - 120, FY - 212, FX - 90, FY - 212,
             FX + 60, FY - 212, FX + 90, FY - 212, FX + 110, FY - 190, FX + 232, FY - 120, FX + 244, FY - 110, FX + 244, FY - 40), body)], 4),
         outlined([poly([(FX - 118, FY - 196), (FX - 20, FY - 196), (FX - 20, FY - 136), (FX - 164, FY - 136)], glass), poly([(FX - 4, FY - 196), (FX + 62, FY - 196), (FX + 112, FY - 136), (FX - 4, FY - 136)], glass)], 3),
         line(FX - 12, FY - 130, FX - 12, FY - 50, O, 3), rect(FX - 60, FY - 110, 30, 8, "#3B2A28", 3),
         outlined([rect(FX + 222, FY - 104, 22, 20, "#FFF2B0", 5)], 2), outlined([rect(FX - 242, FY - 104, 14, 20, "#D9463B", 4)], 2),
         rect(FX - 240, FY - 58, 484, 12, "#000000", 0, 'opacity="0.12"')]
    if label:
        b += [outlined([rect(FX - 40, FY - 236, 80, 26, "#F6F1E6", 6)], 3), text(label, FX, FY - 216, 18, "#2E2B2B", "Bold")]
    return b + wheel(FX - 150) + wheel(FX + 150)


def v_bus():
    b = [ellipse(FX, FY, 470, 16, "#000000", 'opacity="0.16"'),
         outlined([rect(FX - 460, FY - 300, 920, 262, "#3F8F6B", 34)], 4), rect(FX - 456, FY - 150, 912, 60, "#F6F1E6"), rect(FX - 456, FY - 96, 912, 10, "#F2C14E")]
    for k in range(6):
        b.append(outlined([rect(FX - 420 + k * 128, FY - 268, 108, 96, "#CFE8F3", 10)], 3))
    b += [outlined([rect(FX + 356, FY - 268, 84, 180, "#CFE8F3", 10)], 3), line(FX + 398, FY - 268, FX + 398, FY - 88, O, 3),
          outlined([rect(FX + 300, FY - 322, 150, 30, "#2E2B2B", 8)], 3), text("TUYẾN 08", FX + 375, FY - 300, 20, "#FFE08A", "Bold"),
          text("XE BUÝT HOA SỮA", FX - 60, FY - 110, 30, "#2E6B4F", "Bold"),
          outlined([rect(FX + 440, FY - 96, 22, 22, "#FFF2B0", 5)], 2), outlined([rect(FX - 462, FY - 96, 14, 24, "#D9463B", 4)], 2)]
    return b + wheel(FX - 290, 46) + wheel(FX + 280, 46)


ITEMS = {
    "moto_red": lambda: v_moto("#D9463B", "#3F7DB5", "#F6F1E6"),
    "moto_blue": lambda: v_moto("#3F7DB5", "#E8756A", "#F2C14E"),
    "moto_grey": lambda: v_moto("#8E9299", "#4F9D5B", "#2E2B2B"),
    "car_white": lambda: v_car("#F2F0EA"),
    "car_blue": lambda: v_car("#6FA8DC"),
    "taxi": lambda: v_car("#F2C14E", label="TAXI"),
    "bus": v_bus,
}


def main():
    os.makedirs(OUT, exist_ok=True)
    meta = {}
    sheet = Image.new("RGBA", (330 * len(ITEMS), 170), (138, 140, 146, 255))
    for i, (name, fn) in enumerate(ITEMS.items()):
        body = "\n".join(x if isinstance(x, str) else "\n".join(x) for x in fn())
        full = '<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d">%s</svg>' % (CW, CH, CW, CH, body)
        im = Image.open(io.BytesIO(cairosvg.svg2png(bytestring=full.encode(), output_width=CW, output_height=CH))).convert("RGBA")
        bb = im.split()[3].getbbox()
        x0, y0, x1, y1 = max(0, bb[0] - 4), max(0, bb[1] - 4), min(CW, bb[2] + 4), min(CH, bb[3] + 4)
        w, h = x1 - x0, y1 - y0
        with open(os.path.join(OUT, name + ".svg"), "w", encoding="utf-8") as f:
            f.write('<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="%d %d %d %d">\n<title>%s — Góc Phố Việt (original vector art)</title>\n%s\n</svg>\n' % (w, h, x0, y0, w, h, name, body))
        meta[name] = {"w": w, "h": h, "ax": round((FX - x0) / w, 4), "ay": round((FY - y0) / h, 4)}
        sheet.alpha_composite(im.resize((330, 156)), (i * 330, 8))
    with open(os.path.join(OUT, "vehicles.json"), "w") as f:
        json.dump(meta, f, indent=1)
    sheet.save(os.path.join(HERE, "..", "..", "docs", "art", "vehicles_preview.png"))
    print("ok", meta)


if __name__ == "__main__":
    main()
