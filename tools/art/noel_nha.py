"""0.101.107: tách dây đèn và vòng thông ra khỏi hai cột gỗ của deco_xmas.png để gắn lên mặt nhà.
Dùng: python3 tools/art/noel_nha.py"""
import cv2, numpy as np
S = 'public/art/sync/'
a = cv2.imread(S + 'deco_xmas.png', cv2.IMREAD_UNCHANGED)
day = a[70:196, 148:613].copy()                     # dây đèn giữa hai vòng thông
cv2.imwrite(S + 'xm_string.png', day)
x0, y0 = 20, 54
v = a[y0:192, x0:150].astype(np.float32)
yy, xx = np.mgrid[:v.shape[0], :v.shape[1]]; X, Y = xx + x0, yy + y0
b, g, r = v[..., 0], v[..., 1], v[..., 2]
do = (r > 150) & (g < 95) & (b < 100)                 # nơ, dải lụa đỏ
do = cv2.dilate(do.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
lo = ((X - 84.5) / 27) ** 2 + ((Y - 131) / 26) ** 2 < 1   # lòng vòng thông: bỏ khúc cột nhìn xuyên qua
ngoai = ((X - 83.5) / 63) ** 2 + ((Y - 125) / 65) ** 2 > 1
cot = (np.abs(X - 85) < 17) & ((Y < 66) | (Y > 187))
al = v[..., 3].copy()
al[(lo | cot) & ~do] = 0
al[ngoai] = 0
m = cv2.GaussianBlur((al > 0).astype(np.float32), (3, 3), 0); v[..., 3] = np.minimum(al, 255 * np.clip(m * 1.6 - .3, 0, 1))
n, lab, st, _ = cv2.connectedComponentsWithStats((v[..., 3] > 40).astype(np.uint8)); keep = lab == 1 + st[1:, 4].argmax(); v[..., 3][~(cv2.dilate(keep.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0)] = 0
cv2.imwrite(S + 'xm_wreath.png', v.astype(np.uint8))
