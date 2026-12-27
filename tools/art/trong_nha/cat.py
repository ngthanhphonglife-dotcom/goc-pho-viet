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
