#!/usr/bin/env python3
"""Phase 89: dựng sàn quán rộng GX x GY ô từ tấm sàn vuông của anh (floor_flower).
Mở phẳng mặt trên tấm sàn (phép biến đổi affine), lát lặp lại kiểu phản chiếu (liền mạch ở đường ron), rồi chiếu lại 2:1.
Ghi tools/art/iso2_sprites/floor_room.png; ax = vị trí đỉnh trên theo bề ngang ảnh (GY / (GX+GY)).
"""
import sys, os, json
import numpy as np, cv2
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, "tools/art/iso2_sprites/floor_flower.png")
OUT = os.path.join(ROOT, "tools/art/iso2_sprites/floor_room.png")
GX, GY = 10, 7
TW2, TH2 = 84, 42          # nửa ô: ngang 84, dọc 42 px
THICK = 46
INSET = float(sys.argv[1]) if len(sys.argv) > 1 else 0.012   # bỏ viền mép tấm sàn gốc (tỉ lệ)
SRC_TILES = 7              # tấm gốc = 7x7 ô

im = np.array(Image.open(SRC).convert("RGBA")).astype(np.float32)
T = np.array([490, 1.0]); L = np.array([1.0, 281.0]); R = np.array([980.0, 296.0])
W = (GX + GY) * TW2; H = (GX + GY) * TH2 + THICK
ax = GY * TW2
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
gx = ((yy / TH2) + (xx - ax) / TW2) / 2
gy = ((yy / TH2) - (xx - ax) / TW2) / 2
inside = (gx >= 0) & (gx <= GX) & (gy >= 0) & (gy <= GY)

def tri(v):   # phản chiếu: 0..1..0..1
    v = np.mod(v, 2.0)
    return np.where(v > 1, 2 - v, v)

u = INSET + (1 - 2 * INSET) * tri(gx / SRC_TILES)
v = INSET + (1 - 2 * INSET) * tri(gy / SRC_TILES)
sx = T[0] + u * (R[0] - T[0]) + v * (L[0] - T[0])
sy = T[1] + u * (R[1] - T[1]) + v * (L[1] - T[1])
top = cv2.remap(im, sx.astype(np.float32), sy.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
out = np.zeros((H, W, 4), np.float32)
out[inside] = top[inside]
out[..., 3] = np.where(inside, 255, 0)

# hai mặt bên (dày THICK): lấy màu từ cạnh dưới của tấm gốc, mặt phải tối hơn
side = np.array([150, 82, 58], np.float32)
for sh, fac in ((0, 0.80), (1, 0.62)):
    for k in range(THICK):
        pass
base = np.zeros((H, W), bool)
polyL = np.array([[0, (GY) * TH2], [GY * TW2, (GX + GY) * TH2], [GY * TW2, (GX + GY) * TH2 + THICK], [0, GY * TH2 + THICK]], np.int32)
polyR = np.array([[GY * TW2, (GX + GY) * TH2], [W, GX * TH2], [W, GX * TH2 + THICK], [GY * TW2, (GX + GY) * TH2 + THICK]], np.int32)
side_img = np.zeros((H, W, 4), np.uint8)
cv2.fillPoly(side_img, [polyL], (int(side[0] * 0.85), int(side[1] * 0.85), int(side[2] * 0.85), 255))
cv2.fillPoly(side_img, [polyR], (int(side[0] * 0.62), int(side[1] * 0.62), int(side[2] * 0.62), 255))
res = side_img.copy()
m = out[..., 3] > 0
res[m] = out[m].astype(np.uint8)
# viền tối mảnh quanh cạnh trên
edge = cv2.dilate(m.astype(np.uint8), np.ones((3, 3), np.uint8)) - m.astype(np.uint8)
res[edge > 0] = (60, 35, 28, 255)
Image.fromarray(res, "RGBA").save(OUT, optimize=True)
json.dump({"w": W, "h": H, "ax": GY / (GX + GY)}, open(OUT + ".json", "w"))
print(W, H, GY / (GX + GY))
