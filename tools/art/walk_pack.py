"""Cắt bảng đi bộ nhìn ngang (tools/art/street2d_src/walk/*.png, 6 khung, quay sang phải) → public/art/walk/<id>.png + walk.json.
Mỗi tệp ra là một dải 6 khung cùng cỡ: chân chạm đáy, thân căn giữa theo trọng tâm. Chạy: python3 tools/art/walk_pack.py"""
import colorsys, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from matting import matte

SRC = os.path.join(HERE, "street2d_src", "walk")
OUT = os.path.join(HERE, "..", "..", "public", "art", "walk")
CELL_H = 440          # px chiều cao thân trong mỗi khung (đủ nét cho màn 3x)
PAD = 3


def frames_of(rgb, want=6):
    """Tách các khung: nền trắng nối với mép ảnh → bỏ; cụm cột có hình, cách nhau ≥ 24 px → mỗi khung."""
    near = rgb.astype(int).min(axis=2) >= 236
    lab, n = ndimage.label(near)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    fg = ~np.isin(lab, list(edge))
    fg = ndimage.binary_opening(fg, iterations=1)
    cols = fg.sum(axis=0) > 0
    xs = np.where(cols)[0]
    for gap in (24, 14, 8, 4, 2, 1):
        groups, start, prev = [], xs[0], xs[0]
        for x in xs[1:]:
            if x - prev > gap:
                groups.append((start, prev)); start = x
            prev = x
        groups.append((start, prev))
        if len(groups) == want:
            break
    comps = None
    if len(groups) != want:   # khung dính nhau theo chiều ngang (bóng bay, gánh...): tách theo từng mảng hình liền nhau
        lab2, n2 = ndimage.label(fg)
        sizes = ndimage.sum(fg, lab2, range(1, n2 + 1))
        keep = [i + 1 for i, sz in enumerate(sizes) if sz > 0.05 * sizes.max()]
        if len(keep) == want:
            keep.sort(key=lambda k: np.where(lab2 == k)[1].mean())
            comps = [lab2 == k for k in keep]
            groups = [(int(np.where(c)[1].min()), int(np.where(c)[1].max())) for c in comps]
    return fg, groups, comps


def pack(name, rgb, hue=None):
    fg, groups, comps = frames_of(rgb)
    if len(groups) != 6:
        raise SystemExit("%s: tách được %d khung (cần 6): %s" % (name, len(groups), groups))
    cut = []
    for x0, x1 in groups:
        if comps is not None:
            m = comps[len(cut)].copy()
        else:
            m = np.zeros_like(fg); m[:, x0:x1 + 1] = fg[:, x0:x1 + 1]
        lab, n = ndimage.label(ndimage.binary_dilation(m, iterations=4))
        if n > 1:
            sizes = ndimage.sum(m, lab, range(1, n + 1))
            m &= np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s > 0.03 * sizes.max()])
        ys, xs = np.where(m)
        y0, y1, xa, xb = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        rgba = matte(rgb, m)[y0:y1, xa:xb]
        if hue:
            rgba = recolor(rgba, *hue)
        al = rgba[..., 3].astype(float)
        cx = (al.sum(0) * np.arange(al.shape[1])).sum() / max(al.sum(), 1)
        cut.append((rgba, cx))
    H = max(c[0].shape[0] for c in cut)
    half = max(max(cx, c.shape[1] - cx) for c, cx in cut)
    W = int(np.ceil(half * 2)) + 2 * PAD
    f = CELL_H / H
    cw, ch = int(round(W * f)), int(round((H + PAD) * f))
    strip = Image.new("RGBA", (cw * 6, ch), (0, 0, 0, 0))
    for i, (c, cx) in enumerate(cut):
        cell = Image.new("RGBA", (W, H + PAD), (0, 0, 0, 0))
        cell.paste(Image.fromarray(c, "RGBA"), (int(round(W / 2 - cx)), H + PAD - c.shape[0]))
        strip.paste(cell.resize((cw, ch), Image.LANCZOS), (i * cw, 0))
    # bảng màu 256 (có độ trong suốt) cho nhẹ
    q = strip.quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    q.save(os.path.join(OUT, name + ".png"), optimize=True)
    widths = [(np.where(np.array(strip.crop((i * cw, 0, (i + 1) * cw, ch)))[..., 3] > 40)[1]) for i in range(6)]
    stand = int(np.argmin([w.max() - w.min() for w in widths]))   # khung chân khép nhất = dáng đứng
    return {"file": name + ".png", "n": 6, "w": cw, "h": ch, "body": int(round(H * f)), "stand": stand, "_f": f}


POSE_ORDER = ["talk", "wave", "sit", "serve", "fix"]
POSE_SRC = os.path.join(HERE, "street2d_src", "poses")
# bảng dáng riêng từng người (không phải bộ 5 dáng chuẩn của chủ quầy); tên dáng "sit_*" = vẫn đang ngồi ghế
# Gemini vẽ dáng ngồi to hơn bảng đi bộ ~15-20%: hệ số thu về đúng cỡ đầu (so bằng mắt trên bản ghép đứng + ngồi)
POSE_SCALE = {"chutu": 0.83, "mai": 0.83, "ongbay": 0.78, "cosau": 0.79, "bena": 0.77, "chunam": 0.51}
POSE_ORDERS = {
    "chutu": ["fix", "sit", "sit_talk", "sit_wave"],
    "coba": ["talk", "wave"],
    "cosau": ["talk", "wave"],
    "bena": ["talk", "wave"],
    "xeom": ["talk", "wave"],
    "chunam": ["talk", "wave"],
    "mai": ["sit", "sit_talk"],
    "ongbay": ["sit", "sit_talk", "sit_wave"],
    "doctor": ["talk", "wave"],
}
# bảng dáng vẽ từ khung ĐỨNG (hàng "nói" của bảng động tác): khung đầu cao bằng thân bảng đi bộ, các khung sau cùng tỉ lệ
STAND_SCALED = {"doctor", "chutam", "comuoi", "conam"}


def pack_poses(name, rgb, base, order=None):
    """Bảng 5 dáng (nói, vẫy, ngồi, bưng ly, sửa xe) → <name>_poses.png, cùng tỉ lệ với bảng đi bộ `base` (khung đứng = chiều cao khung đứng của bảng đi bộ)."""
    order = order or POSE_ORDER
    NP = len(order)
    fg, groups, comps = frames_of(rgb, NP)
    if len(groups) != NP:
        raise SystemExit("%s: tách được %d dáng (cần %d): %s" % (name, len(groups), NP, groups))
    cut = []
    for x0, x1 in groups:
        if comps is not None:
            m = comps[len(cut)].copy()
        else:
            m = np.zeros_like(fg); m[:, x0:x1 + 1] = fg[:, x0:x1 + 1]
        lab, n = ndimage.label(ndimage.binary_dilation(m, iterations=4))
        if n > 1:
            sizes = ndimage.sum(m, lab, range(1, n + 1))
            m &= np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s > 0.03 * sizes.max()])
        ys, xs = np.where(m)
        y0, y1, xa, xb = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        rgba = matte(rgb, m)[y0:y1, xa:xb]
        al = rgba[..., 3] > 40
        low = al[int(al.shape[0] * 0.75):]                                  # chân / ghế: neo ngang theo phần dưới cùng
        cols = np.where(low.any(0))[0]
        cut.append((rgba, (cols.min() + cols.max()) / 2.0))
    # tỉ lệ: khung nói (đứng) cao bằng thân của bảng đi bộ
    f = base["body"] / cut[0][0].shape[0]
    if order is not POSE_ORDER and name not in STAND_SCALED:   # dáng ngồi / riêng: giữ đúng tỉ lệ vẽ so với bảng đi bộ cùng nhân vật (ảnh gốc cùng khổ 2720)
        f = base["_f"] * 2720.0 / rgb.shape[1] * POSE_SCALE.get(name, 1.0)
    L = max(cx for _, cx in cut); R = max(c.shape[1] - cx for c, cx in cut)
    W = int(np.ceil(max(L, R) * 2 * f)) + 2 * PAD
    H = int(np.ceil(max(c.shape[0] for c, _ in cut) * f)) + PAD
    strip = Image.new("RGBA", (W * NP, H), (0, 0, 0, 0))
    for i, (c, cx) in enumerate(cut):
        im = Image.fromarray(c, "RGBA")
        im = im.resize((max(1, int(round(im.width * f))), max(1, int(round(im.height * f)))), Image.LANCZOS)
        strip.paste(im, (i * W + int(round(W / 2 - cx * f)), H - PAD - im.height), im)
    q = strip.quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    q.save(os.path.join(OUT, name + "_poses.png"), optimize=True)
    return {"file": name + "_poses.png", "n": NP, "w": W, "h": H, "order": order}


def recolor(rgba, h0, h1, to, sat=1.0, val=1.0, smin=0.25):
    """đổi các điểm có sắc độ trong [h0,h1] sang sắc độ `to` (mũ + áo shipper xanh lá → cam / xanh dương)."""
    a = rgba.astype(np.float32) / 255
    mx, mn = a[..., :3].max(-1), a[..., :3].min(-1)
    d = mx - mn + 1e-6
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) / 6
    s = d / (mx + 1e-6)
    out = rgba.copy()
    for y, x in np.argwhere((h >= h0) & (h <= h1) & (s >= smin) & (a[..., 3] > 0.05)):
        rr, gg, bb = colorsys.hsv_to_rgb(to, min(1, s[y, x] * sat), min(1, mx[y, x] * val))
        out[y, x, :3] = (int(rr * 255), int(gg * 255), int(bb * 255))
    return out


# Biến thể đổi màu quần áo (để người đi đường đỡ trùng nhau): tên mới → (bảng gốc, [(h0, h1, màu mới, sat, val, smin), ...])
VARIANTS = {
    "boy_b": ("boy", [(0.97, 1.0, 0.58, 1.0, 1.0, 0.55), (0.0, 0.04, 0.58, 1.0, 1.0, 0.55)]),                 # áo đỏ → xanh dương
    "girl_b": ("girl", [(0.56, 0.72, 0.36, 1.0, 0.9, 0.2), (0.93, 1.0, 0.58, 1.0, 1.0, 0.25), (0.0, 0.03, 0.12, 1.0, 1.1, 0.3)]),   # váy xanh → xanh lá, cặp hồng → xanh, khăn đỏ → vàng
    "office_b": ("office", [(0.55, 0.72, 0.36, 0.9, 1.0, 0.2)]),                                             # quần, cà vạt xanh → xanh rêu
    "worker_b": ("worker", [(0.1, 0.19, 0.58, 1.0, 1.0, 0.45)]),                                             # mũ vàng → mũ xanh
    "chutu_b": ("chutu", [(0.5, 0.72, 0.33, 0.9, 1.0, 0.18)]),                                               # áo xanh → xanh lá
}


def make_variants(meta):
    for new, (base, specs) in VARIANTS.items():
        if base not in meta:
            continue
        im = Image.open(os.path.join(OUT, meta[base]["file"])).convert("RGBA")
        a = np.array(im)
        for sp in specs:
            a = recolor(a, *sp)
        Image.fromarray(a, "RGBA").quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(os.path.join(OUT, new + ".png"), optimize=True)
        meta[new] = dict(meta[base], file=new + ".png")


def main():
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT):
        os.remove(os.path.join(OUT, f))
    meta = {}
    for fn in sorted(os.listdir(SRC)):
        if not fn.endswith(".png"):
            continue
        name = fn[:-4]
        rgb = np.array(Image.open(os.path.join(SRC, fn)).convert("RGB"))
        meta[name] = pack(name, rgb)
        print(name, meta[name])
        if name == "shipper":
            meta["shipper_o"] = pack("shipper_o", rgb, (0.22, 0.45, 0.07, 1.5, 1.25))
            meta["shipper_b"] = pack("shipper_b", rgb, (0.22, 0.45, 0.58))
    make_variants(meta)
    if os.path.isdir(POSE_SRC):
        for fn in sorted(os.listdir(POSE_SRC)):
            n = fn[:-4]
            if fn.endswith(".png") and n in meta:
                meta[n]["poses"] = pack_poses(n, np.array(Image.open(os.path.join(POSE_SRC, fn)).convert("RGB")), meta[n], POSE_ORDERS.get(n))
                print(n, "poses", meta[n]["poses"])
    for m in meta.values():
        m.pop("_f", None)
    with open(os.path.join(OUT, "walk.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, separators=(",", ":"))


if __name__ == "__main__":
    main()
