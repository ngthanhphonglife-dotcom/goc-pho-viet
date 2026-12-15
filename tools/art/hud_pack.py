"""Phase 90: cắt 5 bảng HUD chibi (tools/art/hud_src/s1..s5) thành sprite trong public/art/hud/.
Nền trắng → trong suốt (kể cả lỗ kín: lỗ răng cưa, vòng cần điều khiển); mỗi mảnh cắt theo vùng liền (gộp mảnh gần nhau)."""
import os, sys, json
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

SRC = os.path.join(os.path.dirname(__file__), "hud_src")
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "public", "art", "hud")
os.makedirs(OUT, exist_ok=True)

def cutout(im):
    a = np.asarray(im.convert("RGB")).astype(np.float32)
    mn = a.min(axis=2)
    alpha = np.clip((250.0 - mn) / 10.0, 0, 1)          # ≤240 giữ hẳn, ≥250 trong suốt
    # bỏ quầng trắng viền: pixel nửa trong suốt trộn với trắng → trả màu gốc
    out = np.zeros(a.shape[:2] + (4,), np.float32)
    al = np.maximum(alpha, 1e-3)[..., None]
    col = np.clip((a - 255.0 * (1 - al)) / al, 0, 255)
    out[..., :3] = col; out[..., 3] = alpha * 255
    return Image.fromarray(out.astype(np.uint8), "RGBA"), alpha

def pieces(alpha, gap):
    m = alpha > 0.5
    lab, n = ndi.label(ndi.binary_dilation(m, iterations=gap))
    objs = ndi.find_objects(lab)
    res = []
    for i, sl in enumerate(objs):
        sub = m[sl] & (lab[sl] == i + 1)
        if sub.sum() < 400: continue
        ys, xs = np.nonzero(sub)
        y0, y1 = sl[0].start + ys.min(), sl[0].start + ys.max() + 1
        x0, x1 = sl[1].start + xs.min(), sl[1].start + xs.max() + 1
        res.append((x0, y0, x1, y1))
    return res

def run(sheet, names, gap=18, order="rows", rows=None):
    im = Image.open(os.path.join(SRC, sheet))
    rgba, alpha = cutout(im)
    bb = pieces(alpha, gap)
    if rows:   # chia theo hàng rồi theo cột
        bb.sort(key=lambda b: ((b[1] + b[3]) / 2))
        groups, cur = [], [bb[0]]
        for b in bb[1:]:
            if abs((b[1] + b[3]) / 2 - np.mean([(c[1] + c[3]) / 2 for c in cur])) < rows: cur.append(b)
            else: groups.append(cur); cur = [b]
        groups.append(cur)
        bb = [b for g in groups for b in sorted(g, key=lambda b: b[0])]
    print(sheet, len(bb), "mảnh /", len(names), "tên")
    if len(bb) != len(names):
        for b in bb: print("  ", b)
        sys.exit("số mảnh khác số tên: chỉnh gap / rows")
    if isinstance(names, dict):
        pairs = []
        for n, (cx, cy) in names.items():
            b = min(bb, key=lambda b: ((b[0] + b[2]) / 2 - cx) ** 2 + ((b[1] + b[3]) / 2 - cy) ** 2)
            pairs.append((n, b))
    else:
        pairs = list(zip(names, bb))
    meta = {}
    for n, (x0, y0, x1, y1) in pairs:
        c = rgba.crop((x0, y0, x1, y1))
        c.save(os.path.join(OUT, n + ".png"), optimize=True)
        meta[n] = [c.width, c.height]
    return meta

def main():
    meta = {}
    meta.update(run("s1_icons.png", ["ic_sun", "ic_cloudsun", "ic_rain", "ic_moon", "ic_money", "ic_star", "ic_gear", "ic_heart", "ic_coin", "ic_plus"], gap=60, rows=300))
    meta.update(run("s2_panels.png", ["pan_calendar", "pan_pill_l", "pan_pill_s", "pan_weather", "pan_scroll"], gap=14, rows=330))
    meta.update(run("s3_sell.png", ["sell", "sell_down", "bar_board"], gap=14, rows=400))
    meta.update(run("s4_controls.png", ["btn_side", "btn_side_down", "joy_base", "joy_knob", "chk_off", "chk_on", "bar_fill", "bar_track"], gap=14, rows=330))
    # bảng 5: gán theo vị trí (x, y) gần nhất vì bố cục không đều
    meta.update(run("s5_blocks.png", {"dlg_panel": (567, 798), "ribbon": (1534, 265), "close": (2138, 266), "btn_green": (1617, 570), "btn_red": (1617, 810), "btn_cream": (1617, 1050),
                                      "tab": (1483, 1330), "tab_on": (1750, 1330), "divider_l": (693, 1602), "divider_leaf": (1168, 1600), "divider_r": (1643, 1602)}, gap=14))
    json.dump(meta, open(os.path.join(OUT, "hud.json"), "w"), indent=1)


# ---- Hậu xử lý: thu nhỏ về cỡ dùng trong game và dựng thanh menu dưới rộng 1056u ----
SIZES = {"ic_": 200, "pan_calendar": 330, "pan_pill_l": 560, "pan_pill_s": 330, "pan_weather": 340, "pan_scroll": 1100, "sell": 460, "sell_down": 460,
         "btn_side": 250, "joy_base": 420, "joy_knob": 220, "chk_": 110, "bar_track": 600, "bar_fill": 600, "dlg_panel": 760, "ribbon": 760, "close": 130, "btn_": 560, "tab": 150}

def post():
    for n in list(json.load(open(os.path.join(OUT, "hud.json")))):
        w = next((v for k, v in SIZES.items() if n.startswith(k)), None)
        if n.startswith("divider") or not w: continue
        im = Image.open(os.path.join(OUT, n + ".png"))
        if im.width > w:
            im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(os.path.join(OUT, n + ".png"), optimize=True)


def build_bar():
    """Thanh menu dưới: giữ rãnh ở giữa và hai vạch chia, chỉ kéo giãn các đoạn gỗ trơn → 1584 x 330 (1056u x 220u, gấp 1,5)."""
    im = Image.open(os.path.join(OUT, "bar_board.png")).convert("RGBA")
    k = 330 / im.height
    im = im.resize((round(im.width * k), 330), Image.LANCZOS)
    f = lambda x: round(x * k)
    cuts = [0, 40, 250, 320, 578, 608, 640, 860, im.width / k]
    segs = [(f(a), f(b)) for a, b in zip(cuts, cuts[1:])]
    keep = [True, False, True, True, False, True, False, True]   # False = đoạn kéo giãn
    fixed = sum(b - a for (a, b), kp in zip(segs, keep) if kp)
    stretch_total = 1584 - fixed
    # đặt vạch chia thứ nhất ở ~36% và thứ hai ở ~64%
    want = [0, 0, 510, 0, 0, 130, 0, 0]
    want_st = {1: 510, 4: 130}
    rest = stretch_total - sum(want_st.values())
    want_st[6] = rest
    out = Image.new("RGBA", (1584, 330), (0, 0, 0, 0)); x = 0
    for i, ((a, b), kp) in enumerate(zip(segs, keep)):
        w = (b - a) if kp else want_st[i]
        piece = im.crop((a, 0, b, 330)).resize((w, 330), Image.LANCZOS) if w != b - a else im.crop((a, 0, b, 330))
        out.alpha_composite(piece, (x, 0)); x += w
    out.save(os.path.join(OUT, "bar_nav.png"), optimize=True)
    print("bar_nav", out.size, "rãnh giữa", x)


if __name__ == "__main__":
    main()
    post()
    build_bar()
