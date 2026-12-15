"""Phase 92: cắt 5 bảng tranh Gemini (tools/art/p92_src) → public/art/decor/*.png (+decor.json), public/art/room/*.png, public/art/hud/ci_*.png.
Chạy: python3 tools/art/p92_pack.py   (chỉ ghi đè các tệp của phase này)"""
import os, json
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "p92_src")
PUB = os.path.join(HERE, "..", "..", "public", "art")

def cutout(im):
    """Nền trắng → trong suốt; bóng đổ xám nhạt (nối với nền) → đen mờ; ô trắng kín bên trong vật (chậu trắng, ruột nệm) giữ nguyên."""
    a = np.asarray(im.convert("RGB")).astype(np.float32)
    mn, mx = a.min(2), a.max(2)
    near = mn >= 244
    lab, _ = ndi.label(near)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    # vùng "bóng": xám nhạt, ít màu, kề nền
    soft = (mn > 196) & ((mx - mn) < 34) & ~near
    sl, _ = ndi.label(soft | bg)
    touch = set(np.unique(sl[bg])) - {0}
    shadow = np.isin(sl, list(touch)) & soft
    shadow = ndi.binary_opening(shadow, iterations=1) | (shadow & (mn > 214))
    alpha = np.ones(mn.shape, np.float32)
    alpha[bg] = 0
    # viền răng cưa quanh nền: pixel 238..244 kề nền → mờ dần
    edge_band = ndi.binary_dilation(bg, iterations=2) & ~bg & (mn > 222) & ((mx - mn) < 30)
    alpha[edge_band] = np.clip((250 - mn[edge_band]) / 28.0, 0, 1)
    out = np.zeros(mn.shape + (4,), np.float32)
    out[..., :3] = a
    sa = np.clip((248 - mn) / 70.0, 0, 0.45)
    out[shadow, :3] = (80, 55, 40)
    alpha[shadow] = sa[shadow]
    # trả màu gốc cho viền nửa trong suốt (bỏ quầng trắng)
    half = (alpha > 0) & (alpha < 1) & ~shadow
    al = np.maximum(alpha, 1e-3)[..., None]
    col = np.clip((a - 255.0 * (1 - al)) / al, 0, 255)
    out[half, :3] = col[half]
    out[..., 3] = alpha * 255
    return Image.fromarray(out.astype(np.uint8), "RGBA"), alpha, shadow

def grid(name, cols, rows):
    im = Image.open(os.path.join(SRC, name + ".png"))
    rgba, alpha, shadow = cutout(im)
    W, H = im.size
    res = []
    for r in range(rows):
        for c in range(cols):
            box = (c * W // cols, r * H // rows, (c + 1) * W // cols, (r + 1) * H // rows)
            sub = rgba.crop(box)
            al = np.asarray(sub)[..., 3]
            body = al > 200
            ys, xs = np.nonzero(al > 20)
            bb = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
            by, bx = np.nonzero(body)
            body_bottom = by.max() + 1
            body_cx = (bx.min() + bx.max()) / 2
            c2 = sub.crop(bb)
            res.append(dict(img=c2, foot=(body_bottom - bb[1]) / c2.height, cx=(body_cx - bb[0]) / c2.width))
    return res

def fit(img, h=None, w=None, k=2):
    if h: H = h * k; W = round(img.width * H / img.height)
    else: W = w * k; H = round(img.height * W / img.width)
    return img.resize((W, H), Image.LANCZOS)

def save_decor(items, ids):
    path = os.path.join(PUB, "decor", "decor.json")
    meta = json.load(open(path))
    for it, (id_, spec) in zip(items, ids):
        im = it["img"]
        h = spec.get("h"); w = spec.get("w")
        out = fit(im, h=h, w=w)
        wh = (round(out.width / 2), round(out.height / 2))
        out.save(os.path.join(PUB, "decor", id_ + ".png"), optimize=True)
        meta[id_] = dict(w=wh[0], h=wh[1], ax=round(it["cx"], 4), ay=round(min(0.985, it["foot"] - 0.012), 4))
        print(id_, wh, meta[id_]["ax"], meta[id_]["ay"])
    json.dump(meta, open(path, "w"), indent=1)

def main():
    # 1) 12 món trang trí (4 x 3)
    ids = [("pot_small", dict(h=130)), ("pot_flower", dict(h=150)), ("tree_pot", dict(h=330)), ("lantern_stand", dict(h=300)),
           ("light_pole", dict(w=300)), ("sign_open", dict(h=190)), ("sign_welcome", dict(h=250)), ("bench_wood", dict(w=250)),
           ("bike_flower", dict(w=250)), ("fest_flag", dict(h=340)), ("star_lantern", dict(h=320)), ("peach_branch", dict(h=400))]
    save_decor(grid("decor", 4, 3), ids)
    # 2) 10 quà truyện (5 x 2)
    ids = [("book_shelf", dict(h=300)), ("book_sign", dict(h=270)), ("book_crate", dict(w=170)), ("mini_stage", dict(w=320)),
           ("photo_board", dict(h=230)), ("easel_art", dict(h=300)), ("frame_art", dict(h=230)), ("tool_box", dict(w=170)),
           ("rice_stall", dict(h=260)), ("rest_stop", dict(w=290))]
    save_decor(grid("gifts", 5, 2), ids)
    # 3) đồ phòng trọ: 4 + 3 (hàng trên 4, hàng dưới 3): nệm, quạt, rèm, đèn / tranh, cây, kệ
    os.makedirs(os.path.join(PUB, "room"), exist_ok=True)
    im = Image.open(os.path.join(SRC, "roomitems.png"))
    rgba, alpha, shadow = cutout(im)
    W, H = im.size
    names = ["nem", "quat", "rem", "den", "tranh", "cay", "ke"]
    tx = [0, 0.321, 0.504, 0.786, 1.0]; bx = [0, 0.386, 0.62, 1.0]   # các món không cách đều: chia theo khe trống
    cells = [(round(tx[c] * W), 0, round(tx[c + 1] * W), H // 2) for c in range(4)] + [(round(bx[c] * W), H // 2, round(bx[c + 1] * W), H) for c in range(3)]
    for nm, box in zip(names, cells):
        sub = rgba.crop(box); al = np.asarray(sub)[..., 3]
        ys, xs = np.nonzero(al > 20)
        c2 = sub.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
        c2 = c2.resize((round(c2.width * 0.6), round(c2.height * 0.6)), Image.LANCZOS)
        c2.save(os.path.join(PUB, "room", nm + ".png"), optimize=True)
        print("room", nm, c2.size)
    # 4) tranh phòng trống: giữ nền kem, không cắt
    r = Image.open(os.path.join(SRC, "room.png")).convert("RGB")
    r = r.resize((1200, round(r.height * 1200 / r.width)), Image.LANCZOS)
    r.save(os.path.join(PUB, "room", "room.jpg"), quality=86, optimize=True)
    print("room.jpg", r.size)
    # 5) 4 icon điểm danh
    im = Image.open(os.path.join(SRC, "checkin.png"))
    rgba, alpha, shadow = cutout(im)
    W, H = im.size
    for i, nm in enumerate(["ci_beans", "ci_milk", "ci_coin", "ci_gift"]):
        sub = rgba.crop((i * W // 4, 0, (i + 1) * W // 4, H)); al = np.asarray(sub)[..., 3]
        ys, xs = np.nonzero(al > 20)
        c2 = sub.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
        s = 240 / max(c2.size); c2 = c2.resize((round(c2.width * s), round(c2.height * s)), Image.LANCZOS)
        c2.save(os.path.join(PUB, "hud", nm + ".png"), optimize=True)
        print(nm, c2.size)

if __name__ == "__main__":
    main()
