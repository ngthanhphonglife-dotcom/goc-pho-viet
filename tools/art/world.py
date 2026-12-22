#!/usr/bin/env python3
"""
Khu phố Hiên Nhà — vẽ vector gốc, theo lớp (xa → gần). Mỗi lớp là 1 file SVG cùng khung 1080×2340
(thiết kế cho màn 9:19.5; màn 9:16 cắt bớt trời). Xuất ra public/art/world/*.svg + ảnh xem trước.

Bám bố cục ảnh Master Reference nhưng mọi nét đều vẽ mới.
"""
import json
import math
import os
import random

from svgkit import (BANGLANG, HOAGIAY, O, DX, DY, blob, block, cast, ob, obox, oshadow, circle, ellipse, flower, group, line, outlined, panel, path, poly, recess, rect, shade, stroke, svg, text)

W, H = 1080, 2340
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "public", "art", "world")

# Bảng màu
CREAM = "#FFF8EC"
WALL_A = "#EBD49B"
WALL_A_D = "#D9BD7E"
WALL_B = "#E6C998"
WALL_B_D = "#CFAE79"
RED = "#C8362E"
RED_D = "#A62A24"
GREEN = "#6FA35A"
GREEN_D = "#4F8443"
GREEN_DD = "#3C6B36"
GREEN_L = "#93C36F"
WOOD = "#C98E55"
WOOD_D = "#9A6234"
WOOD_L = "#E3B575"
GLASS = "#9CC3CF"
GLASS_D = "#6F97A6"
STEEL = "#3E3A3A"
GREY = "#9B9A9A"


# ================================================================ sky

def layer_sky():
    defs = ('<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">'
            '<stop offset="0" stop-color="#8FCBEA"/><stop offset="0.55" stop-color="#C9E7F4"/><stop offset="1" stop-color="#F3E9D2"/></linearGradient>')
    b = [rect(0, 0, W, 1300, "url(#sky)")]
    for (cx, cy, s) in [(150, 330, 1.0), (360, 470, 0.7), (60, 640, 0.8)]:
        b.append(group([ellipse(cx, cy, 90 * s, 34 * s, "#FFFFFF"), ellipse(cx - 55 * s, cy + 8 * s, 55 * s, 26 * s, "#FFFFFF"),
                        ellipse(cx + 60 * s, cy + 10 * s, 60 * s, 24 * s, "#FFFFFF")], 'opacity="0.9"'))
    return svg(W, H, "\n".join(b), "Bầu trời", defs)


# ================================================================ back buildings

def window(x, y, w, h, frame=WOOD_D, glass=GLASS, bars=True):
    s = [cast(x - 4, y + h + 8, w + 16, 22, 0.22),
         outlined([rect(x, y, w, h, frame, 6)], 3),
         recess(x + 8, y + 8, w - 16, h - 16, glass, min(26, h * 0.18))]
    if bars:
        s.append(line(x + w / 2, y + 8, x + w / 2, y + h - 8, frame, 6))
        s.append(line(x + 8, y + h * 0.45, x + w - 8, y + h * 0.45, frame, 5))
    s.append(poly([(x + 12, y + 12), (x + w * 0.42, y + 12), (x + 12, y + h * 0.4)], "#FFFFFF", 'opacity="0.35"'))
    s.append(panel(x - 8, y + h - 4, w + 16, 12, shade(frame, 0.35), 8, 3, 2))          # bậu cửa nhô ra
    return "\n".join(s)


def layer_back_buildings():
    b = []
    # nhà hồng phía sau cây (trái)
    b.append(outlined([rect(170, 430, 300, 900, "#E8B9A2")], 3))
    b.append(outlined([poly([(150, 450), (330, 330), (500, 450)], "#C9674E")], 3))
    for i in range(3):
        for j in range(2):
            b.append(window(200 + j * 130, 520 + i * 200, 90, 130, "#B9806A", "#B8D6DE", True))
    # dây phơi đồ ở ban công nhà sau
    b.append(stroke("M330,690 Q380,705 430,690", STEEL, 3))
    for k, c in enumerate(["#E67D6B", "#7CA4C9", "#F2D27A", "#9BC48A"]):
        x = 340 + k * 22
        b.append(rect(x, 695, 16, 36, c, 3))
    return "\n".join(b)


# ================================================================ main building

def balcony(x, y, w, plants=True, rnd=None):
    s = []
    s.append(cast(x - 10, y + 142, w + 30, 46, 0.3))
    s.append(panel(x - 10, y + 120, w + 20, 22, "#D3C3A4", 14, 4))               # sàn ban công nhô ra
    # lan can sắt
    s.append(line(x, y, x + w, y, STEEL, 6))
    for k in range(int(w // 22) + 1):
        xx = x + k * 22
        s.append(line(xx, y, xx, y + 120, STEEL, 4))
    s.append(line(x, y + 60, x + w, y + 60, STEEL, 3))
    if plants and rnd:
        for k in range(int(w // 70)):
            px = x + 30 + k * 70
            s.append(outlined([poly([(px - 20, y - 30), (px + 20, y - 30), (px + 15, y), (px - 15, y)], "#C46A3E")], 3))
            for _ in range(5):
                s.append(circle(px + rnd.uniform(-22, 22), y - 40 - rnd.uniform(0, 28), rnd.uniform(10, 16),
                                rnd.choice([GREEN, GREEN_D, GREEN_L])))
    return "\n".join(s)


def flag(x, y, w, h):
    # cờ đỏ sao vàng treo lan can, có nếp gợn nhẹ
    d = "M%.1f,%.1f Q%.1f,%.1f %.1f,%.1f L%.1f,%.1f Q%.1f,%.1f %.1f,%.1f Z" % (
        x, y, x + w / 2, y + 10, x + w, y, x + w, y + h, x + w / 2, y + h + 10, x, y + h)
    cx, cy, r = x + w / 2, y + h / 2 + 4, h * 0.26
    pts = []
    for i in range(10):
        rr = r if i % 2 == 0 else r * 0.4
        a = math.radians(-90 + i * 36)
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    return "\n".join([outlined([path(d, "#D7342B")], 3), poly(pts, "#F7D23A"),
                      path("M%.1f,%.1f L%.1f,%.1f" % (x + w * 0.62, y + 8, x + w * 0.7, y + h), "none",
                           'stroke="#B32620" stroke-width="5" opacity="0.5"')])


def ac_unit(x, y):
    s = [cast(x, y + 105, 190, 30, 0.24), block(x, y, 170, 105, "#ECECE8", 16, 8)]
    s.append(circle(x + 55, y + 52, 38, "#C9CACA"))
    for k in range(6):
        a = math.radians(k * 60)
        s.append(line(x + 55, y + 52, x + 55 + 34 * math.cos(a), y + 52 + 34 * math.sin(a), "#8E8F90", 4))
    for k in range(5):
        s.append(line(x + 110, y + 22 + k * 15, x + 155, y + 22 + k * 15, "#A9AAAA", 4))
    s.append(stroke("M%d,%d Q%d,%d %d,%d" % (x + 150, y + 105, x + 170, y + 160, x + 210, y + 175), "#6C6C6C", 4))
    return "\n".join(s)


def vines(rnd, x0, x1, y0, y1, n):
    s = []
    for _ in range(n):
        x = rnd.uniform(x0, x1)
        length = rnd.uniform(80, y1 - y0)
        d = "M%.1f,%.1f C%.1f,%.1f %.1f,%.1f %.1f,%.1f" % (x, y0, x + 18, y0 + length * 0.3, x - 18, y0 + length * 0.7, x + 4, y0 + length)
        s.append(stroke(d, GREEN_DD, 3))
        for t in range(int(length // 26)):
            yy = y0 + t * 26 + rnd.uniform(0, 10)
            xx = x + math.sin(t) * 10
            s.append(ellipse(xx + rnd.choice([-9, 9]), yy, 10, 6, rnd.choice([GREEN, GREEN_D, GREEN_L]),
                             'transform="rotate(%d %.1f %.1f)"' % (rnd.uniform(-40, 40), xx, yy)))
    return "\n".join(s)


def layer_main_building():
    rnd = random.Random(7)
    b = []
    # Nhà A (giữa) và nhà B (phải)
    b.append(outlined([rect(430, -20, 340, 1000, WALL_A)], 3))
    b.append(rect(430, -20, 26, 1000, WALL_A_D))
    b.append(outlined([rect(770, -20, 330, 1000, WALL_B)], 3))
    b.append(rect(770, -20, 22, 1000, WALL_B_D))
    # mảng tường cũ (vệt ố nhẹ)
    for (x, y, w, h) in [(520, 120, 80, 40), (690, 560, 60, 90), (860, 260, 70, 50), (960, 640, 90, 60)]:
        b.append(ellipse(x, y, w, h, "#C9A86E", 'opacity="0.18"'))
    # tầng trên: cửa sổ
    b.append(window(475, 40, 110, 190))
    b.append(window(625, 40, 110, 190))
    b.append(window(820, 40, 100, 170))
    b.append(window(950, 40, 100, 170))
    # gờ tầng
    # ánh nắng xiên từ trái: tường sáng dần sang trái, tối dần sang phải; chân tường tối
    b.append(rect(430, -20, 670, 1000, "url(#gpvSun)"))
    for y in (270, 560):
        b.append(cast(420, y + 26, 690, 40, 0.28))
        b.append(panel(420, y, 680, 26, "#D9C5A0", 12, 4))
    # ban công nhà A + cửa ra ban công
    b.append(outlined([rect(500, 330, 210, 210, WOOD_D, 6)], 3))
    b.append(rect(512, 342, 88, 186, "#5E6D62", 3))
    b.append(rect(610, 342, 88, 186, "#5E6D62", 3))
    b.append(balcony(470, 420, 270, True, rnd))
    b.append(flag(525, 395, 120, 82))
    # ban công nhà B
    b.append(window(830, 320, 200, 170, WOOD_D, GLASS, True))
    b.append(balcony(800, 440, 260, True, rnd))
    # máy lạnh
    b.append(ac_unit(560, 640))
    # ống thoát nước
    b.append(outlined([rect(752, 0, 16, 780, "#B6A68A")], 2))
    # dây leo rủ từ mái nhà B + mép trái nhà A
    b.append(vines(rnd, 790, 1080, -10, 520, 9))
    b.append(vines(rnd, 440, 520, 200, 560, 3))
    # tán lá trên đỉnh phải
    for _ in range(14):
        b.append(blob(rnd.uniform(800, 1100), rnd.uniform(-40, 90), rnd.uniform(50, 80), rnd.uniform(36, 55), 9, rnd,
                      rnd.choice([GREEN, GREEN_D, GREEN_L])))
    for _ in range(18):
        b.append(flower(rnd.uniform(800, 1080), rnd.uniform(-10, 120), rnd.uniform(9, 13), rot=rnd.uniform(0, 60), **BANGLANG(rnd)))
    # mái hiên bê tông trên 2 tiệm
    b.append(panel(410, 760, 700, 40, "#CDBB98", 30, 4))
    b.append(cast(410, 806, 710, 60, 0.34))                                       # bóng mái hiên đổ xuống mặt tiền
    return "\n".join(b)


# ================================================================ shops

def tire_stack(x, y, n):
    s = []
    for k in range(n):
        yy = y - k * 34
        s.append(outlined([ellipse(x, yy, 62, 24, "#2E2B2B")], 3))
        s.append(ellipse(x, yy - 3, 30, 10, "#4A4545"))
    return "\n".join(s)


def layer_shops():
    rnd = random.Random(11)
    b = []
    # ---------- SỬA XE Chú Tư ----------
    b.append(outlined([rect(440, 805, 330, 470, "#7A6A5C")], 3))                 # khung tiệm
    b.append(recess(460, 950, 290, 325, "#5B4E45", 60))                         # lòng tiệm tối, sâu vào trong
    b.append(poly([(460, 1275), (750, 1275), ob(750, 1275, 70), ob(460, 1275, 70)], "#6E6058"))
    b.append(poly([(460, 950), (460, 1275), ob(460, 1275, 70), (460 + 70 * DX, 950)], "#7C6C60"))
    b.append(poly([(460, 1275), (750, 1275), (720, 1230), (490, 1230)], "#4A3F38", 'opacity="0.6"'))  # nền tiệm
    # cửa cuốn kéo lên một phần
    b.append(rect(460, 940, 290, 46, "#A8A49E"))
    for k in range(4):
        b.append(line(462, 950 + k * 10, 748, 950 + k * 10, "#8B8781", 3))
    # đồ nghề bên trong
    b.append(rect(480, 1010, 120, 14, WOOD_D))
    b.append(rect(480, 1080, 120, 14, WOOD_D))
    for k in range(5):
        b.append(rect(488 + k * 22, 990, 14, 20, rnd.choice(["#D9534A", "#E8B04A", "#5D8FBF", "#CFCFCF"]), 2))
        b.append(circle(495 + k * 22, 1068, 9, rnd.choice(["#B0B0B0", "#7D7D7D"])))
    b.append(outlined([rect(630, 1000, 100, 150, "#6F8A99", 4)], 3))          # tủ đồ
    b.append(rect(642, 1012, 76, 56, "#8FB1C2", 3))
    # biển hiệu trắng chữ đỏ
    b.append(cast(460, 955, 300, 36, 0.3))
    b.append(panel(460, 815, 290, 140, "#F6F1E6", 26, 10, 4))
    b.append(text("SỬA XE", 605, 875, 60, RED, "Bold"))
    b.append(text("Chú Tư", 605, 920, 40, "#3B2A28", "Bold"))
    b.append(text("THAY NHỚT · VÁ XE · BƠM HƠI", 605, 945, 17, "#3B2A28", "Medium", max_width=270))
    # chồng lốp trước tiệm
    b.append(tire_stack(420, 1260, 6))
    b.append(tire_stack(520, 1275, 3))

    # ---------- TẠP HOÁ Cô Ba ----------
    b.append(outlined([rect(790, 805, 320, 470, "#8C7A66")], 3))
    # biển vàng
    b.append(panel(800, 815, 300, 140, "#F2C14E", 26, 8, 4))
    b.append(text("TẠP HOÁ", 935, 875, 60, RED, "Bold"))
    b.append(text("Cô Ba", 935, 918, 40, RED_D, "Bold"))
    b.append(text("BÁNH KẸO · NƯỚC NGỌT · ĐỒ GIA DỤNG", 935, 945, 16, "#3B2A28", "Medium", max_width=250))
    # mái che xanh
    aw = [poly([(790, 960), (1110, 960), (1110, 1010), (790, 1010)], "#3F7DB5")]
    b.append(outlined(aw, 3))
    b.append(poly([(790, 1010), (1110, 1010), (1124, 1024), (804, 1024)], "#2B5A86"))           # mép dưới mái che
    for k in range(8):
        b.append(rect(790 + k * 40, 960, 20, 50, "#6CA0CF"))
    # kệ hàng nhiều màu
    b.append(recess(800, 1015, 310, 260, "#E9DCC3", 40))
    b.append(poly([(800, 1015), (800, 1275), ob(800, 1275, 60), (800 + 60 * DX, 1015)], "#F3EAD8"))
    b.append(poly([(800, 1275), (1110, 1275), ob(1110, 1275, 60), ob(800, 1275, 60)], "#CDBFA4"))
    colors = ["#E25B45", "#F2C14E", "#4E9ACF", "#6FBF73", "#F08AB0", "#F7F2E8", "#E9893A", "#8E6CC0"]
    for row in range(5):
        y = 1030 + row * 50
        b.append(rect(805, y + 38, 300, 8, WOOD_D))
        x = 810
        while x < 1100:
            w = rnd.uniform(14, 30)
            h = rnd.uniform(22, 38)
            b.append(rect(x, y + 38 - h, w, h, rnd.choice(colors), 2, 'stroke="%s" stroke-width="1.5"' % O))
            x += w + 3
    # quầy trước tiệm
    b.append(block(860, 1180, 200, 95, "#D9D2C6", 16, 6))
    for k in range(6):
        b.append(rect(872 + k * 30, 1195, 22, 30, rnd.choice(colors), 3))
    return "\n".join(b)


# ================================================================ tree

def layer_tree():
    rnd = random.Random(3)
    b = []
    # thân + cành
    trunk = "M30,1340 C40,1100 20,900 70,760 C100,680 140,620 210,560 L235,585 C175,640 140,700 118,780 C95,880 110,1100 100,1340 Z"
    b.append(outlined([path(trunk, "#7B5235")], 4))
    b.append(stroke("M80,760 C40,690 0,660 -20,640", "#6A4428", 16))
    b.append(stroke("M100,700 C170,640 250,560 330,520", "#6A4428", 14))
    # tán lá nhiều lớp: tối phía sau → sáng phía trước
    for layer, col in [(0, GREEN_DD), (1, GREEN_D), (2, GREEN), (3, GREEN_L)]:
        for _ in range(9):
            cx = rnd.uniform(-60, 380 - layer * 25)
            cy = rnd.uniform(160 + layer * 40, 930 - layer * 50)
            b.append(blob(cx, cy, rnd.uniform(70, 120), rnd.uniform(50, 80), 10, rnd, col,
                          'stroke="%s" stroke-width="3"' % GREEN_DD if layer == 0 else ""))
    # chùm bằng lăng tím
    for _ in range(70):
        cx = rnd.uniform(-30, 380)
        cy = rnd.uniform(170, 920)
        r = rnd.uniform(11, 18)
        b.append(flower(cx, cy, r, rot=rnd.uniform(0, 60), **BANGLANG(rnd)))
    return "\n".join(b)


# ================================================================================================
# PHASE 2 — phố dài 3 màn hình (3240), lớp parallax, đạo cụ tách riêng
# ================================================================================================

STREET = 3240      # phố Hiên Nhà (khu ban đầu)
# Phase 19 — các khu nối tiếp về bên phải: [x0, x1]
Z_ADMIN = (3240, 4500)
Z_MARKET = (4500, 5940)
Z_PARK = (5940, 7380)
Z_RIVER = (7380, 8820)
WW = Z_RIVER[1]    # bề rộng cả thế giới
SHADE = shade   # dùng được cả trong hàm có tham số tên 'shade'
CX = 1080          # phần giữa (Phase 0) bắt đầu từ đây
BLUE = "#3F7DB5"

PROPS = []         # (id, body, footY)
HOTSPOTS = []      # {id, name, rect, action?}
AI2D = True        # Phase 86: phố 2D dùng ảnh chibi AI (tools/art/street2d_pack.py) thay nhà / vỉa hè / đường vẽ vector
STREET2D = None    # nội dung street2d.json, nạp trong main()
# Phase 86 đợt 2: prop vẽ lại bằng AI (tools/art/street2d_props.py): id prop cũ → id trong props.json
AI_PROPS = {"pole_0": "pole", "pole_1": "pole", "pole_2": "pole", "pole_3": "pole", "street_sign": "street_sign", "bus_stop": "bus_stop",
            "river_sign": "river_sign", "bin": "bin", "zbench_0": "bench", "zbench_1": "bench", "bench_l": "bench", "bench_r": "bench",
            "parasol": "parasol", "table_blue": "table", "table_red": "table_long", "stool_a": "stool_red", "stool_b": "stool_red",
            "stool_blue_a": "stool_blue", "stool_blue_b": "stool_blue", "cat": "cat", "dog": "dog", "pot_alley": "plant_a", "pot_c1": "plant_b",
            "pot_c2": "plant_c", "bike_red": "scooter_red", "bike_fix": "scooter_red", "bike_blue": "scooter_blue", "bicycle": "bicycle"}


def shift(body, dx):
    return group(body if isinstance(body, str) else "\n".join(body), 'transform="translate(%d,0)"' % dx)


def seats_ai(lv, bb):
    """0.101.13: bàn ghế thêm cạnh quầy ghép từ ảnh chibi (bàn tròn, bàn dài, ghế xanh / đỏ, dù) đúng chỗ bản vector cũ."""
    from PIL import Image
    sdir = os.path.join(OUT, "..", "street2d")
    bw, bh = bb[2] - bb[0], bb[3] - bb[1]
    S = 2
    canvas = Image.new("RGBA", (bw * S, bh * S), (0, 0, 0, 0))
    items = [("table_round", 290, 1620, 130), ("stool_blue", 222, 1610, 66), ("stool_blue", 358, 1634, 66)]
    if lv >= 2:
        items = [("parasol", 290, 1604, 215)] + items + [("stool_red", 290, 1666, 66)]
    if lv >= 3:
        items += [("table_long", -85, 1670, 150), ("stool_red", -135, 1662, 66), ("stool_red", -35, 1682, 66)]
    order = sorted(items, key=lambda t: (t[0] != "parasol", t[2]))
    for k, x, y, w in order:
        src = Image.open(os.path.join(sdir, "prop_%s.png" % k)).convert("RGBA")
        h = round(w * src.height / src.width)
        src = src.resize((w * S, h * S), Image.LANCZOS)
        px, py = round((CX + x - w / 2 - bb[0]) * S), round((y - h - bb[1]) * S)
        canvas.paste(src, (px, py), src)
    f = "seats_%d.png" % lv
    canvas.save(os.path.join(sdir, f), optimize=True)
    return {"file": f, "w": bw, "h": bh}


BOXES = {}     # pid → các ô vật cản [x0, y0, x1, y1] (toạ độ phố, trước khi dời quầy) cho đồ có nhiều món rời
VARIANT = {}   # pid → (nhóm nâng cấp, mức): chỉ hiện khi quầy đang ở đúng mức đó (Phase 12)


def prop(pid, body, foot, dx=0, group=None, lv=None):
    body = body if isinstance(body, str) else "\n".join(body)
    body = '<g filter="url(#gpvDrop)">' + body + '</g>'            # 0.36: mỗi món đồ có bóng đổ mềm xuống đất
    PROPS.append((pid, shift(body, dx) if dx else body, foot))
    if group:
        VARIANT[pid] = (group, lv)


def hotspot(hid, name, x0, y0, x1, y1, action=None, stand=None):
    """stand: chỗ người chơi đứng khi tương tác (mặc định ngay dưới vùng chạm)."""
    h = {"id": hid, "name": name, "rect": [x0, y0, x1, y1],
         "stand": list(stand) if stand else [(x0 + x1) // 2, min(1770, max(1312, y1 + 36))]}
    if action:
        h["action"] = action
    HOTSPOTS.append(h)


# ---------------------------------------------------------------- hình dùng chung

def shutter_window(x, y, w, h, frame, shut):
    s = [window(x, y, w, h, frame, GLASS, True)]
    sw = w * 0.42
    for sx in (x - sw - 4, x + w + 4):
        s.append(outlined([rect(sx, y, sw, h, shut, 4)], 3))
        for k in range(int(h // 18)):
            s.append(line(sx + 5, y + 10 + k * 18, sx + sw - 5, y + 10 + k * 18, O, 2, 'opacity="0.25"'))
    return "\n".join(s)


def flower_box(x, y, w, rnd):
    s = [outlined([rect(x, y, w, 22, "#B9603A", 4)], 3)]
    for _ in range(int(w // 14)):
        s.append(circle(x + rnd.uniform(6, w - 6), y - rnd.uniform(0, 16), rnd.uniform(8, 12), rnd.choice([GREEN, GREEN_D, GREEN_L])))
    for _ in range(int(w // 30)):
        s.append(circle(x + rnd.uniform(8, w - 8), y - rnd.uniform(4, 18), 6, rnd.choice(["#F08AB0", "#F2C14E", "#FFFFFF", "#E25B45"])))
    return "\n".join(s)


def pot(x, y, rnd, s=1.0, col="#B9603A"):
    """Chậu cây, (x, y) là chân chậu."""
    b = [oshadow(x - 30 * s, y, 60 * s, 34 * s),
         outlined([poly([(x - 34 * s, y - 60 * s), (x + 34 * s, y - 60 * s), (x + 26 * s, y), (x - 26 * s, y)], col)], 3),
         outlined([ellipse(x, y - 60 * s, 34 * s, 11 * s, shade(col, 0.15))], 3), ellipse(x, y - 59 * s, 28 * s, 8 * s, "#5B3E2C")]
    for _ in range(8):
        b.append(circle(x + rnd.uniform(-38, 38) * s, y - 60 * s - rnd.uniform(0, 60) * s, rnd.uniform(14, 20) * s, rnd.choice([GREEN, GREEN_D, GREEN_L])))
    return "\n".join(b)


def stool(x, y, s=1.0, col="#D93A30"):
    """Ghế nhựa thấp nhìn chéo: mặt ngồi có mặt trên, bốn chân (hai chân sau lệch vào trong). (x, y) là giữa chân trước."""
    w, h, d, top = 62 * s, 12 * s, 40 * s, y - 52 * s
    x0 = x - w / 2
    hi = shade(col, 0.25)
    legs = []
    for (lx, ld) in [(x0 + 6 * s, d), (x0 + w - 10 * s, d), (x0 + 4 * s, 0), (x0 + w - 12 * s, 0)]:
        a, b = ob(lx, top, ld), ob(lx - 4 * s if lx < x else lx + 4 * s, y, ld)
        legs.append(poly([a, (a[0] + 9 * s, a[1]), (b[0] + 9 * s, b[1]), b], shade(col, -0.18) if ld else col))
    return "\n".join([oshadow(x0 - 4, y, w + 4, d), outlined(legs[:2], 2.5), outlined(legs[2:], 2.5), obox(x0, top, w, h, d, col, 3, hi),
                       poly([ob(x0 + 14 * s, top - h, d * 0.3), ob(x0 + w - 16 * s, top - h, d * 0.3), ob(x0 + w - 16 * s, top - h, d * 0.7), ob(x0 + 14 * s, top - h, d * 0.7)], shade(col, -0.12))])


def pole(dx):
    b = [outlined([poly([(108, 560), (142, 560), (150, 1720), (100, 1720)], "#A7A39B")], 3),
         poly([(108, 560), (118, 560), (112, 1720), (100, 1720)], "#8E8A82"),
         outlined([rect(135, 760, 50, 80, "#C9C6BE", 4)], 3),
         outlined([rect(96, 1000, 44, 70, "#C9C6BE", 4)], 3),
         outlined([rect(70, 600, 110, 18, "#7A766F", 3)], 3),
         outlined([rect(140, 668, 96, 12, "#7A766F", 4), path("M206,680 L262,680 L250,704 L218,704 Z", "#5E5A54")], 3),   # đèn đường
         ellipse(234, 706, 15, 6, "#FFF2B0"),
         poly([(134, 560), (142, 560), (150, 1720), (138, 1720)], "#7F7B74", 'opacity="0.55"'),
         oshadow(86, 1720, 70, 40, 0.3), obox(88, 1720, 74, 36, 40, "#BDB7AA")]
    return shift(b, dx)


# 0.33.1: cột điện cách đều hơn, tránh vạch qua đường, cụm đèn tín hiệu và miệng đường nhánh (3160–3340)
NO_POLES = True   # 0.101.31: bỏ hết cột điện và dây điện, sẽ vẽ lại liền mạch sau
POLES = [330, CX + 76, 2125, 3800]   # 0.37.2: cột cuối dời về trước UBND phường (trước đây chắn ngang mặt tiền UBND)


def wires():
    b = []
    xs = [-30] + [p + 125 for p in POLES]
    for i in range(len(xs) - 1):
        x0, x1 = xs[i], xs[i + 1]
        span = x1 - x0
        for k, (sag, dy) in enumerate([(70, 0), (60, 8), (90, 16), (50, 4), (110, 12), (80, 20)]):
            y = 602 + dy
            s = (sag + 30) * span / 1010 * 1.33
            b.append(stroke("M%d,%d C%.0f,%.0f %.0f,%.0f %d,%d" % (x0, y, x0 + span * 0.3, y + s, x0 + span * 0.7, y + s, x1, y), "#2D2A2A", 4))
    return "\n".join(b)


def motorbike(x, y, col, flip=1, seat="#3B2A28"):
    """Xe máy nhìn ngang; (x, y) là điểm giữa hai bánh trên mặt đất."""
    def P(*pts):
        return [(x + px * flip, y + py) for px, py in pts]
    s = [ellipse(x, y, 125, 12, "#000000", 'opacity="0.16"')]
    s.append(line(x - 20 * flip, y - 40, x - 40 * flip, y - 4, STEEL, 6))                       # chân chống
    s.append(outlined([circle(x - 80 * flip, y - 34, 34, "#2E2B2B"), circle(x + 82 * flip, y - 34, 34, "#2E2B2B")], 3))
    for wx in (-80, 82):
        s.append(circle(x + wx * flip, y - 34, 15, "#BDB8B0"))
        s.append(circle(x + wx * flip, y - 34, 5, STEEL))
    s.append(outlined([poly(P((-45, -62), (10, -62), (10, -36), (-45, -36)), "#8E8F90")], 3))      # máy
    body = poly(P((-122, -84), (-100, -100), (0, -94), (40, -70), (52, -124), (74, -122), (92, -44), (30, -40), (-12, -58), (-66, -50), (-116, -62)), col)
    s.append(outlined([body], 3))
    s.append(outlined([poly(P((-108, -112), (-10, -108), (4, -94), (-100, -96)), seat)], 3))        # yên
    s.append(poly(P((-104, -88), (-70, -90), (-70, -72), (-110, -70)), "#FFFFFF", 'opacity="0.25"'))
    s.append(line(x + 62 * flip, y - 122, x + 52 * flip, y - 158, STEEL, 7))                     # cổ lái
    s.append(line(x + 34 * flip, y - 160, x + 70 * flip, y - 156, STEEL, 7))
    s.append(outlined([circle(x + 36 * flip, y - 176, 9, "#C9CACA")], 2))                         # gương
    s.append(line(x + 40 * flip, y - 160, x + 37 * flip, y - 170, STEEL, 3))
    s.append(outlined([circle(x + 80 * flip, y - 112, 11, "#FFF2B0")], 2))                        # đèn
    s.append(outlined([rect(x - 130 * flip - (0 if flip > 0 else 14), y - 80, 14, 10, "#D9463B", 3)], 2))  # đèn hậu
    return "\n".join(s)


def bicycle(x, y, col):
    s = [ellipse(x, y, 110, 10, "#000000", 'opacity="0.14"')]
    for wx in (-70, 70):
        s.append(circle(x + wx, y - 44, 44, "none", 'stroke="%s" stroke-width="7"' % STEEL))
        s.append(circle(x + wx, y - 44, 37, "none", 'stroke="#BDB8B0" stroke-width="2"'))
        s.append(circle(x + wx, y - 44, 5, STEEL))
    fr = "M%d,%d L%d,%d L%d,%d L%d,%d Z M%d,%d L%d,%d" % (x - 70, y - 44, x - 30, y - 110, x + 40, y - 110, x - 5, y - 44, x + 40, y - 110, x + 70, y - 44)
    s.append(stroke(fr, col, 8))
    s.append(line(x - 30, y - 110, x - 36, y - 128, STEEL, 6))
    s.append(outlined([rect(x - 58, y - 138, 44, 12, "#3B2A28", 5)], 2))
    s.append(line(x + 40, y - 110, x + 34, y - 142, STEEL, 6))
    s.append(line(x + 20, y - 144, x + 50, y - 140, STEEL, 6))
    s.append(outlined([rect(x + 44, y - 132, 46, 34, WOOD_L, 4)], 3))        # giỏ
    for k in range(3):
        s.append(line(x + 54 + k * 12, y - 130, x + 54 + k * 12, y - 100, WOOD_D, 2))
    return "\n".join(s)


def parasol(x, y, c1="#E8756A", c2="#FFF3E0"):
    s = [ellipse(x, y, 46, 10, "#000000", 'opacity="0.16"'),
         outlined([rect(x - 26, y - 16, 52, 16, "#8E8A82", 5)], 3),
         outlined([rect(x - 6, y - 360, 12, 348, WOOD_D)], 3)]
    top, rim, half = y - 440, y - 330, 200
    s.append(outlined([path("M%d,%d Q%d,%d %d,%d Q%d,%d %d,%d Z" % (x - half, rim, x - half * 0.55, top, x, top - 14, x + half * 0.55, top, x + half, rim), c1)], 4))
    for k in (-1, 1):
        s.append(path("M%d,%d Q%d,%d %d,%d L%d,%d Z" % (x, top - 14, x + k * half * 0.3, top + 10, x + k * half * 0.5, rim, x + k * half * 0.16, rim), c2))
    sc = []
    for k in range(8):
        sc.append(circle(x - half + (k + 0.5) * half / 4, rim + 2, half / 8, c1 if k % 2 == 0 else c2))
    s.append(outlined(sc, 3))
    s.append(line(x - half, rim, x + half, rim, O, 4))
    s.append(outlined([circle(x, top - 18, 9, WOOD_D)], 3))
    return "\n".join(s)


def low_table(x, y, col=BLUE):
    """Bàn nhựa thấp nhìn chéo: mặt bàn có mặt trên, chân sau lệch vào trong, hai ly trên mặt bàn."""
    d = 56
    legs = [poly([ob(x - 40, y - 52, d), ob(x - 30, y - 52, d), ob(x - 34, y, d), ob(x - 44, y, d)], shade(col, -0.2)),
            poly([ob(x + 30, y - 52, d), ob(x + 40, y - 52, d), ob(x + 44, y, d), ob(x + 34, y, d)], shade(col, -0.2)),
            poly([(x - 40, y - 52), (x - 30, y - 52), (x - 34, y), (x - 44, y)], col), poly([(x + 30, y - 52), (x + 40, y - 52), (x + 44, y), (x + 34, y)], col)]
    c1, c2 = ob(x - 22, y - 66, d * 0.45), ob(x + 8, y - 66, d * 0.55)
    return "\n".join([oshadow(x - 54, y, 108, d), outlined(legs[:2], 2.5), outlined(legs[2:], 3), obox(x - 52, y - 52, 104, 16, d, col, 3),
                       outlined([rect(c1[0] - 7, c1[1] - 20, 14, 20, "#FFFFFF", 3), rect(c2[0] - 7, c2[1] - 22, 14, 22, "#C98A4B", 3)], 2),
                       ellipse(c1[0], c1[1] - 20, 7, 3, "#F4EEE4"), ellipse(c2[0], c2[1] - 22, 7, 3, "#7A4B2E")])


def bench(x, y, w=220):
    """0.37: ghế dài nhìn chéo — mặt ngồi dày, lưng ghế lùi vào trong, chân sau lệch theo chiều sâu."""
    d, x0 = 44, x - w / 2
    ox, oy = d * DX, d * DY
    back = [obox(x0 + ox, y - 132 + oy + 18, w, 18, 6, WOOD), obox(x0 + ox, y - 106 + oy + 18, w, 18, 6, WOOD),
            outlined([rect(x0 + 14 + ox, y - 132 + oy, 10, 132, STEEL), rect(x0 + w - 24 + ox, y - 132 + oy, 10, 132, STEEL)], 3)]
    return "\n".join([oshadow(x0 - 6, y, w, d, 0.28)] + back[2:] + back[:2] + [obox(x0 - 6, y - 52, w + 12, 16, d, WOOD_L, 3),
                      outlined([rect(x0 + 14, y - 52, 12, 52, STEEL), rect(x0 + w - 26, y - 52, 12, 52, STEEL)], 3)])


def bench_flat(x, y, w=220):
    s = [ellipse(x, y, w / 2, 9, "#000000", 'opacity="0.14"')]
    legs = [rect(x - w / 2 + 14, y - 62, 12, 62, STEEL), rect(x + w / 2 - 26, y - 62, 12, 62, STEEL)]
    back = [rect(x - w / 2, y - 132, w, 18, WOOD, 5), rect(x - w / 2, y - 106, w, 18, WOOD, 5),
            rect(x - w / 2 + 14, y - 132, 10, 76, STEEL), rect(x + w / 2 - 24, y - 132, 10, 76, STEEL)]
    seat = [rect(x - w / 2 - 6, y - 72, w + 12, 20, WOOD_L, 6)]
    s.append(outlined(legs + back + seat, 3))
    s.append(line(x - w / 2 + 6, y - 62, x + w / 2 - 6, y - 62, WOOD_D, 3))
    return "\n".join(s)


def dog(x, y):
    """Chó nhỏ lông vàng ngồi."""
    c, w = "#D99A5B", "#FFF6E6"
    s = [ellipse(x, y, 58, 10, "#000000", 'opacity="0.15"')]
    s.append(stroke("M%d,%d C%d,%d %d,%d %d,%d" % (x - 34, y - 20, x - 74, y - 24, x - 78, y - 62, x - 60, y - 76), O, 20))
    s.append(stroke("M%d,%d C%d,%d %d,%d %d,%d" % (x - 34, y - 20, x - 74, y - 24, x - 78, y - 62, x - 60, y - 76), c, 13))
    body = [ellipse(x - 4, y - 44, 42, 46, c), circle(x + 20, y - 108, 36, c),
            poly([(x - 8, y - 128), (x - 2, y - 168), (x + 20, y - 138)], c), poly([(x + 28, y - 138), (x + 50, y - 168), (x + 54, y - 124)], c),
            rect(x - 22, y - 16, 22, 16, w, 7), rect(x + 8, y - 16, 22, 16, w, 7)]
    s.append(outlined(body, 3))
    s += [ellipse(x + 6, y - 38, 22, 32, w), ellipse(x + 30, y - 94, 20, 15, w), ellipse(x + 38, y - 100, 6, 5, O),
          circle(x + 10, y - 114, 4.5, O), circle(x + 34, y - 116, 4.5, O),
          stroke("M%d,%d Q%d,%d %d,%d" % (x + 28, y - 90, x + 36, y - 82, x + 44, y - 90), O, 2.5),
          outlined([rect(x - 6, y - 76, 44, 9, "#D9463B", 4)], 2)]
    return "\n".join(s)


def cat(x, y):
    """Mèo cam nằm ngủ cuộn tròn."""
    c = "#F0A254"
    s = [ellipse(x, y, 56, 8, "#000000", 'opacity="0.14"')]
    s.append(outlined([ellipse(x, y - 22, 50, 24, c), circle(x + 36, y - 24, 19, c),
                       poly([(x + 22, y - 36), (x + 26, y - 56), (x + 38, y - 42)], c), poly([(x + 40, y - 42), (x + 52, y - 56), (x + 54, y - 34)], c)], 3))
    s.append(stroke("M%d,%d C%d,%d %d,%d %d,%d" % (x - 46, y - 18, x - 66, y - 4, x - 20, y + 2, x + 6, y - 6), O, 13))
    s.append(stroke("M%d,%d C%d,%d %d,%d %d,%d" % (x - 46, y - 18, x - 66, y - 4, x - 20, y + 2, x + 6, y - 6), c, 8))
    for k in range(3):
        s.append(stroke("M%d,%d q4,8 0,16" % (x - 20 + k * 16, y - 42), "#D67F32", 4))
    s.append(stroke("M%d,%d q4,4 8,0 M%d,%d q4,4 8,0" % (x + 28, y - 24, x + 40, y - 24), O, 2.5))
    return "\n".join(s)


def sign_post(x, y, h=420):
    return outlined([rect(x - 6, y - h, 12, h, "#8E8A82", 3)], 3) + "\n" + ellipse(x, y, 22, 6, "#000000", 'opacity="0.15"')



BACKDROP = {"far": [], "back": []}


def ai_backdrop():
    """Nhà nền chibi AI cho lớp xa / sau (street2d_backdrop.py): xếp nối tiếp, xen kẽ kiểu và chiều lật, cao thấp khác nhau, không đặt trùng hai nhà giống nhau liền nhau."""
    with open(os.path.join(HERE, "..", "..", "public", "art", "street2d", "backdrop.json"), encoding="utf-8") as f:
        meta = json.load(f)
    ids = sorted(meta)
    out = {}
    for name, LW, prefix, base, lo, hi, seed, gap in [("back", 1080 + int((WW - 1080) * 0.5), "bk_", 1340, 0.74, 0.98, 7, (-30, 40)),
                                                       ("far", 1080 + int((WW - 1080) * 0.25), "fr_", 1320, 0.52, 0.72, 19, (-10, 30))]:
        rnd = random.Random(seed)
        lst, x, last = [], -60, None
        order = []
        while x < LW + 60:
            if not order:
                order = ids[:]
                rnd.shuffle(order)
                if order[0] == last:
                    order.append(order.pop(0))
            k = order.pop(0)
            last = k
            m = meta[k]
            sc = rnd.uniform(lo, hi)
            w = round(m["w"] * sc)
            h = round(w * m["h"] / m["w"])
            lst.append({"file": prefix + k + ".png", "x": x, "y": base - h, "w": w, "h": h, "flip": rnd.random() < 0.5, "id": k})
            x += w + rnd.randint(*gap)
        out[name] = lst
    return out


# ---------------------------------------------------------------- lớp xa

def layer_far():
    """Dãy nhà rất xa (parallax 0.25), màu nhạt."""
    LW = 1080 + int((WW - 1080) * 0.25)
    if AI2D:   # nhà chibi AI (BACKDROP["far"]) vẽ bằng ảnh; không còn nhà vector
        return LW, ""
    rnd = random.Random(31)
    b = []
    x = -30
    cols = ["#CBD9E0", "#D9D5C8", "#C3D0D8", "#DCD2C3", "#CFDCD6"]
    while x < LW + 30:
        w = rnd.uniform(90, 190)
        h = rnd.uniform(260, 640)
        c = rnd.choice(cols)
        b.append(rect(x, 1320 - h, w, h, c))
        if rnd.random() < 0.35:
            b.append(poly([(x - 6, 1320 - h), (x + w / 2, 1320 - h - 50), (x + w + 6, 1320 - h)], "#D7B5A4"))
        elif rnd.random() < 0.4:
            b.append(rect(x + w * 0.3, 1320 - h - 34, 30, 34, "#B9C6CD", 4))
            b.append(line(x + w * 0.7, 1320 - h, x + w * 0.7, 1320 - h - 70, "#AEBBC2", 3))
        for r in range(int(h // 70)):
            for k in range(int(w // 40)):
                b.append(rect(x + 14 + k * 40, 1320 - h + 24 + r * 70, 16, 26, "#FFFFFF", 2, 'opacity="0.55"'))
        x += w + rnd.uniform(-10, 24)
    for _ in range(26 * LW // 1620):
        b.append(blob(rnd.uniform(-20, LW + 20), rnd.uniform(1200, 1320), rnd.uniform(60, 110), rnd.uniform(40, 60), 9, rnd, rnd.choice(["#A9C9A2", "#B8D3AC"])))
    b.append(rect(-40, 0, LW + 80, 1330, "#EEF4F6", 'opacity="0.30"'))   # 0.36: hơi sương làm nhà xa lùi ra sau
    return LW, "\n".join(b)


def layer_back():
    """Nhà phía sau (parallax 0.5). Nhà hồng của Phase 0 nằm đúng vị trí cũ khi camera ở giữa."""
    LW = 1080 + int((WW - 1080) * 0.5)
    if AI2D:   # nhà chibi AI (BACKDROP["back"]); chỉ vẽ lại biển trường / điện lực lên đúng căn gần vị trí đó
        b = []
        for target, lines_, bg in [(1080 + (6660 - 1080) * 0.5, [("TRƯỜNG TIỂU HỌC", 26), ("HIÊN NHÀ", 30)], "#2F65A7"),
                                   (1080 + (8100 - 1080) * 0.5, [("ĐIỆN LỰC", 30), ("HIÊN NHÀ", 24)], "#C8362E")]:
            sp = min(BACKDROP["back"], key=lambda q: abs(q["x"] + q["w"] / 2 - target))
            b.append(sign_board(sp["x"] + sp["w"] * 0.12, sp["y"] + sp["h"] * 0.12, sp["w"] * 0.76, 92, bg, lines_, "#FFF8EC"))
        return LW, "\n".join(b)
    rnd = random.Random(41)
    b = []
    houses = [(20, 270, 520, "#DCCBA4", "#B5583F"), (330, 310, 400, "#C9D9C4", None), (1090, 280, 500, "#E5D2A9", "#B5583F"),
              (1410, 330, 360, "#C9D0DE", None), (1780, 320, 470, "#E8C5B1", "#A9573F")]
    r2 = random.Random(43)                                   # Phase 19: nhà sau cho các khu mới
    x = 2150
    while x < LW - 200:
        w = r2.choice([260, 280, 300, 320, 340])
        houses.append((x, w, r2.choice([360, 420, 470, 520, 560]), r2.choice(["#DCCBA4", "#C9D9C4", "#E5D2A9", "#C9D0DE", "#E8C5B1", "#D8C3D0"]),
                       r2.choice(["#B5583F", "#A9573F", None, None])))
        x += w + r2.choice([30, 60, 110])
    # Phase 36: trường tiểu học (sau công viên) và điện lực (sau bờ sông) — nhà phía sau có biển
    signs = {}
    for target, lines_, bg in [(1080 + (6660 - 1080) * 0.5, [("TRƯỜNG TIỂU HỌC", 26), ("HIÊN NHÀ", 30)], "#2F65A7"),
                               (1080 + (8100 - 1080) * 0.5, [("ĐIỆN LỰC", 30), ("HIÊN NHÀ", 24)], "#C8362E")]:
        k = min(range(len(houses)), key=lambda i: abs(houses[i][0] + houses[i][1] / 2 - target))
        signs[k] = (lines_, bg)
    for idx, (x, w, top, wall, roof) in enumerate(houses):
        fr = "#9C8A6E"
        b.append(outlined([rect(x, top, w, 1340 - top, wall)], 3))
        if roof:
            b.append(outlined([poly([(x - 20, top + 16), (x + w * 0.5, top - 100), (x + w + 20, top + 16)], roof)], 3))
        else:
            b.append(outlined([rect(x - 10, top - 14, w + 20, 26, "#B9B2A2", 4)], 3))
            b.append(outlined([rect(x + w * 0.6, top - 84, 70, 60, "#9FB3BF", 8)], 3))        # bồn nước
            b.append(line(x + w * 0.6 + 10, top - 24, x + w * 0.6 + 10, top - 12, STEEL, 4))
            b.append(line(x + w * 0.6 + 60, top - 24, x + w * 0.6 + 60, top - 12, STEEL, 4))
        n = max(2, int(w // 130))
        for i in range(int((1340 - top - 80) // 200)):
            for j in range(n):
                b.append(window(x + 30 + j * (w - 60 - 80) / max(1, n - 1), top + 70 + i * 200, 80, 120, fr, "#B8D6DE", True))
        if idx in signs:
            ln, bg = signs[idx]
            b.append(sign_board(x + 14, top + 14, w - 28, 92, bg, ln, "#FFF8EC"))
    b.append(shift(layer_back_buildings(), 540))
    for _ in range(18 * LW // 2160):
        b.append(blob(rnd.uniform(-20, LW + 20), rnd.uniform(1180, 1330), rnd.uniform(70, 120), rnd.uniform(50, 70), 9, rnd, rnd.choice([GREEN_D, GREEN, "#7FB06A"])))
    return LW, "\n".join(b)


# ---------------------------------------------------------------- mặt phố: nhà trái / phải

def house_shell(x, w, wall, shade, top=-20, ledges=(270, 560)):
    b = [outlined([rect(x, top, w, 1290 - top, wall)], 3), rect(x, top, 22, 1290 - top, shade)]
    for y in ledges:
        if y > top:
            b.append(cast(x - 10, y + 26, w + 24, 38, 0.26))
            b.append(panel(x - 10, y, w + 20, 26, shade, 12, 4))
    b.append(rect(x, top, w, 1290 - top, "url(#gpvSun)"))
    if top > 0:   # 0.37.2: thấy mặt trên của bờ mái (lùi vào trong phố)
        b.append(outlined([poly([(x, top), (x + w, top), ob(x + w, top, 46), ob(x, top, 46)], SHADE(wall, 0.18))], 3))
    b.append(outlined([rect(x, 1246, w, 24, SHADE(wall, -0.28))], 3, depth=False))            # bệ chân tường
    b.append(poly([(x, 1246), (x + w, 1246), (x + w + 8, 1240), (x + 8, 1240)], SHADE(wall, -0.05)))
    return b


def left_houses():
    rnd = random.Random(51)
    b = []
    # ---------- Nhà của bạn: mái ngói đỏ, tường xanh bạc hà ----------
    x, w, top = 30, 370, 400
    b += house_shell(x, w, "#BFD8C9", "#A5C4B3", top, ledges=(700,))
    b.append(outlined([poly([(x - 34, top + 14), (x + 40, top - 120), (x + w - 40, top - 120), (x + w + 34, top + 14)], "#C9674E")], 4))
    for k in range(1, 5):
        t = k / 5.0
        b.append(line(x + 40 - 74 * t + 8, top - 120 + 134 * t, x + w - 40 + 74 * t - 8, top - 120 + 134 * t, "#A84F3A", 4))
    for k in range(9):
        xx = x + 30 + k * (w - 60) / 8
        b.append(line(xx, top - 116, xx + (k - 4) * 9, top + 8, "#A84F3A", 2, 'opacity="0.6"'))
    b.append(shutter_window(x + 60, 480, 70, 150, "#F6F1E6", "#5E8F6B"))
    b.append(shutter_window(x + 240, 480, 70, 150, "#F6F1E6", "#5E8F6B"))
    b.append(flower_box(x + 50, 636, 90, rnd))
    b.append(flower_box(x + 230, 636, 90, rnd))
    # cửa gỗ + mái hiên nhỏ + bậc thềm
    b.append(outlined([rect(x + 55, 1262, 190, 24, "#CFC6B4", 4)], 3))
    b.append(outlined([path("M%d,1270 L%d,930 Q%d,880 %d,930 L%d,1270 Z" % (x + 70, x + 70, x + 150, x + 230, x + 230), WOOD)], 4))
    b.append(line(x + 150, 905, x + 150, 1268, WOOD_D, 4))
    for (px, py) in [(x + 84, 960), (x + 162, 960), (x + 84, 1110), (x + 162, 1110)]:
        b.append(rect(px, py, 54, 120, "none", 6, 'stroke="%s" stroke-width="4"' % WOOD_D))
    b.append(circle(x + 138, 1100, 7, "#F2C14E", 'stroke="%s" stroke-width="2"' % O))
    b.append(outlined([poly([(x + 40, 880), (x + 260, 880), (x + 280, 912), (x + 20, 912)], "#C9674E")], 3))
    b.append(outlined([rect(x + 262, 800, 60, 40, "#2F65A7", 6)], 3))
    b.append(text("12", x + 292, 830, 28, "#FFFFFF", "Bold"))
    b.append(window(x + 262, 960, 86, 150, "#F6F1E6", GLASS, True))
    b.append(flower_box(x + 254, 1116, 102, rnd))
    b.append(outlined([rect(x + 20, 1040, 38, 56, "#D9463B", 6)], 3))                      # hộp thư
    b.append(line(x + 28, 1058, x + 50, 1058, "#7A1F1A", 4))
    hotspot("home", "Nhà của bạn", x + 40, 880, x + 250, 1290)

    # ---------- Hẻm 12 (khe giữa hai nhà) ----------
    b.append(stroke("M400,700 Q460,730 520,700", STEEL, 3))
    for k, c in enumerate(["#F2D27A", "#7CA4C9", "#E67D6B", "#FFFFFF"]):
        b.append(outlined([rect(412 + k * 26, 708 + (6 if k in (1, 2) else 0), 20, 44, c, 3)], 2))

    # ---------- Nhà xanh: cửa sắt xếp + Bảng tin khu phố ----------
    x, w = 520, 440
    b += house_shell(x, w, "#B9D3DD", "#9DBCC8")
    b.append(shutter_window(x + 70, 50, 80, 170, "#F6F1E6", "#5E8F6B"))
    b.append(shutter_window(x + 290, 50, 80, 170, "#F6F1E6", "#5E8F6B"))
    b.append(outlined([rect(x + 110, 330, 220, 210, WOOD_D, 6)], 3))
    b.append(rect(x + 122, 342, 92, 186, "#5E6D62", 3))
    b.append(rect(x + 226, 342, 92, 186, "#5E6D62", 3))
    b.append(balcony(x + 50, 420, 340, True, rnd))
    b.append(stroke("M%d,455 Q%d,480 %d,455" % (x + 60, x + 220, x + 380), STEEL, 3))
    for k, c in enumerate(["#FFFFFF", "#F08AB0", "#7CA4C9", "#F2D27A", "#9BC48A"]):
        b.append(outlined([rect(x + 120 + k * 44, 468, 30, 50 + (k % 2) * 10, c, 4)], 2))
    b.append(ac_unit(x + 60, 630))
    b.append(vines(rnd, x + 300, x + 430, -10, 500, 5))
    b.append(outlined([rect(x - 15, 760, w + 30, 40, "#AFC6CE", 4)], 3))
    b.append(rect(x - 15, 795, w + 30, 10, "#000000", 'opacity="0.12"'))
    b.append(rect(x + 22, 805, w - 22, 470, "#A9C5CF"))
    b.append(outlined([rect(x + 40, 850, 110, 54, "#2F65A7", 6)], 3))
    b.append(text("HẺM 12", x + 95, 886, 24, "#FFFFFF", "Bold"))
    # cửa sắt xếp mở một nửa
    gx = x + 200
    b.append(outlined([rect(gx, 880, 220, 395, "#4F4A45")], 3))
    b.append(rect(gx + 20, 1120, 60, 155, "#6B625A"))                                         # đồ đạc trong nhà
    b.append(outlined([rect(gx + 110, 880, 110, 395, "#8A9AA0")], 3))
    for k in range(7):
        b.append(line(gx + 118 + k * 16, 884, gx + 118 + k * 16, 1272, "#5F6E74", 3))
    for k in range(6):
        b.append(stroke("M%d,%d l96,60 M%d,%d l96,-60" % (gx + 116, 900 + k * 62, gx + 116, 960 + k * 62), "#5F6E74", 2))
    # bảng tin
    bx = x + 40
    b.append(outlined([rect(bx, 950, 150, 215, WOOD, 8)], 4))
    b.append(rect(bx + 10, 990, 130, 165, "#DDBE8E", 4))
    b.append(text("BẢNG TIN", bx + 75, 980, 20, "#FFF8EC", "Bold"))
    for (px, py, pw, ph, c, r) in [(14, 1000, 54, 66, "#FFFDF4", -4), (76, 996, 56, 50, "#F7E08A", 5), (18, 1076, 50, 66, "#BFE0F2", 3), (76, 1056, 58, 86, "#FFFDF4", -3)]:
        b.append(group([rect(bx + px, py, pw, ph, c, 2, 'stroke="%s" stroke-width="1.5"' % O),
                        line(bx + px + 8, py + 16, bx + px + pw - 8, py + 16, "#9A8F80", 3), line(bx + px + 8, py + 28, bx + px + pw - 14, py + 28, "#9A8F80", 3),
                        circle(bx + px + pw / 2, py + 5, 4.5, "#D9463B")], 'transform="rotate(%d %d %d)"' % (r, bx + px + pw / 2, py + ph / 2)))
    hotspot("board", "Bảng tin khu phố", bx - 10, 940, bx + 160, 1180, "quests")
    return "\n".join(b)


def right_houses():
    rnd = random.Random(61)
    b = []
    # ---------- Nhà mái tôn ----------
    x, w, top = 2240, 410, 220
    b += house_shell(x, w, "#E9B7A0", "#D49C84", top, ledges=(520,))
    b.append(outlined([poly([(x - 20, top + 14), (x + 14, top - 76), (x + w - 14, top - 76), (x + w + 20, top + 14)], "#8AA1AE")], 4))
    for k in range(1, 16):
        xx = x + k * w / 16
        b.append(line(xx, top - 72, xx + (k - 8) * 2.4, top + 10, "#6F8792", 3))
    for j in range(2):
        b.append(window(x + 60 + j * 190, 300, 110, 170, "#F6F1E6", GLASS, True))
        for k in range(4):
            b.append(line(x + 70 + j * 190 + k * 30, 306, x + 70 + j * 190 + k * 30, 464, STEEL, 2))
        b.append(window(x + 70 + j * 190, 580, 90, 130, "#F6F1E6", GLASS, True))
    b.append(flower_box(x + 50, 476, 130, rnd))
    b.append(outlined([rect(x - 15, 760, w + 30, 40, "#D9A68E", 4)], 3))
    b.append(rect(x - 15, 795, w + 30, 10, "#000000", 'opacity="0.12"'))
    # Phase 36: tầng trệt là phòng giao dịch ngân hàng (tên hư cấu, không dùng biểu tượng thật)
    b.append(rect(x + 22, 805, w - 22, 470, "#E8E4DA"))
    b.append(sign_board(x + 70, 812, w - 90, 64, "#1F6F5C", [("NGÂN HÀNG HIÊN NHÀ", 28), ("PHÒNG GIAO DỊCH", 15)], "#FFF8EC"))   # lệch phải, tránh cột điện
    b.append(recess(x + 60, 900, 200, 375, "#5B6B6E", 24))
    for k in range(2):                                                                        # cửa kính hai cánh
        b.append(outlined([rect(x + 66 + k * 96, 906, 92, 369, "#9CC3CF")], 3))
        b.append(rect(x + 76 + k * 96, 920, 72, 220, "#C9E2EA", 4, 'opacity="0.7"'))
        b.append(line(x + 150 + k * 96 - 64 * k, 1060, x + 150 + k * 96 - 64 * k, 1120, "#8E8A82", 5))
    b.append(text("GIỜ GIAO DỊCH", x + 330, 940, 14, "#3B2A28", "Bold", max_width=110))
    b.append(text("T2–T6 8:00–16:30", x + 330, 962, 13, "#3B2A28", "Medium", max_width=110))
    b.append(text("T7 8:00–11:30", x + 330, 982, 13, "#3B2A28", "Medium", max_width=110))
    b.append(obox(x + 290, 1275, 80, 210, 26, "#C9CED3", 3))                                 # cây ATM (giản lược)
    b.append(rect(x + 302, 1092, 56, 40, "#2F3A37", 4))
    b.append(rect(x + 306, 1096, 48, 32, "#7FC2B0", 3))
    b.append(rect(x + 306, 1150, 48, 6, "#2F3A37", 2))
    b.append(obox(x + 50, 1288, 320, 20, 22, "#CFC6B4", 3))

    # ---------- Nhà kem: mặt bằng cho thuê ----------
    x, w = 2760, 400
    b += house_shell(x, w, "#EFE3C8", "#DCCBA6")
    b.append(window(x + 50, 40, 110, 190))
    b.append(window(x + 240, 40, 110, 190))
    b.append(window(x + 100, 320, 200, 170, WOOD_D, GLASS, True))
    b.append(balcony(x + 40, 440, 320, True, rnd))
    b.append(ac_unit(x + 190, 630))
    b.append(vines(rnd, x + 20, x + 120, 290, 740, 3))
    b.append(outlined([rect(x - 15, 760, w + 30, 40, "#CDBB98", 4)], 3))
    b.append(rect(x - 15, 795, w + 30, 10, "#000000", 'opacity="0.12"'))
    b.append(rect(x + 22, 805, w - 22, 470, "#E4D6B6"))
    b.append(outlined([rect(x + 50, 860, 300, 415, "#BDB9B1")], 3))
    for k in range(28):
        b.append(line(x + 54, 874 + k * 14, x + 346, 874 + k * 14, "#9E9A92", 3))
    b.append(outlined([rect(x + 90, 950, 220, 120, "#F6F1E6", 8)], 4))
    b.append(text("MẶT BẰNG", x + 200, 992, 26, "#3B2A28", "Bold"))
    b.append(text("CHO THUÊ", x + 200, 1044, 44, RED, "Bold", max_width=196))
    hotspot("forrent", "Mặt bằng cho thuê — mở rộng quán sau này", x + 50, 860, x + 350, 1280)
    return "\n".join(b)


def small_tree(tx, rnd):
    b = [outlined([poly([(tx - 20, 1345), (tx + 22, 1345), (tx + 12, 880), (tx - 8, 880)], "#7B5235")], 4),
         stroke("M%d,1000 C%d,940 %d,900 %d,860" % (tx, tx - 30, tx - 70, tx - 90), "#6A4428", 12),
         stroke("M%d,960 C%d,900 %d,880 %d,830" % (tx + 4, tx + 40, tx + 70, tx + 80), "#6A4428", 11)]
    for layer, col in [(0, GREEN_DD), (1, GREEN_D), (2, GREEN), (3, GREEN_L)]:
        for _ in range(6):
            b.append(blob(tx + rnd.uniform(-150, 150 - layer * 10), rnd.uniform(560 + layer * 30, 900 - layer * 30), rnd.uniform(60, 95), rnd.uniform(44, 64), 10, rnd, col,
                          'stroke="%s" stroke-width="3"' % GREEN_DD if layer == 0 else ""))
    for _ in range(30):
        b.append(flower(tx + rnd.uniform(-170, 170), rnd.uniform(560, 900), rnd.uniform(10, 16), rot=rnd.uniform(0, 60), **BANGLANG(rnd)))
    return "\n".join(b)


# ---------------------------------------------------------------- mặt phố: nền

def sidewalk(a=0, c=None):
    """Vỉa hè trong khoảng x [a, c] (mặc định cả thế giới) — hoạ tiết neo theo toạ độ chung nên các khúc ghép khít."""
    c = WW if c is None else c
    b = [rect(a, 1270, c - a, 540, "#D8C6A5")]
    rows, y = [], 1290.0
    while y < 1780:
        rows.append(y)
        y += 34 + (y - 1290) * 0.07
    for y in rows:
        b.append(line(a, y, c, y, "#BFAA86", 3))
    slant = (1780 - 1270) / -DY * DX
    for k in range(-12, WW // 92 + 14):
        x0 = k * 92 + CX % 92
        if x0 + slant >= a - 4 and x0 <= c + 4:
            b.append(line(x0, 1780, x0 + slant, 1270, "#BFAA86", 3))
    for y in rows:
        b.append(line(a, y + 4, c, y + 4, "#E9DCC2", 2))                                     # cạnh viên gạch bắt nắng
        b.append(line(a, y - 3, c, y - 3, "#B09A76", 2))                                     # 0.37: mép dưới viên gạch đổ tối → gạch có độ dày
    b.append(rect(a, 1270, c - a, 70, "url(#gpvBase)"))                                       # chân tường tối dần
    # bó vỉa: mặt trên sáng, mặt đứng tối, rãnh nước dưới chân
    b.append(outlined([rect(a - 10, 1778, c - a + 20, 20, "#D6CDBB")], 3, depth=False))
    b.append(outlined([rect(a - 10, 1798, c - a + 20, 28, "#8F8576")], 3, depth=False))
    for k in range(WW // 84 + 2):
        xx = k * 84 + CX % 84
        if a - 4 <= xx <= c + 4:
            b.append(line(xx, 1780, xx - 4, 1796, "#B4AA98", 3))
            b.append(line(xx - 4, 1800, xx - 4, 1824, "#6E6557", 3))
    return "\n".join(b)


def road(a=0, c=None):
    c = WW if c is None else c
    b = [rect(a, 1820, c - a, H - 1820, "url(#road)"), rect(a, 1826, c - a, 30, "url(#gpvGutter)")]
    def keep(x0, x1):
        return x1 >= a - 4 and x0 <= c + 4
    for k in range(7):                                                                        # vạch qua đường (giữa)
        y = 1880 + k * 62
        if keep(CX + 560, CX + 990):
            b.append(poly([(CX + 560 + k * 10, y), (CX + 900 + k * 10, y - 40), (CX + 920 + k * 10, y - 8), (CX + 580 + k * 10, y + 32)], "#F1F0EC", 'opacity="0.92"'))
    for k in range(4):
        if keep(CX + 40, CX + 600):
            b.append(rect(CX + 40 + k * 150, 1900 + k * 8, 90, 14, "#F1F0EC", 4, 'opacity="0.85"'))
    for x in list(range(60, 1000, 300)) + list(range(2280, WW, 300)):
        if keep(x, x + 130):
            b.append(rect(x, 2070, 130, 16, "#F1F0EC", 4, 'opacity="0.8"'))
    if keep(460, 580):
        b.append(ellipse(520, 1930, 60, 20, "#5F6168"))
        b.append(ellipse(520, 1930, 60, 20, "none", 'stroke="#4E5056" stroke-width="4"'))
    if keep(2640, 2760):
        b.append(ellipse(2700, 1960, 60, 20, "#5F6168"))
    for x in (300, 1500, 2500, 3100):                                                          # miệng cống ở bó vỉa
        if keep(x, x + 110):
            b.append(outlined([rect(x, 1822, 110, 18, "#4A4B50", 4)], 2))
    return "\n".join(b)


# ================================================================ Phase 33 — ngã ba có đèn giao thông
# Đường nhánh chạy vào giữa "Mặt bằng cho thuê" và UBND phường (đúng ranh hai khu). Toạ độ khớp src/world/Signals.ts.
JUNCTION = (3160, 3340)


def side_street():
    """Đường nhánh nhìn từ phố chính: mặt nhựa cắt qua vỉa hè rồi hút vào giữa hai dãy nhà; vạch dừng, vạch qua đường."""
    a, c = JUNCTION
    b = [poly([(a + 22, 1150), (c - 22, 1150), (c - 14, 1300), (c, 1826), (a, 1826), (a + 14, 1300)], "#7B7D85"),
         poly([(a + 22, 1150), (c - 22, 1150), (c - 14, 1300), (a + 14, 1300)], "#000000", 'opacity="0.22"'),
         rect(a + 22, 1090, c - a - 44, 62, "#6A6C74"), rect(a + 22, 1090, c - a - 44, 62, "#000000", 0, 'opacity="0.32"'),
         # bó vỉa hai bên
         poly([(a + 2, 1300), (a + 14, 1300), (a, 1826), (a - 14, 1826)], "#BDB3A2", 'stroke="%s" stroke-width="3" stroke-linejoin="round"' % O),
         poly([(c - 14, 1300), (c - 2, 1300), (c + 14, 1826), (c, 1826)], "#BDB3A2", 'stroke="%s" stroke-width="3" stroke-linejoin="round"' % O)]
    for k in range(5):                                                   # vạch cho người đi bộ băng qua đường nhánh
        y = 1470 + k * 46
        b.append(rect(a + 20, y, c - a - 40, 24, "#F1F0EC", 4, 'opacity="0.9"'))
    b.append(rect(a + 16, 1760, (c - a) // 2 - 22, 12, "#F1F0EC", 3, 'opacity="0.9"'))      # vạch dừng của đường nhánh (làn đi ra)
    b.append(line((a + c) // 2, 1320, (a + c) // 2, 1450, "#F2C14E", 5))
    # vạch dừng trên phố chính: làn gần (xe chạy sang phải) dừng trước ngã ba, làn xa dừng phía bên kia
    b.append(rect(a - 64, 1846, 14, 214, "#F1F0EC", 3, 'opacity="0.9"'))
    b.append(rect(c + 50, 2080, 14, 250, "#F1F0EC", 3, 'opacity="0.9"'))
    return "\n".join(b)


# ================================================================ Phase 19 — các khu mới

def sign_board(x, y, w, h, bg, lines, fg="#FFE9A8", r=8):
    """Biển hiệu chữ nhật: lines = [(chữ, cỡ)]."""
    b = [cast(x, y + h + 6, w + 10, 26, 0.22), panel(x, y, w, h, bg, 14, r, 4)]
    n = len(lines)
    yy = y + h / 2 - sum(sz for _, sz in lines) * 0.62 + lines[0][1] * 0.95
    for t, sz in lines:
        b.append(text(t, x + w / 2, yy, sz, fg, "Bold", max_width=w - 24))
        yy += sz * 1.22
    return "\n".join(b)


def lamp_post(x, base=1330):
    return "\n".join([oshadow(x - 22, base, 40, 26, 0.3), obox(x - 20, base, 36, 18, 22, "#4A5560"),outlined([rect(x - 7, base - 420, 14, 420, "#4A5560", 4), rect(x - 16, base - 16, 32, 16, "#4A5560", 4)], 3),
                      outlined([path("M%d,%d q26,-46 52,0 Z" % (x - 26, base - 420), "#FFF2B0")], 3),
                      outlined([rect(x - 30, base - 424, 60, 10, "#4A5560", 4)], 3)])


def awning(x, y, w, c1, c2, n=6, drop=58):
    b = []
    sw = w / n
    for k in range(n):
        b.append(poly([(x + k * sw + 8, y), (x + (k + 1) * sw + 8, y), (x + (k + 1) * sw - 12, y + drop), (x + k * sw - 12, y + drop)], c1 if k % 2 == 0 else c2))
    out = [cast(x - 10, y + drop + 14, w + 10, 70, 0.28), outlined([poly([(x + 8, y), (x + w + 8, y), (x + w - 12, y + drop), (x - 12, y + drop)], c1)], 3)] + b
    out.append(poly([(x + 8, y), (x + w + 8, y), (x + w - 12, y + drop), (x - 12, y + drop)], "url(#gpvVol)"))
    out.append(outlined([poly([(x + w + 8, y), (x + w + 30, y - 10), (x + w + 10, y + drop - 8), (x + w - 12, y + drop)], shade(c1, -0.35))], 2))   # 0.37.2: đầu mái thấy độ dày
    for k in range(n):
        out.append(outlined([circle(x - 12 + (k + 0.5) * sw, y + drop + 2, sw * 0.26, c1 if k % 2 == 0 else c2)], 2))
    return "\n".join(out)


def zone_admin():
    """Khu hành chính: UBND phường, trạm y tế, công an phường (vẽ giản lược, không dùng huy hiệu thật)."""
    rnd = random.Random(191)
    X0 = Z_ADMIN[0]
    b = []
    # ---------- UBND phường ----------
    x, w, top = X0 + 70, 540, 330
    b += house_shell(x, w, "#F3DE9C", "#DEC57C", top, ledges=(610,))
    b.append(outlined([poly([(x - 30, top + 12), (x + 60, top - 110), (x + w - 60, top - 110), (x + w + 30, top + 12)], "#C2573F")], 4))
    for k in range(1, 4):
        t = k / 4.0
        b.append(line(x + 60 - 90 * t + 8, top - 110 + 122 * t, x + w - 60 + 90 * t - 8, top - 110 + 122 * t, "#A2452F", 4))
    b.append(line(x + w / 2, top - 110, x + w / 2, top - 300, "#8E8A82", 8))                          # cột cờ
    b.append(flag(x + w / 2 + 4, top - 296, 120, 78))
    for j in range(4):
        b.append(window(x + 44 + j * 122, top + 70, 86, 150, "#F6F1E6", GLASS, True))
    b.append(sign_board(x + 40, 650, w - 80, 120, "#B5302A", [("UỶ BAN NHÂN DÂN", 40), ("PHƯỜNG HIÊN NHÀ", 34)]))
    b.append(rect(x + 22, 805, w - 22, 470, "#EDD68F"))
    for cx in (x + 60, x + 190, x + w - 220, x + w - 90):                                             # cột hiên (0.37.2: khối vuông)
        b.append(obox(cx, 1275, 30, 470, 18, "#FBF3D6", 3))
    b.append(outlined([path("M%d,1275 L%d,930 Q%d,860 %d,930 L%d,1275 Z" % (x + 220, x + 220, x + w / 2, x + w - 220, x + w - 220), "#7A4E2E")], 4))
    b.append(line(x + w / 2, 900, x + w / 2, 1272, "#5C3A20", 5))
    for px in (x + 236, x + w / 2 + 12):
        b.append(rect(px, 960, 22 + (w - 440 - 60) / 2, 130, "#9CC3CF", 4, 'stroke="%s" stroke-width="3"' % O))
    b.append(window(x + 96, 900, 86, 170, "#F6F1E6", GLASS, True))
    b.append(window(x + w - 182, 900, 86, 170, "#F6F1E6", GLASS, True))
    b.append(obox(x + 150, 1288, w - 300, 26, 24, "#CFC6B4", 3))                                   # bậc thềm (0.37.2: có mặt trên)
    b.append(outlined([rect(x + 96, 1110, 86, 110, "#FFFDF4", 4)], 3))                                 # bảng niêm yết
    for k in range(4):
        b.append(line(x + 106, 1134 + k * 22, x + 172, 1134 + k * 22, "#9A8F80", 3))
    b.append(text("GIỜ LÀM VIỆC", x + w - 139, 1136, 15, "#3B2A28", "Bold", max_width=80))
    b.append(text("7:30 – 17:00", x + w - 139, 1160, 15, "#3B2A28", "Bold", max_width=80))
    hotspot("ubnd", "UBND phường — làm giấy tờ", x + 200, 880, x + w - 200, 1290, "offices")

    # ---------- Trạm y tế ----------
    x, w, top = X0 + 660, 280, 540
    b += house_shell(x, w, "#F4F4EE", "#DADBD2", top, ledges=())
    b.append(outlined([rect(x - 12, top - 16, w + 24, 28, "#58A77A", 4)], 3))
    b.append(window(x + 40, top + 60, 80, 120, "#58A77A", GLASS, True))
    b.append(window(x + 160, top + 60, 80, 120, "#58A77A", GLASS, True))
    b.append(sign_board(x + 16, 700, w - 32, 84, "#FFFFFF", [("TRẠM Y TẾ", 40)], "#2E7D52"))
    b.append(rect(x + 22, 805, w - 22, 470, "#E7E8E0"))
    b.append(outlined([rect(x + 150, 890, 100, 385, "#58A77A")], 3))
    b.append(rect(x + 162, 904, 76, 150, "#CFE7EE", 4, 'stroke="%s" stroke-width="2"' % O))
    b.append(window(x + 36, 900, 90, 150, "#58A77A", GLASS, True))
    b.append(outlined([circle(x + 81, 1150, 44, "#FFFFFF")], 3))                                       # dấu cộng xanh (ký hiệu chung)
    b.append(rect(x + 71, 1122, 20, 56, "#2E9E62", 4))
    b.append(rect(x + 53, 1140, 56, 20, "#2E9E62", 4))
    hotspot("yte", "Trạm y tế phường — khám sức khoẻ, an toàn thực phẩm", x + 20, 880, x + w - 10, 1290, "offices")

    # ---------- Công an phường ----------
    x, w, top = X0 + 960, 270, 470
    b += house_shell(x, w, "#EADBB5", "#D3C294", top, ledges=())
    b.append(outlined([rect(x - 12, top - 16, w + 24, 28, "#B9A77C", 4)], 3))
    for j in range(2):
        b.append(window(x + 40 + j * 110, top + 60, 80, 130, "#F6F1E6", GLASS, True))
    b.append(sign_board(x + 14, 690, w - 28, 96, "#B5302A", [("CÔNG AN", 36), ("PHƯỜNG HIÊN NHÀ", 22)]))
    b.append(rect(x + 22, 805, w - 22, 470, "#E2D2A8"))
    b.append(outlined([rect(x + 46, 880, 110, 395, "#5E7A8C")], 3))
    b.append(rect(x + 58, 894, 86, 150, "#BFD8E2", 4, 'stroke="%s" stroke-width="2"' % O))
    b.append(window(x + 172, 900, 76, 150, "#F6F1E6", GLASS, True))
    b.append(outlined([rect(x + 170, 1110, 80, 110, "#FFFDF4", 4)], 3))
    b.append(text("TIẾP DÂN", x + 210, 1140, 16, "#3B2A28", "Bold", max_width=70))
    for k in range(3):
        b.append(line(x + 180, 1160 + k * 20, x + 240, 1160 + k * 20, "#9A8F80", 3))
    hotspot("congan", "Công an phường — phòng cháy chữa cháy", x + 20, 880, x + w - 10, 1290, "offices")
    # chậu cây trước cửa
    for px in (X0 + 110, X0 + 580, X0 + 690, X0 + 1215):
        b.append(pot(px, 1318, rnd, 0.95))
    return "\n".join(b)


def goods(x, y, w, cols, rnd, r=15):
    """Một sạp đầy hàng: các quả/bó tròn nhiều màu trên mặt bàn nghiêng."""
    b = [outlined([poly([(x, y), (x + w, y), (x + w + 14, y + 70), (x - 14, y + 70)], WOOD_L)], 3)]
    for row in range(3):
        n = int(w // (r * 2 + 2))
        for k in range(n):
            b.append(circle(x + 14 + k * (w - 28) / max(1, n - 1) + rnd.uniform(-3, 3), y + 14 + row * 22, r + rnd.uniform(-2, 2), rnd.choice(cols),
                            'stroke="%s" stroke-width="2"' % O))
    b.insert(0, obox(x - 14, y + 220, w + 28, 150, 36, WOOD))                                   # 0.37.2: thân sạp là khối hộp, mặt hàng nằm trên
    b.append(line(x - 6, y + 120, x + w + 6, y + 120, WOOD_D, 4))
    return "\n".join(b)


def zone_market():
    """Chợ Hiên Nhà: nhà lồng chợ có cổng vòm + dãy sạp mái bạt."""
    rnd = random.Random(192)
    X0 = Z_MARKET[0]
    b = []
    x, w, top = X0 + 50, 1010, 430
    b += house_shell(x, w, "#EBD9AC", "#D3BE8A", top, ledges=())
    # mái ngói hai tầng
    b.append(outlined([poly([(x - 30, top + 14), (x + 70, top - 90), (x + w - 70, top - 90), (x + w + 30, top + 14)], "#B8563E")], 4))
    b.append(outlined([rect(x + 240, top - 150, w - 480, 70, "#F3E6C2")], 3))
    b.append(outlined([poly([(x + 210, top - 140), (x + 290, top - 220), (x + w - 290, top - 220), (x + w - 210, top - 140)], "#B8563E")], 4))
    for k in range(7):
        b.append(rect(x + 262 + k * (w - 560) / 6, top - 132, 36, 40, "#7C5A3A", 4, 'stroke="%s" stroke-width="2"' % O))    # ô thoáng
    for k in range(1, 4):
        t = k / 4.0
        b.append(line(x + 70 - 100 * t + 8, top - 90 + 104 * t, x + w - 70 + 100 * t - 8, top - 90 + 104 * t, "#9C4530", 4))
    # biển vòm
    cx = x + w / 2
    b.append(outlined([path("M%d,800 L%d,640 Q%d,470 %d,640 L%d,800 Z" % (cx - 300, cx - 300, cx, cx + 300, cx + 300), "#FBF3D6")], 4))
    b.append(text("CHỢ HIÊN NHÀ", cx, 716, 74, RED, "Bold", max_width=520))
    b.append(text("TƯƠI NGON MỖI SÁNG", cx, 770, 26, "#3B2A28", "Bold", max_width=420))
    for wx in (x + 60, x + w - 170):
        b.append(window(wx, top + 80, 110, 170, "#F6F1E6", GLASS, True))
    # tầng trệt: 3 khoang mở, bên trong tối, thấy hàng
    b.append(rect(x + 22, 805, w - 22, 470, "#E2CC98"))
    for k in range(3):
        bx = x + 60 + k * 310
        b.append(outlined([path("M%d,1275 L%d,930 Q%d,860 %d,930 L%d,1275 Z" % (bx, bx, bx + 135, bx + 270, bx + 270), "#5A4636")], 4))
        for r_ in range(3):
            b.append(rect(bx + 22, 990 + r_ * 84, 226, 12, "#8A6A48"))
            for q in range(6):
                b.append(rect(bx + 30 + q * 36, 950 + r_ * 84, 26, 40, rnd.choice(["#E6A94B", "#D7604E", "#7FB06A", "#7CA4C9", "#F2D27A", "#C98BB9"]), 4,
                              'stroke="%s" stroke-width="2"' % O))
    b.append(outlined([rect(x - 15, 790, w + 30, 26, "#D3BE8A", 4)], 3))
    # dãy sạp mái bạt trước chợ
    stalls = [(X0 + 80, "#58A77A", ["#6FA35A", "#93C36F", "#4F8443", "#C9D96B"], "RAU XANH"),
              (X0 + 335, "#E8756A", ["#E8573F", "#F2A33A", "#F2D27A", "#9BC48A", "#C8362E"], "TRÁI CÂY")]   # phần còn lại chừa cho quầy cà phê
    for i, (sx, col, cols, name) in enumerate(stalls):
        b.append(outlined([rect(sx - 4, 1040, 10, 250, WOOD_D), rect(sx + 214, 1040, 10, 250, WOOD_D)], 3))
        b.append(goods(sx + 10, 1100, 200, cols, rnd))
        b.append(awning(sx - 16, 1010, 252, col, "#FFF3E0"))
        b.append(outlined([rect(sx + 30, 1232, 160, 44, "#FFFDF4", 6)], 3))
        b.append(text(name, sx + 110, 1264, 24, "#3B2A28", "Bold", max_width=144))
    hotspot("sapcho", "Sạp sỉ chợ Hiên Nhà — nguyên liệu giá chợ", X0 + 320, 1000, X0 + 570, 1300, "market")
    # nhà bán hàng khô bên phải
    x, w = X0 + 1110, 300
    b += house_shell(x, w, "#D9C7D4", "#C2ADBD")
    b.append(window(x + 40, 60, 90, 170))
    b.append(window(x + 170, 60, 90, 170))
    b.append(balcony(x + 30, 440, 240, True, rnd))
    b.append(outlined([rect(x + 70, 330, 160, 190, WOOD_D, 6)], 3))
    b.append(rect(x + 82, 342, 136, 166, "#5E6D62", 3))
    # Phase 36: Đội quản lý thị trường đặt trụ sở cạnh chợ (đồng phục, biển vẽ giản lược)
    b.append(sign_board(x + 16, 690, w - 32, 100, "#34463C", [("ĐỘI QUẢN LÝ", 26), ("THỊ TRƯỜNG", 30)], "#F2E6B8"))
    b.append(rect(x + 22, 805, w - 22, 470, "#E6E1D3"))
    b.append(recess(x + 40, 880, 120, 395, "#4A5560", 20))
    b.append(outlined([rect(x + 46, 886, 108, 389, "#8FA6A0")], 3))
    b.append(rect(x + 58, 900, 84, 150, "#C9E2EA", 4, 'stroke="%s" stroke-width="2"' % O))
    b.append(window(x + 180, 900, 90, 150, "#F6F1E6", GLASS, True))
    b.append(outlined([rect(x + 180, 1110, 90, 110, "#FFFDF4", 4)], 3))
    b.append(text("TIẾP DÂN", x + 225, 1140, 15, "#3B2A28", "Bold", max_width=80))
    for k in range(3):
        b.append(line(x + 190, 1160 + k * 20, x + 260, 1160 + k * 20, "#9A8F80", 3))
    hotspot("qltt", "Đội quản lý thị trường — đăng ký niêm yết giá", x + 30, 880, x + w - 20, 1290, "offices")
    return "\n".join(b)


def _tree_deep(b, rnd, tx, base, s, hz):
    """Cây công viên có chiều sâu: bóng đổ mềm, thân, tán 3 lớp (tối→sáng), pha sương theo độ xa (hz 0 gần … 1 xa)."""
    def mix(c):
        c = c.lstrip("#")
        r, g, bl = int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16)
        r, g, bl = (int(v + (t - v) * hz * 0.7) for v, t in ((r, 196), (g, 218), (bl, 214)))
        return "#%02X%02X%02X" % (r, g, bl)
    b.append('<ellipse cx="%.0f" cy="%.0f" rx="%.0f" ry="%.0f" fill="#2B4A2A" opacity="%.2f" filter="url(#gpvSoft)"/>' % (tx + 18 * s, base, 130 * s, 22 * s, 0.30 * (1 - hz * 0.6)))
    b.append(rect(tx - 9 * s, base - 150 * s, 18 * s, 150 * s, mix("#7B5235")))
    b.append(rect(tx + 1 * s, base - 150 * s, 8 * s, 150 * s, mix("#5C3C25"), 'opacity="0.5"'))
    for layer, col in [(0, mix(GREEN_DD)), (1, mix(GREEN_D)), (2, mix(GREEN)), (3, mix(GREEN_L))]:
        for _ in range(4 if layer < 3 else 3):
            ox = rnd.uniform(-70, 70) * s * (1 - layer * 0.14)
            oy = base - (215 - layer * 22) * s + rnd.uniform(-34, 34) * s
            b.append(blob(tx + ox - layer * 5 * s, oy, rnd.uniform(52, 76) * s, rnd.uniform(40, 54) * s, 10, rnd, col))


def zone_park():
    """Công viên (0.101.91): có chiều sâu — hàng cây xa mờ sương, bãi cỏ chuyển màu xa→gần, lối đi thu nhỏ về xa, cây giữa + cây gần,
    bóng đổ mềm, hàng bụi thấp thay hàng rào đen."""
    rnd = random.Random(193)
    X0, X1 = Z_PARK
    b = []
    HZ = 930                                                                    # đường chân trời của bãi cỏ
    # lớp xa nhất: dãy cây mờ sương (xanh xám nhạt), hai lớp chồng nhau
    for row, (yb, col, op) in enumerate([(HZ - 4, "#C2D9C0", 1.0), (HZ + 22, "#AECCA6", 1.0)]):
        x = X0 - 40
        while x < X1 + 60:
            b.append(blob(x, yb - rnd.uniform(10, 44), rnd.uniform(70, 110), rnd.uniform(40, 66 - row * 12), 10, rnd, col))
            x += rnd.uniform(70, 120)
    b.append(rect(X0, HZ + 10, X1 - X0, 40, "#AECCA6"))
    # bãi cỏ: nền gradient xa (nhạt, nhiều sương) → gần (đậm, bão hoà)
    b.append(path("M%d,1296 L%d,%d C%d,%d %d,%d %d,%d C%d,%d %d,%d %d,%d L%d,1296 Z" % (
        X0, X0, HZ + 30, X0 + 300, HZ + 4, X0 + 620, HZ + 36, X0 + 860, HZ + 20, X0 + 1060, HZ + 6, X0 + 1220, HZ + 40, X1, HZ + 22, X1), "url(#lawn)"))
    # vệt cắt cỏ theo phối cảnh (hội tụ về chân trời giữa)
    vx = X0 + 760
    for k in range(-9, 10):
        xb = vx + k * 150
        if k % 2:
            b.append(poly([(xb, 1296), (xb + 150, 1296), (vx + k * 14 + 14, HZ + 40), (vx + k * 14, HZ + 40)], "#FFFFFF", 'opacity="0.07"'))
    # lối đi sỏi uốn từ gần ra xa, thu nhỏ dần
    b.append(path("M%d,1296 C%d,1200 %d,1110 %d,1040 C%d,1000 %d,985 %d,%d L%d,%d C%d,990 %d,1005 %d,1048 C%d,1120 %d,1210 %d,1296 Z" % (
        X0 + 640, X0 + 660, X0 + 760, X0 + 800, X0 + 820, X0 + 835, X0 + 842, HZ + 50, X0 + 872, HZ + 50, X0 + 880, X0 + 900, X0 + 910,
        X0 + 960, X0 + 1020, X0 + 1130), "#E7DCC4"))
    b.append(stroke("M%d,1296 C%d,1200 %d,1110 %d,1040 C%d,1000 %d,985 %d,%d" % (X0 + 640, X0 + 660, X0 + 760, X0 + 800, X0 + 820, X0 + 835, X0 + 842, HZ + 50), "#CDBF9E", 3, 'opacity="0.8"'))
    # cây: xa (nhỏ, mờ) → giữa → gần (to, đậm). Xếp từ xa tới gần để cây gần che cây xa.
    for tx, base, s, hz in [(X0 + 150, 990, 0.5, 0.7), (X0 + 420, 985, 0.46, 0.75), (X0 + 1000, 988, 0.5, 0.7), (X0 + 1290, 992, 0.52, 0.65),
                            (X0 + 300, 1060, 0.78, 0.4), (X0 + 1130, 1064, 0.8, 0.4), (X0 + 560, 1058, 0.72, 0.45),
                            (X0 + 80, 1170, 1.02, 0.0), (X0 + 1370, 1176, 1.0, 0.0)]:
        _tree_deep(b, rnd, tx, base, s, hz)
    # hoa điểm xuyên bãi cỏ (nhỏ dần về xa)
    for _ in range(46):
        fy = rnd.uniform(1010, 1250)
        sc = 0.4 + (fy - 1010) / 240 * 0.9
        fx = rnd.uniform(X0 + 20, X1 - 20)
        if X0 + 600 < fx < X0 + 920 and fy < 1200:
            continue
        b.append(circle(fx, fy, 4.5 * sc, rnd.choice(["#FFFDF4", "#F7D23A", "#F3A6B8", "#FFFFFF"]), 'opacity="0.9"'))
    # hàng bụi thấp ngay vỉa hè (thay rào sắt đen) + bóng tiếp đất
    b.append('<rect x="%d" y="1262" width="%d" height="40" fill="#2B4A2A" opacity="0.22" filter="url(#gpvSoft)"/>' % (X0, X1 - X0))
    x = X0 - 20
    while x < X1 + 40:
        if abs(x - (X0 + 1280)) > 0:
            b.append(blob(x, rnd.uniform(1262, 1286), rnd.uniform(46, 70), rnd.uniform(26, 36), 9, rnd, rnd.choice([GREEN_D, GREEN, GREEN_L]), 'stroke="%s" stroke-width="2.5"' % GREEN_DD))
        x += rnd.uniform(60, 90)
    # bảng thông báo
    bx = X0 + 1180
    b.append(ellipse(bx + 100, 1318, 110, 12, "#2B1A12", 'opacity="0.2" filter="url(#gpvSoft)"'))
    b.append(outlined([rect(bx + 20, 1130, 14, 190, WOOD_D), rect(bx + 166, 1130, 14, 190, WOOD_D)], 3))
    b.append(obox(bx, 1220, 200, 180, 14, WOOD, 4))
    b.append(rect(bx + 12, 1082, 176, 126, "#DDBE8E", 4))
    b.append(text("THÔNG BÁO", bx + 100, 1072, 22, "#FFF8EC", "Bold"))
    for (px, py, pw, ph, c) in [(18, 1090, 70, 54, "#FFFDF4"), (96, 1092, 84, 44, "#F7E08A"), (22, 1150, 60, 50, "#BFE0F2"), (92, 1144, 88, 58, "#FFFDF4")]:
        b.append(rect(bx + px, py, pw, ph, c, 2, 'stroke="%s" stroke-width="1.5"' % O))
        b.append(line(bx + px + 8, py + 16, bx + px + pw - 8, py + 16, "#9A8F80", 3))
    hotspot("flyer", "Bảng thông báo công viên — dán tờ rơi của quán", bx - 10, 1030, bx + 210, 1320, "flyer")
    b.append(lamp_post(X0 + 530))
    b.append(lamp_post(X0 + 1130))
    return "\n".join(b)


RIVER_DEFS = ('<linearGradient id="river" x1="0" y1="0" x2="0" y2="1">'
              '<stop offset="0" stop-color="#C4E2EE"/><stop offset="0.35" stop-color="#8FC3DC"/><stop offset="1" stop-color="#4F93B8"/></linearGradient>'
              '<linearGradient id="lawn" x1="0" y1="0" x2="0" y2="1">'
              '<stop offset="0" stop-color="#B9D9A2"/><stop offset="0.3" stop-color="#9BC981"/><stop offset="1" stop-color="#6BA356"/></linearGradient>'
              '<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">'
              '<stop offset="0" stop-color="#D9D2C3"/><stop offset="1" stop-color="#A89F8E"/></linearGradient>'
              '<linearGradient id="reflect" x1="0" y1="0" x2="0" y2="1">'
              '<stop offset="0" stop-color="#FFFFFF" stop-opacity="0.45"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>')


def zone_river():
    """Bờ sông (0.101.91): bờ xa cây mờ sương, mặt nước chuyển màu + gợn sóng theo phối cảnh, bờ trái cong mềm (không cắt toạ nhà),
    kè đá có mặt trước + mép trên, đèn đứng trên kè (không đứng dưới nước), cầu có bóng/phản chiếu."""
    rnd = random.Random(194)
    X0, X1 = Z_RIVER
    WY = 742                                                                   # mép nước phía xa
    b = []
    # bờ xa: dãy cây mờ sương + dải cỏ
    for row, (yb, col) in enumerate([(WY - 4, "#C2D9C0"), (WY + 8, "#A8C8A0")]):
        x = X0 - 40
        while x < X1 + 60:
            b.append(blob(x, yb - rnd.uniform(8, 36), rnd.uniform(60, 100), rnd.uniform(30, 50 - row * 8), 10, rnd, col))
            x += rnd.uniform(70, 120)
    b.append(rect(X0, WY - 6, X1 - X0, 30, "#A8C8A0"))
    # bờ trái: cỏ liền với công viên, mép nước cong mềm
    water = ("M%d,%d C%d,%d %d,%d %d,%d L%d,%d L%d,1196 L%d,1196 C%d,1130 %d,1010 %d,900 C%d,820 %d,770 %d,%d Z"
             % (X0 + 230, WY + 20, X0 + 330, WY, X0 + 420, WY + 6, X0 + 600, WY, X1, WY, X1, X0 - 10, X0 + 60, X0 + 70, X0 + 120, X0 + 130, X0 + 190, X0 + 230, WY + 20))
    b.append(path(water, "url(#river)"))
    # bãi cỏ + sậy bên bờ trái
    b.append(path("M%d,1200 C%d,1130 %d,1010 %d,900 C%d,820 %d,770 %d,%d L%d,%d L%d,1200 Z" % (X0 - 10, X0 + 60, X0 + 70, X0 + 120, X0 + 130, X0 + 190, X0 + 230, WY + 20, X0 - 20, WY + 20, X0 - 20), "url(#lawn)"))
    b.append(stroke("M%d,1200 C%d,1130 %d,1010 %d,900 C%d,820 %d,770 %d,%d" % (X0 - 10, X0 + 60, X0 + 70, X0 + 120, X0 + 130, X0 + 190, X0 + 230, WY + 20), "#6E9E5A", 6, 'opacity="0.55"'))
    for k in range(14):
        ry = rnd.uniform(790, 1150)
        rx = X0 + 62 + (1196 - ry) * 0.0 + rnd.uniform(-8, 40) + (900 - ry) * 0.0
        for q in range(3):
            b.append(stroke("M%.0f,%.0f q%.0f,-%.0f %.0f,-%.0f" % (rx + q * 7, ry, rnd.uniform(-8, 8), rnd.uniform(26, 44), rnd.uniform(-12, 12), rnd.uniform(40, 62)), "#5F8F4C", 3, 'opacity="0.85"'))
    # phản chiếu bờ xa + vệt sáng dưới mép nước xa
    # gợn sóng theo phối cảnh: xa thì ngắn/mảnh/dày, gần thì dài/thưa
    for _ in range(90):
        wy = rnd.uniform(WY + 30, 1180)
        t = (wy - WY) / (1180 - WY)
        wx = rnd.uniform(X0 + 250, X1 - 120)
        ln = 16 + 54 * t
        b.append(stroke("M%.0f,%.0f q%.0f,%.0f %.0f,0 q%.0f,%.0f %.0f,0" % (wx, wy, ln / 4, -3 - 5 * t, ln / 2, ln / 4, 3 + 5 * t, ln / 2), "#FFFFFF", 1.5 + 3 * t, 'opacity="%.2f"' % rnd.uniform(0.2, 0.55)))
    # cầu qua sông (bên phải) + bóng/phản chiếu
    bx0 = X0 + 860
    for px in range(bx0 + 60, X1 + 40, 190):
        b.append(ellipse(px + 17 + 20, 826, 60, 9, "#2B4A5A", 'opacity="0.28" filter="url(#gpvSoft)"'))
        b.append(outlined([rect(px, 716, 34, 96, "#C9C2B2", 4)], 3))
        b.append(ellipse(px + 17, 812, 44, 8, "#FFFFFF", 'opacity="0.45"'))
    b.append(rect(bx0, 722, X1 - bx0 + 40, 40, "#2B4A5A", 'opacity="0.18" filter="url(#gpvSoft)"'))
    b.append(outlined([rect(bx0, 690, X1 - bx0 + 40, 32, "#D9D2C3", 6)], 4))
    b.append(line(bx0 + 10, 660, X1 + 20, 660, "#8E8A82", 6))
    for px in range(bx0 + 16, X1 + 20, 44):
        b.append(line(px, 660, px, 690, "#8E8A82", 5))
    # kè đá: bóng đổ xuống nước, mặt trước có mạch đá, mép trên sáng
    b.append(rect(X0, 1150, X1 - X0, 60, "#2B4A5A", 'opacity="0.18" filter="url(#gpvSoft)"'))
    b.append(rect(X0 - 10, 1196, X1 - X0 + 20, 100, "url(#wall)"))
    b.append(rect(X0 - 10, 1182, X1 - X0 + 20, 20, "#E6E0D2", 3))
    b.append(rect(X0 - 10, 1198, X1 - X0 + 20, 5, "#2B1A12", 'opacity="0.18"'))
    k = X0 + 10
    while k < X1:
        b.append(line(k, 1204, k, 1292, "#8E8576", 2, 'opacity="0.55"'))
        k += 96
    for row in (1232, 1264):
        b.append(line(X0 - 10, row, X1 + 10, row, "#8E8576", 2, 'opacity="0.45"'))
    hotspot("sunset", "Lan can bờ sông — ngắm hoàng hôn", X0 + 180, 1100, X0 + 430, 1300, "sunset")
    b.append(lamp_post(X0 + 440))
    b.append(lamp_post(X0 + 780))
    return "\n".join(b)


ROAD_DEFS = (RIVER_DEFS + '<linearGradient id="road" x1="0" y1="0" x2="0" y2="1">'
             '<stop offset="0" stop-color="#8A8C92"/><stop offset="1" stop-color="#6E7077"/></linearGradient>')


ZONE_TREES = [Z_PARK[0] + 60, Z_PARK[0] + 1380, Z_RIVER[0] + 130, Z_RIVER[0] + 1300]
CHUNKS = [(0, STREET), Z_ADMIN, Z_MARKET, Z_PARK, Z_RIVER]
BLEED = 8          # mỗi khúc vẽ lấn sang hai bên vài đơn vị để ghép không hở


def layer_main():
    """Lớp phố chính, chia khúc theo khu (Phase 19): mỗi khúc một file, khu chưa mở thì chưa cần tải.
    Mỗi mảnh hình ghi khoảng x nó chiếm; khúc nào chạm khoảng đó thì vẽ mảnh đó (cây, dây điện lấn qua mép vẫn liền)."""
    rnd = random.Random(71)
    back = [(0, STREET, "\n".join([left_houses(), right_houses(), shift(layer_main_building(), CX), shift(layer_shops(), CX)]))]
    if AI2D:
        back = []      # Phase 86: nhà, vỉa hè, đường là ảnh AI (street2d) — vẽ trước lớp SVG này; vẫn gọi các hàm cũ để ghi hotspot
    # 0.37: bỏ ngã ba (đường nhánh cắt ngang vỉa hè không hợp lý) — phố chính liền một mạch
    front = [(0, STREET, "\n".join([] if AI2D else [shift(layer_tree(), CX), small_tree(2705, rnd)])),
             (Z_ADMIN[0], Z_ADMIN[1], zone_admin()), (Z_MARKET[0], Z_MARKET[1], zone_market()),
             (Z_PARK[0], Z_PARK[1], zone_park()), (Z_RIVER[0], Z_RIVER[1], zone_river())]
    if AI2D:
        front = [f for f in front if (f[0], f[1]) not in (Z_ADMIN, Z_MARKET)]
    r2 = random.Random(195)
    for tx in ZONE_TREES:
        if not AI2D:
            front.append((tx - 200, tx + 200, small_tree(tx, r2)))
    if not NO_POLES:
        front.append((-30, POLES[-1] + 130, wires()))
    hotspot("nganhang", "Ngân hàng Hiên Nhà — mở tài khoản, gửi tiết kiệm", 2300, 880, 2650, 1290, "offices")   # Phase 36
    hotspot("chutu", "Tiệm sửa xe Chú Tư", CX + 440, 805, CX + 770, 1280, stand=(CX + 540, 1300))   # 0.37: lệch trái, tránh chỗ đứng người bán
    hotspot("coba", "Tạp hoá Cô Ba", CX + 790, 805, CX + 1110, 1280, "shop")
    out = []
    for (x0, x1) in CHUNKS:
        vx0, vx1 = max(0, x0 - BLEED), min(WW, x1 + BLEED)
        # mảnh của đúng khu này, hoặc mảnh lấn qua mép (cây, dây điện); khi vẽ, mỗi khúc được cắt đúng khoảng của mình
        pick = lambda items: [body for (a, c, body) in items if c > x0 and a < x1]
        ground = [] if AI2D else [sidewalk(vx0 - 20, vx1 + 20), road(vx0 - 20, vx1 + 20)]
        out.append((vx0, vx1, "\n".join(pick(back) + ground + pick(front))))
    return WW, out


def chunk_svg(vx0, vx1, body, title, defs):
    return ('<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="%d 0 %d %d">\n'
            "<title>%s — Góc Phố Việt (original vector art)</title>\n<defs>%s</defs>\n%s\n</svg>\n") % (vx1 - vx0, H, vx0, vx1 - vx0, H, title, defs, body)


def layer_front():
    """Cụm hoa giấy tiền cảnh (parallax 1.25) — cụm giữa nằm đúng chỗ Phase 0 khi camera ở giữa."""
    LW = 1080 + int((WW - 1080) * 1.25)
    b = []
    rnd = random.Random(21)
    for _ in range(6):
        b.append(blob(1350 + rnd.uniform(-40, 200), rnd.uniform(2180, 2380), rnd.uniform(70, 100), rnd.uniform(45, 60), 9, rnd, rnd.choice([GREEN_D, GREEN])))
    for _ in range(14):
        b.append(flower(1350 + rnd.uniform(-20, 230), rnd.uniform(2170, 2340), rnd.uniform(14, 20), rot=rnd.uniform(0, 60), **HOAGIAY(rnd)))
    for cx in [260, 900, 2500, 3050, 3620] + list(range(4250, LW - 100, 640)):
        for _ in range(5):
            b.append(blob(cx + rnd.uniform(-110, 110), rnd.uniform(2200, 2380), rnd.uniform(70, 100), rnd.uniform(45, 60), 9, rnd, rnd.choice([GREEN_D, GREEN])))
        for _ in range(11):
            b.append(flower(cx + rnd.uniform(-120, 120), rnd.uniform(2190, 2340), rnd.uniform(14, 20), rot=rnd.uniform(0, 60), **HOAGIAY(rnd)))
    return LW, "\n".join(b)


# ---------------------------------------------------------------- đạo cụ

def build_props():
    rnd = random.Random(5)
    # ===== xe cà phê (giữa) — thân xe + các phần nâng cấp được (Phase 12) =====
    # 0.37 nhìn chéo: thân xe và mặt quầy là khối có mặt trên, đồ trên quầy đặt lùi vào trong; cột mái ở bốn góc
    CD = 70                                                                   # chiều sâu xe
    b = [oshadow(450, 1525, 330, CD + 10, 0.34)]
    b.append(outlined([poly([ob(458, 1150, CD), ob(470, 1150, CD), ob(470, 1356, CD), ob(458, 1356, CD)], shade(WOOD_D, -0.2)),
                       poly([ob(752, 1150, CD), ob(764, 1150, CD), ob(764, 1356, CD), ob(752, 1356, CD)], shade(WOOD_D, -0.2))], 3))   # cột sau
    b.append(obox(455, 1486, 310, 130, CD - 10, "#E7B866", 4, r=10))                                                                   # thân xe
    for x in (505, 720):                                                                                                               # bánh sau lấp ló
        c = ob(x, 1500, CD - 10)
        b.append(outlined([circle(c[0], c[1], 30, "#2A2625")], 3))
    b.append(obox(450, 1356, 320, 26, CD, WOOD_L, 3, r=6))                                                                              # mặt quầy
    # 0.37: đồ trên quầy dồn sang trái (cạnh máy pha) và mép phải — chừa khoảng giữa để thấy người bán sau quầy
    for (x, h, c, dd) in [(462, 70, "#7A4B2E", 44), (512, 60, "#E8DFC9", 58), (712, 55, "#C9A06A", 50)]:
        p0 = ob(x, 1330, dd)
        b.append(oshadow(p0[0], p0[1], 34, 14, 0.25))
        b.append(outlined([rect(p0[0], p0[1] - h, 34, h, c, 6), rect(p0[0] - 2, p0[1] - h - 10, 38, 12, "#B33A2E", 4)], 3))
        b.append(ellipse(p0[0] + 17, p0[1] - h - 10, 19, 5, shade("#B33A2E", 0.2)))
    for k in range(3):
        p0 = ob(466 + k * 26, 1330, 8)
        b.append(outlined([poly([(p0[0], p0[1] - 30), (p0[0] + 22, p0[1] - 30), (p0[0] + 18, p0[1]), (p0[0] + 4, p0[1])], "#FFFFFF")], 2))
        b.append(ellipse(p0[0] + 11, p0[1] - 30, 11, 3.5, "#E9E2D6"))
    b.append(outlined([rect(458, 1150, 12, 206, WOOD_D), rect(752, 1150, 12, 206, WOOD_D)], 3))                                          # cột trước
    b.append(rect(470, 1370, 280, 102, "none", 8, 'stroke="%s" stroke-width="5"' % WOOD_D))
    # chữ trên thân xe là tên thương hiệu do người chơi đặt — game tự viết lên (Phase 29; 0.33.1: cả dòng "CÀ PHÊ" cũng theo tên đặt)
    for k in range(4):
        b.append(ellipse(492, 1385 + k * 22, 13, 7, GREEN_D, 'transform="rotate(%d 492 %d)"' % (-30 if k % 2 else 30, 1385 + k * 22)))
    b.append(line(492, 1378, 492, 1460, GREEN_DD, 3))
    for x in (505, 720):
        b.append(outlined([circle(x, 1500, 34, "#3B3534")], 3))
        b.append(circle(x, 1500, 14, "#C9C3BA"))
    b.append(outlined([poly([(735, 1330), (775, 1330), (770, 1300), (740, 1300)], "#C46A3E")], 3))
    for _ in range(6):
        b.append(circle(755 + rnd.uniform(-22, 22), 1285 - rnd.uniform(0, 30), rnd.uniform(10, 15), rnd.choice([GREEN, GREEN_L])))
    prop("cart", b, 1534, CX)

    # --- kiểu quầy (Phase 13): sơn lại thân xe; 0 = gỗ vàng mộc ban đầu ---
    def body_style(fill, ink, leaf):
        d = [obox(455, 1486, 310, 130, 60, fill, 4, r=10), rect(470, 1370, 280, 102, "none", 8, 'stroke="%s" stroke-width="5"' % ink)]
        for k in range(4):
            d.append(ellipse(492, 1385 + k * 22, 13, 7, leaf, 'transform="rotate(%d 492 %d)"' % (-30 if k % 2 else 30, 1385 + k * 22)))
        d.append(line(492, 1378, 492, 1460, leaf, 3))
        for x in (505, 720):
            d.append(outlined([circle(x, 1500, 34, "#3B3534")], 3))
            d.append(circle(x, 1500, 14, "#C9C3BA"))
        return d
    prop("cart_style_1", body_style("#9ED8C6", "#1F5C4A", "#2E7D62"), 1534.05, CX, "style", 1)
    prop("cart_style_2", body_style("#C8553B", "#FFF3E0", "#FFE08A"), 1534.05, CX, "style", 2)

    # --- mái che: 4 kiểu (0 = mái bạt nhỏ ban đầu) ---
    def awning(x0, x1, y0, y1, inset, c1, c2, stripes=8, scallop=22.5):
        AD = 95                                                             # mép sau của mái lùi vào trong phố
        b0, b1 = ob(x0 + inset, y0, AD), ob(x1 - inset, y0, AD)
        a = [cast(x0, y1 + 30, x1 - x0, 60, 0.3), outlined([poly([(x0, y1), (x1, y1), b1, b0], c2)], 4)]
        for k in range(stripes):
            if k % 2 == 0:
                t0, t1 = k / stripes, (k + 1) / stripes
                a.append(poly([(b0[0] + (b1[0] - b0[0]) * t0, b0[1]), (b0[0] + (b1[0] - b0[0]) * t1, b0[1]), (x0 + (x1 - x0) * t1, y1), (x0 + (x1 - x0) * t0, y1)], c1))
        a.append(poly([(x0, y1), (x1, y1), b1, b0], "url(#gpvVol)"))
        bw = x1 - x0
        a.append(outlined([circle(x0 + bw * (k + 0.5) / stripes, y1 + 2, scallop, c1 if k % 2 == 0 else c2) for k in range(stripes)], 3))
        a.append(line(x0, y1, x1, y1, O, 4))
        return a
    prop("canopy_0", awning(430, 790, 1068, 1128, 30, "#A3643E", "#F4E6CC"), 1534.1, CX, "canopy", 0)
    prop("canopy_1", awning(408, 812, 1050, 1128, 34, "#C8473B", "#FFF3E0", 10, 20.2), 1534.1, CX, "canopy", 1)
    c2 = awning(386, 834, 1034, 1128, 40, "#3F8F6B", "#FDF6E3", 10, 22.4)
    c2 += [outlined([rect(380, 1024, 460, 16, WOOD, 6)], 3), outlined([rect(438, 1130, 12, 240, WOOD_D), rect(772, 1130, 12, 240, WOOD_D)], 3)]
    prop("canopy_2", c2, 1534.1, CX, "canopy", 2)
    c3 = [outlined([rect(436, 1130, 14, 240, WOOD_D), rect(772, 1130, 14, 240, WOOD_D)], 3), '<g transform="translate(0,-52)">',
          outlined([poly([(366, 1190), (854, 1190), (800, 1062), (420, 1062)], "#B5493A")], 4)]
    for r_ in range(4):  # ngói
        yy = 1078 + r_ * 28
        half = 190 + (yy - 1062) * 0.42
        c3.append(line(610 - half, yy, 610 + half, yy, "#8E3528", 3))
        n = 9 + r_
        for k in range(n + 1):
            xx = 610 - half + 2 * half * k / n
            c3.append(line(xx, yy, xx + (xx - 610) * 0.05, yy + 28, "#8E3528", 2))
    c3 += [outlined([rect(360, 1184, 500, 18, WOOD, 7)], 3), outlined([rect(404, 1046, 412, 20, WOOD_D, 8)], 3),
           outlined([rect(520, 1000, 180, 50, "#F6E7C1", 10)], 3), text("CÀ PHÊ", 610, 1037, 30, "#4A2E22", "Bold"), "</g>"]
    prop("canopy_3", c3, 1534.1, CX, "canopy", 3)

    # --- máy pha: 4 kiểu trên mặt quầy (0 = ấm + phin ban đầu) ---
    prop("machine_0", ['<g transform="translate(8,-10)">'] + list([outlined([rect(545, 1230, 52, 100, "#E9E7E2", 8), rect(555, 1205, 32, 30, "#5B5B5B", 4)], 3)]) + ['</g>'], 1534.2, CX, "machine", 0)
    m1 = [outlined([rect(540, 1250, 56, 80, "#C9CED3", 10), poly([(596, 1262), (618, 1250), (622, 1260), (596, 1284)], "#C9CED3"), rect(552, 1236, 32, 16, "#6B6F75", 5)], 3),
          path("M548,1262 q8,-6 14,0", "none", 'stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity="0.8"'),
          outlined([rect(518, 1296, 22, 34, "#D9D9D9", 4), rect(514, 1290, 30, 8, "#9A9A9A", 3)], 2)]
    prop("machine_1", ['<g transform="translate(8,-10)">'] + list(m1) + ['</g>'], 1534.2, CX, "machine", 1)
    m2 = [outlined([rect(528, 1232, 82, 98, "#D4483B", 10), rect(522, 1222, 94, 16, "#E9E7E2", 6)], 3),
          rect(538, 1250, 62, 34, "#3B2A28", 6), outlined([circle(554, 1267, 8, "#F2F0EA"), circle(584, 1267, 8, "#F2F0EA")], 2),
          outlined([rect(560, 1290, 18, 16, "#8E8A82", 3)], 2), outlined([poly([(558, 1310), (580, 1310), (577, 1330), (561, 1330)], "#FFFFFF")], 2)]
    prop("machine_2", ['<g transform="translate(8,-10)">'] + list(m2) + ['</g>'], 1534.2, CX, "machine", 2)
    m3 = [outlined([rect(514, 1224, 110, 106, "#DCE1E6", 10), rect(508, 1212, 122, 18, "#B9C0C7", 6)], 3),
          rect(524, 1242, 90, 30, "#2F3A37", 6)]
    for gx in (536, 562, 588):
        m3.append(outlined([circle(gx + 7, 1257, 7, "#F2C14E")], 2))
    for gx in (540, 584):
        m3 += [outlined([rect(gx, 1280, 20, 16, "#6B6F75", 3)], 2), outlined([poly([(gx - 2, 1310), (gx + 22, 1310), (gx + 19, 1330), (gx + 1, 1330)], "#FFFFFF")], 2)]
    for gx in (524, 552, 580):
        m3.append(outlined([poly([(gx, 1194), (gx + 22, 1194), (gx + 19, 1212), (gx + 3, 1212)], "#FFFFFF")], 2))
    m3.append(path("M520,1236 h98", "none", 'stroke="#FFFFFF" stroke-width="3" opacity="0.7"'))
    prop("machine_3", ['<g transform="translate(8,-10)">'] + list(m3) + ['</g>'], 1534.2, CX, "machine", 3)

    # --- trang hoàng theo cấp quầy Lv.2–4 (cộng dồn) ---
    def deco(level):
        d = []
        cols = ["#E8756A", "#F2C14E", "#6FA8DC", "#8CC152"]
        for k in range(9):  # dây cờ tam giác trước thân xe
            x0 = 462 + k * 33
            d.append(outlined([poly([(x0, 1360), (x0 + 28, 1360), (x0 + 14, 1388)], cols[k % 4])], 2))
        d.append(line(458, 1360, 762, 1360, WOOD_D, 3))
        if level >= 3:  # dây đèn dưới mái
            d.append(path("M440,1152 Q525,1180 610,1154 Q695,1180 780,1152", "none", 'stroke="%s" stroke-width="3"' % O))
            for k, (x, y) in enumerate([(468, 1161), (510, 1170), (552, 1169), (594, 1159), (636, 1160), (678, 1169), (720, 1169), (756, 1160)]):
                d.append(outlined([circle(x, y + 8, 8, ["#FFE08A", "#FFB3A7", "#BFE3FF"][k % 3])], 2))
        if level >= 4:  # lồng đèn + bồn hoa
            for x in (432, 790):
                d += [line(x, 1144, x, 1174, O, 3), outlined([ellipse(x, 1200, 20, 26, "#E8473B"), rect(x - 10, 1170, 20, 8, "#F2C14E", 3), rect(x - 10, 1224, 20, 8, "#F2C14E", 3)], 3),
                      line(x, 1232, x, 1248, "#F2C14E", 3)]
            d.append(outlined([rect(540, 1486, 140, 26, WOOD, 6)], 3))
            for k in range(7):
                d.append(circle(552 + k * 19, 1482, 11, [GREEN, "#F28FA0", GREEN_L, "#F2C14E"][k % 4], 'stroke="%s" stroke-width="2"' % O))
        return d
    for lv in (2, 3, 4):
        prop("cart_deco_%d" % lv, deco(lv), 1534.3, CX, "stall", lv)
    hotspot("cart", "Xe cà phê Góc Phố", CX + 430, 1100, CX + 790, 1535, "stall", stand=(CX + 662, 1395))

    def aframe(x0, y0, w, h):
        bx, by = ob(x0, y0, 34)
        return [oshadow(x0 - 4, 1640, w + 4, 46, 0.3), outlined([rect(bx, by + 30, w, h - 30, shade(WOOD_D, -0.2), 8)], 3),
                outlined([poly([(x0 + w, y0 + 6), ob(x0 + w, y0 + 6, 34), ob(x0 + w, y0 + h + 30, 34), (x0 + w, 1640)], shade(WOOD_D, -0.35))], 3)]
    b = aframe(785, 1395, 155, 200) + [outlined([poly([(793, 1640), (815, 1400), (830, 1400), (810, 1640)], WOOD_D), poly([(925, 1640), (907, 1400), (922, 1400), (940, 1640)], WOOD_D),
                   rect(785, 1395, 155, 200, "#2F3A37", 8)], 4),
         rect(793, 1403, 139, 184, "none", 6, 'stroke="%s" stroke-width="6"' % WOOD_D),
         text("CÀ PHÊ  25K", 862, 1450, 22, "#F2F0E6", "Medium", max_width=125), text("TRÀ TẮC  20K", 862, 1500, 22, "#F2F0E6", "Medium", max_width=125),
         text("BÁNH MÌ  30K", 862, 1550, 22, "#F2F0E6", "Medium", max_width=125)]
    prop("chalkboard", b, 1640, CX, "menu", 0)
    def board(level):
        fr = [WOOD_D, "#B5793F", "#C8473B"][level - 1]
        x0, w, y0, h = (785, 155, 1395, 200) if level == 1 else (772, 180, 1370, 226)
        d = aframe(x0, y0, w, h) + [outlined([poly([(x0 + 8, 1640), (x0 + 30, y0 + 5), (x0 + 45, y0 + 5), (x0 + 25, 1640)], WOOD_D), poly([(x0 + w - 15, 1640), (x0 + w - 33, y0 + 5), (x0 + w - 18, y0 + 5), (x0 + w, 1640)], WOOD_D),
                       rect(x0, y0, w, h, "#2F3A37", 8)], 4),
             rect(x0 + 8, y0 + 8, w - 16, h - 16, "none", 6, 'stroke="%s" stroke-width="7"' % fr),
             text("MENU", x0 + w / 2, y0 + 44, 26, "#F2C14E", "Bold")]
        rows = [("CÀ PHÊ  25K", "#F2F0E6"), ("TRÀ TẮC  20K", "#F2F0E6"), ("BẠC XỈU  28K", "#FFD9A0")] + ([("TRÀ ĐÀO  25K", "#FFB3A7")] if level >= 2 else [])
        step = (h - 70) / len(rows)
        for k, (t, c) in enumerate(rows):
            d.append(text(t, x0 + w / 2, y0 + 62 + step * (k + 0.62), 20 if level == 1 else 21, c, "Medium", max_width=w - 34))
        d.append(line(x0 + 24, y0 + 54, x0 + w - 24, y0 + 54, "#F2F0E6", 2))
        if level >= 3:  # đèn rọi + sao
            d += [outlined([rect(x0 + w / 2 - 34, y0 - 26, 68, 16, "#3B3534", 6)], 3), poly([(x0 + w / 2 - 30, y0 - 10), (x0 + w / 2 + 30, y0 - 10), (x0 + w / 2 + 62, y0 + 30), (x0 + w / 2 - 62, y0 + 30)], "#FFE08A", 'opacity="0.35"'),
                  line(x0 + w / 2, y0 - 26, x0 + w / 2, y0 - 40, O, 4)]
        return d
    for lv in (1, 2, 3):
        prop("chalkboard_%d" % lv, board(lv), 1640, CX, "menu", lv)
    hotspot("menu", "Bảng menu: Cà phê 25K · Trà tắc 20K · Bánh mì 30K", CX + 785, 1395, CX + 940, 1640)

    prop("stool_a", stool(470, 1640), 1640, CX)
    prop("stool_b", stool(620, 1690), 1690, CX)
    prop("table_red", low_table(560, 1665, "#D93A30"), 1665, CX)
    # --- bàn ghế thêm (Phase 12): 3 mức, cộng dồn, đặt bên trái quầy ---
    # 0.37.1: bàn ghế dời lên sát quầy (trước nằm giữa lối đi của người qua đường, ai cũng đi xuyên qua);
    # mỗi món là một vật cản riêng (BOXES) để người đi, khách đi vòng qua
    def seats(level):
        items = [("table", 290, 1620, BLUE), ("stool", 222, 1610, "#2F65A7"), ("stool", 358, 1634, "#2F65A7")]
        if level >= 2:
            items = [("parasol", 290, 1604, None)] + items + [("stool", 290, 1666, "#D93A30")]
        if level >= 3:
            items += [("table", 165, 1670, "#D93A30"), ("stool", 115, 1662, "#D93A30"), ("stool", 215, 1682, "#D93A30")]
        d, boxes = [], []
        for (k, x, y, col) in items:
            if k == "table":
                d.append(low_table(x, y, col)); boxes.append([CX + x - 58, y - 38, CX + x + 64, y + 6])
            elif k == "stool":
                d.append(stool(x, y, 0.9, col)); boxes.append([CX + x - 34, y - 26, CX + x + 40, y + 6])
            else:
                d.append(parasol(x, y, "#3F8F6B", "#FDF6E3"))
        return d, boxes
    for lv in (1, 2, 3):
        body, bx = seats(lv)
        BOXES["seats_%d" % lv] = bx
        prop("seats_%d" % lv, body, 1690, CX, "seats", lv)

    # 0.34: bỏ xe trái cây và Dì Chín (đứng yên một chỗ, không hợp lý)

    # ===== cột, biển, thùng rác =====
    for i, dx in enumerate([] if NO_POLES else POLES):
        prop("pole_%d" % i, pole(dx), 1640)
    # Phase 19: ghế đá công viên, bờ sông
    for i, bx in enumerate([Z_PARK[0] + 200, Z_RIVER[0] + 300]):
        prop("zbench_%d" % i, bench(bx, 1420, 230), 1420)   # xếp sau biển tên đường và thùng rác như Phase 0
    b = [oshadow(44, 1680, 34, 24, 0.3), outlined([rect(52, 820, 24, 860, "#F4F1EA", 6)], 3)]
    for k in range(10):
        b.append(rect(52, 830 + k * 86, 24, 42, "#D9463B"))
    b.append(rect(66, 822, 9, 856, "#000000", 0, 'opacity="0.18"'))
    b += [outlined([rect(70, 835, 170, 100, "#2F65A7", 10)], 4), rect(80, 845, 150, 80, "none", 6, 'stroke="#FFFFFF" stroke-width="3"'),
          text("ĐƯỜNG", 155, 875, 22, "#FFFFFF", "Bold"), text("HIÊN NHÀ", 155, 912, 32, "#FFFFFF", "Bold")]
    prop("street_sign", b, 1680, CX - 46)
    b = [oshadow(80, 1660, 130, 44, 0.32), outlined([circle(110 + 44 * DX, 1660 + 44 * DY, 14, "#2E2B2B"), circle(190 + 44 * DX, 1660 + 44 * DY, 14, "#2E2B2B")], 3),
         obox(88, 1650, 124, 172, 42, "#3F8A4F"), obox(80, 1478, 140, 28, 48, "#337443", top="#4FA060"),
         text("GIỮ", 150, 1530, 24, "#E7F2DC", "Bold"), text("PHỐ SẠCH", 150, 1562, 22, "#E7F2DC", "Bold"), text("ĐẸP", 150, 1594, 24, "#E7F2DC", "Bold"),
         outlined([circle(110, 1660, 16, "#2E2B2B"), circle(190, 1660, 16, "#2E2B2B")], 3)]
    prop("bin", b, 1676, CX + 1430)            # dời về gần trạm xe buýt
    hotspot("bin", "Thùng rác — Giữ phố sạch đẹp", CX + 1508, 1450, CX + 1652, 1676)

    # ===== bên trái =====
    prop("parasol", parasol(250, 1590), 1590)
    prop("table_blue", low_table(250, 1660), 1660)
    prop("stool_blue_a", stool(130, 1650, 0.95, BLUE).replace("#F07A6E", "#7FB2DD"), 1650)
    prop("stool_blue_b", stool(370, 1690, 0.95, BLUE).replace("#F07A6E", "#7FB2DD"), 1690)
    hotspot("seat", "Góc ngồi nghỉ dưới dù", 60, 1150, 450, 1700)
    prop("cat", cat(860, 1570), 1641)
    prop("pot_alley", pot(545, 1345, rnd, 0.9), 1345)
    prop("bench_l", bench(840, 1640, 210), 1640)
    prop("bike_red", motorbike(810, 1370, "#D9463B"), 1370)
    prop("bike_blue", motorbike(980, 1385, "#3F7DB5", -1), 1385)
    prop("bike_fix", motorbike(CX + 345, 1375, "#9AA5AD", 1, "#5B4E45"), 1375)
    prop("stool_tu", stool(CX + 185, 1432, 0.8, "#7A8894").replace("#F07A6E", "#A9B6C0"), 1431)
    prop("toolbox", [outlined([rect(CX + 232, 1436, 70, 40, "#D9463B", 6), rect(CX + 252, 1421, 30, 18, "#8E8A82", 5)], 3)], 1478)

    # ===== bên phải =====
    prop("dog", dog(CX + 1040, 1600), 1600)
    prop("pot_c1", pot(2290, 1350, rnd, 0.9, "#8FA8B5"), 1350)
    prop("pot_c2", pot(2610, 1350, rnd, 0.9), 1350)
    prop("bicycle", bicycle(2430, 1400, "#2F9C8F"), 1400)
    prop("bench_r", bench(2960, 1420, 230), 1420)
    b = [sign_post(2830, 1730, 470), outlined([circle(2830, 1220, 62, "#2F65A7")], 4), circle(2830, 1220, 50, "none", 'stroke="#FFFFFF" stroke-width="4"'),
         outlined([rect(2796, 1196, 68, 42, "#FFFFFF", 8)], 2), rect(2804, 1204, 22, 16, "#2F65A7", 3), rect(2832, 1204, 22, 16, "#2F65A7", 3),
         circle(2812, 1240, 7, O), circle(2848, 1240, 7, O),
         outlined([rect(2760, 1300, 140, 70, "#F6F1E6", 8)], 3), text("TRẠM XE BUÝT", 2830, 1330, 17, "#2F65A7", "Bold", max_width=124),
         text("Tuyến 08", 2830, 1356, 18, "#3B2A28", "Medium")]
    prop("bus_stop", b, 1730)
    hotspot("bus", "Trạm xe buýt — tuyến 08", 2750, 1150, 3080, 1740)
    b = [sign_post(3140, 1600, 400),
         outlined([poly([(3040, 1210), (3180, 1210), (3220, 1250), (3180, 1290), (3040, 1290)], "#2F65A7")], 4),
         text("BỜ SÔNG", 3112, 1262, 30, "#FFFFFF", "Bold", max_width=130),
         outlined([rect(3085, 1305, 110, 40, "#F6F1E6", 6)], 3), text("200 m", 3140, 1334, 22, "#3B2A28", "Medium")]
    prop("river_sign", b, 1600)
    hotspot("river", "Biển chỉ đường — xem bản đồ khu phố", 3030, 1200, 3230, 1610, "map")


# ---------------------------------------------------------------- xuất file

SOLID = {"pole_": None, "cat": None, "toolbox": None, "dog": [CX + 1005, CX + 1075], "parasol": [224, 276], "street_sign": [CX + 6, CX + 30],
         "bus_stop": [2818, 2842], "river_sign": [3128, 3152], 
         "cart_style_": None, "canopy_": None, "machine_": None, "cart_deco_": None, "chalkboard_": None, "seats_": None}
# đạo cụ thuộc về quầy cà phê: dời quầy thì đi theo (Phase 19)
STALL_PROPS = ("cart", "canopy_", "machine_", "chalkboard", "seats_")       # theo tiền tố
STALL_EXACT = {"stool_a", "stool_b", "table_red"}
STALL_HOTSPOTS = ("cart", "menu")
# vật cản tĩnh trên vỉa hè (gốc cây, cột điện): [x0, y0, x1, y1]
ZONE_LAMPS = [Z_PARK[0] + 530, Z_PARK[0] + 1130, Z_RIVER[0] + 440, Z_RIVER[0] + 780]
SOLIDS = ([[CX - 180, 1300, CX - 100, 1346], [2683, 1300, 2729, 1348]] + [[dx + 80, 1665, dx + 170, 1760] for dx in ([] if NO_POLES else POLES)]
          + [[tx - 22, 1300, tx + 24, 1348] for tx in ZONE_TREES] + [[lx - 16, 1300, lx + 16, 1334] for lx in ZONE_LAMPS])


def fit_hotspots(sprites):
    """Phase 86: dời vùng chạm của các toà nhà theo vị trí ảnh AI (x theo bề ngang mảnh ghép; y, chỗ đứng giữ nguyên)."""
    by = {sp["id"]: sp for sp in sprites if "id" in sp}
    mapping = {"home": ("h1", 0.2, 0.8), "chutu": ("h7", 0.12, 0.88), "nganhang": ("h2", 0.1, 0.9), "forrent": ("h6", 0.1, 0.9),
               "ubnd": ("ubnd", 0.3, 0.7), "yte": ("yte", 0.15, 0.85), "congan": ("congan", 0.1, 0.9), "sapcho": ("cho", 0.1, 0.9), "qltt": ("h5", 0.1, 0.9)}
    for h in HOTSPOTS:
        if h["id"] not in mapping:
            continue
        bid, a, c = mapping[h["id"]]
        sp = by[bid]
        x0, x1 = int(sp["x"] + sp["w"] * a), int(sp["x"] + sp["w"] * c)
        h["rect"][0], h["rect"][2] = x0, x1
        if h["id"] != "chutu":                       # chỗ đứng của Chú Tư tránh người bán (0.37); Cô Ba giữ nguyên vì cô đứng cố định ở CX + 960
            h["stand"][0] = (x0 + x1) // 2


def ai_lights():
    """Ánh đèn tối cho nhà ảnh AI: quầng sáng ấm ở tầng trệt và cửa sổ tầng trên."""
    L = []
    for sp in STREET2D_LAYOUT:
        if "id" not in sp or sp["id"] == "board":
            continue
        cx = sp["x"] + sp["w"] / 2
        L.append({"t": "glow", "x": cx, "y": sp["y"] + sp["h"] * 0.38, "r": sp["w"] * 0.42, "a": 0.38})
        L.append({"t": "glow", "x": cx, "y": sp["y"] + sp["h"] * 0.8, "r": sp["w"] * 0.4, "ry": 70, "a": 0.4})
    return L


STREET2D_LAYOUT = []
NEAR_ROW = [0]
PROPS2D = {}


def stall_brand():
    """Biển tên quán trên từng xe (đơn vị phố, dx so với chỗ người bán đứng) để game viết tên quán đè lên."""
    out = []
    for c in STALL2D.get("carts", []):
        b = c["brand"]
        cw, ch = round(c["w"] * STALL_K), round(c["h"] * STALL_K)
        x0, y0 = STALL_CART_CX - cw // 2, STALL_CART_BOTTOM - ch
        out.append({"dx": round(x0 + b["cx"] * STALL_K) - (CX + 662), "y": round(y0 + b["cy"] * STALL_K), "w": round(b["w"] * STALL_K), "h": round(b["h"] * STALL_K), "top": y0, "cx": x0 + cw // 2 - (CX + 662)})
    return out
PROP_SCALE = {"parasol": 0.55, "table_blue": 0.7, "table_red": 0.7, "stool_a": 0.7, "stool_b": 0.7, "stool_blue_a": 0.7, "stool_blue_b": 0.7,
              "bike_red": 0.75, "bike_blue": 0.75, "bike_fix": 0.75, "bicycle": 0.8, "pot_alley": 0.7, "pot_c1": 0.7, "pot_c2": 0.7,
              "bench_l": 0.75, "bench_r": 0.75, "zbench_0": 0.75, "zbench_1": 0.75, "bin": 0.8, "street_sign": 0.72, "bus_stop": 0.8, "river_sign": 0.75}
STALL2D = {}     # 0.101.11: xe cà phê 4 cấp + bảng phấn chibi (tools/art/stall_pack.py)
STALL_K = 0.82          # 0.101.38: 0.66 hơi nhỏ so với người (anh góp ý), 0.82 vẫn không che biển SỬA XE CHÚ TƯ
STALL_CART_CX, STALL_CART_BOTTOM = 1723, 1538     # giữa-đáy của xe mới trên phố


def scenery_sprites():
    """Phase 86 đợt 2: cây, cổng + đài phun nước công viên, lan can + sông + đồi bờ sông (ảnh AI, vẽ đè lên khúc SVG)."""
    import json as _j
    with open(os.path.join(HERE, "..", "..", "public", "art", "street2d", "scenery.json"), encoding="utf-8") as f:
        sc = _j.load(f)
    out = []

    def put(key, cx, bottom, scale=1.0, wid=None, h=None, x=None, y=None, sid=None):
        a = sc[key]
        w = round(wid if wid else a["w"] * scale)
        hh = round(h if h else a["h"] * (w / a["w"] if wid else scale))
        out.append({"file": a["file"], "x": round(x if x is not None else cx - w / 2), "y": round(y if y is not None else bottom - hh), "w": w, "h": hh, "top": True, "id": sid or key})

    put("tree_p1", CX - 140, 1348, 0.55, sid="tree_street")
    # 0.101.11: bỏ cây nhỏ ở 2930 (che biển CHO THUÊ)
    for i, tx in enumerate(ZONE_TREES):
        put(["tree_p2", "tree_p4"][i % 2], tx, 1348, 1.0, sid="tree_zone%d" % i)
    # 0.101.89: bỏ ảnh AI dán ở công viên và sông (cây công viên, cổng, đài phun nước, sông, đồi, lan can); giữ nền phố vẽ sẵn
    return out


def lights():
    """Đèn buổi tối (Phase 5): quầng sáng tròn (glow) và ô cửa sáng (rect), toạ độ phố."""
    L = []
    for dx in ([] if NO_POLES else POLES):
        L.append({"t": "glow", "x": dx + 234, "y": 720, "r": 330, "a": 0.85})
        L.append({"t": "glow", "x": dx + 234, "y": 1700, "r": 300, "ry": 90, "a": 0.5})
    L.append({"t": "glow", "x": CX + 610, "y": 1260, "r": 330, "a": 0.8, "stall": True})            # đèn xe cà phê (đi theo quầy)
    L.append({"t": "glow", "x": CX + 610, "y": 1560, "r": 300, "ry": 80, "a": 0.4, "stall": True})
    if AI2D:
        L += ai_lights()
    for (x, y, w, h) in ([] if AI2D else [(CX + 460, 986, 290, 289), (CX + 800, 1015, 310, 260),                 # tiệm Chú Tư, Cô Ba
                         (90, 480, 70, 150), (292, 960, 86, 150), (720, 880, 110, 395),          # nhà bạn, nhà xanh
                         (590, 50, 80, 170), (642, 342, 92, 186),
                         (CX + 475, 40, 110, 190), (CX + 950, 40, 100, 170), (CX + 512, 342, 186, 186), (CX + 830, 320, 200, 170),
                         (2300, 300, 110, 170), (2500, 580, 90, 130), (2452, 870, 70, 405),
                         (2810, 40, 110, 190), (2860, 320, 200, 170)]):
        L.append({"t": "rect", "x": x, "y": y, "w": w, "h": h, "a": 0.55})
    for lx in ZONE_LAMPS:                                                                       # Phase 19: đèn công viên, bờ sông
        L.append({"t": "glow", "x": lx, "y": 930, "r": 300, "a": 0.8})
        L.append({"t": "glow", "x": lx, "y": 1420, "r": 280, "ry": 90, "a": 0.45})
    A, M = Z_ADMIN[0], Z_MARKET[0]
    for (x, y, w, h) in ([] if AI2D else [(A + 114, 400, 86, 150), (A + 358, 400, 86, 150), (A + 166, 900, 86, 170), (A + 700, 600, 80, 120), (A + 696, 900, 90, 150),
                         (A + 1000, 530, 80, 130), (A + 1132, 900, 76, 150), (M + 110, 510, 110, 170), (M + 890, 510, 110, 170),
                         (M + 110, 930, 270, 345), (M + 420, 930, 270, 345), (M + 730, 930, 270, 345), (M + 1150, 870, 220, 405)]):
        L.append({"t": "rect", "x": x, "y": y, "w": w, "h": h, "a": 0.5})
    for k in range(0 if AI2D else 4):
        L.append({"t": "glow", "x": M + 200 + k * 280, "y": 1180, "r": 220, "a": 0.35})
    L.append({"t": "glow", "x": CX + 605, "y": 1130, "r": 240, "a": 0.35, "stall": True})
    L.append({"t": "glow", "x": CX + 955, "y": 1150, "r": 260, "a": 0.4})
    return L


def render_bbox(body, lw, defs=""):
    import io
    import cairosvg
    from PIL import Image
    data = svg(lw, H, body, "bbox", defs)
    png = cairosvg.svg2png(bytestring=data.encode("utf-8"), output_width=lw // 2, output_height=H // 2)
    im = Image.open(io.BytesIO(png)).convert("RGBA")
    bb = im.split()[3].getbbox()
    return im, [max(0, bb[0] * 2 - 6), max(0, bb[1] * 2 - 6), min(lw, bb[2] * 2 + 6), min(H, bb[3] * 2 + 6)]


def main():
    import json
    from PIL import Image
    os.makedirs(os.path.join(OUT, "props"), exist_ok=True)
    for f in os.listdir(OUT):
        if f.endswith(".svg"):
            os.remove(os.path.join(OUT, f))
    for f in os.listdir(os.path.join(OUT, "props")):
        os.remove(os.path.join(OUT, "props", f))

    if AI2D:
        BACKDROP.update(ai_backdrop())
    lw_far, far = layer_far()
    lw_back, back = layer_back()
    lw_main, main_chunks = layer_main()
    lw_front, front = layer_front()
    build_props()
    sky_svg = layer_sky()
    with open(os.path.join(OUT, "sky.svg"), "w", encoding="utf-8") as f:
        f.write(sky_svg)
    layers = [{"name": "sky", "width": W, "parallax": 0, "bbox": [0, 0, W, 1300]}]
    panorama = Image.new("RGBA", (WW // 2, H // 2), (207, 232, 243, 255))
    import io
    import cairosvg
    sprites = []
    if AI2D:
        sdir = os.path.join(OUT, "..", "street2d")
        with open(os.path.join(sdir, "street2d.json"), encoding="utf-8") as f:
            _s2d = json.load(f)
        sprites = _s2d["layout"]
        NEAR_ROW[0] = _s2d["ground"]["brick"]["h"]
        STREET2D_LAYOUT[:] = sprites
        sprites.extend(scenery_sprites())
        for sp in sprites:      # 0.101.24: nhà hồng CHO THUÊ to ra cho ngang các nhà bên cạnh (đáy giữ nguyên)
            if sp.get("id") == "h6":
                nw, nh = round(sp["w"] * 1.22), round(sp["h"] * 1.22)
                sp["x"], sp["y"], sp["w"], sp["h"] = sp["x"] - 20, sp["y"] + sp["h"] - nh, nw, nh
        for sp in sprites:
            im = Image.open(os.path.join(sdir, sp["file"])).convert("RGBA")
            if sp.get("flip"):
                im = im.transpose(Image.FLIP_LEFT_RIGHT)
            im = im.resize((max(1, sp["w"] // 2), max(1, sp["h"] // 2)), Image.LANCZOS)
            panorama.alpha_composite(im, (sp["x"] // 2, sp["y"] // 2)) if sp["x"] >= 0 and sp["y"] >= 0 else None
        fit_hotspots(sprites)
        with open(os.path.join(sdir, "props.json"), encoding="utf-8") as f:
            PROPS2D.update(json.load(f))
        with open(os.path.join(sdir, "stall.json"), encoding="utf-8") as f:
            STALL2D.update(json.load(f))
    for name, lw, body, par, defs in [("far", lw_far, far, 0.25, ""), ("back", lw_back, back, 0.5, ""), ("main", lw_main, None, 1, ROAD_DEFS),
                                      ("front", lw_front, front, 1.25, "")]:
        if name == "main":
            chunks = []
            for i, (vx0, vx1, cbody) in enumerate(main_chunks):
                data = chunk_svg(vx0, vx1, cbody, "main %d" % i, defs)
                with open(os.path.join(OUT, "main_%d.svg" % i), "w", encoding="utf-8") as f:
                    f.write(data)
                png = cairosvg.svg2png(bytestring=data.encode("utf-8"), output_width=(vx1 - vx0) // 2, output_height=H // 2)
                panorama.alpha_composite(Image.open(io.BytesIO(png)).convert("RGBA"), (vx0 // 2, 0))
                chunks.append({"file": "main_%d" % i, "x0": vx0, "x1": vx1, "zone": [CHUNKS[i][0], CHUNKS[i][1]]})
                print("ok main chunk", i, vx0, vx1, len(data) // 1024, "KB")
            layers.append({"name": name, "width": lw, "parallax": par, "bbox": [0, 0, lw, H], "chunks": chunks, "sprites": sprites, **({"near": "brick.jpg", "nearRow": NEAR_ROW[0]} if sprites else {})})
            continue
        with open(os.path.join(OUT, name + ".svg"), "w", encoding="utf-8") as f:
            f.write(svg(lw, H, body, name, defs))
        if AI2D:
            bb = [0, 250, lw, 1408 if name == "back" else 1376] if name in BACKDROP else render_bbox(body, lw, defs)[1]
            layers.append({"name": name, "width": lw, "parallax": par, "bbox": bb, "sprites": BACKDROP.get(name, [])})
        else:
            im, bb = render_bbox(body, lw, defs)
            layers.append({"name": name, "width": lw, "parallax": par, "bbox": bb})
        print("ok", name, lw, bb)

    props = []
    import shutil
    for pid, body, foot in PROPS:
        im, bb = render_bbox(body, WW)
        bw, bh = bb[2] - bb[0], bb[3] - bb[1]
        ai = PROPS2D.get(AI_PROPS.get(pid)) if AI2D else None
        stall_xy = None
        if AI2D and STALL2D:
            if pid.startswith("canopy_"):
                ai = STALL2D["carts"][int(pid[-1])]
                stall_xy = (STALL_CART_CX - round(ai["w"] * STALL_K) // 2, STALL_CART_BOTTOM - round(ai["h"] * STALL_K))
            elif pid == "cart" or pid.startswith(("machine_", "cart_style_", "cart_deco_")):
                ai = {"file": "stall_blank.png", "w": 2, "h": 2}      # đã nằm trong ảnh xe mới
            elif pid.startswith("seats_"):
                ai = seats_ai(int(pid[-1]), bb)
            elif pid.startswith("chalkboard"):
                ai = STALL2D["board"]
                stall_xy = (round((bb[0] + bb[2]) / 2 - ai["w"] * STALL_K / 2) + 40, bb[3] - round(ai["h"] * STALL_K))     # dời sang phải để khỏi che biển tên trên xe
        solid0 = SOLID.get(pid, SOLID.get(pid.rstrip("0123456789"), [bb[0] + bw * 0.14, bb[0] + bw * 0.86]))
        if ai:   # ảnh AI: đặt giữa-đáy trùng bbox cũ (chân đồ vật không đổi chỗ)
            sdir = os.path.join(OUT, "..", "street2d")
            nw, nh = ai["w"], ai["h"]
            k = PROP_SCALE.get(pid, 1.0) if not stall_xy else STALL_K
            if k != 1.0:   # 0.101.11: đồ vỉa hè thu nhỏ cho hợp với nhà và người
                nw, nh = round(nw * k), round(nh * k)
                cxm = (bb[0] + bb[2]) / 2
                if isinstance(solid0, (list, tuple)):
                    solid0 = [cxm + (v - cxm) * k for v in solid0]
            nx, ny = round((bb[0] + bb[2]) / 2 - nw / 2), bb[3] - nh
            if stall_xy:
                nx, ny = stall_xy
            src_im = Image.open(os.path.join(sdir, ai["file"])).convert("RGBA")
            if k != 1.0:
                src_im = src_im.resize((nw, nh), Image.LANCZOS)
            src_im.save(os.path.join(OUT, "props", pid + ".png"))
            pim = Image.new("RGBA", (WW // 2, H // 2), (0, 0, 0, 0))
            sm = src_im.resize((max(1, nw // 2), max(1, nh // 2)), Image.LANCZOS)
            pim.alpha_composite(sm, (max(0, nx // 2), max(0, ny // 2)))
            im, bb, bw, bh = pim, [nx, ny, nx + nw, ny + nh], nw, nh
            data = None
        else:
            data = ('<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="%d %d %d %d">\n<title>%s — Góc Phố Việt (original vector art)</title>\n%s\n</svg>\n'
                % (bw, bh, bb[0], bb[1], bw, bh, pid, body))
        if data:
            with open(os.path.join(OUT, "props", pid + ".svg"), "w", encoding="utf-8") as f:
                f.write(data)
        # phần chân chiếm chỗ trên vỉa hè (vật cản): [x0, x1]; None = đi xuyên được
        solid = solid0
        info = {"id": pid, "x": bb[0], "y": bb[1], "w": bw, "h": bh, "foot": foot, "solid": solid, "im": im}
        if ai:
            info["file"] = "props/" + pid + ".png"
        if pid in VARIANT:
            info["group"], info["lv"] = VARIANT[pid]
        if pid in BOXES:
            info["boxes"] = BOXES[pid]
        if pid.startswith(STALL_PROPS) or pid in STALL_EXACT:
            info["stall"] = True                                  # đi theo quầy khi dời sang khu khác
        props.append(info)
    for p in sorted(props, key=lambda p: p["foot"]):
        im = p.pop("im")
        if p.get("lv", 0) == 0:   # ảnh toàn cảnh: quầy ở trạng thái ban đầu
            panorama.alpha_composite(im)
    panorama.save(os.path.join(HERE, "..", "..", "docs", "art", "street_panorama.png"))
    # Phase 19: ảnh nhỏ từng khu cho bảng Bản đồ
    zdir = os.path.join(OUT, "zones")
    os.makedirs(zdir, exist_ok=True)
    for zid, (a, c) in {"hoasua": (1260, 2340), "admin": (Z_ADMIN[0] + 40, Z_ADMIN[0] + 1120), "cho": (Z_MARKET[0] + 20, Z_MARKET[0] + 1100),
                        "congvien": (Z_PARK[0] + 120, Z_PARK[0] + 1200), "bosong": (Z_RIVER[0] + 180, Z_RIVER[0] + 1260)}.items():
        panorama.crop((a // 2, 560 // 2, c // 2, 1460 // 2)).resize((300, 250), Image.LANCZOS).convert("RGB").save(os.path.join(zdir, zid + ".png"), optimize=True)
    print("props", len(props), "hotspots", len(HOTSPOTS))
    with open(os.path.join(OUT, "layers.json"), "w", encoding="utf-8") as f:
        json.dump({"width": WW, "height": H, "focusY": 1380, "layers": layers, "props": props, "hotspots": [dict(h, stall=True) if h["id"] in STALL_HOTSPOTS else h for h in HOTSPOTS], "solids": SOLIDS, "lights": lights(), "walk": [40, 1304, WW - 40, 1772], "stallBrand": stall_brand()}, f, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
