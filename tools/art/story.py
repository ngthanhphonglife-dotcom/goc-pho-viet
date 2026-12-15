"""Tranh minh hoạ cho phần mở đầu (Phase 29) — hình vector gốc vẽ bằng mã; mỗi cảnh có hai bản (_m / _f) theo nhân vật nam / nữ.
Chạy: python3 tools/art/story.py  →  public/art/story/*.svg (từ 0.101.14 không còn SVG nào trong public/art/story được dùng; tranh mở đầu và chân dung lấy từ tools/art/story_pack.py)
"""
import os
from svgkit import O, circle, ellipse, group, line, outlined, path, poly, rect, stroke, text

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "public", "art", "story")
W, H = 1080, 680


def j(*a):
    return "\n".join(x if isinstance(x, str) else "\n".join(x) for x in a)


import characters as C

BY_ID = {c["id"]: c for c in C.CHARS}
# người chỉ có trong phần mở đầu
EXTRA = {
    "boss": dict(id="boss", skin="#EBB98F", hair="#55504E", top="#FFFFFF", sleeve="long", pants="#2E3440", shoes="#2E2B2B", head=C.head_grey, torso=C.t_tie("#A6192E"), glasses=True),
    "mate": dict(id="mate", skin=C.SKIN, hair="#4A3328", top="#DCE9F5", sleeve="long", pants="#55607A", skirt="#55607A", shoes="#2E2B2B", head=C.head_bob, torso=C.t_blazer),
    "guard": dict(id="guard", skin="#EBB98F", hair="#2E2B2B", top="#7A8894", sleeve="short", pants="#3B3F4A", shoes="#2E2B2B", cap="#3B3F4A", band="#D8D4CC", head=C.head_officer, torso=C.t_polo),
}
EXTRA.update({
    "batam": dict(id="batam", skin="#EBB98F", hair="#8E8A82", top="#7A5AA6", sleeve="short", pants="#3B3A40", shoes="#7A4B2E", head=C.head_bun, torso=C.t_woman, glasses=True),
    "me": dict(id="me", skin=C.SKIN, hair="#5A4A42", top="#3F8F7A", sleeve="short", pants="#3B3A40", shoes="#7A4B2E", head=C.head_coba, torso=C.t_woman, hand=C.basket),
    "hanh": dict(id="hanh", skin=C.SKIN, hair="#2E2B2B", top="#22497A", sleeve="long", pants="#2E3440", skirt="#2E3440", shoes="#2E2B2B", head=C.head_bob, torso=C.t_blazer, hand=C.clipboard),
    "totruong": dict(id="totruong", skin="#EBB98F", hair="#BDB8B0", top="#F4F1EA", sleeve="short", pants="#55607A", shoes="#3B2A28", head=C.head_grey, torso=C.t_polo, hand=C.clipboard),
    "cout": dict(id="cout", skin="#E0A878", hair="#3B2A28", top="#8A9A5B", sleeve="long", pants="#55504E", shoes="#3B2A28", head=C.head_hat, torso=C.t_polo),
    # Phase 34: đối thủ đầu phố và mối hàng chợ đầu mối
    "khoa": dict(id="khoa", skin=C.SKIN, hair="#2E2B2B", top="#2F7F8A", sleeve="short", pants="#3B3A40", shoes="#F6F1E6", head=C.head_spiky, torso=C.t_polo),
    "hai": dict(id="hai", skin="#E0A878", hair="#3B2A28", top="#C9643B", sleeve="short", pants="#3B3A40", shoes="#7A4B2E", head=C.head_woman, torso=C.t_woman, hand=C.basket),
    "khachla": dict(id="khachla", skin=C.SKIN, hair="#4A3328", top="#E6A94B", sleeve="short", pants="#55607A", shoes="#F6F1E6", head=C.head_part, torso=C.t_polo),
})
# chân dung dùng trong các chuyện đời sống (Phase 31): public/art/story/p_<id>.svg
PEOPLE = ["boss", "mate", "guard", "batam", "me", "hanh", "totruong", "khachla", "cout", "khoa", "hai"]
HERO = "m"
# trước khi ra bán: còn mặc đồ đi làm
WORK = {
    "m": dict(id="work_m", skin=C.SKIN, hair="#2E2B2B", top="#FFFFFF", sleeve="long", pants="#3B3A40", shoes="#2E2B2B", head=C.head_man, torso=C.t_tie("#3F7DB5")),
    "f": dict(id="work_f", skin=C.SKIN, hair="#3A2A22", top="#F6D9C8", sleeve="long", pants="#3B3A40", skirt="#3B3A40", shoes="#2E2B2B", head=C.head_woman, torso=C.t_blazer),
}


def person(cid, x, y, face="normal", s=1.0, flip=False):
    """Một người đứng, chân đặt tại (x, y). cid = "hero" → chủ quầy theo giới tính đang vẽ."""
    if cid == "hero":
        cid = "player_f" if HERO == "f" else "player"
    c = WORK[HERO] if cid == "work" else EXTRA.get(cid) or BY_ID[cid]
    return group(C.standing(c, C.parts_of(c), face), 'transform="translate(%d,%d) scale(%s,%s)"' % (x, y, -s if flip else s, s))


def frame(body, title, bg):
    return ('<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d">\n<title>%s — Góc Phố Việt (original vector art)</title>\n'
            '<rect width="%d" height="%d" fill="%s"/>\n%s\n</svg>\n') % (W, H, W, H, title, W, H, bg, body)


def office():
    """Văn phòng lúc 9 giờ tối: bàn làm việc, màn hình bảng tính, chồng hồ sơ, cửa sổ thành phố đêm."""
    win = j(outlined([rect(600, 60, 420, 300, "#22304F", 10)], 6),
            [rect(620 + i * 46, 360 - h, 34, h, c) for i, (h, c) in enumerate([(120, "#2F4270"), (190, "#394E82"), (90, "#2F4270"), (230, "#42599A"), (150, "#394E82"), (200, "#2F4270"), (110, "#42599A"), (170, "#394E82")])],
            [rect(628 + (k % 8) * 46 + (k % 3) * 8, 190 + (k * 37) % 150, 8, 10, "#FFD98A") for k in range(26)],
            circle(960, 110, 26, "#FFF3C4"), line(810, 60, 810, 360, O, 6), line(600, 210, 1020, 210, O, 6))
    clock = j(outlined([circle(300, 120, 58, "#FFFDF4")], 6), line(300, 120, 300, 82, O, 6), line(300, 120, 268, 120, O, 6), circle(300, 120, 6, O),
              text("21:00", 300, 220, 34, "#A6192E"))
    desk = j(outlined([rect(40, 470, 1000, 40, "#B5793F", 8)], 6), rect(80, 510, 30, 170, "#8A5A2B"), rect(970, 510, 30, 170, "#8A5A2B"))
    monitor = j(outlined([rect(330, 250, 330, 200, "#3B3A40", 14)], 6), rect(346, 266, 298, 168, "#EAF2FB", 6),
                [line(346, 290 + r * 24, 644, 290 + r * 24, "#B8C9DD", 2) for r in range(6)], [line(396 + c * 62, 266, 396 + c * 62, 434, "#B8C9DD", 2) for c in range(4)],
                rect(346, 266, 298, 24, "#5B8DD9"), [rect(404 + c * 62, 296 + ((c * 3 + 1) % 5) * 24, 46, 14, "#F2B63C", 3) for c in range(4)],
                outlined([rect(470, 450, 50, 22, "#55504E", 4)], 5), outlined([rect(430, 462, 130, 12, "#55504E", 6)], 5))
    papers = j([outlined([rect(110 + (k % 2) * 8, 440 - k * 14, 180, 16, "#FFFDF4" if k % 2 else "#F1E8D2", 3)], 4) for k in range(9)],
               outlined([rect(132, 300, 150, 20, "#D4483B", 4)], 4), text("GẤP", 207, 316, 16, "#FFFFFF"))
    cup = j(outlined([path("M720,410 L790,410 L782,470 L728,470 Z", "#FFFFFF")], 5), stroke("M790,424 q26,4 8,30", O, 5), ellipse(755, 414, 30, 7, "#5A3A26"))
    lamp = j(stroke("M880,470 L880,380 Q880,330 930,320", O, 8), outlined([path("M905,300 L975,320 L960,360 L900,342 Z", "#F2B63C")], 5),
             poly([(905, 342), (960, 360), (1010, 470), (850, 470)], "#FFF3C4", 'opacity="0.28"'))
    return frame(j(rect(0, 0, W, 470, "#3E4763"), rect(0, 380, W, 90, "#37405A"), win, clock, lamp, person("work", 770, 640, "sad", 1.25, True), desk, papers, monitor, cup), "Văn phòng buổi tối", "#3E4763")


def resign():
    """Lá đơn xin nghỉ việc trên bàn và thùng đồ cá nhân."""
    letter = group(j(outlined([rect(-190, -250, 380, 500, "#FFFDF4", 10)], 6), text("ĐƠN XIN NGHỈ VIỆC", 0, -180, 30, "#A6192E"),
                     [line(-150, -120 + k * 44, 150 - (k % 3) * 40, -120 + k * 44, "#C9BFAE", 6) for k in range(7)],
                     stroke("M40,200 q30,-40 60,-6 q20,20 50,-20", "#2F65A7", 5), line(30, 214, 170, 214, O, 3)), 'transform="translate(190,470) rotate(-6) scale(0.5)"')
    pen = group(j(outlined([rect(-8, -110, 16, 190, "#2F65A7", 6)], 4), poly([(-8, 80), (8, 80), (0, 108)], "#3B3A40")), 'transform="translate(330,520) rotate(52) scale(0.5)"')
    box = group(j(outlined([path("M660,330 L1000,330 L980,590 L680,590 Z", "#C99A5B")], 6), outlined([rect(640, 300, 380, 44, "#B5793F", 8)], 6), rect(790, 360, 80, 30, "#A56B33", 8),
            outlined([rect(700, 190, 70, 120, "#8FB7E6", 6)], 5), outlined([rect(790, 220, 120, 90, "#FFFDF4", 6)], 5), line(806, 244, 894, 244, "#C9BFAE", 5), line(806, 268, 880, 268, "#C9BFAE", 5),
            outlined([path("M930,300 L920,230 L990,230 L980,300 Z", "#C8553B")], 5),
            [outlined([ellipse(955 + dx, 200 + dy, 20, 34, "#6FA35A", 'transform="rotate(%d %d %d)"' % (r, 955 + dx, 200 + dy))], 4) for dx, dy, r in [(-22, 0, -24), (0, -18, 0), (22, 0, 24)]]), 'transform="translate(440,290) scale(0.52)"')
    wall = j(rect(0, 0, W, 520, "#F3E3C0"), outlined([rect(70, 60, 250, 170, "#FFFDF4", 8)], 5), stroke("M95,200 L150,150 L200,175 L290,90", "#2FA35A", 7), text("QUÝ 3", 195, 100, 22, "#6B5A4A", "Medium"),
             outlined([rect(830, 40, 190, 480, "#C9A46A", 8)], 6), circle(860, 290, 8, O))
    people = j(person("mate", 930, 600, "surprised", 1.1, True), person("boss", 420, 640, "surprised", 1.25), person("work", 640, 640, "normal", 1.25, True))
    return frame(j(wall, people, rect(0, 520, W, 160, "#B5793F"), rect(0, 520, W, 14, "#8A5A2B"), letter, pen, box), "Đơn xin nghỉ việc", "#F3E3C0")


def cart():
    """Chiếc xe cà phê cũ treo biển BÁN XE."""
    ground = j(rect(0, 520, W, 160, "#C9B79A"), rect(0, 520, W, 12, "#A8977C"), [line(k * 180, 532, k * 180 - 60, 680, "#B7A588", 4) for k in range(8)])
    wall = j(rect(0, 0, W, 520, "#E9D8B8"), [rect(60 + k * 260, 80, 180, 240, "#D9C7A0", 10) for k in range(4)], outlined([rect(820, 150, 200, 370, "#7A9C8A", 8)], 6), circle(990, 340, 8, O))
    body = j(outlined([rect(250, 300, 420, 200, "#C9A46A", 14)], 7), rect(266, 316, 388, 60, "#B8915A", 8), text("CÀ PHÊ", 460, 440, 54, "#7A4B2E"),
             stroke("M300,330 l20,24 M560,470 l34,-12 M610,340 l-18,30", "#8A6A3A", 4),
             outlined([circle(330, 520, 46, "#3B3A40")], 7), circle(330, 520, 16, "#8E8A82"), outlined([circle(600, 520, 46, "#3B3A40")], 7), circle(600, 520, 16, "#8E8A82"),
             stroke("M670,330 L740,300 L740,360", O, 9))
    roof = j(line(270, 300, 270, 150, O, 9), line(650, 300, 650, 150, O, 9), outlined([path("M220,170 L700,170 L680,110 L240,110 Z", "#B9B2A5")], 7),
             [poly([(240 + k * 55, 170), (295 + k * 55, 170), (267 + k * 55, 198)], "#D8D2C6" if k % 2 else "#A6192E", 'stroke="%s" stroke-width="5" stroke-linejoin="round"' % O) for k in range(8)])
    sign = group(j(line(0, -70, 0, -20, O, 5), outlined([rect(-110, -20, 220, 110, "#FFFDF4", 10)], 6), text("BÁN XE", 0, 28, 40, "#A6192E"), text("còn tốt · chính chủ", 0, 66, 20, "#6B5A4A", "Medium")),
                 'transform="translate(460,236) rotate(-4)"')
    return frame(j(wall, ground, ellipse(465, 566, 250, 18, "#000000", 'opacity="0.14"'), roof, body, sign, person("ongbay", 120, 610, "talk", 1.05), person("work", 900, 610, "normal", 1.05, True)), "Xe cà phê cũ", "#E9D8B8")


def spot():
    """Góc phố Hiên Nhà buổi sớm: gốc cây, vỉa hè, một ô trống kẻ vạch chờ chiếc xe."""
    sky = j(rect(0, 0, W, 420, "#FBE3C0"), circle(860, 210, 70, "#FFD98A"), circle(860, 210, 110, "#FFE7B0", 'opacity="0.5"'))
    houses = j(outlined([rect(40, 130, 250, 290, "#E7B866", 8)], 6), outlined([rect(300, 90, 280, 330, "#F1DFC0", 8)], 6), outlined([rect(590, 150, 240, 270, "#C98A7A", 8)], 6),
               [outlined([rect(x, y, 60, 80, "#8FB7E6", 6)], 5) for x, y in [(80, 180), (190, 180), (340, 140), (470, 140), (340, 260), (630, 200), (730, 200)]],
               outlined([rect(110, 300, 110, 120, "#7A4B2E", 6)], 5), outlined([rect(330, 370, 220, 50, "#A6192E", 6)], 5), text("TẠP HOÁ", 440, 406, 30, "#FFF3DF"))
    pave = j(rect(0, 420, W, 170, "#E3CDA8"), rect(0, 420, W, 10, "#C4AE8A"), [line(k * 120, 430, k * 120, 590, "#D2BC97", 3) for k in range(10)], rect(0, 590, W, 90, "#77706A"), rect(0, 590, W, 10, "#A8A29A"),
             [rect(60 + k * 220, 632, 110, 10, "#F2EEE6", 4) for k in range(5)])
    tree = j(outlined([path("M900,430 C906,330 890,260 930,190 L962,196 C940,270 950,340 950,430 Z", "#7B5235")], 6),
             [outlined([circle(930 + dx, 150 + dy, r, "#6FA35A")], 6) for dx, dy, r in [(-80, 10, 70), (0, -40, 86), (80, 10, 70), (-30, 50, 60), (50, 56, 58)]],
             [circle(930 + dx, 150 + dy, 7, ["#B58AD8", "#C6A2E6", "#A274CC"][i % 3]) for i, (dx, dy) in enumerate( [(-100, -10), (-50, -60), (10, -90), (60, -50), (110, 0), (-20, 20), (40, 40), (-70, 50), (90, 60), (0, -20)])])
    slot = j(rect(430, 448, 300, 120, "none", 12, 'stroke="#A6192E" stroke-width="7" stroke-dasharray="22 14"'), text("?", 580, 536, 90, "#A6192E"))
    board = j(line(250, 470, 250, 560, O, 7), outlined([rect(170, 450, 160, 70, "#2F65A7", 8)], 5), text("HIÊN NHÀ", 250, 496, 26, "#FFFFFF"))
    return frame(j(sky, houses, pave, tree, board, slot, person("chutu", 90, 580, "happy", 0.95), person("work", 820, 585, "surprised", 1.0, True)), "Góc phố Hiên Nhà", "#FBE3C0")


def dayone():
    """Sáng đầu tiên: chiếc xe đã sơn sửa đứng ở góc phố, mặt trời lên."""
    sky = j(rect(0, 0, W, 430, "#FFE9C7"), circle(200, 250, 90, "#FFD27A"), circle(200, 250, 150, "#FFE2A8", 'opacity="0.5"'),
            [stroke("M%d,%d l%d,%d" % (200 + dx * 170, 250 + dy * 170, dx * 60, dy * 60), "#FFD27A", 8) for dx, dy in [(1, 0), (0.7, -0.7), (0, -1), (-0.7, -0.7), (0.92, -0.38), (0.38, -0.92)]])
    pave = j(rect(0, 430, W, 250, "#E3CDA8"), rect(0, 430, W, 10, "#C4AE8A"), [line(k * 120, 440, k * 120 - 40, 680, "#D2BC97", 3) for k in range(11)])
    body = j(outlined([rect(380, 300, 420, 200, "#E7B866", 14)], 7), rect(396, 316, 388, 60, "#D9A552", 8),   # chữ trên thân xe do màn mở đầu viết theo tên người chơi đang gõ
             outlined([circle(460, 520, 46, "#3B3A40")], 7), circle(460, 520, 16, "#D8D4CC"), outlined([circle(730, 520, 46, "#3B3A40")], 7), circle(730, 520, 16, "#D8D4CC"), stroke("M800,330 L870,300 L870,360", O, 9))
    roof = j(line(400, 300, 400, 150, O, 9), line(780, 300, 780, 150, O, 9), outlined([path("M350,170 L830,170 L810,110 L370,110 Z", "#A6192E")], 7),
             [poly([(370 + k * 55, 170), (425 + k * 55, 170), (397 + k * 55, 198)], "#FFF3DF" if k % 2 else "#A6192E", 'stroke="%s" stroke-width="5" stroke-linejoin="round"' % O) for k in range(8)])
    kit = j(outlined([rect(450, 240, 50, 60, "#D8D4CC", 8)], 5), outlined([rect(520, 220, 44, 80, "#FFFFFF", 8)], 5), outlined([path("M600,250 L650,250 L644,300 L606,300 Z", "#FFFFFF")], 5), ellipse(625, 254, 22, 5, "#5A3A26"),
            [stroke("M%d,%d q10,-18 0,-34 q-10,-16 0,-32" % (625 + k * 14, 236), "#FFFFFF", 5, 'opacity="0.9"') for k in (-1, 0, 1)])
    stools = j([j(outlined([rect(x - 34, 500, 68, 16, "#D93A30", 6)], 5), line(x - 24, 516, x - 30, 570, O, 7), line(x + 24, 516, x + 30, 570, O, 7)) for x in (210, 300)])
    sign = j(line(930, 430, 930, 560, O, 7), outlined([rect(860, 380, 150, 80, "#2F3A37", 8)], 5), text("MỞ CỬA", 935, 430, 28, "#F2C14E"))
    return frame(j(sky, pave, ellipse(595, 566, 260, 18, "#000000", 'opacity="0.14"'), person("hero", 95, 600, "happy", 1.05), stools, roof, body, kit, sign), "Ngày đầu tiên", "#FFE9C7")


def room():
    """Phòng trọ nhỏ: giường, cửa sổ, chiếc xe cà phê dựng ngoài sân."""
    wall = j(rect(0, 0, W, 470, "#EFE3CC"), rect(0, 470, W, 210, "#C9A77A"), rect(0, 470, W, 10, "#A8875C"), [line(k * 150, 480, k * 150 - 50, 680, "#B8966A", 3) for k in range(9)])
    win = j(outlined([rect(620, 80, 360, 250, "#BFE3F5", 10)], 6), line(800, 80, 800, 330, O, 6), line(620, 205, 980, 205, O, 6),
            group(j(outlined([rect(0, 60, 150, 70, "#E7B866", 8)], 4), outlined([path("M-14,60 L164,60 L150,30 L0,30 Z", "#A6192E")], 4), circle(34, 140, 16, "#3B3A40"), circle(116, 140, 16, "#3B3A40")), 'transform="translate(660,150) scale(0.9)"'),
            poly([(620, 80), (700, 80), (660, 330), (620, 330)], "#F2C14E", 'opacity="0.55"'), poly([(980, 80), (900, 80), (940, 330), (980, 330)], "#F2C14E", 'opacity="0.55"'))
    bed = j(outlined([rect(60, 420, 430, 90, "#8A5A2B", 10)], 6), outlined([rect(70, 380, 410, 60, "#FFFDF4", 14)], 5), outlined([rect(84, 350, 120, 50, "#F6D9C8", 16)], 5),
            outlined([path("M230,384 L480,384 L480,440 L230,440 Z", "#7FA8D9")], 5), rect(80, 510, 24, 50, "#6B4423"), rect(446, 510, 24, 50, "#6B4423"))
    shelf = j(outlined([rect(80, 150, 260, 18, "#8A5A2B", 4)], 5), outlined([rect(100, 96, 34, 54, "#C8553B", 4)], 4), outlined([rect(140, 106, 28, 44, "#3F7DB5", 4)], 4), outlined([rect(174, 90, 30, 60, "#6FA35A", 4)], 4),
              outlined([path("M250,150 L242,110 L300,110 L292,150 Z", "#FFFFFF")], 4), ellipse(271, 113, 26, 6, "#5A3A26"))
    cal = j(outlined([rect(400, 110, 120, 140, "#FFFDF4", 8)], 5), rect(400, 110, 120, 34, "#A6192E", 8), text("CN", 460, 136, 24, "#FFFFFF"), text("TIỀN TRỌ", 460, 200, 20, "#A6192E"), circle(460, 222, 14, "none", 'stroke="#A6192E" stroke-width="4"'))
    fan = j(line(560, 560, 560, 470, O, 8), outlined([circle(560, 430, 46, "#DCE9F5")], 6), circle(560, 430, 10, O), outlined([rect(530, 556, 60, 14, "#55504E", 6)], 5))
    return frame(j(wall, win, shelf, cal, bed, fan, person("hero", 880, 640, "normal", 1.1, True)), "Phòng trọ", "#EFE3CC")


def portrait(cid):
    c = EXTRA[cid]
    return ('<svg xmlns="http://www.w3.org/2000/svg" width="280" height="280" viewBox="-140 -335 280 280">\n<title>%s — Góc Phố Việt (original vector art)</title>\n'
            '<circle cx="0" cy="-195" r="134" fill="#FFF3DF"/>\n%s\n</svg>\n') % (cid, C.standing(c, C.parts_of(c), "normal").split("\n", 1)[1])


SCENES = {"room": room, "office": office, "resign": resign, "cart": cart, "spot": spot, "dayone": dayone}

if __name__ == "__main__":
    import cairosvg
    from PIL import Image
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT):
        os.remove(os.path.join(OUT, f))
    for cid in PEOPLE:
        with open(os.path.join(OUT, "p_" + cid + ".svg"), "w", encoding="utf-8") as f:
            f.write(portrait(cid))
    sheet = Image.new("RGB", (W // 2 * 6, H // 2 * 2), "white")
    for i, (name, fn, g) in enumerate([(n + "_" + g, f, g) for g in "mf" for n, f in SCENES.items()]):
        HERO = g
        data = fn()
        with open(os.path.join(OUT, name + ".svg"), "w", encoding="utf-8") as f:
            f.write(data)
        tmp = os.path.join(OUT, "_" + name + ".png")
        cairosvg.svg2png(bytestring=data.encode("utf-8"), write_to=tmp, output_width=W // 2)
        sheet.paste(Image.open(tmp).convert("RGB"), ((i % 6) * (W // 2), (i // 6) * (H // 2)))
        os.remove(tmp)
        print("ok", name, len(data))
    sheet.save(os.path.join(HERE, "..", "..", "docs", "art", "story_preview.png"))
