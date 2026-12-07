#!/usr/bin/env python3
"""Biểu tượng nguyên liệu và đồ uống (Phase 7) — vẽ vector gốc, 256×256, cùng phong cách viền nâu."""
import os

from svgkit import O, circle, ellipse, group, line, outlined, path, poly, rect, stroke, text

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "public", "art", "items")
W = 5


def j(*a):
    return "\n".join(x if isinstance(x, str) else "\n".join(x) for x in a)


def bean(x, y, rot, s=1.0):
    return group(j(outlined([ellipse(0, 0, 44 * s, 30 * s, "#6B3F22")], W), stroke("M%d,0 Q0,%d %d,0" % (-34 * s, 12 * s, 34 * s), "#3F2413", 5),
                   ellipse(-12 * s, -12 * s, 14 * s, 6 * s, "#9A6B45", 'opacity="0.7"')), 'transform="translate(%d,%d) rotate(%d)"' % (x, y, rot))


def i_beans():
    return j(bean(92, 150, -25), bean(168, 160, 30), bean(130, 92, 10))


def i_condensed():
    return j(outlined([rect(62, 70, 132, 140, "#F4F1EA", 14), ellipse(128, 70, 66, 18, "#D9D6CF")], W), rect(62, 104, 132, 70, "#C8362E"),
             ellipse(128, 139, 34, 24, "#FFFFFF"), text("SỮA", 128, 148, 26, "#C8362E", "Bold"), ellipse(128, 70, 46, 10, "#BDB8B0"))


def i_milk():
    return j(outlined([poly([(76, 96), (128, 44), (180, 96)], "#EAF3FA"), rect(76, 96, 104, 120, "#FFFFFF", 8)], W), rect(76, 130, 104, 46, "#4E9ACF"),
             text("SỮA TƯƠI", 128, 162, 18, "#FFFFFF", "Bold", max_width=92), line(128, 46, 128, 96, O, 4), poly([(110, 62), (146, 62), (128, 44)], "#4E9ACF"))


def i_sugar():
    return j(outlined([path("M70,84 Q128,60 186,84 L196,210 Q128,226 60,210 Z", "#FFFDF4")], W), stroke("M76,92 Q128,108 180,92", "#D9C7A0", 5),
             text("ĐƯỜNG", 128, 166, 30, "#B5473F", "Bold"), rect(108, 54, 40, 26, "#D9C7A0", 6, 'stroke="%s" stroke-width="5"' % O))


def i_ice():
    s = []
    for (x, y, r) in [(68, 118, -8), (128, 96, 6), (112, 156, 10)]:
        s.append(group(j(outlined([rect(0, 0, 74, 70, "#CFE9F7", 14)], W), poly([(10, 12), (40, 12), (10, 40)], "#FFFFFF", 'opacity="0.8"')), 'transform="translate(%d,%d) rotate(%d)"' % (x, y, r)))
    return j(s)


def i_tea():
    leaf = lambda x, y, r: group(j(outlined([path("M0,0 Q26,-30 52,0 Q26,30 0,0 Z", "#6FA35A")], 4), line(4, 0, 48, 0, "#3C6B36", 3)), 'transform="translate(%d,%d) rotate(%d)"' % (x, y, r))
    return j(outlined([path("M70,90 L186,90 L196,214 L60,214 Z", "#8FBF6F"), rect(64, 70, 128, 26, "#6FA35A", 8)], W), ellipse(128, 156, 40, 36, "#F4F1EA"), leaf(104, 160, -20), text("TRÀ", 128, 126, 22, "#FFFFFF", "Bold"))


def i_kumquat():
    k = lambda x, y, r: j(outlined([circle(x, y, r, "#F2A23A")], W), ellipse(x - r * 0.3, y - r * 0.35, r * 0.3, r * 0.18, "#FFD98A"), circle(x + r * 0.1, y - r * 0.92, 5, "#3C6B36"))
    return j(k(98, 150, 46), k(166, 142, 40), outlined([path("M118,96 Q150,56 186,74 Q160,104 118,96 Z", "#6FA35A")], 4), line(124, 94, 178, 76, "#3C6B36", 3))


def i_peach():
    jar = outlined([rect(62, 78, 132, 150, "#FBE3C0", 22), rect(74, 52, 108, 34, "#D4483B", 10)], W)
    slice_ = lambda x, y, a: f'<g transform="rotate({a} {x} {y})">' + j(outlined([path(f"M{x - 30},{y} Q{x},{y - 40} {x + 30},{y} Q{x},{y + 14} {x - 30},{y} Z", "#F6A552")], 4), path(f"M{x - 16},{y - 6} Q{x},{y - 22} {x + 16},{y - 6}", "none", 'stroke="#FFD9A0" stroke-width="5" stroke-linecap="round"')) + "</g>"
    return j(jar, rect(74, 104, 108, 112, "#F9D08B", 14, 'opacity="0.55"'), slice_(110, 142, -18), slice_(150, 172, 14), slice_(112, 198, 8), rect(82, 112, 12, 60, "#FFFFFF", 6, 'opacity="0.6"'))


GLASS = "M70,70 L186,70 L172,222 Q128,232 84,222 Z"


def glass(layers, garnish=""):
    """Ly thuỷ tinh; layers = [(màu, phần cao 0–1 từ đáy)] chồng lên nhau."""
    s = ['<clipPath id="g"><path d="%s"/></clipPath>' % GLASS, outlined([path(GLASS, "#F4FAFD")], W)]
    y = 226
    body = []
    for col, frac in layers:
        h = 150 * frac
        body.append(rect(60, y - h, 140, h + 1, col))
        y -= h
    for (x, yy, r) in [(98, 112, 10), (140, 104, -12), (120, 142, 6)]:
        body.append(group(rect(0, 0, 30, 28, "#FFFFFF", 7, 'opacity="0.45"'), 'transform="translate(%d,%d) rotate(%d)"' % (x, yy, r)))
    s.append(group(j(body), 'clip-path="url(#g)"'))
    s.append(stroke(GLASS, O, 6))
    s.append(poly([(84, 84), (98, 84), (104, 200), (94, 200)], "#FFFFFF", 'opacity="0.35"'))
    s.append(outlined([rect(146, 30, 12, 150, "#D93A30", 5)], 3))
    s.append(garnish)
    return j(s)


def i_cup():
    return j(outlined([path(GLASS, "#F4FAFD")], W), poly([(84, 84), (98, 84), (104, 200), (94, 200)], "#FFFFFF", 'opacity="0.7"'),
             stroke("M78,150 L178,150", "#D5E6EE", 4), stroke("M82,190 L174,190", "#D5E6EE", 4))


def slice_kumquat():
    return j(outlined([circle(182, 78, 26, "#F2A23A")], 4), circle(182, 78, 17, "#FFD98A"), line(165, 78, 199, 78, "#F2A23A", 3), line(182, 61, 182, 95, "#F2A23A", 3))


def up_canopy():
    top = [(36, 150), (220, 150), (196, 78), (60, 78)]
    b = [outlined([rect(58, 150, 12, 76, "#7A4B2E", 4), rect(186, 150, 12, 76, "#7A4B2E", 4)], 4), outlined([poly(top, "#FFF3E0")], W)]
    for k in range(0, 6, 2):
        t0, t1 = k / 6, (k + 1) / 6
        b.append(poly([(60 + 136 * t0, 78), (60 + 136 * t1, 78), (36 + 184 * t1, 150), (36 + 184 * t0, 150)], "#C8473B"))
    b.append(outlined([circle(36 + 184 * (k + 0.5) / 6, 152, 15, "#C8473B" if k % 2 == 0 else "#FFF3E0") for k in range(6)], 4))
    return j(b)


def up_machine():
    return j(outlined([rect(52, 70, 152, 150, "#D4483B", 16), rect(40, 54, 176, 26, "#E9E7E2", 10)], W), rect(70, 98, 116, 50, "#3B2A28", 8),
             outlined([circle(98, 123, 13, "#F2F0EA"), circle(158, 123, 13, "#F2F0EA")], 4), outlined([rect(114, 160, 28, 22, "#8E8A82", 4)], 4),
             outlined([poly([(108, 190), (148, 190), (143, 220), (113, 220)], "#FFFFFF")], 4))


def up_menu():
    return j(outlined([poly([(60, 236), (82, 60), (100, 60), (82, 236)], "#7A4B2E"), poly([(174, 236), (156, 60), (174, 60), (196, 236)], "#7A4B2E"), rect(48, 44, 160, 150, "#2F3A37", 12)], W),
             rect(60, 56, 136, 126, "none", 8, 'stroke="#B5793F" stroke-width="8"'), text("MENU", 128, 96, 30, "#F2C14E", "Bold"),
             line(78, 120, 178, 120, "#F2F0E6", 5), line(78, 142, 164, 142, "#F2F0E6", 5), line(78, 164, 172, 164, "#FFD9A0", 5))


def up_seats():
    def st(x, y, c):
        return outlined([rect(x - 34, y - 62, 68, 16, c, 6), poly([(x - 30, y - 48), (x - 20, y - 48), (x - 26, y), (x - 36, y)], c), poly([(x + 20, y - 48), (x + 30, y - 48), (x + 36, y), (x + 26, y)], c)], 4)
    return j(outlined([rect(70, 104, 116, 18, "#2F65A7", 6), poly([(84, 120), (96, 120), (90, 196), (78, 196)], "#2F65A7"), poly([(160, 120), (172, 120), (178, 196), (166, 196)], "#2F65A7")], W),
             outlined([rect(104, 78, 18, 28, "#FFFFFF", 4), rect(134, 74, 18, 32, "#C98A4B", 4)], 3), st(52, 226, "#D93A30"), st(204, 226, "#D93A30"))


ICONS = {
    "up_canopy": up_canopy, "up_machine": up_machine, "up_menu": up_menu, "up_seats": up_seats,
    "ing_beans": i_beans, "ing_condensed": i_condensed, "ing_milk": i_milk, "ing_sugar": i_sugar, "ing_ice": i_ice, "ing_tea": i_tea, "ing_kumquat": i_kumquat, "ing_cup": i_cup, "ing_peach": i_peach,
    "drink_den": lambda: glass([("#3B2318", 0.9)]),
    "drink_sua": lambda: glass([("#F1DFC0", 0.25), ("#8A5632", 0.65)]),
    "drink_bacxiu": lambda: glass([("#F6EAD2", 0.6), ("#B98A5E", 0.3)]),
    "drink_tratac": lambda: glass([("#E9A23B", 0.9)], slice_kumquat()),
    "drink_tradao": lambda: glass([("#F0865A", 0.9)], outlined([path("M160,74 Q184,50 204,80 Q184,104 160,74 Z", "#F7B58A")], 4)),
    # món theo mùa (Phase 20)
    "drink_com": lambda: glass([("#8A5632", 0.5), ("#F1DFC0", 0.15), ("#B9D989", 0.25)], j(*[circle(x, y, 5, "#7FB24A", 'stroke="%s" stroke-width="2"' % O) for (x, y) in [(96, 82), (118, 76), (142, 84), (130, 92), (106, 94)]])),
    "drink_cacao": lambda: glass([("#6B3F2A", 0.82), ("#F6EAD2", 0.1)], j(stroke("M100,60 q-10,-14 0,-28 q10,-14 0,-28", "#B9B2A8", 5), stroke("M130,56 q-10,-14 0,-28 q10,-14 0,-28", "#B9B2A8", 5))),
    "drink_muttac": lambda: glass([("#D9822B", 0.88)], j(slice_kumquat(), outlined([circle(104, 150, 13, "#F2B544"), circle(140, 176, 12, "#F2B544")], 3))),
    "drink_trasua": lambda: glass([("#C99A6B", 0.7), ("#F6EAD2", 0.2)], j(*[circle(x, y, 9, "#3B2318") for (x, y) in [(92, 212), (112, 216), (134, 212), (154, 216), (102, 198), (146, 198)]])),
}


# ----- Phase 46: món của riêng quán (ly có nhãn sao vàng) -----
def star_badge(cx=86, cy=196, r=30):
    import math
    pts = []
    for i in range(10):
        rr = r if i % 2 == 0 else r * 0.45
        a = math.radians(-90 + i * 36)
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    return outlined([circle(cx, cy, r + 8, "#FFF6DD"), poly(pts, "#F2B544")], 4)


ICONS["drink_rieng_cf"] = lambda: glass([("#3B2318", 0.55), ("#7A4A2C", 0.3)], j(stroke("M100,58 q-8,-12 0,-24", "#B9B2A8", 5), star_badge()))
ICONS["drink_rieng_sua"] = lambda: glass([("#F1DFC0", 0.3), ("#A06A40", 0.45), ("#F6EAD2", 0.12)], star_badge())
ICONS["drink_rieng_tra"] = lambda: glass([("#D9822B", 0.5), ("#F2B544", 0.35)], j(outlined([circle(166, 76, 16, "#F7B58A")], 4), star_badge()))


# ----- 0.45: đồ nghề trên quầy pha (kéo thả) -----
STEEL = "#C9CDD3"
STEEL_D = "#9AA1A9"


def t_phin():
    return j(outlined([rect(70, 150, 116, 22, STEEL, 8), path("M86,74 L170,74 L162,150 L94,150 Z", STEEL), rect(80, 60, 96, 18, STEEL_D, 8)], W),
             stroke("M98,92 L158,92", STEEL_D, 4), stroke("M100,116 L156,116", STEEL_D, 4),
             outlined([rect(108, 44, 40, 18, STEEL_D, 6), circle(128, 40, 8, STEEL_D)], 4))


def t_kettle():
    return j(outlined([path("M66,214 L190,214 L176,110 Q128,90 80,110 Z", "#D8DDE2"), path("M176,128 Q214,112 222,80 L230,86 Q222,130 182,150 Z", "#D8DDE2"),
                       ellipse(128, 104, 50, 14, STEEL), rect(118, 84, 20, 14, "#4B2E2E", 5)], W),
             stroke("M84,104 Q70,60 128,52 Q186,60 172,104", "#4B2E2E", 9), poly([(90, 130), (100, 130), (96, 200), (86, 200)], "#FFFFFF", 'opacity="0.5"'),
             stroke("M118,36 q-8,-10 0,-20", "#B9B2A8", 5), stroke("M140,32 q-8,-10 0,-20", "#B9B2A8", 5))


def t_shaker():
    return j(outlined([path("M84,104 L172,104 L162,222 L94,222 Z", STEEL), path("M90,70 L166,70 L172,104 L84,104 Z", "#D8DDE2"), rect(112, 40, 32, 32, STEEL_D, 8)], W),
             stroke("M86,104 L170,104", STEEL_D, 5), poly([(100, 116), (110, 116), (108, 210), (100, 210)], "#FFFFFF", 'opacity="0.5"'))


def t_spoon():
    return j(outlined([rect(118, 40, 14, 160, STEEL, 6), ellipse(125, 206, 22, 30, STEEL)], W), ellipse(119, 200, 7, 12, "#FFFFFF", 'opacity="0.6"'))


def t_tray():
    return j(outlined([rect(28, 130, 200, 64, "#5A3A28", 14), rect(40, 140, 176, 44, "#7A5238", 10)], W), text("GIAO MÓN", 128, 170, 24, "#F6E7C1", "Bold"))


def t_coffee_jar():
    return j(outlined([rect(66, 80, 124, 140, "#E9DCC6", 20), rect(76, 54, 104, 32, "#8A5632", 10)], W), rect(76, 110, 104, 90, "#6B3F22", 14),
             text("CÀ PHÊ", 128, 150, 22, "#F6E7C1", "Bold"), text("bột phin", 128, 178, 16, "#F2C14E", "Medium"))


def t_teapot():
    return j(outlined([ellipse(128, 156, 70, 58, "#F4F1EA"), path("M186,150 Q226,128 230,96 L238,100 Q234,146 196,170 Z", "#F4F1EA"), path("M58,140 Q24,140 30,172 Q36,196 64,186", "none"),
                       ellipse(128, 100, 34, 10, "#D9D6CF"), circle(128, 86, 10, "#6FA35A")], W),
             stroke("M60,140 Q28,140 34,170 Q40,192 66,182", O, 9), path("M84,150 Q128,130 172,150", "none", 'stroke="#6FA35A" stroke-width="8"'))


def t_cups():
    one = lambda dx, dy: outlined([path("M%d,%d L%d,%d L%d,%d L%d,%d Z" % (80 + dx, 70 + dy, 176 + dx, 70 + dy, 164 + dx, 200 + dy, 92 + dx, 200 + dy), "#F4FAFD")], W)
    return j(one(-10, 22), one(0, 10), one(10, 0), poly([(100, 84), (112, 84), (116, 190), (106, 190)], "#FFFFFF", 'opacity="0.7"'))


def t_ice_bucket():
    return j(outlined([path("M62,104 L194,104 L180,220 L76,220 Z", "#6FA8DC"), rect(56, 94, 144, 20, "#4E8CC4", 8)], W),
             group(j(outlined([rect(0, 0, 44, 40, "#CFE9F7", 9)], 4)), 'transform="translate(84,62) rotate(-10)"'),
             group(j(outlined([rect(0, 0, 44, 40, "#CFE9F7", 9)], 4)), 'transform="translate(128,58) rotate(12)"'),
             text("ĐÁ", 128, 172, 30, "#FFFFFF", "Bold"))


ICONS.update({"tool_phin": t_phin, "tool_kettle": t_kettle, "tool_shaker": t_shaker, "tool_spoon": t_spoon, "tool_tray": t_tray,
              "tool_coffee": t_coffee_jar, "tool_teapot": t_teapot, "tool_cups": t_cups, "tool_ice": t_ice_bucket})


# ----- 0.47: các máy trên quầy pha (máy xay cà phê, máy pha espresso, máy xay đá, máy dập nắp ly, ấm siêu tốc) -----
RED = "#C8473B"
DARK = "#3B2A28"


def t_grinder():
    """Máy xay cà phê: phễu hạt trên đỉnh, thân đứng, nút xay, vòi bột và cốc hứng."""
    beans = j(*[ellipse(x, y, 9, 6, "#6B3F22", 'stroke="%s" stroke-width="2"' % O) for (x, y) in [(110, 46), (128, 40), (146, 48), (118, 58), (138, 60), (128, 52)]])
    return j(outlined([path("M88,30 L168,30 L150,82 L106,82 Z", "#EAF3F7"), rect(84, 80, 88, 120, RED, 14), rect(72, 196, 112, 24, DARK, 8)], W),
             group(beans, 'opacity="0.95"'), poly([(96, 36), (106, 36), (112, 76), (104, 76)], "#FFFFFF", 'opacity="0.6"'),
             outlined([circle(128, 112, 16, "#F2F0EA")], 4), circle(128, 112, 6, DARK),
             outlined([rect(118, 150, 20, 22, STEEL_D, 4)], 4), rect(96, 92, 10, 90, "#FFFFFF", 5, 'opacity="0.25"'))


def t_grounds():
    """Cốc hứng bột cà phê vừa xay."""
    return j(outlined([path("M70,110 L186,110 L174,214 Q128,226 82,214 Z", STEEL), rect(176, 128, 46, 18, STEEL_D, 8)], W),
             path("M76,118 Q128,84 180,118 Z", "#5A3420", 'stroke="%s" stroke-width="4"' % O),
             j(*[circle(x, y, 3, "#8A5632") for (x, y) in [(110, 108), (126, 100), (142, 106), (120, 112), (150, 112)]]),
             poly([(88, 128), (98, 128), (100, 204), (92, 204)], "#FFFFFF", 'opacity="0.5"'))


def t_espresso():
    """Máy pha espresso: thân đỏ, đồng hồ áp suất, đầu chiết, vòi hơi bên phải, khay hứng."""
    return j(outlined([rect(30, 50, 196, 120, RED, 16), rect(22, 36, 212, 22, "#E9E7E2", 10), rect(40, 196, 176, 22, STEEL_D, 6)], W),
             outlined([circle(70, 92, 20, "#F2F0EA")], 4), line(70, 92, 80, 82, DARK, 4),
             outlined([rect(100, 166, 56, 20, STEEL, 6)], 4),
             outlined([path("M200,160 L208,160 L214,206 L204,206 Z", STEEL)], 4),
             rect(40, 64, 176, 10, "#FFFFFF", 5, 'opacity="0.25"'), outlined([circle(176, 92, 10, "#F2C14E"), circle(204, 92, 10, "#7FB24A")], 3))


def t_pf():
    """Tay cầm máy pha (portafilter)."""
    return j(outlined([rect(130, 116, 104, 26, DARK, 12), ellipse(92, 128, 62, 34, STEEL), rect(68, 150, 48, 14, STEEL_D, 4)], W),
             ellipse(92, 122, 46, 20, "#8A8F96"), ellipse(84, 116, 16, 6, "#FFFFFF", 'opacity="0.5"'))


def t_tamper():
    """Cây nén bột."""
    return j(outlined([rect(108, 40, 40, 110, "#7A4B2E", 18), rect(118, 146, 20, 22, STEEL_D, 4), ellipse(128, 186, 52, 18, STEEL), rect(76, 168, 104, 18, STEEL)], W),
             rect(116, 52, 8, 80, "#FFFFFF", 4, 'opacity="0.3"'))


def t_crusher():
    """Máy xay đá bào: phễu trong suốt có đá, thân xanh, nút xay, máng ra đá."""
    cubes = j(*[group(outlined([rect(0, 0, 26, 24, "#CFE9F7", 6)], 3), 'transform="translate(%d,%d) rotate(%d)"' % (x, y, r)) for (x, y, r) in [(98, 40, -10), (126, 34, 8), (112, 58, 4), (142, 56, -6)]])
    return j(outlined([path("M84,26 L172,26 L160,86 L96,86 Z", "#EAF3F7"), rect(78, 84, 100, 112, "#4E9ACF", 14), rect(66, 192, 124, 26, DARK, 8)], W),
             cubes, outlined([circle(128, 116, 15, "#F2F0EA")], 4), circle(128, 116, 6, DARK),
             outlined([poly([(110, 156), (146, 156), (140, 178), (116, 178)], STEEL_D)], 4), rect(90, 96, 10, 84, "#FFFFFF", 5, 'opacity="0.3"'))


def t_crushed():
    """Chén đá bào."""
    flakes = j(*[circle(x, y, r, "#FFFFFF", 'stroke="#9CC9E0" stroke-width="2"') for (x, y, r) in [(96, 112, 14), (122, 100, 16), (150, 108, 14), (110, 122, 12), (138, 124, 13), (166, 120, 10)]])
    return j(outlined([path("M60,126 L196,126 Q190,206 128,214 Q66,206 60,126 Z", "#F4F1EA")], W), flakes,
             path("M74,140 Q128,150 182,140", "none", 'stroke="#D9D6CF" stroke-width="5"'))


def t_sealer():
    """Máy dập nắp ly: khung trắng, cần gạt trên đỉnh, cuộn màng, khay đặt ly."""
    return j(outlined([rect(60, 60, 136, 40, "#F4F1EA", 10), rect(60, 96, 30, 110, "#F4F1EA", 8), rect(166, 96, 30, 110, "#F4F1EA", 8), rect(48, 200, 160, 22, DARK, 8),
                       rect(196, 30, 14, 70, DARK, 7), circle(203, 28, 13, RED)], W),
             outlined([ellipse(128, 160, 34, 10, STEEL_D)], 4), rect(96, 112, 64, 8, "#F2C14E", 4), text("DẬP NẮP", 128, 86, 18, RED, "Bold"))


def t_ekettle():
    """Ấm siêu tốc trên đế điện."""
    return j(outlined([rect(54, 196, 148, 26, DARK, 10), path("M74,196 L182,196 L170,96 Q128,78 86,96 Z", "#F4F6F8"),
                       path("M170,108 Q214,110 210,160 Q206,186 176,184", "none"), path("M88,104 L60,82 L70,74 L96,96 Z", "#F4F6F8")], W),
             stroke("M172,112 Q208,114 204,158 Q200,180 178,180", O, 10), ellipse(128, 92, 40, 10, "#D9DEE3"),
             rect(98, 120, 16, 60, "#9FD3EA", 6, 'opacity="0.7"'), circle(150, 208, 5, "#7FB24A"))


ICONS.update({"tool_grinder": t_grinder, "tool_grounds": t_grounds, "tool_espresso": t_espresso, "tool_pf": t_pf, "tool_tamper": t_tamper,
              "tool_crusher": t_crusher, "tool_crushed": t_crushed, "tool_sealer": t_sealer, "tool_ekettle": t_ekettle})


# ----- Phase 43: bánh mì và đồ ăn kèm -----
CRUST = "#D9934A"
CRUST_D = "#B8722F"


def baguette(cx, cy, w=200, h=64, rot=-12, fill=CRUST):
    """Ổ bánh mì Việt: dài, hai đầu thon, vài đường rạch."""
    body = path("M%d,%d Q%d,%d %d,%d Q%d,%d %d,%d Q%d,%d %d,%d Q%d,%d %d,%d Z" % (-w // 2, 0, -w // 2 + 10, -h // 2 - 6, 0, -h // 2, w // 2 - 10, -h // 2 - 6, w // 2, 0, w // 2 - 10, h // 2 + 6, 0, h // 2, -w // 2 + 10, h // 2 + 6, -w // 2, 0), fill)
    cuts = j(*[stroke("M%d,%d q12,-8 26,-4" % (x, -h // 4), CRUST_D, 4) for x in range(-w // 2 + 40, w // 2 - 40, 34)])
    shine = path("M%d,%d Q0,%d %d,%d" % (-w // 2 + 30, -h // 3, -h // 2 + 4, w // 2 - 40, -h // 3), "none", 'stroke="#F6C98A" stroke-width="5" stroke-linecap="round" opacity="0.8"')
    return group(j(outlined([body], W), cuts, shine), 'transform="translate(%d,%d) rotate(%d)"' % (cx, cy, rot))


def i_bread():
    return j(baguette(128, 120, 210, 66, -14), baguette(128, 168, 190, 60, -4, "#E3A35E"))


def i_pate():
    return j(outlined([ellipse(128, 176, 74, 26, STEEL), rect(54, 110, 148, 66, "#E9E7E2"), ellipse(128, 110, 74, 26, STEEL)], W),
             rect(54, 124, 148, 40, "#8A5632"), text("PA-TÊ", 128, 152, 26, "#F6E7C1", "Bold"), ellipse(128, 106, 54, 14, "#C9CDD3"))


def i_cha():
    leaf = outlined([path("M40,170 Q128,96 216,150 Q150,214 40,170 Z", "#6FA35A")], W)
    roll = outlined([rect(70, 112, 120, 64, "#F2E3D0", 30)], W)
    slice_ = outlined([ellipse(188, 150, 30, 34, "#F7EADB")], 4)
    return j(leaf, roll, slice_, circle(188, 150, 18, "#EADBC6"), stroke("M84,124 L176,124", "#E1CDB3", 4))


def i_dochua():
    strips = j(*[rect(x, 116 + (i % 3) * 18, 10, 64, c, 4, 'transform="rotate(%d %d %d)"' % (r, x, 140)) for i, (x, c, r) in enumerate([(84, "#F28C28", -12), (104, "#FFFFFF", 8), (124, "#F28C28", -6), (144, "#FFFFFF", 14), (164, "#F28C28", 4)])])
    herbs = outlined([path("M82,96 Q104,60 128,92 Q150,58 176,96 Q128,110 82,96 Z", "#6FA35A")], 4)
    return j(outlined([rect(64, 90, 128, 134, "#EAF3F7", 20)], W), strips, herbs, rect(72, 102, 12, 100, "#FFFFFF", 6, 'opacity="0.5"'))


def i_egg():
    egg = lambda x, y, r: j(outlined([ellipse(x, y, 34, 44, "#F8EEDC")], W), ellipse(x - 10, y - 16, 9, 14, "#FFFFFF", 'opacity="0.8"'))
    return j(egg(98, 150, 0), egg(158, 140, 0))


def fried_egg(cx=128, cy=128, s=1.0):
    white = path("M%d,%d Q%d,%d %d,%d Q%d,%d %d,%d Q%d,%d %d,%d Z" % (cx - 70 * s, cy, cx - 50 * s, cy - 60 * s, cx, cy - 52 * s, cx + 66 * s, cy - 48 * s, cx + 68 * s, cy + 6 * s, cx + 40 * s, cy + 60 * s, cx - 70 * s, cy), "#FFFDF7")
    return j(outlined([white], 4), outlined([circle(cx + 4 * s, cy, 24 * s, "#F7B733")], 4), ellipse(cx - 4 * s, cy - 8 * s, 8 * s, 5 * s, "#FFE08A"))


def t_fried():
    return fried_egg()


def t_oven():
    """Lò nướng nhỏ để bàn: cửa kính, hai núm vặn, đèn đỏ."""
    return j(outlined([rect(26, 70, 204, 140, "#C8473B", 18), rect(40, 92, 132, 96, "#3B2A28", 10)], W),
             rect(48, 100, 116, 80, "#5A3E33", 8), stroke("M54,170 L158,170", "#F2A23A", 5), stroke("M54,116 L158,116", "#F2A23A", 5),
             outlined([circle(200, 112, 13, "#F2F0EA"), circle(200, 156, 13, "#F2F0EA")], 4), circle(200, 188, 5, "#FFB020"),
             outlined([rect(40, 206, 22, 14, DARK, 4), rect(194, 206, 22, 14, DARK, 4)], 3))


def t_pan():
    """Chảo chiên trên bếp gas mini."""
    return j(outlined([rect(40, 176, 156, 40, "#3D3A38", 10)], W), ellipse(118, 178, 50, 8, "#6EC6FF", 'opacity="0.8"'),
             outlined([ellipse(118, 150, 86, 34, "#4A4744"), rect(196, 140, 54, 18, DARK, 9)], W), ellipse(118, 146, 70, 24, "#6A6662"))


def t_knife():
    return j(outlined([path("M40,150 L186,118 L196,132 L54,170 Q38,168 40,150 Z", STEEL)], W),
             outlined([rect(190, 112, 52, 22, "#7A4B2E", 8, 'transform="rotate(-12 216 123)"')], 4),
             stroke("M60,152 L176,126", "#FFFFFF", 4), j(*[stroke("M%d,%d l4,8" % (64 + i * 18, 166 - i * 4), STEEL_D, 3) for i in range(6)]))


def t_sauce():
    """Chai tương ớt bóp."""
    return j(outlined([rect(92, 84, 72, 136, "#D93A30", 22), path("M110,84 L146,84 L136,46 L120,46 Z", "#F2F0EA"), rect(124, 26, 8, 22, "#F2F0EA", 3)], W),
             rect(98, 126, 60, 56, "#FFF3DF", 8), text("ỚT", 128, 162, 26, "#D93A30", "Bold"), rect(100, 96, 10, 110, "#FFFFFF", 5, 'opacity="0.35"'))


def t_paper():
    """Giấy gói bánh mì."""
    return j(outlined([poly([(40, 80), (206, 62), (220, 186), (52, 204)], "#F6EBD2")], W),
             stroke("M70,100 L190,86", "#C9A46A", 4), stroke("M74,130 L196,116", "#C9A46A", 4), stroke("M78,160 L200,146", "#C9A46A", 4),
             text("GÓC PHỐ", 136, 186, 18, "#B5473F", "Bold"))


def t_basket():
    """Rổ bánh mì."""
    weave = j(*[stroke("M%d,150 L%d,214" % (x, x + 6), "#9A6B3A", 4) for x in range(56, 206, 18)])
    return j(baguette(110, 120, 170, 52, -24), baguette(150, 124, 170, 52, 18, "#E3A35E"),
             outlined([path("M40,140 L216,140 L196,220 L60,220 Z", "#C8955F")], W), weave, stroke("M44,152 L212,152", "#9A6B3A", 5))


def t_board():
    """Thớt gỗ."""
    return j(outlined([rect(24, 90, 208, 110, "#C98F55", 24), circle(206, 112, 8, "#8A5A2E")], W), stroke("M44,118 L190,118", "#B57B45", 4), stroke("M44,160 L200,160", "#B57B45", 4))


def banhmi(filling_egg=False):
    """Ổ bánh mì xẻ có nhân, gói giấy một đầu."""
    s = [group(j(outlined([path("M30,150 Q30,112 70,104 L210,90 Q236,92 232,122 Q230,150 200,156 L60,176 Q30,178 30,150 Z", CRUST)], W)), "")]
    s.append(path("M50,140 Q130,114 220,112", "none", 'stroke="#8A5632" stroke-width="10" stroke-linecap="round"'))
    if filling_egg:
        s.append(fried_egg(128, 118, 0.55))
    else:
        s.append(path("M64,132 Q130,108 210,106 L208,118 Q130,122 66,142 Z", "#F2E3D0", 'stroke="%s" stroke-width="3"' % O))
    s.append(j(*[rect(x, 104 - (x - 70) // 8, 8, 26, c, 3, 'transform="rotate(-20 %d 110)"' % x) for x, c in [(90, "#F28C28"), (120, "#6FA35A"), (150, "#F28C28"), (176, "#6FA35A")]]))
    s.append(outlined([poly([(150, 150), (236, 136), (240, 200), (162, 214)], "#F6EBD2")], W))
    s.append(text("GÓC PHỐ", 198, 186, 16, "#B5473F", "Bold"))
    return j(s)


ICONS.update({"ing_bread": i_bread, "ing_pate": i_pate, "ing_cha": i_cha, "ing_dochua": i_dochua, "ing_egg": i_egg,
              "tool_oven": t_oven, "tool_pan": t_pan, "tool_knife": t_knife, "tool_sauce": t_sauce, "tool_paper": t_paper, "tool_basket": t_basket,
              "tool_board": t_board, "tool_fried": t_fried, "tool_loaf": lambda: baguette(128, 128, 236, 76, 0), "food_banhmi": lambda: banhmi(False), "food_banhmitrung": lambda: banhmi(True)})


# ---------------------------------------------------------------- Phase 60: thực đơn theo buổi (xôi, nước cam, sữa chua, chè)
def i_xoi():
    """Nồi xôi: nồi nhôm, xôi trắng đầy, hơi bốc lên."""
    return j(outlined([rect(46, 120, 164, 100, "#C9CED3", 18), rect(30, 128, 24, 16, "#9AA1A8", 6), rect(202, 128, 24, 16, "#9AA1A8", 6)], W),
             outlined([path("M52,124 Q128,64 204,124 Z", "#FBF7EE")], W),
             *[circle(x, y, 4, "#E8E0CF") for (x, y) in [(96, 110), (120, 98), (146, 102), (170, 114), (132, 116)]],
             stroke("M100,74 q-10,-14 0,-28", "#B9B2A8", 5), stroke("M150,70 q-10,-14 0,-28", "#B9B2A8", 5))


def i_topping():
    """Chén đậu xanh đánh nhuyễn và hành phi."""
    return j(outlined([path("M40,128 L216,128 Q206,212 128,214 Q50,212 40,128 Z", "#F6F1E6")], W),
             outlined([path("M52,128 Q128,78 204,128 Z", "#F2C14E")], 4),
             *[ellipse(x, y, 9, 5, "#A8662E") for (x, y) in [(96, 116), (124, 104), (150, 112), (174, 122), (112, 124), (140, 124)]])


def i_orange():
    """Cam sành: vỏ xanh ngả vàng, một trái bổ đôi."""
    whole = j(outlined([circle(96, 146, 54, "#8DB84A")], W), ellipse(80, 126, 18, 10, "#C9DE8A"), circle(96, 94, 5, "#3C6B36"))
    half = j(outlined([circle(170, 160, 44, "#F2A23A")], W), circle(170, 160, 32, "#FFC66A"),
             *[line(170, 160, 170 + int(30 * c), 160 + int(30 * s_), "#F2A23A", 3) for (c, s_) in [(1, 0), (0.5, 0.87), (-0.5, 0.87), (-1, 0), (-0.5, -0.87), (0.5, -0.87)]])
    return j(whole, half, outlined([path("M98,92 Q126,60 150,74 Q126,96 98,92 Z", "#6FA35A")], 4))


def i_yogurt():
    """Hũ sữa chua thuỷ tinh, nắp giấy bạc."""
    return j(outlined([path("M76,92 L180,92 L170,214 Q128,224 86,214 Z", "#FFFDF7")], W),
             rect(82, 96, 92, 26, "#F4EEDF", 4), outlined([rect(70, 76, 116, 22, "#C9CED3", 6)], W),
             rect(92, 132, 70, 30, "#E2483D", 6, 'opacity="0.9"'), text("SỮA CHUA", 127, 153, 14, "#FFFFFF", "Bold"))


def i_redbean():
    """Chén đậu đỏ nấu."""
    return j(outlined([path("M40,128 L216,128 Q206,212 128,214 Q50,212 40,128 Z", "#F6F1E6")], W),
             outlined([path("M52,128 Q128,84 204,128 Z", "#8E2F2A")], 4),
             *[ellipse(x, y, 10, 7, "#B5473F", 'stroke="%s" stroke-width="2"' % O) for (x, y) in [(90, 118), (114, 106), (140, 104), (164, 114), (102, 124), (130, 120), (156, 124)]])


def i_coconut():
    """Trái dừa bổ đôi, nước cốt trắng."""
    return j(outlined([path("M36,130 Q36,220 128,222 Q220,220 220,130 Z", "#7A4B2E")], W),
             outlined([ellipse(128, 130, 92, 26, "#FBF7EE")], W), ellipse(128, 130, 72, 16, "#FFFFFF"),
             outlined([path("M160,60 Q196,40 214,78 Q186,92 160,60 Z", "#6FA35A")], 4))


def xoi_leaf():
    """Xôi gói lá chuối, rắc đậu xanh, hành phi."""
    return j(outlined([path("M24,176 L128,72 L232,176 Q128,214 24,176 Z", "#6FA35A")], W), stroke("M128,76 L128,196", "#3C6B36", 3),
             outlined([path("M58,170 Q128,86 198,170 Q128,196 58,170 Z", "#FBF7EE")], W),
             outlined([path("M84,160 Q128,112 172,160 Q128,174 84,160 Z", "#F2C14E")], 3),
             *[ellipse(x, y, 8, 4, "#A8662E") for (x, y) in [(108, 146), (128, 138), (148, 148), (122, 156)]])


ICONS.update({"ing_xoi": i_xoi, "ing_topping": i_topping, "ing_orange": i_orange, "ing_yogurt": i_yogurt, "ing_redbean": i_redbean, "ing_coconut": i_coconut,
              "food_xoi": xoi_leaf,
              "drink_camep": lambda: glass([("#F5A623", 0.88)], outlined([circle(176, 70, 26, "#FFC66A")], 4)),
              "drink_suachua": lambda: glass([("#FBF7EE", 0.55), ("#F1DFC0", 0.12), ("#FFFFFF", 0.2)], j(*[circle(x, y, 7, "#E9F4F8", 'stroke="#B9D2DD" stroke-width="2"') for (x, y) in [(96, 84), (120, 78), (144, 86), (108, 92), (132, 94)]])),
              "drink_che": lambda: glass([("#8E2F2A", 0.4), ("#E9F4F8", 0.25), ("#FBF7EE", 0.18)], j(*[ellipse(x, y, 9, 6, "#B5473F") for (x, y) in [(96, 206), (118, 212), (142, 206), (160, 212), (108, 196), (150, 196)]]))})


# ---------------------------------------------------------------- Phase 69: bếp trong quán — bánh mì chảo, bánh mì thập cẩm
def banhmi_chao():
    """Chảo gang hình bầu dục trên đế gỗ: hai trứng ốp la, pa-tê, chả, một khúc bánh mì bên cạnh."""
    board = outlined([path("M18,196 Q18,170 60,168 L196,168 Q238,170 238,196 Q238,222 196,224 L60,224 Q18,222 18,196 Z", "#B57B45")], W)
    pan = outlined([ellipse(118, 150, 96, 56, "#3D3A38"), rect(206, 136, 44, 18, DARK, 9)], W)
    inner = ellipse(118, 148, 82, 44, "#5A5652")
    return j(board, pan, inner, fried_egg(88, 140, 0.52), fried_egg(140, 128, 0.48),
             outlined([ellipse(150, 172, 26, 12, "#8A5632")], 3), outlined([rect(70, 162, 46, 18, "#F2E3D0", 8)], 3),
             j(*[rect(x, 120 + (x % 3) * 4, 6, 18, c, 3, 'transform="rotate(-30 %d 128)"' % x) for x, c in [(56, "#6FA35A"), (176, "#F28C28"), (186, "#6FA35A")]]),
             baguette(60, 92, 110, 40, -18))


ICONS.update({"food_banhmichao": banhmi_chao,
              "food_banhmithapcam": lambda: j(banhmi(False), fried_egg(150, 108, 0.42))})


def main():
    import cairosvg
    from PIL import Image
    import io
    os.makedirs(OUT, exist_ok=True)
    sheet = Image.new("RGBA", (128 * len(ICONS), 128), (245, 237, 224, 255))
    for i, (name, fn) in enumerate(ICONS.items()):
        data = '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">\n<title>%s — Góc Phố Việt (original vector art)</title>\n%s\n</svg>\n' % (name, fn())
        with open(os.path.join(OUT, name + ".svg"), "w", encoding="utf-8") as f:
            f.write(data)
        sheet.alpha_composite(Image.open(io.BytesIO(cairosvg.svg2png(bytestring=data.encode(), output_width=128, output_height=128))).convert("RGBA"), (i * 128, 0))
    sheet.save(os.path.join(HERE, "..", "..", "docs", "art", "items_preview.png"))
    print("ok", len(ICONS))


if __name__ == "__main__":
    main()
