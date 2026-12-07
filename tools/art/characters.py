#!/usr/bin/env python3
"""
Nhân vật Góc Phố Việt — vẽ vector gốc, dạng chibi, tách bộ phận để chuyển động bằng xương.

Mỗi nhân vật xuất 1 tấm SVG (atlas) chứa các bộ phận; characters.json ghi vị trí từng bộ phận và điểm khớp (pivot).
Nhân vật nhìn về bên phải (3/4); game lật ngang khi quay trái.
"""
import io
import json
import math
import os

from svgkit import O, cel, circle, ellipse, group, line, outlined, path, poly, rect, stroke

from svgkit import shade as shade_hex
import svgkit
svgkit.SIDE = False  # 2026-12 (v2): thay dải sáng – tối mờ bằng bóng mảng cứng (cel) ở từng bộ phận

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "public", "art", "chars")
PAD = 8

EYES = [(-8, -58), (34, -58)]


def j(*a):
    return "\n".join(x if isinstance(x, str) else "\n".join(x) for x in a)


# ---------------------------------------------------------------- mặt (dùng chung)

def eye(x, y, r=1.0):
    """Mắt tròn to kiểu chibi: lòng đen nâu, hai đốm sáng, viền mi trên đậm."""
    return j(ellipse(x, y, 7.5 * r, 10.5 * r, "#2B1E1C"), ellipse(x, y + 3 * r, 5 * r, 6 * r, "#5A3B2E"),
             circle(x + 2.4, y - 4 * r, 2.8 * r, "#FFFFFF"), circle(x - 2.6, y + 4 * r, 1.3 * r, "#FFFFFF"),
             stroke("M%.1f,%.1f Q%.1f,%.1f %.1f,%.1f" % (x - 9 * r, y - 7 * r, x, y - 14 * r, x + 9 * r, y - 8 * r), "#2B1E1C", 3))


def brows(kind="normal"):
    """Lông mày: bình thường / nhướng lên (ngạc nhiên) / chau xuống (buồn)."""
    if kind == "up":
        return j(stroke("M-17,-77 Q-8,-83 1,-78", "#3B2A28", 3.5), stroke("M25,-78 Q34,-83 43,-77", "#3B2A28", 3.5))
    if kind == "sad":
        return j(stroke("M-17,-70 L-1,-75", "#3B2A28", 3.5), stroke("M43,-70 L27,-75", "#3B2A28", 3.5))
    return j(stroke("M-16,-73 Q-8,-77 0,-74", "#3B2A28", 3.5), stroke("M26,-74 Q34,-77 42,-73", "#3B2A28", 3.5))


def nose():
    return stroke("M16,-46 q4,3 0,6", "#C98F68", 2.5)


def blush():
    return j(ellipse(-22, -38, 10, 6, "#F29A8C", 'opacity="0.55"'), ellipse(46, -38, 9, 6, "#F29A8C", 'opacity="0.55"'))


FACES = {
    "normal": lambda: j(blush(), brows(), eye(*EYES[0]), eye(*EYES[1]), nose(), stroke("M4,-33 Q14,-25 24,-33", O, 3)),
    "happy": lambda: j(blush(), brows("up"), nose(), stroke("M-16,-56 Q-8,-66 0,-56", O, 3.5), stroke("M26,-56 Q34,-66 42,-56", O, 3.5),
                       path("M2,-36 Q14,-18 26,-36 Z", "#8A2F2A", 'stroke="%s" stroke-width="3" stroke-linejoin="round"' % O)),
    "surprised": lambda: j(blush(), brows("up"), nose(), eye(EYES[0][0], EYES[0][1], 1.25), eye(EYES[1][0], EYES[1][1], 1.25),
                           ellipse(14, -30, 6, 8, "#8A2F2A", 'stroke="%s" stroke-width="3"' % O)),
    "sad": lambda: j(blush(), brows("sad"), nose(), eye(EYES[0][0], EYES[0][1] + 2, 0.9), eye(EYES[1][0], EYES[1][1] + 2, 0.9),
                     stroke("M4,-27 Q14,-36 24,-27", O, 3.5)),
    "blink": lambda: j(blush(), brows(), nose(), stroke("M-15,-57 L-1,-57", O, 3.5), stroke("M27,-57 L41,-57", O, 3.5), stroke("M4,-34 Q14,-27 24,-34", O, 3)),
    "talk": lambda: j(blush(), brows(), nose(), eye(*EYES[0]), eye(*EYES[1]), ellipse(14, -31, 9, 7, "#8A2F2A", 'stroke="%s" stroke-width="3"' % O)),
}


# ---------------------------------------------------------------- đầu

FACE = (4, -62, 58, 57)


def head_base(skin):
    """Đầu: mặt tròn + tai. v2: bóng mảng lưỡi liềm phía phải-dưới (nắng chiếu từ trái-trên)."""
    face = ellipse(*FACE, skin)
    cx, cy, rx, ry = FACE
    # lưỡi liềm = khung mặt trừ đi một hình elip dịch sang trái-lên (evenodd)
    sx, sy = cx - 12, cy - 9
    d = "M-70,-140 H80 V10 H-70 Z M%.1f,%.1f a%.1f,%.1f 0 1,0 %.1f,0 a%.1f,%.1f 0 1,0 %.1f,0 Z" % (sx - rx, sy, rx, ry, 2 * rx, rx, ry, -2 * rx)
    return j(outlined([circle(-52, -54, 13, skin), face], 3), cel([face], d, shade_hex(skin, -0.09), "evenodd"),
             stroke("M-55,-58 q5,4 1,10", "#D99A72", 3))


def dome(col, back=-58, front=-86, top=-126, fringe=0):
    """Mảng tóc/mũ phủ đỉnh đầu, có mái lượn."""
    d = "M-56,%d Q-64,%d 4,%d Q68,%d 63,%d Q%d,%d %d,%d Q-40,%d -45,%d Z" % (
        back, top, top, top, front, 34, front - 16 + fringe, -18, front + 2 + fringe, front + 4, back)
    return path(d, col)


def dome_o(col, back=-58, front=-86, top=-126, fringe=0):
    return j(outlined([dome(col, back, front, top, fringe)], 3), shine(col, top))


def shine(col, top=-126):
    """v2: vệt bóng tóc / mũ (hai nét cong sáng trên đỉnh)."""
    hi = shade_hex(col, 0.42)
    return j(stroke("M-30,%d Q-12,%d 8,%d" % (top + 16, top + 6, top + 7), hi, 5, 'opacity="0.75"'), stroke("M16,%d Q26,%d 34,%d" % (top + 8, top + 8, top + 14), hi, 4, 'opacity="0.6"'))


def cap(col, band, brim_col=None):
    return j(outlined([path("M-57,-72 Q-60,-130 4,-130 Q64,-130 63,-80 L63,-74 Z", col),
                       path("M36,-90 L98,-80 Q108,-72 98,-68 L40,-72 Z", brim_col or col)], 3),
             stroke("M-55,-76 L62,-80", band, 5), circle(4, -128, 5, band), shine(col, -132))


def head_player(c):
    h = c["hair"]
    return j(outlined([path("M-56,-70 Q-60,-40 -44,-26 L-38,-66 Z", h)], 3), head_base(c["skin"]), cap("#2E2B2B", "#4A4545"),
             outlined([path("M-50,-74 L-38,-58 L-30,-74 Z", h), path("M30,-80 L42,-66 L48,-80 Z", h)], 2),               # tóc mai thò dưới vành nón
             stroke("M-20,-128 Q-26,-100 -30,-78 M24,-128 Q30,-104 32,-80", "#4A4545", 2))


def head_player_f(c):
    """Chủ quầy nữ: tóc cột đuôi ngựa thò ra sau nón, mái bên tai."""
    h = c["hair"]
    tail = outlined([path("M-58,-92 Q-104,-86 -98,-34 Q-94,-8 -74,-2 Q-82,-40 -62,-70 Z", h)], 3)
    side = outlined([path("M-56,-70 Q-64,-30 -46,-12 L-36,-62 Z", h), path("M44,-74 Q60,-50 52,-30 L46,-58 Z", h)], 3)
    return j(tail, side, head_base(c["skin"]), cap("#A6192E", "#7D1322"), outlined([circle(-60, -90, 8, "#F2C14E")], 2))


def head_chutu(c):
    wr = j(stroke("M-22,-70 q6,-3 12,0", "#C98F68", 2.5), stroke("M28,-70 q6,-3 12,0", "#C98F68", 2.5), stroke("M50,-52 q4,3 2,8", "#C98F68", 2.5))
    mus = outlined([path("M-4,-42 Q14,-52 32,-42 Q14,-36 -4,-42 Z", "#D8D4CC")], 2)
    return j(outlined([path("M-56,-72 Q-62,-36 -42,-22 L-34,-64 Z", "#BDB8B0")], 3), head_base(c["skin"]), wr, mus, cap("#A08A72", "#8A745E"))


def head_coba(c):
    h = c["hair"]
    back = [circle(-40, -44, 30, h), circle(-52, -78, 26, h)]
    top = []
    for k in range(8):
        a = math.radians(205 - k * 28)
        top.append(circle(4 + 54 * math.cos(a), -70 + 50 * math.sin(a) * -1 if False else -64 - 52 * math.sin(math.radians(25 + k * 19)), 21, h))
    shine = [stroke("M%d,%d q6,-5 12,-2" % (x, y), shade_hex(h, 0.35), 3) for (x, y) in [(-38, -110), (0, -118), (32, -106), (-56, -86), (52, -86)]]
    return j(outlined(back, 3), head_base(c["skin"]), outlined(top + [circle(-30, -104, 22, h), circle(8, -112, 22, h), circle(40, -100, 20, h)], 3), shine,
             circle(-52, -40, 5, "#F2C14E", 'stroke="%s" stroke-width="2"' % O))


def head_minh(c):
    g, gd = c.get("gear", "#2FA35A"), c.get("gear_d", "#23804A")
    helm = outlined([path("M-60,-64 Q-66,-134 4,-134 Q70,-134 67,-82 L67,-76 L-60,-64 Z", g), path("M40,-92 L86,-84 Q92,-76 84,-74 L44,-78 Z", "#2E2B2B")], 3)
    return j(outlined([path("M-54,-66 Q-56,-40 -44,-28 L-40,-62 Z", c["hair"])], 3), head_base(c["skin"]), helm, stroke("M-58,-70 L66,-82", gd, 5),
             outlined([circle(-6, -104, 15, "#FFFFFF")], 2), circle(-6, -104, 7, g), stroke("M-34,-66 Q-30,-20 2,-10", "#2E2B2B", 4))


def head_boy(c):
    return j(head_base(c["skin"]), outlined([dome(c["hair"], -56, -84, -126)], 3))


def head_girl(c):
    h = c["hair"]
    tail = outlined([ellipse(-74, -44, 17, 36, h, 'transform="rotate(18 -74 -44)"')], 3)
    return j(tail, outlined([path("M-56,-70 Q-62,-30 -46,-16 L-36,-60 Z", h)], 3), head_base(c["skin"]), dome_o(h, -54, -82, -126, 4),
             outlined([circle(-58, -76, 9, "#D9463B")], 2))


def head_woman(c):
    h = c["hair"]
    back = outlined([path("M-58,-80 Q-78,-30 -58,6 Q-40,16 -30,2 L-30,-60 Z", h), path("M40,-80 Q72,-50 58,-2 Q50,8 42,0 Z", h)], 3)
    return j(back, head_base(c["skin"]), dome_o(h, -50, -80, -128, 8), stroke("M-40,-110 Q-10,-122 20,-112", "#9A6B4A", 3))


def head_man(c):
    return j(head_base(c["skin"]), outlined([dome(c["hair"], -60, -90, -126, -4)], 3))


# ----- kiểu đầu riêng cho khách (Phase 8.2) -----

def head_part(c):
    """Nam tóc rẽ ngôi."""
    h = c["hair"]
    return j(head_base(c["skin"]), outlined([path("M-57,-62 Q-64,-128 6,-128 Q64,-126 63,-84 Q40,-104 6,-100 Q-24,-98 -40,-78 Q-46,-70 -45,-58 Z", h)], 3), stroke("M-6,-124 Q-2,-108 8,-100", "#55504E", 3))


def head_bob(c):
    """Nữ tóc bob ngang cằm."""
    h = c["hair"]
    back = outlined([path("M-60,-84 Q-70,-30 -52,-14 L-28,-14 L-30,-62 Z", h), path("M44,-84 Q70,-50 58,-16 L44,-18 Z", h)], 3)
    return j(back, head_base(c["skin"]), dome_o(h, -46, -84, -128, 10), outlined([rect(20, -116, 26, 9, "#F2C14E", 4)], 2))


def head_spiky(c):
    h = c["hair"]
    spikes = "M-56,-62 L-62,-104 L-40,-96 L-34,-134 L-12,-108 L4,-140 L22,-108 L44,-130 L46,-98 L66,-100 L62,-78 Q30,-94 -10,-88 Q-40,-84 -45,-60 Z"
    return j(head_base(c["skin"]), outlined([path(spikes, h)], 3))


def head_pigtails(c):
    h = c["hair"]
    tails = outlined([circle(-66, -84, 22, h), circle(66, -92, 19, h)], 3)
    return j(tails, head_base(c["skin"]), dome_o(h, -54, -84, -126, 6), outlined([circle(-50, -96, 8, "#F2C14E"), circle(52, -100, 7, "#F2C14E")], 2))


def head_hat(c):
    """Khách du lịch đội nón rộng vành."""
    h = c["hair"]
    back = outlined([path("M-58,-76 Q-74,-24 -50,0 Q-36,6 -30,-8 L-30,-60 Z", h)], 3)
    hat = outlined([ellipse(4, -92, 96, 20, "#E9CF8F"), path("M-44,-94 Q-46,-140 4,-140 Q54,-140 52,-94 Z", "#F2DDA6")], 3)
    return j(back, head_base(c["skin"]), hat, stroke("M-44,-100 Q4,-90 52,-100", "#C8362E", 7))


def head_grey(c):
    """Chú lớn tuổi tóc hoa râm, không mũ."""
    wr = j(stroke("M-22,-72 q6,-3 12,0", "#C98F68", 2.5), stroke("M28,-72 q6,-3 12,0", "#C98F68", 2.5))
    return j(head_base(c["skin"]), wr, outlined([path("M-57,-58 Q-66,-124 4,-124 Q66,-124 63,-86 Q50,-100 30,-100 Q0,-104 -24,-94 Q-44,-84 -45,-56 Z", c["hair"])], 3))


def head_bun(c):
    """Cô lớn tuổi búi tóc."""
    h = c["hair"]
    return j(outlined([circle(-30, -128, 24, h)], 3), outlined([path("M-56,-70 Q-60,-36 -44,-24 L-38,-62 Z", h)], 3), head_base(c["skin"]), dome_o(h, -52, -88, -124, 0),
             circle(-52, -40, 5, "#F2C14E", 'stroke="%s" stroke-width="2"' % O))


def head_nonla(c):
    """v2: nón lá — chóp nhọn, nan tre, quai đeo dưới cằm."""
    h = c["hair"]
    back = outlined([path("M-56,-70 Q-62,-36 -44,-24 L-38,-62 Z", h)], 3)
    cone = path("M-82,-82 L4,-168 L92,-82 Q4,-66 -82,-82 Z", "#EBD49A")
    ribs = j([stroke("M4,-166 L%d,%d" % (x, -80 + abs(x - 4) * -0.02), "#C9AE6E", 2) for x in (-60, -34, -10, 18, 44, 70)])
    rings = j(stroke("M-54,-110 Q4,-100 62,-110", "#C9AE6E", 2), stroke("M-26,-138 Q4,-132 34,-138", "#C9AE6E", 2))
    strap = stroke("M-40,-80 Q-30,-6 14,-8 Q50,-8 52,-80", "#B5473F", 2.5)
    return j(back, head_base(c["skin"]), strap, outlined([cone], 3), cel([cone], "M4,-170 L100,-84 L100,-60 L4,-70 Z", "#D6BB78"), ribs, rings,
             stroke("M-76,-84 Q4,-70 86,-84", "#B98F4A", 3))


def t_baba(c):
    """v2: áo bà ba — cổ tròn khoét, hàng nút giữa, hai túi dưới vạt."""
    d = shade_hex(c["top"], -0.3)
    return j(stroke("M-16,-98 Q0,-86 16,-98", d, 3), line(0, -88, 0, 0, d, 2),
             [circle(0, y, 2.6, "#FFFDF4", 'stroke="%s" stroke-width="1.5"' % d) for y in (-76, -56, -36, -16)],
             rect(-30, -26, 20, 18, "none", 3, 'stroke="%s" stroke-width="2.5"' % d), rect(10, -26, 20, 18, "none", 3, 'stroke="%s" stroke-width="2.5"' % d))


def quatmo(c):
    """v2: quạt mo cau cầm tay (Ông Bảy hóng mát)."""
    return j(outlined([rect(-4, -4, 8, 22, "#8A5A32", 3)], 2), outlined([path("M-30,14 Q-34,60 0,66 Q34,60 30,14 Q0,4 -30,14 Z", "#D8B47A")], 3),
             stroke("M-18,22 Q-20,50 -4,60 M0,18 L0,62 M18,22 Q20,50 4,60", "#B98F4A", 2))


def t_blazer(c):
    return j(poly([(-14, -98), (0, -66), (14, -98)], "#FFFFFF", 'stroke="%s" stroke-width="2.5" stroke-linejoin="round"' % O), line(0, -66, 0, 0, "#1E2A44", 3),
             circle(6, -46, 3.5, "#D9B45A"), circle(6, -24, 3.5, "#D9B45A"))


def t_polo(c):
    return j(collar("#FFFFFF"), line(0, -80, 0, -52, "#2C5E3A", 3), rect(-34, -40, 68, 8, "#FFFFFF", 'opacity="0.55"'))


def t_tourist(c):
    return j(stroke("M-30,-96 L22,-30", "#3B2A28", 6), stroke("M-14,-98 Q0,-84 14,-98", "#1F7F78", 3), outlined([rect(4, -44, 34, 26, "#3B3A40", 6)], 2.5), circle(21, -31, 8, "#9CC3CF", 'stroke="%s" stroke-width="2.5"' % O))


def camera(c):
    return j(outlined([rect(-22, 4, 44, 32, "#3B3A40", 6), rect(-8, -4, 18, 10, "#3B3A40", 3)], 2.5), circle(0, 20, 10, "#9CC3CF", 'stroke="%s" stroke-width="2.5"' % O))


def basket(c):
    return j(stroke("M-18,14 Q0,-14 18,14", "#9A6234", 5), outlined([path("M-26,12 L26,12 L20,50 L-20,50 Z", "#D9A860")], 3), stroke("M-24,26 L24,26 M-22,38 L22,38", "#9A6234", 2.5),
             circle(-8, 10, 8, "#6FA35A"), circle(8, 8, 8, "#E25B45"))


def glasses():
    s = []
    for (x, y) in EYES:
        s.append(circle(x, y, 14, "#FFFFFF", 'fill-opacity="0.25" stroke="%s" stroke-width="3.5"' % O))
    s.append(stroke("M6,-58 L20,-58", O, 3.5))
    s.append(stroke("M-22,-60 L-50,-62", O, 3))
    return j(s)


# ---------------------------------------------------------------- thân, tay, chân

TORSO = "M-34,2 L-38,-80 Q-38,-98 -20,-98 L20,-98 Q38,-98 38,-80 L34,2 Z"


def torso(c):
    neck = rect(-11, -110, 22, 22, c["skin"], 6)
    s = [outlined([neck], 3), cel([neck], "M-12,-112 H12 V-100 Q0,-94 -12,-100 Z", shade_hex(c["skin"], -0.16))]   # v2: cằm đổ bóng xuống cổ
    body = [path(TORSO, c["top"])]
    if c.get("skirt"):
        body.append(path("M-36,-16 L36,-16 L48,36 L-48,36 Z", c["skirt"]))
    s.append(outlined(body, 3))
    # v2: bóng mảng bên phải thân áo (và váy)
    s.append(cel(body[:1], "M14,-100 Q28,-50 20,4 L60,4 L60,-100 Z", shade_hex(c["top"], -0.14)))
    if c.get("skirt"):
        s.append(cel(body[1:], "M16,-18 Q26,8 24,40 L60,40 L60,-18 Z", shade_hex(c["skirt"], -0.14)))
    if c.get("pattern") == "flower":   # đồ bộ hoa
        s.append(cel(body[:1], " ".join("M%d,%d m-4,0 a4,4 0 1,0 8,0 a4,4 0 1,0 -8,0" % (x, y) for x in range(-30, 34, 15) for y in range(-90, 0, 16) if (x + y) % 3 == 0), shade_hex(c["top"], 0.45)))
    s.append(c["torso"](c) if c.get("torso") else "")
    # 0.36: nếp gấp vải ở nách và eo — áo có khối, không phẳng
    s.append(j(stroke("M-30,-74 q8,6 6,16", shade_hex(c["top"], -0.25), 2.5), stroke("M31,-74 q-8,6 -6,16", shade_hex(c["top"], -0.25), 2.5),
               stroke("M-26,-8 q10,-5 18,0", shade_hex(c["top"], -0.2), 2.5)))
    return j(s)


def collar(col="#FFFFFF"):
    return j(poly([(-16, -98), (0, -80), (-2, -98)], col, 'stroke="%s" stroke-width="2.5" stroke-linejoin="round"' % O),
             poly([(16, -98), (0, -80), (2, -98)], col, 'stroke="%s" stroke-width="2.5" stroke-linejoin="round"' % O))


def t_player(c):
    return j(collar(c["top"]), outlined([path("M-26,-66 L28,-66 L31,6 L-29,6 Z", "#2E2B2B")], 2.5), stroke("M-22,-66 L-14,-98 M24,-66 L14,-98", "#2E2B2B", 6),
             stroke("M-24,-62 L26,-62 M-26,2 L29,2", "#6B6460", 1.8, 'stroke-dasharray="4 4"'),                  # đường chỉ
             outlined([rect(-14, -36, 30, 22, "#3B3836", 4)], 2), stroke("M-14,-30 L16,-30", "#6B6460", 2),           # túi trước
             outlined([rect(20, -60, 9, 16, "#C8A46A", 2)], 1.5))                                                     # bút cài túi


def t_chutu(c):
    return j(collar("#557AAB"), line(0, -80, 0, 0, "#2E476B", 3), outlined([rect(8, -70, 20, 18, "#557AAB", 3)], 2),
             circle(0, -60, 2.5, "#DDE5F0"), circle(0, -38, 2.5, "#DDE5F0"), circle(0, -16, 2.5, "#DDE5F0"))


def small_flower(x, y, col, r=5):
    return j([circle(x + r * 0.9 * math.cos(math.radians(a)), y + r * 0.9 * math.sin(math.radians(a)), r * 0.62, col) for a in range(0, 360, 72)] + [circle(x, y, r * 0.4, "#F2C14E")])


def t_coba(c):
    flowers = [small_flower(x, y, col) for (x, y, col) in [(-24, -86, "#F6D7C8"), (-4, -72, "#FFFDF4"), (20, -88, "#F6D7C8"), (26, -64, "#FFFDF4"), (-26, -60, "#FFFDF4"), (6, -92, "#FFFDF4")]]
    lace = "".join(circle(-30 + k * 7.5, 6, 4, "#FFFDF4", 'stroke="%s" stroke-width="1.5"' % O) for k in range(9))
    return j(flowers, lace, outlined([path("M-30,-48 L30,-48 L32,4 L-32,4 Z", "#F3E6CC")], 2.5), stroke("M-30,-48 Q0,-40 30,-48", "#D9C7A0", 3),
             outlined([rect(-14, -30, 28, 20, "#EADBB9", 4)], 2), stroke("M-14,-24 L14,-24", "#C9B48A", 2),
             stroke("M-22,-48 L-16,-98 M22,-48 L16,-98", "#F3E6CC", 5), stroke("M-28,-20 q8,4 14,2", "#D9C7A0", 2))


def t_minh(c):
    return j(line(4, -98, 4, 2, "#FFFFFF", 4), rect(-36, -44, 72, 9, "#FFFFFF", 'opacity="0.9"'), outlined([circle(-18, -68, 9, "#FFFFFF")], 2), circle(-18, -68, 4, c.get("gear", "#2FA35A")))


def t_tie(col):
    def f(c):
        return j(collar(), outlined([path("M-5,-84 L5,-84 L8,-40 L0,-30 L-8,-40 Z", col)], 2), rect(8, -70, 18, 16, "none", 3, 'stroke="#C9CED6" stroke-width="2.5"'))
    return f


def t_girl(c):
    return j(collar(), outlined([path("M-18,-92 L18,-92 L6,-64 L14,-44 L0,-56 L-14,-44 L-6,-64 Z", "#D9463B")], 2), stroke("M-44,10 L44,10", "#22304F", 3))


def t_woman(c):
    return j(stroke("M-14,-98 Q0,-82 14,-98", "#C9777F", 3), circle(0, -70, 3, "#FFFFFF"), circle(0, -52, 3, "#FFFFFF"), stroke("M-34,-4 L34,-4", "#C9777F", 3))


def arm(c):
    sl = c["sleeve"]
    shapes = [rect(-12, -8, 24, 70, c["skin"], 12), circle(0, 64, 13, c["skin"])]
    s = [outlined(shapes, 3), cel(shapes, "M3,-10 H20 V80 H3 Z", shade_hex(c["skin"], -0.12))]
    sleeve = rect(-13, -9, 26, 62, c["top"], 12) if sl == "long" else rect(-14, -10, 28, 34, c["top"], 12)
    s.append(outlined([sleeve], 3))
    s.append(cel([sleeve], "M3,-12 H20 V60 H3 Z", shade_hex(c["top"], -0.14)))
    return j(s)


def thigh(c):
    col = c["skin"] if c.get("skirt") else c["pants"]
    sh = rect(-15, -8, 30, 56, col, 14)
    return j(outlined([sh], 3), cel([sh], "M4,-10 H20 V52 H4 Z", shade_hex(col, -0.14)))


def shin(c):
    s = []
    if c.get("skirt"):
        s.append(outlined([rect(-12, -6, 24, 44, c["skin"], 11)], 3))
        s.append(outlined([rect(-12, 14, 24, 24, "#FFFFFF", 6)], 2.5))
    else:
        leg = rect(-14, -6, 28, 46, c["pants"], 12)
        s.append(outlined([leg], 3))
        s.append(cel([leg], "M3,-8 H20 V42 H3 Z", shade_hex(c["pants"], -0.14)))
        if c.get("pattern") == "flower":
            s.append(cel([leg], "M-6,6 m-3,0 a3,3 0 1,0 6,0 a3,3 0 1,0 -6,0 M6,22 m-3,0 a3,3 0 1,0 6,0 a3,3 0 1,0 -6,0", shade_hex(c["pants"], 0.45)))
    if c.get("dep"):   # v2: dép tông — thấy ngón chân, quai chữ V
        s.append(outlined([path("M-12,32 L12,32 Q26,34 26,42 L-12,42 Z", c["skin"])], 3))
        s.append(outlined([path("M-15,42 L28,42 Q32,44 30,48 L-15,48 Z", c["shoes"])], 2.5))
        s.append(stroke("M-8,42 L6,34 L16,42", shade_hex(c["shoes"], -0.3), 3.5))
        return j(s)
    shoe = path("M-15,32 L14,32 Q30,34 30,44 Q30,48 24,48 L-15,48 Z", c["shoes"])
    s.append(outlined([shoe], 3))
    s.append(cel([shoe], "M-20,40 H40 V52 H-20 Z", shade_hex(c["shoes"], -0.2)))
    s.append(stroke("M-13,45 L27,45", "#FFFFFF", 2.5, 'opacity="0.7"'))
    s.append(stroke("M2,35 Q12,34 20,38", shade_hex(c["shoes"], 0.4), 2.5, 'opacity="0.8"'))   # vệt sáng mũi giày
    return j(s)


def backpack(col, dark):
    def f(c):
        return j(outlined([rect(-70, -96, 44, 80, col, 14)], 3), outlined([rect(-70, -96, 44, 26, dark, 12)], 2.5), rect(-62, -52, 24, 22, "none", 5, 'stroke="%s" stroke-width="3"' % dark))
    return f


def delivery_box(c):
    g, gd = c.get("gear", "#2FA35A"), c.get("gear_d", "#23804A")
    return j(outlined([rect(-104, -112, 76, 96, g, 10)], 3), outlined([rect(-104, -112, 76, 20, gd, 8)], 2.5),
             outlined([circle(-66, -56, 17, "#FFFFFF")], 2), circle(-66, -56, 8, g))


def tote(c):
    return j(stroke("M-12,14 Q-14,-10 0,-2 Q14,-10 12,14", "#B98652", 5), outlined([path("M-24,10 L24,10 L28,58 L-28,58 Z", "#F3E6CC")], 3),
             circle(0, 34, 8, "#E99AA0"))


def briefcase(c):
    return j(stroke("M-10,8 L-10,-2 L10,-2 L10,8", O, 5), outlined([rect(-30, 6, 60, 42, "#5B4636", 6)], 3), rect(-30, 22, 60, 5, "#3F2F24"), rect(-5, 18, 10, 12, "#D9B45A", 2))


def wrench(c):
    return j(outlined([rect(-4, -6, 8, 40, "#B8BDC2", 3), circle(0, 38, 9, "#B8BDC2")], 2.5), circle(0, 41, 4, O))


# ---------------------------------------------------------------- dàn nhân vật

SKIN = "#F6C9A0"
CHARS = [
    dict(id="player", name="Bạn", role="Chủ quầy cà phê", skin=SKIN, hair="#2E2B2B", top="#F3E3C0", sleeve="short", pants="#3B3A40", shoes="#2E2B2B", head=head_player, torso=t_player),
    dict(id="chutu", name="Chú Tư", role="Thợ sửa xe", skin="#EBB98F", hair="#BDB8B0", top="#3F5F8A", sleeve="short", pants="#4A4F5C", shoes="#3B2A28", head=head_chutu, torso=t_chutu, hand=wrench),
    dict(id="coba", name="Cô Ba", role="Chủ tạp hoá", skin=SKIN, hair="#6B4A36", top="#B5473F", sleeve="short", pants="#3B3A40", shoes="#7A4B2E", head=head_coba, torso=t_coba),
    dict(id="minh", name="Shipper Minh", role="Giao hàng", skin=SKIN, hair="#2E2B2B", top="#2FA35A", sleeve="long", pants="#2E3440", shoes="#2E2B2B", head=head_minh, torso=t_minh, back=delivery_box),
    dict(id="lan", name="Lan", role="Học sinh", skin=SKIN, hair="#2E2B2B", top="#FFFFFF", sleeve="short", pants="#22304F", skirt="#2B3A5E", shoes="#2E2B2B", head=head_girl, torso=t_girl,
         back=backpack("#E57B8A", "#C95A6B"), scale=0.9),
    dict(id="nam", name="Nam", role="Học sinh", skin=SKIN, hair="#2E2B2B", top="#FFFFFF", sleeve="short", pants="#2B3A5E", shoes="#2E2B2B", head=head_boy, torso=t_tie("#2B3A5E"),
         back=backpack("#2F65A7", "#22497A"), glasses=True, scale=0.9),
    dict(id="mai", name="Mai", role="Khách ghé quán", skin=SKIN, hair="#7A5238", top="#E99AA0", sleeve="short", pants="#55607A", shoes="#F6F1E6", head=head_woman, torso=t_woman, hand=tote),
    dict(id="hoang", name="Anh Hoàng", role="Nhân viên văn phòng", skin=SKIN, hair="#2E2B2B", top="#FFFFFF", sleeve="long", pants="#3B3F4A", shoes="#2E2B2B", head=head_man, torso=t_tie("#3F7DB5"),
         glasses=True, hand=briefcase),
]

# Khách hàng: hình riêng cho từng loại (không trùng với hàng xóm có tên)
CHARS += [
    dict(id="kh_vp1", name="Khách văn phòng", role="Khách", skin=SKIN, hair="#2E2B2B", top="#BFD9EE", sleeve="long", pants="#3B3F4A", shoes="#2E2B2B", head=head_part, torso=t_tie("#C8362E"), hand=briefcase),
    dict(id="kh_vp2", name="Khách văn phòng", role="Khách", skin=SKIN, hair="#4A3328", top="#2B3A5E", sleeve="long", pants="#55607A", skirt="#55607A", shoes="#2E2B2B", head=head_bob, torso=t_blazer, hand=tote),
    dict(id="kh_hs1", name="Học sinh", role="Khách", skin=SKIN, hair="#2E2B2B", top="#FFFFFF", sleeve="short", pants="#2B3A5E", shoes="#F6F1E6", head=head_spiky, torso=t_tie("#2B3A5E"),
         back=backpack("#4F9D5B", "#3C7A47"), scale=0.9),
    dict(id="kh_hs2", name="Học sinh", role="Khách", skin=SKIN, hair="#3B2A28", top="#FFFFFF", sleeve="short", pants="#22304F", skirt="#2B3A5E", shoes="#2E2B2B", head=head_pigtails, torso=t_girl,
         back=backpack("#F2C14E", "#D9A441"), scale=0.9),
    dict(id="kh_ship1", name="Shipper", role="Khách", skin="#EBB98F", hair="#2E2B2B", top="#F08A2E", sleeve="long", pants="#2E3440", shoes="#2E2B2B", head=head_minh, torso=t_minh, back=delivery_box,
         gear="#F08A2E", gear_d="#C96B1A"),
    dict(id="kh_ship2", name="Shipper", role="Khách", skin=SKIN, hair="#2E2B2B", top="#3F7DB5", sleeve="long", pants="#2E3440", shoes="#2E2B2B", head=head_minh, torso=t_minh, back=delivery_box,
         gear="#3F7DB5", gear_d="#2C5E8C"),
    dict(id="kh_dl1", name="Khách du lịch", role="Khách", skin=SKIN, hair="#7A5238", top="#2FA39A", sleeve="short", pants="#C9B48A", shoes="#F6F1E6", head=head_hat, torso=t_tourist, hand=camera),
    dict(id="kh_dl2", name="Chú hàng xóm", role="Khách", skin="#EBB98F", hair="#9A9690", top="#4F9D5B", sleeve="short", pants="#6B5A4A", shoes="#7A4B2E", head=head_grey, torso=t_polo, glasses=True),
    dict(id="kh_dl3", name="Cô hàng xóm", role="Khách", skin=SKIN, hair="#3B2A28", top="#8E6CC0", sleeve="short", pants="#3B3A40", shoes="#7A4B2E", head=head_bun, torso=t_woman, hand=basket),
]

# ----- lực lượng tuần tra / kiểm tra (Phase 18) — đồng phục vẽ giản lược, không dùng phù hiệu thật -----

def head_officer(c):
    """Mũ kê-pi: vành mũ + lưỡi trai + ngôi sao nhỏ."""
    crown, band = c["cap"], c["band"]
    return j(outlined([path("M-56,-70 Q-60,-40 -44,-26 L-38,-66 Z", c["hair"])], 3), head_base(c["skin"]),
             outlined([path("M-64,-92 Q-70,-140 4,-142 Q76,-140 70,-96 L66,-78 L-58,-74 Z", crown), path("M30,-88 L96,-76 Q106,-68 94,-64 L36,-70 Z", "#2E2B2B")], 3),
             stroke("M-58,-80 L66,-84", band, 9), outlined([circle(8, -110, 9, "#F2C14E")], 2))


def head_helmet(c):
    return j(outlined([path("M-54,-66 Q-56,-40 -44,-28 L-40,-62 Z", c["hair"])], 3), head_base(c["skin"]),
             outlined([path("M-60,-64 Q-66,-136 4,-136 Q70,-136 67,-82 L67,-76 L-60,-64 Z", c.get("helmet", "#F6F1E6")), path("M40,-92 L88,-84 Q94,-76 86,-74 L44,-78 Z", "#2E2B2B")], 3),
             stroke("M-58,-70 L66,-82", c["band"], 6), stroke("M-34,-66 Q-30,-20 2,-10", "#2E2B2B", 4))


def t_uniform(c):
    d = c.get("trim", "#F2C14E")
    return j(collar(c["top"]), line(0, -80, 0, 2, O, 2.5), outlined([rect(8, -72, 20, 16, c["top"], 3), rect(-28, -72, 20, 16, c["top"], 3)], 2),
             circle(0, -60, 2.5, d), circle(0, -38, 2.5, d), circle(0, -16, 2.5, d), rect(-37, -6, 74, 10, "#3B2A28", 3), outlined([rect(-8, -8, 16, 14, d, 3)], 2),
             outlined([rect(-34, -100, 16, 8, c.get("epaulet", "#C8362E"), 3), rect(18, -100, 16, 8, c.get("epaulet", "#C8362E"), 3)], 2))


def t_armband(c):
    return j(t_uniform(c), outlined([rect(-40, -64, 14, 22, "#C8362E", 3)], 2))


def t_coat(c):
    return j(collar("#FFFFFF"), line(0, -80, 0, 36, "#C9CED3", 3), outlined([rect(8, -60, 20, 18, "#FFFFFF", 3)], 2), outlined([rect(14, -66, 4, 12, "#3F7DB5", 1)], 1.5),
             stroke("M-10,-96 Q0,-70 10,-96", "#55607A", 3.5), outlined([circle(0, -70, 6, "#B8BDC2")], 2))


def clipboard(c):
    return j(outlined([rect(-22, 0, 44, 56, "#B5793F", 5), rect(-17, 8, 34, 42, "#FFFFFF", 2), rect(-10, -4, 20, 10, "#8E8A82", 3)], 3),
             line(-11, 18, 11, 18, "#8E8A82", 3), line(-11, 28, 11, 28, "#8E8A82", 3), line(-11, 38, 5, 38, "#8E8A82", 3))


def baton(c):
    return j(outlined([rect(-5, -4, 10, 62, "#F6F1E6", 4)], 2.5), rect(-5, 14, 10, 10, "#C8362E"), rect(-5, 36, 10, 10, "#C8362E"))


CHARS += [
    dict(id="congan", name="Công an phường", role="Tuần tra", skin=SKIN, hair="#2E2B2B", top="#5E7F4E", sleeve="short", pants="#4C6A40", shoes="#2E2B2B",
         cap="#5E7F4E", band="#C8362E", head=head_officer, torso=t_uniform),
    dict(id="tratu", name="Trật tự đô thị", role="Kiểm tra vỉa hè", skin="#EBB98F", hair="#2E2B2B", top="#8FB8DC", sleeve="short", pants="#2B3A5E", shoes="#2E2B2B",
         cap="#2B3A5E", band="#F2C14E", epaulet="#2B3A5E", head=head_officer, torso=t_armband, hand=clipboard),
    dict(id="csgt", name="Cảnh sát giao thông", role="Điều tiết giao thông", skin=SKIN, hair="#2E2B2B", top="#D8B56A", sleeve="short", pants="#C29F58", shoes="#2E2B2B",
         band="#C8362E", head=head_helmet, torso=t_uniform, hand=baton),
    dict(id="yte", name="Cán bộ y tế phường", role="Kiểm tra an toàn thực phẩm", skin=SKIN, hair="#4A3328", top="#FFFFFF", sleeve="long", pants="#55607A", shoes="#F6F1E6",
         head=head_bob, torso=t_coat, hand=clipboard),
]


# ----- người ở các khu mới (Phase 19) -----
CHARS += [
    dict(id="cosau", name="Cô Sáu", role="Bán rau ở chợ", skin="#EBB98F", hair="#3B2A28", top="#58A77A", sleeve="long", pants="#3B3A40", shoes="#8A5A32", dep=True, head=head_nonla, torso=t_baba, hand=basket),
    dict(id="chunam", name="Chú Năm", role="Bán trái cây ở chợ", skin="#EBB98F", hair="#4A3328", top="#E6A94B", sleeve="short", pants="#6B5A4A", shoes="#3B2A28", head=head_hat, torso=t_polo),
    dict(id="ongbay", name="Ông Bảy", role="Hóng mát ở công viên", skin="#EBB98F", hair="#D9D5CE", top="#F4F1EA", sleeve="long", pants="#7A6A58", shoes="#5A3B2A", dep=True, head=head_grey, torso=t_baba, glasses=True, hand=quatmo),
    dict(id="bena", name="Bé Na", role="Chơi ở công viên", skin=SKIN, hair="#3B2A28", top="#F2C14E", sleeve="short", pants="#E57B8A", skirt="#E57B8A", shoes="#F6F1E6", head=head_pigtails, torso=t_girl, scale=0.82),
    dict(id="anhphong", name="Anh Phong", role="Chụp ảnh bờ sông", skin=SKIN, hair="#2E2B2B", top="#3F7DB5", sleeve="short", pants="#C9B48A", shoes="#F6F1E6", head=head_part, torso=t_tourist, hand=camera),
]


# Vị trí khớp (đơn vị thiết kế, gốc = điểm chân trên mặt đất, y hướng xuống)
RIG = {"hipX": 13, "hipY": -88, "knee": 44, "torsoY": -86, "shoulderX": 35, "shoulderY": -172, "headY": -184, "hand": 64, "height": 314}


def head_back(c):
    """Phase 68: đầu nhìn từ sau lưng (khi đi ngược lên lối giữa trong quán): gáy da, tóc phủ, mũ / nón nếu có."""
    h, sk, fn = c["hair"], c["skin"], c["head"]
    hat = band = None
    if fn is head_helmet: hat, band = c.get("helmet", "#F6F1E6"), c["band"]
    elif fn is head_officer: hat, band = c["cap"], c["band"]
    elif fn is head_player: hat, band = "#2E2B2B", "#4A4545"
    elif fn is head_player_f: hat, band = "#A6192E", "#7D1322"
    elif fn is head_chutu: hat, band, h = "#A08A72", "#8A745E", "#BDB8B0"
    elif fn is head_minh: hat, band = c.get("gear", "#2FA35A"), c.get("gear_d", "#23804A")
    elif fn is head_hat: hat, band = "#F2DDA6", "#C8362E"
    out = [outlined([circle(-56, -58, 12, sk), circle(64, -58, 12, sk), ellipse(4, -62, 58, 57, sk)], 3)]
    if fn in (head_woman, head_hat, head_player_f):   # tóc dài / đuôi ngựa thả sau lưng
        out.append(outlined([path("M-46,-80 Q-58,-20 -36,10 Q4,24 44,10 Q66,-20 54,-80 Z", h)], 3))
    if fn is head_bob:
        out.append(outlined([path("M-58,-84 Q-66,-24 -48,-12 Q4,-2 56,-12 Q74,-24 66,-84 Z", h)], 3))
    if fn is head_girl:
        out.append(outlined([ellipse(4, -30, 18, 36, h)], 3))
    out.append(outlined([path("M-54,-50 Q-62,-124 4,-124 Q70,-124 62,-50 Q48,-30 30,-38 Q4,-26 -22,-38 Q-42,-30 -54,-50 Z", h)], 3))
    if fn is head_bun:
        out.append(outlined([circle(4, -126, 24, h)], 3))
    if fn is head_pigtails:
        out.append(outlined([circle(-62, -86, 21, h), circle(70, -86, 21, h)], 3))
    if fn is head_coba:
        out.append(outlined([circle(4 + 44 * math.cos(math.radians(a)), -74 - 40 * math.sin(math.radians(a)), 22, h) for a in range(0, 181, 30)], 3))
    if fn is head_spiky:
        out.append(outlined([path("M-50,-90 L-40,-136 L-14,-112 L4,-144 L22,-112 L48,-136 L58,-90 Z", h)], 3))
    if hat:
        if fn is head_hat:
            out.append(outlined([ellipse(4, -92, 96, 20, "#E9CF8F")], 3))
        out.append(outlined([path("M-62,-70 Q-68,-138 4,-138 Q76,-138 70,-70 Z", hat)], 3))
        out.append(stroke("M-60,-76 L68,-76", band, 6))
    return j(*out)


def torso_back(c):
    """Phase 68: lưng áo (khi quay lưng): cùng dáng và màu áo, không cổ áo / cà vạt / cúc / túi trước; có đường may giữa lưng."""
    s = [outlined([rect(-11, -110, 22, 22, c["skin"], 6)], 3)]
    body = [path(TORSO, c["top"])]
    if c.get("skirt"):
        body.append(path("M-36,-16 L36,-16 L48,36 L-48,36 Z", c["skirt"]))
    s.append(outlined(body, 3))
    s.append(stroke("M-22,-98 Q0,-92 22,-98", shade_hex(c["top"], -0.3), 3))                       # cổ áo sau
    s.append(stroke("M0,-92 L0,-4", shade_hex(c["top"], -0.18), 2.5))                                # đường may giữa lưng
    if c.get("torso") is t_player:   # dây tạp dề bắt chéo sau lưng
        s.append(stroke("M-22,-96 L22,-40 M22,-96 L-22,-40", "#2E2B2B", 6))
        s.append(outlined([rect(-30, -40, 60, 10, "#2E2B2B", 3)], 2))
    s.append(j(stroke("M-30,-74 q8,6 6,16", shade_hex(c["top"], -0.25), 2.5), stroke("M31,-74 q-8,6 -6,16", shade_hex(c["top"], -0.25), 2.5)))
    return j(s)


def parts_of(c):
    p = {"head": c["head"](c), "torso": torso(c), "arm": arm(c), "thigh": thigh(c), "shin": shin(c), "headback": head_back(c), "torsoback": torso_back(c)}
    if c.get("glasses"):
        p["glasses"] = glasses()
    if c.get("back"):
        p["back"] = c["back"](c)
    if c.get("hand"):
        p["hand"] = c["hand"](c)
    return p


def bbox_of(body, size=520):
    import cairosvg
    from PIL import Image
    data = '<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="%d %d %d %d">%s</svg>' % (size, size, -size // 2, -size // 2, size, size, body)
    im = Image.open(io.BytesIO(cairosvg.svg2png(bytestring=data.encode("utf-8")))).convert("RGBA")
    b = im.split()[3].getbbox()
    return [b[0] - size // 2 - 2, b[1] - size // 2 - 2, b[2] - size // 2 + 2, b[3] - size // 2 + 2]


def pack(parts):
    """Xếp các bộ phận thành atlas theo hàng. Trả về (svg, {name: {x,y,w,h,px,py}})."""
    cells, x, y, rowh, maxw = {}, PAD, PAD, 0, 560
    body = []
    for name, svgbody in parts.items():
        b = bbox_of(svgbody)
        w, h = b[2] - b[0], b[3] - b[1]
        if x + w + PAD > maxw:
            x, y, rowh = PAD, y + rowh + PAD, 0
        cells[name] = {"x": x, "y": y, "w": w, "h": h, "px": -b[0], "py": -b[1]}
        body.append(group(svgbody, 'transform="translate(%d,%d)"' % (x - b[0], y - b[1])))
        x += w + PAD
        rowh = max(rowh, h)
    W, H = maxw, y + rowh + PAD
    return ('<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d">\n<title>Góc Phố Việt — nhân vật (original vector art)</title>\n%s\n</svg>\n'
            % (W, H, W, H, "\n".join(body))), cells, W, H


# Phase 29: chủ quầy nữ (người chơi chọn nam / nữ)
CHARS += [
    dict(id="player_f", name="Bạn", role="Chủ quầy cà phê", skin=SKIN, hair="#3A2A22", top="#F6D9C8", sleeve="short", pants="#3B3A40", shoes="#2E2B2B", head=head_player_f, torso=t_player),
]


# Phase 33: thêm ba lực lượng — đồng phục vẽ giản lược, không dùng phù hiệu thật
CHARS += [
    dict(id="qltt", name="Quản lý thị trường", role="Kiểm tra niêm yết giá, nguồn gốc hàng", skin=SKIN, hair="#2E2B2B", top="#A9C7B5", sleeve="short", pants="#34463C", shoes="#2E2B2B",
         cap="#34463C", band="#F2C14E", epaulet="#34463C", head=head_officer, torso=t_uniform, hand=clipboard),
    dict(id="pccc", name="Lính cứu hoả", role="Chữa cháy, cứu nạn", skin="#EBB98F", hair="#2E2B2B", top="#27364F", sleeve="long", pants="#27364F", shoes="#2E2B2B",
         helmet="#F2C14E", band="#C8362E", trim="#F2C14E", epaulet="#F2C14E", head=head_helmet, torso=t_uniform),
    dict(id="dienluc", name="Thợ điện lực", role="Sửa đường dây điện", skin="#EBB98F", hair="#2E2B2B", top="#F08A2E", sleeve="long", pants="#3B4A63", shoes="#2E2B2B",
         helmet="#FFFFFF", band="#F08A2E", trim="#FFFFFF", epaulet="#3B4A63", head=head_helmet, torso=t_uniform, hand=wrench),
]

# 0.35: đủ các tầng lớp trên phố — công nhân, xe ôm, đồng nát, sinh viên, doanh nhân, bán xôi rong
CHARS += [
    dict(id="cn1", name="Công nhân", role="Đi ca", skin="#E0A878", hair="#2E2B2B", top="#3E6E9E", sleeve="long", pants="#2E3440", shoes="#3B2A28",
         helmet="#F2C14E", band="#E0A030", head=head_helmet, torso=t_polo),
    dict(id="cn2", name="Công nhân", role="Đi ca", skin=SKIN, hair="#3B2A28", top="#3E6E9E", sleeve="long", pants="#2E3440", shoes="#3B2A28", head=head_bun, torso=t_polo, hand=tote),
    dict(id="xeom", name="Chú Bảy xe ôm", role="Chạy xe ôm", skin="#E0A878", hair="#55504E", top="#5E6B3A", sleeve="long", pants="#3B3A40", shoes="#3B2A28",
         helmet="#2F7F5A", band="#F6F1E6", head=head_helmet, torso=t_coat),
    dict(id="dongnat", name="Cô Út đồng nát", role="Mua ve chai", skin="#E0A878", hair="#3B2A28", top="#8A9A5B", sleeve="long", pants="#55504E", shoes="#3B2A28", dep=True, head=head_nonla, torso=t_baba, hand=basket),
    dict(id="sv1", name="Sinh viên", role="Đi học", skin=SKIN, hair="#2E2B2B", top="#E9C46A", sleeve="short", pants="#3B4A63", shoes="#F6F1E6", head=head_part, torso=t_polo, back=backpack("#2F65A7", "#22497A")),
    dict(id="sv2", name="Sinh viên", role="Đi học", skin=SKIN, hair="#4A3328", top="#F4A6B6", sleeve="short", pants="#55607A", skirt="#55607A", shoes="#F6F1E6", head=head_bob, torso=t_woman, back=backpack("#7A5AA6", "#5A3F80")),
    dict(id="doanhnhan", name="Doanh nhân", role="Đi gặp đối tác", skin=SKIN, hair="#2E2B2B", top="#2E3440", sleeve="long", pants="#2E3440", shoes="#2E2B2B", head=head_part, torso=t_tie("#A6192E"), hand=briefcase, glasses=True),
    dict(id="banxoi", name="Bà Tư bán xôi", role="Bán xôi rong", skin="#EBB98F", hair="#8E8A82", top="#C9643B", sleeve="short", pants="#C9643B", shoes="#8A5A32", dep=True, pattern="flower", head=head_nonla, torso=t_woman, hand=basket),
]

# Dì Chín bán trái cây: người đẩy và đứng bán chiếc xe trái cây trên phố Hiên Nhà
CHARS += [
    dict(id="dichin", name="Dì Chín", role="Bán trái cây", skin="#EBB98F", hair="#3B2A28", top="#3E7FB3", sleeve="short", pants="#3E7FB3", shoes="#8A5A32", dep=True, pattern="flower", head=head_bun, torso=t_woman),
]

# Phase 56: anh Khang — chủ ki-ốt "Phố Mới Coffee" bên kia đường (áo thun xanh ngọc, tạp dề đen)
CHARS += [
    dict(id="khang", name="Anh Khang", role="Chủ quán Phố Mới Coffee", skin=SKIN, hair="#2E2B2B", top="#2A9D8F", sleeve="short", pants="#2E3440", shoes="#F6F1E6", head=head_spiky, torso=t_player),
]


def standing(c, parts, face="normal", ox=0, oy=0):
    """Ghép dáng đứng (để xem trước)."""
    r = RIG
    def at(name, x, y, rot=0):
        return group(parts[name], 'transform="translate(%d,%d) rotate(%d)"' % (ox + x, oy + y, rot)) if name in parts else ""
    leg = lambda x: j(at("thigh", x, r["hipY"]), at("shin", x, r["hipY"] + r["knee"]))
    front_arm = group(j(parts["arm"], group(parts["hand"], 'transform="translate(0,%d)"' % r["hand"]) if "hand" in parts else ""),
                      'transform="translate(%d,%d) rotate(-6)"' % (ox + r["shoulderX"], oy + r["shoulderY"]))
    return j(ellipse(ox, oy, 62, 12, "#000000", 'opacity="0.16"'), at("back", 0, r["torsoY"]), at("arm", -r["shoulderX"], r["shoulderY"], 6), leg(-r["hipX"]), leg(r["hipX"]),
             at("torso", 0, r["torsoY"]), at("head", 0, r["headY"]), group(FACES[face](), 'transform="translate(%d,%d)"' % (ox, oy + r["headY"])),
             at("glasses", 0, r["headY"]), front_arm)


def main():
    import cairosvg
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT):
        os.remove(os.path.join(OUT, f))
    meta = {"rig": RIG, "chars": []}
    svg, cells, W, H = pack({k: f() for k, f in FACES.items()})
    with open(os.path.join(OUT, "faces.svg"), "w", encoding="utf-8") as f:
        f.write(svg)
    meta["faces"] = {"file": "faces.svg", "w": W, "h": H, "parts": cells}
    sheet = []
    for i, c in enumerate(CHARS):
        parts = parts_of(c)
        svg, cells, W, H = pack(parts)
        with open(os.path.join(OUT, c["id"] + ".svg"), "w", encoding="utf-8") as f:
            f.write(svg)
        meta["chars"].append({"id": c["id"], "name": c["name"], "role": c["role"], "file": c["id"] + ".svg", "w": W, "h": H, "scale": c.get("scale", 1), "parts": cells})
        # chân dung cho khung hội thoại (đầu + vai)
        port = ('<svg xmlns="http://www.w3.org/2000/svg" width="280" height="280" viewBox="-140 -335 280 280">\n<title>%s — Góc Phố Việt (original vector art)</title>\n'
                '<circle cx="0" cy="-195" r="134" fill="#FFF3DF"/>\n%s\n</svg>\n') % (c["name"], standing(c, parts, "normal").split("\n", 1)[1])
        with open(os.path.join(OUT, "portrait_" + c["id"] + ".svg"), "w", encoding="utf-8") as f:
            f.write(port)
        face = ["normal", "happy", "talk", "surprised"][i % 4]
        sheet.append(standing(c, parts, face, 130 + (i % 9) * 230, 360 + (i // 9) * 380))
        print("ok", c["id"], W, H, list(cells))
    with open(os.path.join(OUT, "characters.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=1)
    w = 230 * 9 + 40
    data = '<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="780" viewBox="0 0 %d 780"><rect width="%d" height="780" fill="#F5EDE0"/>%s</svg>' % (w, w, w, "\n".join(sheet))
    cairosvg.svg2png(bytestring=data.encode("utf-8"), write_to=os.path.join(HERE, "..", "..", "docs", "art", "characters_preview.png"))


if __name__ == "__main__":
    main()
