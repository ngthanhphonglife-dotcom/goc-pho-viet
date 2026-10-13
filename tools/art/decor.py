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
FX, FY, CW, CH = 200, 480, 400, 500   # 0.42.1: sân khấu cao gần 420 vẫn vừa khung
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


# ----- quà từ tuyến truyện dài (0.42) — không bán, nhận khi đạt kết -----
BOOKS = ["#C8553B", "#3F8F6B", "#F2C14E", "#6FA8DC", "#8E6FB5", "#E8DFC9", "#B5793F"]


def _books(x0, y, w, rr):
    out, x = [], x0
    while x < x0 + w - 10:
        bw, bh = rr.randint(10, 16), rr.randint(34, 48)
        out.append(rect(x, y - bh, bw, bh, rr.choice(BOOKS), 2))
        x += bw + 2
    return outlined(out, 2)


def d_book_shelf():
    rr = random.Random(21)
    b = [ellipse(FX, FY, 96, 12, "#000000", 'opacity="0.15"'),
         outlined([rect(FX - 90, FY - 250, 180, 250, WOOD, 6), rect(FX - 100, FY - 262, 200, 18, WOOD_D, 6)], 4)]
    for k in range(3):
        y = FY - 186 + k * 64
        b.append(rect(FX - 78, y - 52, 156, 52, "#5A3A28", 3))
        b.append(_books(FX - 74, y, 148, rr))
        b.append(outlined([rect(FX - 82, y, 164, 8, WOOD_D, 2)], 2))
    b.append(outlined([rect(FX - 70, FY - 300, 140, 38, "#F6E7C1", 8)], 3))
    b.append(text("ĐỌC TẠI QUÁN", FX, FY - 274, 18, "#4A2E22", "Bold", max_width=128))
    return b


def d_book_sign():
    return [ellipse(FX, FY, 60, 10, "#000000", 'opacity="0.15"'),
            outlined([poly([(FX - 60, FY), (FX - 40, FY - 200), (FX - 26, FY - 200), (FX - 40, FY)], WOOD_D), poly([(FX + 40, FY), (FX + 26, FY - 200), (FX + 40, FY - 200), (FX + 60, FY)], WOOD_D),
                      rect(FX - 74, FY - 220, 148, 150, "#2F5D7C", 10)], 4),
            rect(FX - 64, FY - 210, 128, 130, "none", 6, 'stroke="#F6E7C1" stroke-width="3"'),
            outlined([poly([(FX - 30, FY - 186), (FX, FY - 176), (FX, FY - 136), (FX - 30, FY - 146)], "#F6E7C1"), poly([(FX + 30, FY - 186), (FX, FY - 176), (FX, FY - 136), (FX + 30, FY - 146)], "#FFFFFF")], 2),
            text("TIỆM SÁCH", FX, FY - 112, 20, "#F6E7C1", "Bold", max_width=120), text("HIÊN NHÀ", FX - 8, FY - 90, 16, "#F2C14E", "Medium", max_width=100),
            poly([(FX + 42, FY - 100), (FX + 56, FY - 94), (FX + 42, FY - 88)], "#F2C14E")]


def d_book_crate():
    rr = random.Random(5)
    return [ellipse(FX, FY, 80, 10, "#000000", 'opacity="0.15"'),
            _books(FX - 62, FY - 70, 124, rr),
            outlined([rect(FX - 74, FY - 72, 148, 72, WOOD_L, 4)], 4),
            line(FX - 74, FY - 48, FX + 74, FY - 48, WOOD_D, 3), line(FX - 74, FY - 24, FX + 74, FY - 24, WOOD_D, 3),
            outlined([rect(FX - 44, FY - 60, 88, 26, "#F6E7C1", 5)], 2), text("SÁCH CŨ", FX, FY - 41, 14, "#4A2E22", "Bold", max_width=80)]


def d_mini_stage():
    b = [ellipse(FX, FY, 150, 14, "#000000", 'opacity="0.15"'),
         outlined([rect(FX - 140, FY - 40, 280, 40, WOOD, 6), rect(FX - 148, FY - 52, 296, 16, WOOD_L, 6)], 4),
         outlined([rect(FX - 138, FY - 400, 10, 350, STEEL), rect(FX + 128, FY - 400, 10, 350, STEEL)], 3),
         stroke("M%d,%d Q%d,%d %d,%d" % (FX - 133, FY - 396, FX, FY - 350, FX + 133, FY - 396), O, 3),
         outlined([rect(FX + 38, FY - 160, 6, 108, STEEL), ellipse(FX + 41, FY - 172, 10, 14, "#3A3A40")], 2),
         outlined([poly([(FX - 60, FY - 52), (FX - 40, FY - 52), (FX - 50, FY - 120)], "#C8553B")], 2)]
    for k, t in enumerate([0.1, 0.25, 0.4, 0.55, 0.7, 0.85]):
        x = (1 - t) ** 2 * (FX - 133) + 2 * (1 - t) * t * FX + t * t * (FX + 133)
        y = (1 - t) ** 2 * (FY - 396) + 2 * (1 - t) * t * (FY - 350) + t * t * (FY - 396)
        b.append(circle(x, y + 12, 16, "#FFE08A", 'opacity="0.35"'))
        b.append(outlined([circle(x, y + 12, 8, ["#FFE08A", "#FFB3A7", "#BFE3FF"][k % 3])], 2))
    for (nx, ny, c) in [(FX - 92, FY - 116, "#8E6FB5"), (FX + 92, FY - 100, "#C8553B")]:   # nốt nhạc vẽ tay
        b.append(outlined([ellipse(nx, ny, 9, 7, c), rect(nx + 6, ny - 34, 4, 34, c), poly([(nx + 6, ny - 34), (nx + 20, ny - 26), (nx + 20, ny - 20), (nx + 10, ny - 26)], c)], 2))
    return b


def d_photo_board():
    b = [ellipse(FX, FY, 60, 10, "#000000", 'opacity="0.15"'),
         outlined([poly([(FX - 56, FY), (FX - 30, FY - 230), (FX - 18, FY - 230), (FX - 42, FY)], WOOD_D), poly([(FX + 56, FY), (FX + 30, FY - 230), (FX + 18, FY - 230), (FX + 42, FY)], WOOD_D),
                   rect(FX - 80, FY - 250, 160, 130, "#F6E7C1", 6)], 4),
         rect(FX - 68, FY - 238, 136, 84, "#9CC6DB", 4)]
    for k, dx in enumerate([-48, -24, 0, 24, 48]):
        b.append(outlined([circle(FX + dx, FY - 196, 10, "#F1C9A5"), rect(FX + dx - 10, FY - 186, 20, 30, ["#C8553B", "#FFFFFF", "#3F8F6B", "#FFFFFF", "#C8553B"][k], 6)], 2))
    b.append(text("ĐỘI VĂN NGHỆ", FX, FY - 132, 16, "#4A2E22", "Bold", max_width=140))
    return b


def d_easel_art():
    b = [ellipse(FX, FY, 70, 10, "#000000", 'opacity="0.15"'),
         outlined([poly([(FX - 60, FY), (FX - 10, FY - 300), (FX + 2, FY - 300), (FX - 46, FY)], WOOD_D), poly([(FX + 60, FY), (FX + 10, FY - 300), (FX - 2, FY - 300), (FX + 46, FY)], WOOD_D),
                   rect(FX - 4, FY - 120, 8, 120, WOOD_D), rect(FX - 92, FY - 108, 184, 12, WOOD, 4)], 3),
         outlined([rect(FX - 86, FY - 270, 172, 160, "#FFFDF6", 3)], 4),
         rect(FX - 78, FY - 262, 156, 70, "#BFE3FF"),
         rect(FX - 70, FY - 226, 40, 84, "#F2C9A0"), rect(FX - 26, FY - 240, 46, 98, "#E8A87C"), rect(FX + 26, FY - 222, 44, 80, "#F6E7C1"),
         rect(FX - 78, FY - 142, 156, 24, "#D9C6A8")]
    for (dx, dy) in [(-64, -236), (-48, -248), (40, -240), (58, -230), (8, -254)]:
        b.append(circle(FX + dx, FY + dy, 7, "#B48AD8"))
    return b


def d_frame_art():
    return [ellipse(FX, FY, 50, 9, "#000000", 'opacity="0.15"'),
            outlined([rect(FX - 6, FY - 120, 12, 120, WOOD_D), rect(FX - 30, FY - 10, 60, 10, WOOD_D, 4)], 3),
            outlined([rect(FX - 70, FY - 230, 140, 116, "#B5793F", 6)], 4),
            rect(FX - 58, FY - 218, 116, 92, "#FFF6E0", 3),
            outlined([rect(FX - 34, FY - 170, 68, 32, "#E7B866", 4), poly([(FX - 40, FY - 170), (FX + 40, FY - 170), (FX + 34, FY - 192), (FX - 34, FY - 192)], "#C8553B"),
                      circle(FX - 20, FY - 136, 8, "#4A2E22"), circle(FX + 20, FY - 136, 8, "#4A2E22")], 2)]


ITEMS.update({"book_shelf": d_book_shelf, "book_sign": d_book_sign, "book_crate": d_book_crate, "mini_stage": d_mini_stage,
              "photo_board": d_photo_board, "easel_art": d_easel_art, "frame_art": d_frame_art})


def d_tool_box():
    return [ellipse(FX, FY, 70, 10, "#000000", 'opacity="0.15"'),
            outlined([rect(FX - 60, FY - 70, 12, 70, WOOD_D), rect(FX + 48, FY - 70, 12, 70, WOOD_D), rect(FX - 70, FY - 84, 140, 18, WOOD, 4)], 3),
            outlined([rect(FX - 58, FY - 150, 116, 66, "#C8362E", 6), rect(FX - 62, FY - 158, 124, 16, "#A62A23", 5)], 4),
            stroke("M%d,%d Q%d,%d %d,%d" % (FX - 28, FY - 158, FX, FY - 196, FX + 28, FY - 158), O, 6),
            outlined([rect(FX - 12, FY - 134, 24, 14, "#C9CDD3", 3)], 2),
            outlined([rect(FX + 30, FY - 176, 8, 40, "#9AA1A9"), rect(FX + 22, FY - 186, 24, 14, "#9AA1A9", 3)], 2),
            text("ĐỒ NGHỀ CHÚ TƯ", FX, FY - 98, 13, "#FFF6E0", "Bold", max_width=104)]


def d_rice_stall():
    return [ellipse(FX, FY, 90, 11, "#000000", 'opacity="0.15"'),
            outlined([rect(FX - 80, FY - 100, 12, 100, WOOD_D), rect(FX + 68, FY - 100, 12, 100, WOOD_D), rect(FX - 90, FY - 112, 180, 16, WOOD_L, 4)], 3),
            outlined([rect(FX - 70, FY - 170, 70, 58, "#C9CDD3", 8), ellipse(FX - 35, FY - 172, 40, 10, "#E3E6EA"), rect(FX - 44, FY - 192, 18, 14, "#9AA1A9", 4)], 3),
            outlined([ellipse(FX + 40, FY - 126, 40, 14, "#F2C14E"), rect(FX + 14, FY - 150, 52, 22, "#E7B866", 10)], 3),
            circle(FX - 60, FY - 200, 9, "#FFFFFF", 'opacity="0.6"'), circle(FX - 46, FY - 214, 7, "#FFFFFF", 'opacity="0.5"'),
            outlined([rect(FX - 60, FY - 76, 120, 30, "#F6E7C1", 6)], 2), text("XÔI SÁNG", FX, FY - 55, 16, "#C8362E", "Bold", max_width=108)]


def d_rest_stop():
    b = [bench(FX - 40, FY, 170),
         outlined([rect(FX + 90, FY - 120, 12, 120, WOOD_D), rect(FX + 70, FY - 132, 52, 14, WOOD, 4)], 3),
         outlined([rect(FX + 74, FY - 200, 44, 70, "#7FB0C9", 10), rect(FX + 86, FY - 212, 20, 14, "#3F7DB5", 4), rect(FX + 116, FY - 160, 10, 8, "#3F7DB5", 2)], 3),
         outlined([rect(FX - 120, FY - 220, 150, 50, "#3F8F6B", 8)], 3),
         text("NƯỚC MÁT", FX - 45, FY - 200, 16, "#FFF6E0", "Bold", max_width=136), text("cho shipper", FX - 45, FY - 180, 13, "#FFE08A", "Medium", max_width=136),
         outlined([rect(FX - 50, FY - 170, 10, 40, WOOD_D)], 2)]
    return b


ITEMS.update({"tool_box": d_tool_box, "rice_stall": d_rice_stall, "rest_stop": d_rest_stop})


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
