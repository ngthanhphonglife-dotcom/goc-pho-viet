"""Dựng nền phòng ngang 2400 x 1000 (0.101.73, chơi ngang) — mặt cắt ngang đúng tỉ lệ màn hình, không còn là phòng dọc kéo giãn.
 - Trần gỗ + xà, thanh gờ, tường vữa, ván ốp chân tường (dựng từ ảnh phòng gốc tools/art/room_src.jpg ở tỉ lệ 1/2).
 - 3 cửa sổ + cửa ra vào dán từ ảnh gốc, thu nhỏ 1/2.
 - Sàn gạch hoa dựng mới bằng mã (gạch xi măng teal / đất nung / kem), chiếu phối cảnh thật: gạch nhỏ hơn bản trước.
Chạy: python3 tools/gen_room_land.py  → public/art/room2/room_land.jpg"""
import numpy as np, cv2
from PIL import Image, ImageDraw

SRC = "tools/art/room_src.jpg"; OUT = "public/art/room2/room_land.jpg"
W, H = 2400, 1000
FW = W * 2                         # khung làm việc gấp đôi (toạ độ gần ảnh gốc), sau đó thu 1/2
FLOOR = 500                        # hàng đầu của sàn (px phòng)
OFFS = 353                         # hàng ảnh gốc r -> hàng làm việc r - OFFS (tường vữa bắt đầu từ r=540)
O = np.asarray(Image.open(SRC).convert("RGB")).astype(np.float32)
G = O.mean(axis=2)
rng = np.random.default_rng(11)

def blur(a, s): return cv2.GaussianBlur(a, (0, 0), s)

# ---------------------------------------------------------------- khung làm việc (gấp đôi): trần + tường + ván ốp
WH = FLOOR * 2
C = np.zeros((WH, FW, 3), np.float32)

# ---- trần gỗ: ván ngang + xà lớn phía dưới
wood = O[20:80, 300:700].reshape(-1, 3).mean(axis=0)            # màu gỗ trần gốc
CE = 188
plank = 36
for i in range(0, CE, plank):
    sh = 0.86 + 0.14 * rng.random()
    C[i:i + plank] = wood * sh
    C[i:i + 2] *= 0.55                                           # khe ván
grain = blur(rng.standard_normal((CE, FW)).astype(np.float32), 1.2)
grain = cv2.GaussianBlur(grain, (0, 0), sigmaX=40, sigmaY=0.8)
C[:CE] += (grain * 120)[..., None] * np.array([1.0, 0.8, 0.6], np.float32)
BEAM0 = 120
C[BEAM0:CE] = wood * 0.72                                         # xà ngang
beam_g = cv2.GaussianBlur(rng.standard_normal((CE - BEAM0, FW)).astype(np.float32), (0, 0), sigmaX=60, sigmaY=0.9)
C[BEAM0:CE] += (beam_g * 140)[..., None] * np.array([1.0, 0.8, 0.6], np.float32)
C[BEAM0:BEAM0 + 6] *= 1.18                                        # mép sáng trên xà
C[CE - 10:CE] *= 0.6                                              # mép tối dưới xà

# ---- thanh gờ nâu (rail) dưới trần
RAIL = (CE, CE + 24)
rail_c = O[532:556, 160:520].reshape(-1, 3).mean(axis=0) * 0.92
C[RAIL[0]:RAIL[1]] = rail_c
C[RAIL[0]:RAIL[0] + 4] *= 1.25
C[RAIL[1] - 5:RAIL[1]] *= 0.7

# ---- vữa tường (từ dải phẳng trên cửa sổ, lặp gương)
PT, PB = RAIL[1], 1096 - OFFS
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
fill = mirror_fill(pl, PB - PT, FW)
nz = cv2.GaussianBlur(rng.standard_normal((fill.shape[0] // 8 + 2, fill.shape[1] // 8 + 2)).astype(np.float32), (0, 0), 6)
nz = cv2.resize(nz, (fill.shape[1], fill.shape[0]))
fill = 0.28 * fill + 0.72 * cv2.GaussianBlur(fill, (0, 0), 30) + (nz * 34)[..., None]
C[PT:PB] = fill
# bóng đổ nhẹ dưới thanh gờ
for i in range(26):
    C[PT + i] *= 0.80 + 0.20 * (i / 26)

# ---- ván ốp chân tường (một chu kỳ ván chung)
def extend_row(src_row, a, P, W_):
    xs = np.arange(W_, dtype=np.float32)
    sx = a + np.mod(xs - a, P)
    out = np.empty((W_, 3), np.float32)
    idx = np.arange(src_row.shape[0], dtype=np.float32)
    for c in range(3): out[:, c] = np.interp(sx, idx, src_row[:, c])
    return out
wa, wb = 350, 740
band = G[1200:1330, wa:wb].mean(axis=0); bb = band - band.mean(); L = len(bb)
ac = [(bb[:L - l] * bb[l:]).sum() / (L - l) for l in range(14, 70)]
pb = 14 + int(np.argmax(ac)); nb = int((wb - wa) // pb); Pb = nb * pb
print("chu kỳ ván", pb)
for r in range(1096, 1353):
    ysrc = r if r >= 1196 else min(1330, r + 84) if r >= 1120 else r
    y = r - OFFS
    if r < 1120: C[y] = O[r, 750:800].mean(axis=0)
    else: C[y] = extend_row(O[ysrc], wa, Pb, FW)
C[WH - 8:WH] *= 0.7                                               # chân ván tối hơn

# ---- dán cửa sổ + cửa
def paste(box, dx, dy, feather=10):
    x0, y0, x1, y1 = box
    crop = O[y0:y1, x0:x1].copy()
    h, w = crop.shape[:2]
    m = np.ones((h, w), np.float32)
    for i in range(feather):
        v = (i + 1) / (feather + 1)
        m[i, :] = np.minimum(m[i, :], v); m[h - 1 - i, :] = np.minimum(m[h - 1 - i, :], v)
        m[:, i] = np.minimum(m[:, i], v); m[:, w - 1 - i] = np.minimum(m[:, w - 1 - i], v)
    C[dy:dy + h, dx:dx + w] = C[dy:dy + h, dx:dx + w] * (1 - m[..., None]) + crop * m[..., None]
    return w, h
WIN = (330, 684, 750, 1176)
WIN_X = [500, 1500, 2500]                                         # toạ độ làm việc (gấp đôi): cửa sổ ở x 250 / 750 / 1250
for wx in WIN_X: paste(WIN, wx, 684 - OFFS)
DOOR = (780, 640, 1080, 1353)
DX = 4240                                                         # cửa ở x 2120..2270
paste(DOOR, DX, 640 - OFFS, feather=6)
jamb = O[640:1353, 796:842][:, ::-1]
C[640 - OFFS:1353 - OFFS, DX + 300 - 4:DX + 300 - 4 + 46] = jamb

wall = cv2.resize(np.clip(C, 0, 255), (W, FLOOR), interpolation=cv2.INTER_AREA)

# ---------------------------------------------------------------- sàn gạch hoa dựng mới (siêu mẫu rồi chiếu phối cảnh)
T = 256
S = 4
big = Image.new("RGB", (T * S, T * S), (238, 222, 190))
d = ImageDraw.Draw(big)
cream, teal, terra, dteal, gout = (238, 222, 190), (96, 152, 160), (200, 118, 92), (56, 112, 124), (210, 190, 152)
def circ(cx, cy, r, col, o=None, w=0):
    d.ellipse([ (cx - r) * S, (cy - r) * S, (cx + r) * S, (cy + r) * S ], fill=col, outline=o, width=w)
c = T / 2
# nền kem ấm; hoa teal nhỏ bốn cánh ở giữa ô; thoi đất nung ở bốn góc (ghép 4 ô thành một hoa thoi); viền vữa mảnh
for dx, dy in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
    circ(c + dx * 34, c + dy * 34, 30, teal)
circ(c, c, 30, teal)
circ(c, c, 14, cream)
circ(c, c, 6, terra)
for cx_, cy_ in [(0, 0), (T, 0), (0, T), (T, T)]:
    pts = [(cx_, cy_ - 38), (cx_ + 38, cy_), (cx_, cy_ + 38), (cx_ - 38, cy_)]
    d.polygon([(x * S, y * S) for x, y in pts], fill=terra)
    pts2 = [(cx_, cy_ - 18), (cx_ + 18, cy_), (cx_, cy_ + 18), (cx_ - 18, cy_)]
    d.polygon([(x * S, y * S) for x, y in pts2], fill=cream)
d.rectangle([0, 0, T * S - 1, T * S - 1], outline=gout, width=4 * S // 2)
tile = np.asarray(big.resize((T, T), Image.LANCZOS)).astype(np.float32)
tile = 0.72 * tile + 0.28 * np.array([238, 222, 190], np.float32)  # dịu bớt cho người nổi lên
# sàn: p(y) = bề rộng gạch (px), nhìn phối cảnh: p tăng tuyến tính, độ cao gạch ∝ p²
A, YV = 0.064, -500.0
VC = 0.0068
K = 1.0 / (VC * A * A)
rows = np.arange(FLOOR, H)
p = A * (rows - YV)
Z = K * (1.0 / (FLOOR - YV) - 1.0 / (rows - YV))               # độ sâu theo đơn vị gạch
xs = np.arange(W, dtype=np.float32)
floor = np.empty((H - FLOOR, W, 3), np.float32)
tx = np.tile(tile, (3, 3, 1))                                     # lặp 3x3 để nội suy vòng
for i, y in enumerate(rows):
    u = np.mod((xs - W / 2) / p[i] + 0.5, 1.0) * T + T
    v = (np.mod(Z[i], 1.0)) * T + T
    x0 = np.floor(u).astype(int); fx = (u - x0)[:, None]
    y0 = int(np.floor(v)); fy = v - y0
    r0 = tx[y0, x0] * (1 - fx) + tx[y0, x0 + 1] * fx
    r1 = tx[y0 + 1, x0] * (1 - fx) + tx[y0 + 1, x0 + 1] * fx
    floor[i] = r0 * (1 - fy) + r1 * fy
# bóng đổ chân tường + tối nhẹ ở xa, sáng ở gần
n = floor.shape[0]
for i in range(n):
    f = 1.0
    if i < 40: f *= 0.62 + 0.38 * (i / 40)
    floor[i] *= f
# vệt sáng từ cửa (phía phải) và cửa sổ
lx = np.exp(-((xs - 2200) / 260) ** 2)
for i in range(0, 260):
    floor[i] += (lx * (1 - i / 260) * 30)[:, None]
for cxw in (355, 855, 1355):
    lw = np.exp(-((xs - cxw) / 120) ** 2)
    for i in range(0, 120):
        floor[i] += (lw * (1 - i / 120) * 16)[:, None]
out = np.concatenate([wall, floor], axis=0)
# gờ chân tường
out[FLOOR - 7:FLOOR] = out[FLOOR - 7:FLOOR] * 0.6
out = np.clip(out, 0, 255).astype(np.uint8)
Image.fromarray(out).save(OUT, quality=88)
print("đã ghi", OUT, out.shape)
