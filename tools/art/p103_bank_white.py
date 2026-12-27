"""Tranh ngân hàng vẽ lại (room2_bank_v3): tường kem đổi sang trắng cho khớp mặt tiền. Giữ nguyên nét vẽ, không đụng khung cảnh ngoài cửa, kệ tờ rơi, chậu cây."""
import cv2, numpy as np
D = "tools/art/p103_src/"; im = cv2.imread(D + "room2_bank_v3.webp"); H, W = im.shape[:2]; k = W / 2576
m = np.zeros((H, W), np.uint8); P = lambda *a: (np.array(a, float) * k).astype(np.int32)
cv2.fillPoly(m, [P((0, 20), (394, 205), (770, 205), (770, 712), (722, 712), (722, 362), (516, 270), (104, 270), (104, 750), (0, 760))], 255)
cv2.fillPoly(m, [P((1808, 205), (2130, 205), (2190, 195), (2576, 20), (2576, 770), (2190, 712), (1808, 712))], 255)
L = cv2.cvtColor(im.astype(np.float32) / 255, cv2.COLOR_BGR2Lab); a, b = L[..., 1], L[..., 2]
w = np.clip((b - 5) / 7, 0, 1) * (a > -6) * (a < 14) * np.clip((L[..., 0] - 45) / 25, 0, 1) * (cv2.GaussianBlur(m, (0, 0), 1.2) / 255)
w = cv2.GaussianBlur(w.astype(np.float32), (0, 0), .8)[..., None]
core = (m > 0) & (b > 10) & (L[..., 0] > 80); print("tường", np.median(L[core], 0))
Q = L.copy(); Q[..., 0] = np.clip(L[..., 0] * 1.055, 0, 97); Q[..., 1] = a * .3; Q[..., 2] = 2 + (b - 2) * .22
o = cv2.cvtColor(L * (1 - w) + Q * w, cv2.COLOR_Lab2BGR); o = np.clip(o * 255, 0, 255).astype(np.uint8)
# kệ tờ rơi nằm ngay sau lưng người trực, ló ra vệt mảnh: lấp bằng tường hai bên
x0, x1, y0, y1 = [int(v * k) for v in (1842, 2030, 545, 934)]; e = int(8 * k); g = o.astype(np.float32)
A, B = g[y0:y1, x0 - e:x0].mean(1), g[y0:y1, x1:x1 + e].mean(1); t = np.linspace(0, 1, x1 - x0)[None, :, None]
F = A[:, None] * (1 - t) + B[:, None] * t + cv2.resize(np.random.default_rng(4).normal(0, 1.6, (24, 14)).astype(np.float32), (x1 - x0, y1 - y0), interpolation=cv2.INTER_CUBIC)[..., None]
q = np.zeros((y1 - y0, x1 - x0), np.float32); q[4:-4, 3:-3] = 1; q = cv2.GaussianBlur(q, (0, 0), 1.5)[..., None]; g[y0:y1, x0:x1] = g[y0:y1, x0:x1] * (1 - q) + F * q; o = g.clip(0, 255).astype(np.uint8)
cv2.imwrite(D + "room2_bank_v3_fix.webp", o, [cv2.IMWRITE_WEBP_QUALITY, 96]); cv2.imwrite("/tmp/nh.jpg", cv2.resize(o, (1600, 686), interpolation=cv2.INTER_AREA))
