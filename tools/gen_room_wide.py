"""Dựng nền phòng rộng 2880 x 1977 (0.101.72, chơi ngang) từ tools/art/room_src.jpg 1080 x 1977.
 - Sàn gạch: kéo dài từng hàng theo chu kỳ gạch (chu kỳ đo bằng tự tương quan, tuyến tính theo y vì phối cảnh).
 - Tường: lấy hai đầu tường (trái, phải lật) + trát vữa lặp gương + ván ốp chân tường lặp chu kỳ.
 - Cửa sổ (2) và cửa ra vào dán từ ảnh gốc.
Chạy: python3 tools/gen_room_wide.py  → public/art/room2/room_wide.jpg"""
import numpy as np, cv2
from PIL import Image

SRC = "tools/art/room_src.jpg"; OUT = "public/art/room2/room_wide.jpg"
W, H = 2880, 1977
O = np.asarray(Image.open(SRC).convert("RGB")).astype(np.float32)
G = O.mean(axis=2)
C = np.zeros((H, W, 3), np.float32)

def period_fit(rows, a, b, lo, hi):
    ys, ps = [], []
    for y in rows:
        band = G[y - 4:y + 5, a:b].mean(axis=0); band = band - band.mean(); L = len(band)
        ac = np.array([(band[:L - l] * band[l:]).sum() / (L - l) for l in range(lo, hi)])
        ys.append(y); ps.append(lo + int(np.argmax(ac)))
    ys, ps = np.array(ys), np.array(ps, float)
    # lọc điểm lệch (bội của chu kỳ) rồi hồi quy tuyến tính
    k, c = np.polyfit(ys, ps, 1)
    for _ in range(3):
        m = np.abs(ps - (k * ys + c)) < 6
        k, c = np.polyfit(ys[m], ps[m], 1)
    return k, c

def refine(y, p0, a, b):
    """Tinh chỉnh chu kỳ dưới điểm ảnh quanh p0 bằng khớp sai lệch bình phương nhỏ nhất của n chu kỳ."""
    band = G[y - 4:y + 5, a:b].mean(axis=0); x = np.arange(len(band), dtype=np.float32)
    best, bp = 1e18, p0
    for p in np.arange(p0 - 1.5, p0 + 1.5, 0.05):
        sh = np.interp(x + p, x, band)
        n = int(len(band) - p)
        e = float(((band[:n] - sh[:n]) ** 2).mean())
        if e < best: best, bp = e, p
    return bp

def extend_row(src_row, a, P, W):
    """src_row (N,3); lặp đoạn [a, a+P) theo chu kỳ P cho x >= a."""
    xs = np.arange(W, dtype=np.float32)
    sx = a + np.mod(xs - a, P)
    out = np.empty((W, 3), np.float32)
    idx = np.arange(src_row.shape[0], dtype=np.float32)
    for c in range(3): out[:, c] = np.interp(sx, idx, src_row[:, c])
    return out

# ---- 1. đầu tường trái + phải (lật)
LEFT = 330
C[:, :LEFT] = O[:, :LEFT]
C[:, W - LEFT:] = O[:, :LEFT][:, ::-1]

# ---- 2. sàn (y >= 1353): chiếu lại theo phối cảnh nhẹ hơn, tâm ở giữa phòng
Y0 = 1353
XV, YV, KP = 552.0, 958.0, 0.1689          # điểm tụ gốc và độ dốc chu kỳ gạch: p(y) = KP * (y - YV)
U0, N = -1.2, 3                            # cửa sổ gạch lấy mẫu (đơn vị gạch), N gạch nguyên
PMID, LAM = 125.0, 0.5                     # bề rộng gạch mới ít đổi theo y hơn (LAM = 0.5)
idx = np.arange(O.shape[1], dtype=np.float32)
xs = np.arange(W, dtype=np.float32)
for y in range(Y0, H):
    p = KP * (y - YV)
    w = PMID + LAM * (p - PMID)
    u = (xs - W / 2) / w
    uf = U0 + np.mod(u - U0, N)
    sx = XV + uf * p
    for ch in range(3): C[y, :, ch] = np.interp(sx, idx, O[y, :, ch])
# hai đầu tường: giữ đầu tường gốc (trái) và bản lật (phải) phía ngoài đường chéo chân tường
for y in range(Y0, H):
    xb = int(284 - (y - Y0) * 0.99)
    if xb <= 0: continue
    xb = min(xb, LEFT)
    C[y, :xb] = O[y, :xb]
    C[y, W - xb:] = O[y, :xb][::-1]
    for i in range(6):                       # mép mềm
        a_ = (i + 1) / 7.0
        C[y, xb + i] = C[y, xb + i] * a_ + O[y, xb + i] * (1 - a_)
        C[y, W - xb - 1 - i] = C[y, W - xb - 1 - i] * a_ + O[y, xb + i][::-1] * 0 + O[y, xb + i] * (1 - a_) if False else C[y, W - xb - 1 - i]

# ---- 3. trần (y < 548): lặp gương theo chiều ngang
CEIL = 548
base = O[:CEIL, 300:1080]
seg = []
flip = False
x = LEFT
tiles = []
while x < W - LEFT:
    t = base[:, ::-1] if flip else base
    tiles.append(t); x += t.shape[1]; flip = not flip
C[:CEIL, LEFT:W - LEFT] = np.concatenate(tiles, axis=1)[:, :W - 2 * LEFT]

# ---- 4. vữa tường (548 <= y < 1096): lặp gương cả hai chiều từ dải phẳng phía trên cửa sổ
WT, WB = CEIL, 1096
pl = O[566:676, 296:790]
def mirror_fill(src, h, w):
    sh, sw = src.shape[:2]
    out = np.empty((h, w, 3), np.float32)
    for yy in range(0, h, sh):
        fy = (yy // sh) % 2 == 1
        for xx in range(0, w, sw):
            fx = (xx // sw) % 2 == 1
            t = src[::-1 if fy else 1, ::-1 if fx else 1]
            hh, ww = min(sh, h - yy), min(sw, w - xx)
            out[yy:yy + hh, xx:xx + ww] = t[:hh, :ww]
    return out
fill = mirror_fill(pl, WB - WT, W - 2 * LEFT)
# làm dịu đường nối: pha thêm nhiễu thấp tần cho khỏi lặp lộ
rng = np.random.default_rng(7)
nz = cv2.GaussianBlur(rng.standard_normal((fill.shape[0] // 8 + 2, fill.shape[1] // 8 + 2)).astype(np.float32), (0, 0), 6)
nz = cv2.resize(nz, (fill.shape[1], fill.shape[0]))
fill = 0.55 * fill + 0.45 * cv2.GaussianBlur(fill, (0, 0), 35) + (nz * 28)[..., None]
C[WT:WB, LEFT:W - LEFT] = fill

# ---- 5. ván ốp chân tường (1096 <= y < 1353): một chu kỳ ván chung cho mọi hàng
wa, wb = 350, 740
band = G[1200:1330, wa:wb].mean(axis=0); bb = band - band.mean(); L = len(bb)
ac = [(bb[:L - l] * bb[l:]).sum() / (L - l) for l in range(14, 70)]
pb = 14 + int(np.argmax(ac)); nb = int((wb - wa) // pb); Pb = nb * pb
print("chu kỳ ván", pb)
for y in range(WB, Y0):
    ysrc = y if y >= 1196 else min(1330, y + 84) if y >= 1120 else y
    row = O[ysrc]
    if y < 1120: C[y, LEFT:W - LEFT] = O[y, 750:800].mean(axis=0)
    else: C[y, LEFT:W - LEFT] = extend_row(row, wa, Pb, W)[LEFT:W - LEFT]
WAIN = (WB, Y0)

# ---- 6. dán cửa sổ và cửa
def paste(src, box, dx, dy, feather=10):
    x0, y0, x1, y1 = box
    crop = O[y0:y1, x0:x1].copy()
    h, w = crop.shape[:2]
    m = np.ones((h, w), np.float32)
    f = feather
    for i in range(f):
        v = (i + 1) / (f + 1)
        m[i, :] = np.minimum(m[i, :], v); m[h - 1 - i, :] = np.minimum(m[h - 1 - i, :], v)
        m[:, i] = np.minimum(m[:, i], v); m[:, w - 1 - i] = np.minimum(m[:, w - 1 - i], v)
    C[dy:dy + h, dx:dx + w] = C[dy:dy + h, dx:dx + w] * (1 - m[..., None]) + crop * m[..., None]
    return w, h
WIN = (330, 684, 750, 1176)
paste(O, WIN, 560, 684)     # cửa sổ 1: x 560..980
paste(O, WIN, 1360, 684)    # cửa sổ 2: x 1360..1780
# cửa ra vào: khung trái + cánh + phố; vẽ thêm khung phải bằng dải khung trái lật
DOOR = (780, 640, 1080, 1362)
dw, dh = paste(O, DOOR, 2060, 640, feather=6)
jamb = O[640:1362, 796:842][:, ::-1]      # dải khung trái lật thành khung phải
C[640:1362, 2060 + 300 - 4:2060 + 300 - 4 + 46] = jamb
# ---- 7. phản chiếu ánh sáng cửa lên sàn: bỏ qua

out = np.clip(C, 0, 255).astype(np.uint8)
Image.fromarray(out).save(OUT, quality=88)
print("đã ghi", OUT, out.shape)
