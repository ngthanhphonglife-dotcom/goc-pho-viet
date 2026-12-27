"""0.104.0: chùm bóng bay sinh nhật và micro đứng cho màn trong quán (vẽ bằng nét, cùng viền nâu với tranh quán).
Dùng: python3 tools/art/tiec_pack.py"""
import math
try: import cairocffi as cairo
except ImportError: import cairo
OUT = 'public/art/counter/'; BR = (0.33, 0.19, 0.13)
def surf(w, h): s = cairo.ImageSurface(cairo.FORMAT_ARGB32, w, h); return s, cairo.Context(s)
def balloon(c, x, y, r, col, tie):
    c.set_line_width(2.4); c.set_source_rgb(*BR); c.move_to(x, y + r * 1.22); c.curve_to(x + 10, y + r * 2.1, tie[0] - 12, tie[1] - 70, *tie); c.stroke()
    c.new_path(); c.move_to(x, y + r * 1.2)
    c.curve_to(x - r * .55, y + r * .95, x - r, y + r * .35, x - r, y - r * .1); c.curve_to(x - r, y - r * .72, x - r * .55, y - r * 1.12, x, y - r * 1.12)
    c.curve_to(x + r * .55, y - r * 1.12, x + r, y - r * .72, x + r, y - r * .1); c.curve_to(x + r, y + r * .35, x + r * .55, y + r * .95, x, y + r * 1.2); c.close_path()
    g = cairo.RadialGradient(x - r * .35, y - r * .5, r * .1, x, y, r * 1.35)
    g.add_color_stop_rgb(0, *[min(1, v + .22) for v in col]); g.add_color_stop_rgb(.55, *col); g.add_color_stop_rgb(1, *[v * .78 for v in col])
    c.set_source(g); c.fill_preserve(); c.set_source_rgb(*BR); c.set_line_width(4); c.set_line_join(cairo.LINE_JOIN_ROUND); c.stroke()
    c.move_to(x - 6, y + r * 1.32); c.line_to(x, y + r * 1.17); c.line_to(x + 6, y + r * 1.32); c.close_path(); c.set_source_rgb(*[v * .85 for v in col]); c.fill_preserve(); c.set_source_rgb(*BR); c.set_line_width(3); c.stroke()
    c.save(); c.translate(x - r * .42, y - r * .52); c.rotate(-.6); c.scale(r * .13, r * .26); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.set_source_rgba(1, 1, 1, .62); c.fill()
s, c = surf(260, 400); tie = (130, 392)
for x, y, r, col in ((70, 118, 50, (.93, .72, .28)), (192, 112, 51, (.42, .67, .63)), (130, 70, 54, (.84, .36, .32)), (98, 176, 45, (.58, .72, .42)), (170, 180, 46, (.93, .58, .62))): balloon(c, x, y, r, col, tie)
s.write_to_png(OUT + 'bongbay.png')
s, c = surf(150, 420); c.set_line_cap(cairo.LINE_CAP_ROUND)
def line(pts, w, col):
    for ww, cc in ((w + 7, BR), (w, col)):
        c.set_line_width(ww); c.set_source_rgb(*cc); c.move_to(*pts[0]); [c.line_to(*p) for p in pts[1:]]; c.stroke()
line([(75, 100), (75, 414)], 7, (.42, .41, .42)); line([(75, 104), (52, 62)], 9, (.36, .35, .37))
c.save(); c.translate(42, 40); c.rotate(-.5); c.scale(24, 29); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.set_source_rgb(.52, .51, .53); c.fill_preserve(); c.set_source_rgb(*BR); c.set_line_width(4.5); c.stroke()
c.set_line_width(1.6)
for k in (-12, -4, 4, 12): c.move_to(24, 40 + k); c.line_to(60, 32 + k); c.stroke(); c.move_to(36 + k, 18); c.line_to(48 + k, 62); c.stroke()
s.write_to_png(OUT + 'micro.png')
