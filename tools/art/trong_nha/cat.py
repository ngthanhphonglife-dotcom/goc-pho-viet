"""Phase 103: cắt tranh bên trong các toà nhà (Gemini vẽ, nguồn ở tools/art/p103_src) -> public/art/inside/: desk_<nơi>.webp, staff_<nơi>.webp.
Nền phòng: tăng nét bằng tools/art/sharpen/upscale.py rồi thu về cao 1600 (xem docs/phases/PHASE_103_REPORT.md)."""
import cv2, numpy as np, os, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H + "/..")
from PIL import Image
from scipy import ndimage
from matting import matte
SRC, OUT = H + "/../p103_src/", H + "/../../../public/art/inside/"; os.makedirs(OUT, exist_ok=True)
def parts(f, n, area):
    im = cv2.cvtColor(cv2.imread(SRC + f), cv2.COLOR_BGR2RGB); mn = im.astype(int).min(2); near = (mn >= 243) & (im.astype(int).max(2) - mn <= 10)
    lab, _ = ndimage.label(near); bg = np.isin(lab, list(set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}))
    fg = ndimage.binary_opening(~bg, iterations=1); k, m = ndimage.label(ndimage.binary_dilation(fg, iterations=6)); box = ndimage.find_objects(k)
    big = [i for i in range(m) if (fg[box[i]] & (k[box[i]] == i + 1)).sum() > area]; assert len(big) == n, len(big)
    big.sort(key=lambda i: (box[i][0].start > im.shape[0] * .45, box[i][1].start)); out = []
    for i in big:
        y, x = box[i]; y = slice(max(0, y.start - 4), y.stop + 4); x = slice(max(0, x.start - 4), x.stop + 4)
        out.append((im[y, x], ndimage.binary_fill_holes(fg[y, x] & (k[y, x] == i + 1)), near[y, x]))
    return out
def save(c, m, name, holes=None, lo=60):
    if holes is not None:      # khe nhìn xuyên qua (gầm bàn, khuỷu tay): mảng trắng kín lớn
        l, n = ndimage.label(holes); s = ndimage.sum(holes, l, range(1, n + 1)); m = m & ~np.isin(l, [i + 1 for i, a in enumerate(s) if a > lo])
    r = matte(c, m); ys, xs = np.where(r[..., 3] > 8); r = r[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; Image.fromarray(r).save(OUT + name + ".webp", quality=90, method=6); print(name, r.shape[1::-1])
def hand(c, near, name):
    """Khe giữa tay và thân: chỉ lấy mảng trắng tinh ở nửa dưới, sát hai bên thân (áo trắng thì giữ)."""
    h, w = near.shape; yy, xx = np.mgrid[:h, :w]; return near & (c.astype(int).min(2) >= 250) & (yy > h * .68) & (yy < h * .86) & ((xx < w * .27) | (xx > w * .73)) | near & (c.astype(int).min(2) >= 246) & ((yy < h * .14) | (yy < h * .4) & ((xx < w * .2) | (xx > w * .82)))   # thêm khe quanh búi tóc, tai
D, P = ["ubnd", "nganhang", "yte", "congan"], ["ubnd", "nganhang", "yte", "congan"]
for (c, m, near), n in zip(parts("desks_a.png", 4, 40000), D):
    h, w = near.shape
    if n == "congan":      # dấu sao của Gemini đè lên chân bàn phải: lấy chân trái lật sang
        y0, k = int(h * .9), int(w * .1); ys, xs = np.where(m); L, R = xs.min(), xs.max(); c = c.copy(); m = m.copy(); near = near.copy()
        for a in (c, m, near): a[y0:, R - k:R + 1] = a[y0:, L:L + k + 1][:, ::-1]
    yy, xx = np.mgrid[:h, :w]; save(c, m, "desk_" + n, near & (yy > h * .55) if n == "yte" else near & (yy > h * .92))
for (c, m, near), n in zip(parts("people_a.png", 4, 40000), P): save(c, m, "staff_" + n, hand(c, near, n), 14)
D2 = ["qltt", "home", "nhavanhoa", "nhakhoa"]      # phase 104–105: tấm 10 và 12
for (c, m, near), n in zip(parts("desks_b.png", 4, 40000), D2):
    h, w = near.shape; yy, xx = np.mgrid[:h, :w]; save(c, m, "desk_" + n, near & (yy > h * .55) if n == "home" else None)
for (c, m, near), n in zip(parts("people_b.png", 4, 40000), D2): save(c, m, "staff_" + n, hand(c, near, n), 14)
def panel(n, poly, tex, tone, lines=(), ln=(75, 45, 40)):
    """Bàn hở gầm thì thấy người ngồi sau không có chân: thêm tấm chắn giữa hai chân trước (toạ độ điểm ảnh).
    tex = mảng lấy vân gỗ [x0, x1, y0, y1], hoặc None thì sơn màu tone."""
    p = OUT + "desk_" + n + ".webp"; a = np.array(Image.open(p).convert("RGBA")).astype(np.float32); h, w = a.shape[:2]; P = np.array(poly, np.int32)
    x0, y0 = P.min(0); x1, y1 = P.max(0); W, Hh = x1 - x0 + 1, y1 - y0 + 1
    if tex: t = a[tex[2]:tex[3], tex[0]:tex[1], :3]; t = np.concatenate([t if i % 2 == 0 else t[:, ::-1] for i in range(-(-Hh // t.shape[0]))])[:Hh]; t = cv2.resize(t, (int(W), int(Hh)))
    else: t = np.full((Hh, W, 3), tone, np.float32) + cv2.resize(np.random.default_rng(5).normal(0, 2.4, (5, 14)).astype(np.float32), (int(W), int(Hh)), interpolation=cv2.INTER_CUBIC)[..., None]
    t = t * np.linspace(.93, 1, Hh)[:, None, None]; t[:12] *= np.linspace(.82, 1, 12)[:, None, None]
    c = a.copy(); c[y0:y1 + 1, x0:x1 + 1, :3] = t; c[..., 3] = 255; m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [P], 255, cv2.LINE_AA); k = (m / 255.)[..., None]; a = a * (1 - k) + c * k; a = a.clip(0, 255).astype(np.uint8).copy()
    cv2.polylines(a, [P], True, ln + (255,), 3, cv2.LINE_AA)
    for q in lines: cv2.line(a, q[0], q[1], ln + (255,), 2, cv2.LINE_AA)
    Image.fromarray(a).save(p, quality=90, method=6)
def leg(n, box, tone):     # chân bàn trắng bị ăn mất ruột khi bỏ nền trắng
    p = OUT + "desk_" + n + ".webp"; a = np.array(Image.open(p).convert("RGBA")).astype(np.float32); x0, y0, x1, y1 = box; d = a[y0:y1, x0:x1]; al = d[..., 3:] / 255; d[..., :3] = d[..., :3] * al + np.array(tone, np.float32) * (1 - al); d[..., 3] = 255; Image.fromarray(a.astype(np.uint8)).save(p, quality=95, method=6)
leg("yte", (36, 306, 66, 540), (236, 242, 242)); leg("yte", (901, 306, 930, 540), (236, 242, 242))
panel("yte", [(67, 306), (899, 306), (899, 524), (67, 524)], None, (222, 232, 233), [((345, 308), (345, 522)), ((621, 308), (621, 522))], (58, 70, 80))
panel("home", [(80, 222), (863, 222), (872, 459), (72, 459)], (90, 850, 180, 216), None)
