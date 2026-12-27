"""0.105.3: trả lại phần nhà bị cắt mất khi tách từ bảng Gemini (street2d_src/*_buildings.png). Giữ nguyên điểm ảnh đã chỉnh (biển hiệu, đổi màu),
chỉ nối thêm phần thiếu, rồi sửa vị trí trong layers.json. Chạy: python3 tools/art/uncrop.py <thư mục tranh cũ> <thư mục ra>"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cv2, numpy as np
from scipy import ndimage
from scipy.spatial import cKDTree
from matting import matte
OLD, OUT = sys.argv[1], sys.argv[2]
# nhà: (bảng, x, y của tranh cũ trong bảng, kiểu khớp màu)
SRC = {"h5": ("A", 164, 688, "id"), "h6": ("A", 735, 695, "knn"), "h7": ("A", 1262, 720, "id"), "congan": ("A", 1232, 1160, "id"), "cho": ("A", 1725, 1160, "id"),
       "h13": ("A2", 947, 936, "id"), "h8": ("A3", 135, 940, "id"), "yte": ("A4", 1597, 99, "id"),
       "bk_h14": ("A2", 1657, 1034, "lin"), "bk_site": ("A3", 109, 106, "lin"), "bk_villa": ("A3", 856, 139, "lin"), "bk_church": ("A3", 841, 922, "lin")}
for _k in ("h14", "site", "villa", "church"): SRC["fr_" + _k] = SRC["bk_" + _k]
DROP = {"h7": [(1605, 825, 1720, 960)]}      # dây điện sang nhà bên
info = {}
for n, (sheet, x, y, how) in SRC.items():
    im = cv2.cvtColor(cv2.imread(f"tools/art/street2d_src/{sheet}_buildings.png"), cv2.COLOR_BGR2RGB)
    o = cv2.cvtColor(cv2.imread(f"{OLD}/{n}.png", -1), cv2.COLOR_BGRA2RGBA); h, w = o.shape[:2]
    # khớp lại vị trí cho đúng từng điểm ảnh
    best = min((np.abs(im[y+dy:y+dy+h, x+dx:x+dx+w].astype(int) - o[..., :3])[o[..., 3] > 250].mean() if y+dy >= 0 and x+dx >= 0 and im[y+dy:y+dy+h, x+dx:x+dx+w].shape[:2] == (h, w) else 1e9, dx, dy) for dx in range(-2, 3) for dy in range(-2, 3))
    x, y = x + best[1], y + best[2]; M = 90; X0, Y0 = max(0, x-M), max(0, y-M)
    c = im[Y0:y+h+M, X0:x+w+M].copy(); old = np.zeros(c.shape[:2], bool); al = np.zeros(c.shape[:2], np.uint8); al[y-Y0:y-Y0+h, x-X0:x-X0+w] = o[..., 3]; old = al > 60
    near = c.astype(int).min(2) >= 236; lab, _ = ndimage.label(near); edge = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}
    fg = ~np.isin(lab, list(edge)); k, _ = ndimage.label(ndimage.binary_dilation(fg, iterations=2)); body = k[old]; B = k == np.bincount(body[body > 0]).argmax()
    miss = fg & B & ~old
    for a, b, e, f in DROP.get(n, []): miss[max(0, b-Y0):f-Y0, max(0, a-X0):e-X0] = False
    # khe hở nhìn xuyên qua (lan can, gầm rào chắn, dây chống): mảng trắng kín mà tranh cũ đã để trong suốt thì vẫn trong suốt
    inside = np.zeros_like(old); inside[y-Y0:y-Y0+h, x-X0:x-X0+w] = True
    pure = c.astype(int).min(2) >= 244; wl, wn = ndimage.label(pure & ~np.isin(lab, list(edge))); idx = range(1, wn+1)
    area = ndimage.sum(np.ones(wl.shape), wl, idx); clear = ndimage.sum((al < 30) & inside, wl, idx)
    holes = np.isin(wl, [i for i, a_, c_ in zip(idx, area, clear) if a_ > 25 and c_ > .5*a_])
    if n == "h7": holes |= np.isin(wl, [i for i, a_ in zip(idx, area) if a_ > 25]) & (np.arange(c.shape[0])[:, None] + Y0 > 1120) & (np.arange(c.shape[1])[None] + X0 > 1480)   # khe giữa ống hơi
    miss &= ~holes
    miss &= ~(ndimage.binary_opening(miss, np.ones((1, 15))) & ~ndimage.binary_opening(miss, np.ones((9, 1))))   # nét kẻ mặt đất
    core = ndimage.binary_opening(miss, iterations=1); miss &= ndimage.binary_dilation(core, iterations=5)     # bỏ sợi mảnh
    kk, _ = ndimage.label(ndimage.binary_dilation(miss, iterations=1)); sz = np.bincount(kk.ravel()); miss &= sz[kk] > 60
    miss = ndimage.binary_dilation(miss, iterations=2) & fg & ~holes
    keep = fg & (old | miss); rgba = matte(c, keep).copy()
    s = im[y:y+h, x:x+w][o[..., 3] > 250]; d = o[..., :3][o[..., 3] > 250]
    q = miss & ~old
    if how == "lin":
        P = np.c_[s, np.ones(len(s))].astype(float); L = np.linalg.lstsq(P, d.astype(float), rcond=None)[0]
        rgba[..., :3] = np.clip(np.c_[rgba[..., :3].reshape(-1, 3), np.ones(rgba[..., 0].size)] @ L, 0, 255).reshape(rgba[..., :3].shape)
    elif how == "knn":
        # chỉ học màu ở phần dưới của nhà (cùng chất liệu với phần thiếu)
        z = o[int(h*.72):]; zz = im[y+int(h*.72):y+h, x:x+w]; mm = z[..., 3] > 250; t = cKDTree(zz[mm]); _, i = t.query(rgba[..., :3].reshape(-1, 3), k=9); rgba[..., :3] = z[..., :3][mm][i].mean(1).reshape(rgba[..., :3].shape)
    solid = ndimage.binary_erosion(np.pad(al > 250, 1), iterations=3)[1:-1, 1:-1]; far = ndimage.distance_transform_edt(~q) > 5
    use = (al > 0) & (solid | far); src = np.zeros_like(rgba); src[y-Y0:y-Y0+h, x-X0:x-X0+w] = o; rgba[use] = src[use]
    rgba[~(keep | (al > 0))] = 0; rgba[(al == 0) & ~miss] = 0
    ys, xs = np.where(rgba[..., 3] > 8); a, b, e, f = xs.min(), ys.min(), xs.max()+1, ys.max()+1
    r = rgba[b:f, a:e]; cv2.imwrite(f"{OUT}/{n}.png", cv2.cvtColor(r, cv2.COLOR_RGBA2BGRA))
    info[n] = dict(dx=int(a+X0-x), dy=int(b+Y0-y), w=int(e-a), h=int(f-b), ow=w, oh=h); print(n, "lệch màu", round(best[0], 1), best[1:], info[n], "thêm", int(q.sum()), "px")
json.dump(info, open(f"{OUT}/info.json", "w"))
