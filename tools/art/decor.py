#!/usr/bin/env python3
"""Đồ trang trí đặt trên vỉa hè (Phase 13) — vẽ vector gốc. Mỗi món vẽ với chân tại (200, 480) rồi cắt sát.
Kết quả: public/art/decor/<id>.svg + decor.json (w, h, ax, ay = điểm chân theo tỉ lệ)."""
import io
import json
import os
import random

import cairosvg
from PIL import Image

from svgkit import O, circle, ellipse, line, outlined, path, poly, rect, stroke, text
from world import GREEN, GREEN_D, GREEN_L, STEEL, WOOD, WOOD_D, WOOD_L, bench, bicycle, pot

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "public", "art", "decor")
FX, FY, CW, CH = 200, 480, 400, 500
rnd = random.Random(13)


def d_pot_small():
    return [pot(FX, FY, rnd, 0.9)]


def d_pot_flower():
    b = [pot(FX, FY, rnd, 1.0, "#E8DFC9")]
    for (dx, dy, c) in [(-26, -96, "#F28FA0"), (6, -116, "#F2C14E"), (30, -92, "#F28FA0"), (-6, -84, "#FFFFFF"), (20, -124, "#F28FA0"), (-34, -120, "#F2C14E")]:
        b.append(outlined([circle(FX + dx, FY + dy, 13, c)], 3))
        b.append(circle(FX + dx, FY + dy, 5, "#B5793F"))
    return b


def d_tree_pot():
    b = [ellipse(FX, FY, 60, 11, "#000000", 'opacity="0.15"'),
         outlined([poly([(FX - 50, FY - 84), (FX + 50, FY - 84), (FX + 40, FY), (FX - 40, FY)], "#7FB0C9"), rect(FX - 56, FY - 96, 112, 18, "#9CC6DB", 6)], 4),
         outlined([rect(FX - 8, FY - 250, 16, 160, WOOD_D)], 3)]
    blobs = [(-46, -270, 52), (44, -276, 50), (0, -330, 60), (-30, -330, 44), (36, -334, 42), (0, -272, 46)]
    b.append(outlined([circle(FX + dx, FY + dy, r, GREEN) for dx, dy, r in blobs], 4))
    for (dx, dy, r) in [(-30, -322, 20), (22, -348, 18), (48, -290, 16), (-52, -284, 14)]:
        b.append(circle(FX + dx, FY + dy, r, GREEN_L))
    return b


def d_lantern_stand():
    b = [ellipse(FX, FY, 44, 9, "#000000", 'opacity="0.15"'),
         outlined([rect(FX - 28, FY - 14, 56, 14, WOOD_D, 5), rect(FX - 7, FY - 300, 14, 290, WOOD), rect(FX - 7, FY - 300, 84, 12, WOOD, 5)], 3),
         line(FX + 62, FY - 290, FX + 62, FY - 266, O, 3),
         outlined([rect(FX + 46, FY - 268, 32, 9, "#F2C14E", 3), ellipse(FX + 62, FY - 228, 30, 36, "#E8473B"), rect(FX + 46, FY - 196, 32, 9, "#F2C14E", 3)], 3)]
    for dx in (-14, 0, 14):
        b.append(stroke("M%d,%d Q%d,%d %d,%d" % (FX + 62 + dx, FY - 260, FX + 62 + dx * 1.7, FY - 228, FX + 62 + dx, FY - 196), "#B5332A", 2))
    b.append(line(FX + 62, FY - 187, FX + 62, FY - 164, "#F2C14E", 4))
    return b


def d_light_pole():
    b = [ellipse(FX - 70, FY, 34, 8, "#000000", 'opacity="0.15"'), ellipse(FX + 90, FY, 26, 7, "#000000", 'opacity="0.15"'),
         outlined([rect(FX - 77, FY - 320, 14, 320, STEEL), rect(FX - 92, FY - 12, 44, 12, STEEL, 4), rect(FX + 84, FY - 150, 12, 150, STEEL), rect(FX + 74, FY - 10, 32, 10, STEEL, 4)], 3),
         stroke("M%d,%d Q%d,%d %d,%d" % (FX - 70, FY - 312, FX + 4, FY - 180, FX + 90, FY - 146), O, 3)]
    for k, t in enumerate([0.14, 0.32, 0.5, 0.68, 0.86]):
        x = (1 - t) ** 2 * (FX - 70) + 2 * (1 - t) * t * (FX + 4) + t * t * (FX + 90)
        y = (1 - t) ** 2 * (FY - 312) + 2 * (1 - t) * t * (FY - 180) + t * t * (FY - 146)
        b.append(circle(x, y + 16, 22, "#FFE08A", 'opacity="0.35"'))
        b.append(outlined([circle(x, y + 16, 11, ["#FFE08A", "#FFB3A7", "#BFE3FF"][k % 3]), rect(x - 5, y + 1, 10, 7, "#6B6F75", 2)], 2))
    return b


def d_sign_open():
    return [ellipse(FX, FY, 70, 10, "#000000", 'opacity="0.15"'),
            outlined([poly([(FX - 66, FY), (FX - 50, FY - 170), (FX - 36, FY - 170), (FX - 50, FY)], WOOD_D), poly([(FX + 50, FY), (FX + 36, FY - 170), (FX + 50, FY - 170), (FX + 66, FY)], WOOD_D),
                      rect(FX - 70, FY - 190, 140, 130, "#3F8F6B", 10)], 4),
            rect(FX - 60, FY - 180, 120, 110, "none", 6, 'stroke="#FDF6E3" stroke-width="4"'),
            text("MỞ CỬA", FX, FY - 128, 30, "#FDF6E3", "Bold", max_width=104), text("06:00 – 22:00", FX, FY - 92, 16, "#FDF6E3", "Medium", max_width=104)]


def d_sign_welcome():
    return [ellipse(FX, FY, 40, 8, "#000000", 'opacity="0.15"'),
            outlined([rect(FX - 8, FY - 250, 16, 250, WOOD_D), rect(FX - 24, FY - 12, 48, 12, WOOD_D, 4)], 3),
            outlined([poly([(FX - 96, FY - 250), (FX + 70, FY - 250), (FX + 104, FY - 214), (FX + 70, FY - 178), (FX - 96, FY - 178)], WOOD_L)], 4),
            text("XIN CHÀO", FX - 8, FY - 202, 30, "#4A2E22", "Bold", max_width=150),
            outlined([rect(FX - 76, FY - 160, 150, 44, "#F6E7C1", 8)], 3), text("cà phê ngon", FX, FY - 130, 20, "#C8362E", "Medium", max_width=130)]


def d_bench_wood():
    return [bench(FX, FY, 210)]


def d_bike_flower():
    b = [bicycle(FX, FY, "#6FA8DC")]
    for (dx, dy, c) in [(52, -148, "#F28FA0"), (68, -156, "#F2C14E"), (84, -146, "#FFFFFF"), (60, -138, "#F28FA0"), (78, -136, "#F28FA0")]:
        b.append(outlined([circle(FX + dx, FY + dy, 11, c)], 2))
    b += [circle(FX + 58, FY - 150, 9, GREEN_D), circle(FX + 90, FY - 138, 8, GREEN)]
    return b


ITEMS = {"pot_small": d_pot_small, "pot_flower": d_pot_flower, "tree_pot": d_tree_pot, "lantern_stand": d_lantern_stand, "light_pole": d_light_pole,
         "sign_open": d_sign_open, "sign_welcome": d_sign_welcome, "bench_wood": d_bench_wood, "bike_flower": d_bike_flower}


# ----- đồ giới hạn theo sự kiện (Phase 20) -----

def d_fest_flag():
    b = [ellipse(FX, FY, 40, 8, "#000000", 'opacity="0.15"'),
         outlined([rect(FX - 22, FY - 12, 44, 12, WOOD_D, 5), rect(FX - 6, FY - 330, 12, 322, WOOD)], 3)]
    for k, c in enumerate(["#D7342B", "#F2C14E", "#3F8F6B", "#2F65A7"]):
        y = FY - 322 + k * 58
        b.append(outlined([poly([(FX + 6, y), (FX + 110, y + 8), (FX + 6, y + 50)], c)], 3))
    b.append(outlined([circle(FX, FY - 338, 12, "#F2C14E")], 3))
    return b


def d_star_lantern():
    import math
    b = [ellipse(FX, FY, 40, 8, "#000000", 'opacity="0.15"'),
         outlined([rect(FX - 22, FY - 12, 44, 12, WOOD_D, 5), rect(FX - 6, FY - 300, 12, 292, WOOD), rect(FX - 6, FY - 300, 96, 12, WOOD, 5)], 3),
         line(FX + 76, FY - 290, FX + 76, FY - 262, O, 3)]
    cx, cy, r = FX + 76, FY - 204, 60
    b.append(circle(cx, cy, 74, "#FFE08A", 'opacity="0.3"'))
    pts = []
    for i in range(10):
        rr = r if i % 2 == 0 else r * 0.42
        a = math.radians(-90 + i * 36)
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    b.append(outlined([poly(pts, "#E8473B")], 4))
    b.append(outlined([circle(cx, cy, 16, "#F2C14E")], 3))
    for i in range(5):
        a = math.radians(-90 + i * 72)
        b.append(line(cx, cy, cx + r * math.cos(a), cy + r * math.sin(a), "#F2C14E", 3))
    for dx in (-10, 0, 10):
        b.append(line(cx + dx, cy + r * 0.9, cx + dx * 1.6, cy + r * 0.9 + 40, "#F2C14E", 4))
    return b


def d_peach_branch():
    r2 = random.Random(77)
    b = [ellipse(FX, FY, 60, 11, "#000000", 'opacity="0.15"'),
         outlined([path("M%d,%d L%d,%d Q%d,%d %d,%d L%d,%d Z" % (FX - 50, FY - 96, FX + 50, FY - 96, FX + 64, FY - 40, FX + 36, FY, FX - 36, FY), "#5E7FA8"),
                   rect(FX - 56, FY - 108, 112, 16, "#4A6A92", 6)], 4),
         stroke("M%d,%d C%d,%d %d,%d %d,%d" % (FX, FY - 100, FX - 20, FY - 200, FX + 30, FY - 260, FX - 10, FY - 400), "#6A4428", 12),
         stroke("M%d,%d C%d,%d %d,%d %d,%d" % (FX - 4, FY - 220, FX - 60, FY - 260, FX - 90, FY - 300, FX - 110, FY - 360), "#6A4428", 8),
         stroke("M%d,%d C%d,%d %d,%d %d,%d" % (FX + 12, FY - 250, FX + 60, FY - 290, FX + 90, FY - 320, FX + 120, FY - 390), "#6A4428", 8),
         stroke("M%d,%d C%d,%d %d,%d %d,%d" % (FX + 4, FY - 160, FX + 50, FY - 180, FX + 80, FY - 200, FX + 110, FY - 230), "#6A4428", 6)]
    spots = [(-10, -400), (-110, -360), (120, -390), (110, -230), (-60, -280), (60, -300), (0, -320), (-30, -230), (40, -210), (-86, -320), (90, -340), (10, -260), (-20, -360), (70, -250)]
    for (dx, dy) in spots:
        x, y = FX + dx + r2.uniform(-8, 8), FY + dy + r2.uniform(-8, 8)
        for i in range(5):
            import math
            a = math.radians(i * 72 + r2.uniform(0, 30))
            b.append(circle(x + 11 * math.cos(a), y + 11 * math.sin(a), 9, "#F7A8BD", 'stroke="#D9728F" stroke-width="2"'))
        b.append(circle(x, y, 5, "#F2C14E"))
    b.append(outlined([rect(FX + 20, FY - 150, 26, 40, "#D7342B", 4)], 2))          # bao lì xì treo cành
    b.append(line(FX + 33, FY - 172, FX + 33, FY - 150, "#F2C14E", 3))
    return b


ITEMS.update({"fest_flag": d_fest_flag, "star_lantern": d_star_lantern, "peach_branch": d_peach_branch})


def main():
    os.makedirs(OUT, exist_ok=True)
    meta = {}
    sheet = Image.new("RGBA", (200 * len(ITEMS), 250), (222, 205, 180, 255))
    for i, (name, fn) in enumerate(ITEMS.items()):
        body = "\n".join(x if isinstance(x, str) else "\n".join(x) for x in fn())
        full = '<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d">%s</svg>' % (CW, CH, CW, CH, body)
        im = Image.open(io.BytesIO(cairosvg.svg2png(bytestring=full.encode(), output_width=CW, output_height=CH))).convert("RGBA")
        bb = im.split()[3].getbbox()
        x0, y0, x1, y1 = max(0, bb[0] - 4), max(0, bb[1] - 4), min(CW, bb[2] + 4), min(CH, bb[3] + 4)
        w, h = x1 - x0, y1 - y0
        data = ('<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="%d %d %d %d">\n<title>%s — Góc Phố Việt (original vector art)</title>\n%s\n</svg>\n'
                % (w, h, x0, y0, w, h, name, body))
        with open(os.path.join(OUT, name + ".svg"), "w", encoding="utf-8") as f:
            f.write(data)
        meta[name] = {"w": w, "h": h, "ax": round((FX - x0) / w, 4), "ay": round((FY - y0) / h, 4)}
        sheet.alpha_composite(im.resize((200, 250)), (i * 200, 0))
    with open(os.path.join(OUT, "decor.json"), "w") as f:
        json.dump(meta, f, indent=1)
    sheet.save(os.path.join(HERE, "..", "..", "docs", "art", "decor_preview.png"))
    print("ok", len(meta))


if __name__ == "__main__":
    main()
