"""
svgkit — bộ hàm vẽ vector dùng chung cho art Góc Phố Việt.

Phong cách: viền nâu đậm bo tròn, mảng màu phẳng ấm, 1 lớp sáng/tối nhẹ.
Chữ trên biển hiệu được đổi thành path (fontTools) để SVG hiển thị đúng font ở mọi nơi
(SVG nạp dưới dạng ảnh không dùng được web font).
"""
import math
import os
import re

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

O = "#4B2E2E"          # màu viền
HERE = os.path.dirname(os.path.abspath(__file__))
FONT_DIR = os.path.join(HERE, "..", "fonts")
_fonts = {}


def font(weight="Bold"):
    if weight not in _fonts:
        _fonts[weight] = TTFont(os.path.join(FONT_DIR, "BeVietnamPro-%s.ttf" % weight))
    return _fonts[weight]


def text_width(s, size, weight="Bold", tracking=0.0):
    f = font(weight)
    cmap = f.getBestCmap()
    hmtx = f["hmtx"]
    upm = f["head"].unitsPerEm
    w = 0
    for ch in s:
        g = cmap.get(ord(ch))
        if g is None:
            raise ValueError("Font thiếu glyph %r" % ch)
        w += hmtx[g][0] + tracking * upm
    return w * size / upm


def text(s, x, y, size, fill, weight="Bold", anchor="middle", tracking=0.0, extra="", max_width=None):
    """Chữ dạng path. (x, y) là điểm baseline; anchor: start | middle | end. Tự co nếu vượt max_width."""
    if max_width is not None:
        w = text_width(s, size, weight, tracking)
        if w > max_width:
            size *= max_width / w
    f = font(weight)
    cmap = f.getBestCmap()
    gs = f.getGlyphSet()
    hmtx = f["hmtx"]
    upm = f["head"].unitsPerEm
    scale = size / upm
    total = text_width(s, size, weight, tracking)
    if anchor == "middle":
        x -= total / 2
    elif anchor == "end":
        x -= total
    parts = []
    cx = x
    for ch in s:
        g = cmap[ord(ch)]
        pen = SVGPathPen(gs)
        tp = TransformPen(pen, (scale, 0, 0, -scale, cx, y))
        gs[g].draw(tp)
        d = pen.getCommands()
        if d:
            parts.append(d)
        cx += (hmtx[g][0] + tracking * upm) * scale
    return '<path d="%s" fill="%s" %s/>' % (" ".join(parts), fill, extra)


# ---------------------------------------------------------------- primitives

def _a(extra):
    return (" " + extra) if extra else ""


def rect(x, y, w, h, fill, r=0, extra=""):
    if isinstance(r, str):          # cho phép rect(..., fill, 'opacity=...')
        r, extra = 0, r
    return '<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" rx="%.1f" fill="%s"%s/>' % (x, y, w, h, r, fill, _a(extra))


def circle(cx, cy, r, fill, extra=""):
    return '<circle cx="%.1f" cy="%.1f" r="%.1f" fill="%s"%s/>' % (cx, cy, r, fill, _a(extra))


def ellipse(cx, cy, rx, ry, fill, extra=""):
    return '<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="%s"%s/>' % (cx, cy, rx, ry, fill, _a(extra))


def poly(points, fill, extra=""):
    return '<polygon points="%s" fill="%s"%s/>' % (" ".join("%.1f,%.1f" % p for p in points), fill, _a(extra))


def path(d, fill, extra=""):
    return '<path d="%s" fill="%s"%s/>' % (d, fill, _a(extra))


def line(x1, y1, x2, y2, color=O, width=4, extra=""):
    return ('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" stroke-width="%.1f" stroke-linecap="round"%s/>'
            % (x1, y1, x2, y2, color, width, _a(extra)))


def stroke(d, color=O, width=4, extra=""):
    return ('<path d="%s" fill="none" stroke="%s" stroke-width="%.1f" stroke-linecap="round" stroke-linejoin="round"%s/>'
            % (d, color, width, _a(extra)))


# ---------------------------------------------------------------- khối có chiều sâu (0.36)
# Mỗi khối có viền được phủ thêm một lớp đổ bóng theo chiều dọc: mép trên sáng (nắng chiếu từ trên),
# mép dưới tối dần — nhìn ra độ dày, độ cong thay vì mảng màu phẳng. Gradient tính theo khung của từng hình
# nên một định nghĩa dùng cho mọi khối. Đặt GPV_FLAT=1 để vẽ phẳng như cũ.
# 0.41.1: giảm khoảng một nửa độ tối của mọi lớp bóng (người chơi thấy hình bị đen).
DEPTH = os.environ.get("GPV_FLAT") != "1"
VOL_DEFS = ('<linearGradient id="gpvVol" x1="0" y1="0" x2="0.18" y2="1">'
            '<stop offset="0" stop-color="#FFF6E0" stop-opacity="0.46"/><stop offset="0.22" stop-color="#FFF6E0" stop-opacity="0"/>'
            '<stop offset="0.5" stop-color="#2B1A12" stop-opacity="0"/><stop offset="1" stop-color="#2B1A12" stop-opacity="0.18"/></linearGradient>'
            '<filter id="gpvSoft" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="9"/></filter>'
            '<filter id="gpvDrop" x="-20%" y="-20%" width="150%" height="150%"><feDropShadow dx="16" dy="12" stdDeviation="9" flood-color="#2B1A12" flood-opacity="0.24"/></filter>'
            '<linearGradient id="gpvSun" x1="0" y1="0" x2="1" y2="0.35"><stop offset="0" stop-color="#FFF4D6" stop-opacity="0.32"/><stop offset="0.5" stop-color="#FFF4D6" stop-opacity="0"/>'
            '<stop offset="1" stop-color="#2B1A12" stop-opacity="0.12"/></linearGradient>'
            '<linearGradient id="gpvBase" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2B1A12" stop-opacity="0.22"/><stop offset="1" stop-color="#2B1A12" stop-opacity="0"/></linearGradient>'
            '<linearGradient id="gpvSide" x1="0" y1="0" x2="1" y2="0.2"><stop offset="0" stop-color="#FFF6E0" stop-opacity="0.30"/><stop offset="0.38" stop-color="#FFF6E0" stop-opacity="0"/>'
            '<stop offset="0.62" stop-color="#2B1A12" stop-opacity="0"/><stop offset="1" stop-color="#2B1A12" stop-opacity="0.14"/></linearGradient>'
            '<linearGradient id="gpvGutter" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#15161A" stop-opacity="0.32"/><stop offset="1" stop-color="#15161A" stop-opacity="0"/></linearGradient>')


SIDE = False   # 0.37.3: nhân vật bật thêm lớp sáng trái – tối phải cho tròn khối (characters.py đặt True)


def outlined(shapes, width=6, color=O, depth=True):
    """Vẽ khối có viền ngoài liền mạch: lượt viền (tô + nét dày) rồi lượt tô, rồi lớp sáng – tối tạo khối."""
    out = ['<g fill="%s" stroke="%s" stroke-width="%.1f" stroke-linejoin="round" stroke-linecap="round">' % (color, color, width * 2)]
    for s in shapes:
        out.append(re.sub(r'fill="[^"]*"', 'fill="%s"' % color, s, count=1))
    out.append("</g>")
    out.extend(shapes)
    if DEPTH and depth:
        for s in shapes:
            if s.count("<") == 1 and 'fill="none"' not in s and "url(#" not in s:
                out.append(re.sub(r'fill="[^"]*"', 'fill="url(#gpvVol)"', s, count=1).replace("/>", ' pointer-events="none"/>', 1))
                if SIDE:
                    out.append(re.sub(r'fill="[^"]*"', 'fill="url(#gpvSide)"', s, count=1).replace("/>", ' pointer-events="none"/>', 1))
    return "\n".join(out)


_CEL = [0]


def cel(shapes, d, color, rule="nonzero"):
    """2026-12 (v2): đổ bóng mảng cứng kiểu tranh hoạt hình — vùng d tô màu tối, cắt gọn trong các hình `shapes`."""
    _CEL[0] += 1
    cid = "cel%d" % _CEL[0]
    clip = "".join(re.sub(r'fill="[^"]*"', 'fill="#000"', sh, count=1) for sh in shapes)
    return '<clipPath id="%s">%s</clipPath><path d="%s" fill="%s" fill-rule="%s" clip-path="url(#%s)" pointer-events="none"/>' % (cid, clip, d, color, rule, cid)


def ground_shadow(cx, cy, rx, ry=None, alpha=0.28):
    """Bóng mềm dưới chân đồ vật."""
    if not DEPTH:
        return ""
    return '<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="#2B1A12" opacity="%.2f" filter="url(#gpvSoft)"/>' % (cx, cy, rx, ry if ry is not None else rx * 0.22, alpha)


def add_depth_defs(data):
    """Chèn định nghĩa gradient / bộ lọc vào SVG nếu có dùng mà chưa khai báo."""
    if "url(#gpv" in data and 'id="gpvVol"' not in data:
        data = re.sub(r"(<svg[^>]*>)", lambda m: m.group(1) + "<defs>" + VOL_DEFS + "</defs>", data, count=1)
    return data


def finish_dir(root):
    """Sau khi vẽ xong: chèn định nghĩa chiều sâu vào mọi file SVG cần (mọi script vẽ đều import svgkit)."""
    for d, _, fs in os.walk(root):
        for f in fs:
            if not f.endswith(".svg"):
                continue
            p = os.path.join(d, f)
            with open(p, encoding="utf-8") as fh:
                t = fh.read()
            u = add_depth_defs(t)
            if u != t:
                with open(p, "w", encoding="utf-8") as fh:
                    fh.write(u)


import atexit  # noqa: E402
atexit.register(lambda: finish_dir(os.path.join(HERE, "..", "..", "public", "art")))


def group(content, extra=""):
    return "<g%s>\n%s\n</g>" % (_a(extra), content if isinstance(content, str) else "\n".join(content))


def svg(w, h, body, title, defs=""):
    return ('<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d">\n'
            "<title>%s — Góc Phố Việt (original vector art)</title>\n<defs>%s%s</defs>\n%s\n</svg>\n") % (w, h, w, h, title, defs, VOL_DEFS if DEPTH else "", body)


def BANGLANG(rnd):
    """Màu một bông bằng lăng (tím, nhuỵ vàng) — cây phố từ 0.37.1."""
    return {"color": rnd.choice(["#B58AD8", "#C6A2E6", "#A274CC", "#D2B6EE"]), "center": "#F4D35E"}


def HOAGIAY(rnd):
    """Màu một chùm hoa giấy (hồng cánh sen, cam, trắng hồng) — bụi tiền cảnh."""
    return {"color": rnd.choice(["#E5508F", "#F06BA8", "#E86A4A", "#F4A6C6"]), "center": "#FFF3C4"}


def flower(cx, cy, r, petals=6, color="#FFFDF4", center="#F3D36B", rot=0, extra=""):
    """Bông hoa nhỏ 6 cánh (màu do nơi gọi chọn)."""
    out = []
    for i in range(petals):
        a = math.radians(rot + i * 360.0 / petals)
        px, py = cx + math.cos(a) * r * 0.55, cy + math.sin(a) * r * 0.55
        out.append('<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="%s" transform="rotate(%.1f %.1f %.1f)"%s/>'
                   % (px, py, r * 0.55, r * 0.26, color, rot + i * 360.0 / petals, px, py, _a(extra)))
    out.append(circle(cx, cy, r * 0.22, center))
    return "\n".join(out)


def blob(cx, cy, rx, ry, n, rnd, fill, extra=""):
    """Tán lá dạng mây: nhiều cung tròn quanh một elip (rnd: random.Random)."""
    pts = []
    for i in range(n):
        a = 2 * math.pi * i / n
        rr = 1 + rnd.uniform(-0.08, 0.12)
        pts.append((cx + math.cos(a) * rx * rr, cy + math.sin(a) * ry * rr))
    d = "M%.1f,%.1f " % pts[0]
    for i in range(n):
        p0, p1 = pts[i], pts[(i + 1) % n]
        mx, my = (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2
        # đẩy điểm điều khiển ra ngoài tâm để thành bướu tròn
        dx, dy = mx - cx, my - cy
        k = 1.28 + rnd.uniform(-0.05, 0.08)
        d += "Q%.1f,%.1f %.1f,%.1f " % (cx + dx * k, cy + dy * k, p1[0], p1[1])
    return path(d + "Z", fill, extra)


# ---------------------------------------------------------------- hình khối (0.36): mặt trước + mặt dưới / mặt trên / mặt bên
# Nắng chiếu từ trên bên trái: mặt trên sáng, mặt dưới và mặt bên phải tối; bóng đổ xuống dưới, sang phải.

def shade(hexcol, k):
    """Làm sáng (k > 0) hoặc tối (k < 0) một màu #RRGGBB."""
    h = hexcol.lstrip("#")
    r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    if k >= 0:
        r, g, b = (int(c + (255 - c) * k) for c in (r, g, b))
    else:
        r, g, b = (int(c * (1 + k)) for c in (r, g, b))
    return "#%02X%02X%02X" % (r, g, b)


def panel(x, y, w, h, fill, t=20, r=6, lw=3, under=True):
    """Tấm có độ dày, treo cao hơn mắt (biển hiệu, gờ tường, mái hiên): thấy mặt trước và mặt dưới nhô ra phía trước."""
    s = []
    if under:
        s.append(outlined([poly([(x + 2, y + h - 2), (x + w - 2, y + h - 2), (x + w + t * 0.6, y + h + t), (x + t * 0.6, y + h + t)], shade(fill, -0.32))], lw, depth=False))
        s.append(poly([(x + w - 2, y + 4), (x + w + t * 0.6, y + t * 0.9), (x + w + t * 0.6, y + h + t), (x + w - 2, y + h - 2)], shade(fill, -0.42)))
    s.append(outlined([rect(x, y, w, h, fill, r)], lw))
    s.append(rect(x + r, y + 3, w - 2 * r, max(2, h * 0.08), "#FFFFFF", 2, 'opacity="0.35"'))      # mép trên bắt nắng
    return "\n".join(s)


def block(x, y, w, h, fill, t=14, r=4, lw=3):
    """Khối đặt dưới đất (bàn, tủ, máy lạnh, thùng): mặt trước, mặt trên sáng lùi vào trong, mặt bên phải tối."""
    s = [outlined([poly([(x, y), (x + t, y - t * 0.8), (x + w + t, y - t * 0.8), (x + w, y)], shade(fill, 0.22)),
                   poly([(x + w, y), (x + w + t, y - t * 0.8), (x + w + t, y + h - t * 0.8), (x + w, y + h)], shade(fill, -0.3)),
                   rect(x, y, w, h, fill, r)], lw)]
    return "\n".join(s)


def recess(x, y, w, h, inner, depth=22):
    """Ô lõm vào tường (cửa sổ, lòng tiệm): bóng đổ ở mép trên và mép trái phía trong."""
    return "\n".join([rect(x, y, w, h, inner),
                      poly([(x, y), (x + w, y), (x + w - depth * 0.4, y + depth), (x + depth * 0.6, y + depth)], "#1E140E", 'opacity="0.45"'),
                      poly([(x, y), (x + depth * 0.6, y + depth), (x + depth * 0.6, y + h), (x, y + h)], "#1E140E", 'opacity="0.32"')])


def cast(x, y, w, h, alpha=0.36):
    """Bóng đổ xuống tường / mặt đất bên dưới một vật nhô ra (gờ, mái hiên, biển hiệu)."""
    return '<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="#2B1A12" opacity="%.2f" filter="url(#gpvSoft)"/>' % (x + h * 0.15, y, w, h, alpha) if DEPTH else ""


# ---------------------------------------------------------------- góc nhìn chéo từ trên xuống (0.37, hướng 2)
# Một đơn vị "chiều sâu" (lùi vào trong phố) lệch lên trên và sang phải trên màn hình.
# Mọi vật trên vỉa hè thấy mặt trước, mặt trên (sáng) và mặt bên phải (tối).
DX, DY = 0.55, -0.62


def ob(x, y, d):
    return (x + d * DX, y + d * DY)


def obox(x, y, w, h, d, col, lw=3, top=None, side=None, r=0):
    """Khối hộp nhìn chéo: mặt trước là hình chữ nhật (x..x+w, y-h..y), lùi vào trong d."""
    t0, t1, t2, t3 = (x, y - h), (x + w, y - h), ob(x + w, y - h, d), ob(x, y - h, d)
    s0, s1, s2, s3 = (x + w, y), ob(x + w, y, d), ob(x + w, y - h, d), (x + w, y - h)
    shapes = [poly([s0, s1, s2, s3], side or shade(col, -0.18)), poly([t0, t1, t2, t3], top or shade(col, 0.22)), rect(x, y - h, w, h, col, r)]
    return outlined(shapes, lw)


def oshadow(x, y, w, d, alpha=0.3):
    """Bóng đổ dưới chân một khối nhìn chéo (hình bình hành mềm)."""
    if not DEPTH:
        return ""
    p0, p1, p2, p3 = (x + 6, y), (x + w + 16, y), ob(x + w + 16, y, d), ob(x + 6, y, d)
    return '<polygon points="%.1f,%.1f %.1f,%.1f %.1f,%.1f %.1f,%.1f" fill="#2B1A12" opacity="%.2f" filter="url(#gpvSoft)"/>' % (*p0, *p1, *p2, *p3, alpha)
