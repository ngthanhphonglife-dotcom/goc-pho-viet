"""Cắt bảng D (xe có tài xế, quay sang PHẢI) thành xe cho Traffic. Chạy: python3 tools/art/street2d_vehicles.py"""
import colorsys, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from matting import matte
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "street2d_src", "D_vehicles.png")
OUT = os.path.join(HERE, "..", "..", "public", "art", "vehicles")
K = 1.06  # toạ độ xem → ảnh gốc
# ô (x0,y0,x1,y1) theo toạ độ hiển thị 2212×1659
CELLS = {
    "moto_a": (100, 90, 740, 620), "ship": (800, 90, 1450, 620), "xeom": (1500, 90, 2212, 620),
    "taxi": (80, 690, 760, 1080), "bus": (770, 690, 1450, 1080), "amb": (1480, 690, 2150, 1080),
    "police": (60, 1130, 760, 1620), "csgt": (800, 1130, 1450, 1620), "cyclo": (1480, 1130, 2200, 1620),
}
im0 = Image.open(SRC).convert("RGB")


def cut(name, drop_top=0):
    x0, y0, x1, y1 = [round(v * K) for v in CELLS[name]]
    im = im0.crop((x0, y0, x1, y1))
    a = np.array(im).astype(int)
    near = a.min(axis=2) >= 232
    lab, n = ndimage.label(near)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    fg = ~bg
    # bỏ chấm nhỏ rời
    l2, n2 = ndimage.label(fg)
    if n2 > 1:
        sizes = ndimage.sum(fg, l2, range(1, n2 + 1))
        keep = [i + 1 for i, s in enumerate(sizes) if s > 0.05 * sizes.max()]
        fg = np.isin(l2, keep)
    # khoảng trắng nhỏ kín trong bánh xe (giữa nan hoa) → trong suốt
    arr = np.array(im.convert("RGB")).astype(int)
    w2 = (arr.min(axis=2) >= 238) & fg
    w2[: int(w2.shape[0] * 0.62)] = False
    hl, hn = ndimage.label(w2)
    objs = ndimage.find_objects(hl)
    kill = []
    for i, sl in enumerate(objs):
        hh, ww = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        v = (hl[sl] == i + 1).sum()
        if 20 <= v <= 4500 and max(hh, ww) / max(1, min(hh, ww)) <= 3 and max(hh, ww) < 0.2 * w2.shape[1]:
            kill.append(i + 1)
    fg &= ~np.isin(hl, kill)
    rgba = matte(np.array(im.convert("RGB")), fg)
    out = Image.fromarray(rgba, "RGBA")
    ys, xs = np.where(rgba[..., 3] > 40)
    top = ys.min() + drop_top
    return out.crop((xs.min(), top, xs.max() + 1, ys.max() + 1))


def recolor(img, hue_from, hue_to, sat_mul=1.0, val_mul=1.0, hmin=0.0, hmax=1.0, smin=0.25, box=None):
    """đổi màu các điểm có sắc độ trong [hmin,hmax] (0..1) sang hue_to."""
    a = np.array(img).astype(np.float32) / 255
    rgb = a[..., :3]
    mx, mn = rgb.max(-1), rgb.min(-1)
    d = mx - mn + 1e-6
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) / 6
    s = d / (mx + 1e-6)
    m = (h >= hmin) & (h <= hmax) & (s >= smin) & (a[..., 3] > 0.5)
    if box:
        mm = np.zeros_like(m); mm[box[1]:box[3], box[0]:box[2]] = True; m &= mm
    s2 = np.clip(s * sat_mul, 0, 1); v2 = np.clip(mx * val_mul, 0, 1)
    c = 1 - np.abs(((hue_to * 6) % 2) - 1)  # placeholder, tính qua colorsys bên dưới
    out = a.copy()
    idx = np.argwhere(m)
    for y, x in idx:
        rr, gg, bb = colorsys.hsv_to_rgb(hue_to, s2[y, x], v2[y, x])
        out[y, x, :3] = (rr, gg, bb)
    return Image.fromarray((out * 255).astype(np.uint8))


def shadow(img, pad=22):
    """thêm bóng dưới bánh xe; trả về (ảnh, ay)."""
    w, h = img.size
    base = Image.new("RGBA", (w, h + pad), (0, 0, 0, 0))
    sh = Image.new("RGBA", base.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).ellipse((w * 0.06, h - 8, w * 0.94, h + pad - 4), fill=(40, 25, 15, 90))
    sh = sh.filter(ImageFilter.GaussianBlur(5))
    base.alpha_composite(sh)
    base.alpha_composite(img, (0, 0))
    return base, (h + 2) / (h + pad)


def main():
    meta = json.load(open(os.path.join(OUT, "vehicles.json")))
    res = {}
    def put(vid, img, scale, ax=0.5):
        im, ay = shadow(img)
        im.save(os.path.join(OUT, vid + ".png"))
        res[vid] = {"w": round(im.width * scale), "h": round(im.height * scale), "ax": ax, "ay": round(ay, 4), "file": vid + ".png"}

    MS = 0.70   # xe máy: ~360 rộng
    moto = cut("moto_a")
    put("moto_red", moto, MS)
    put("moto_blue", recolor(recolor(moto, 0, 0.58, hmin=0.94, hmax=1.0, smin=0.35), 0, 0.58, hmin=0.0, hmax=0.04, smin=0.35), MS)
    ship = cut("ship")
    put("moto_grey", ship, MS)
    put("moto_ship", ship, MS)
    put("moto_xeom", cut("xeom"), MS)
    CS = 0.86
    taxi = cut("taxi")
    put("taxi", taxi, CS)
    body = cut("taxi", drop_top=int(0.13 * taxi.height))   # bỏ đèn taxi trên nóc
    put("car_blue", recolor(body, 0, 0.58, hmin=0.18, hmax=0.5, smin=0.08), CS)
    # xe trắng: xanh lá → trắng ngà
    put("car_white", recolor(body, 0, 0.1, sat_mul=0.1, val_mul=1.32, hmin=0.18, hmax=0.5, smin=0.08), CS)
    put("bus", cut("bus"), 1.0)
    put("ambulance", cut("amb"), 0.92)
    pol = cut("police")
    put("congan_car", pol, CS)
    put("qltt_car", recolor(pol, 0, 0.58, val_mul=1.0, hmin=0.18, hmax=0.5, smin=0.08), CS)
    put("csgt_moto", cut("csgt"), MS)
    put("cyclo", cut("cyclo"), 0.62)
    meta.update(res)
    json.dump(meta, open(os.path.join(OUT, "vehicles.json"), "w"), ensure_ascii=False)
    print({k: (v["w"], v["h"], v["ay"]) for k, v in res.items()})


if __name__ == "__main__":
    main()
