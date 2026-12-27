"""Phase 104: tường trên của phòng công an đổi từ xanh ngọc sang xanh ô liu cho khớp mặt tiền."""
import cv2, numpy as np
D = "tools/art/p103_src/"; im = cv2.imread(D + "room4_congan.webp"); H, W = im.shape[:2]; k = W / 2576
m = np.zeros((H, W), np.uint8); P = lambda *a: (np.array(a, float) * k).astype(np.int32)
cv2.fillPoly(m, [P((0, 25), (462, 240), (2113, 240), (2576, 25), (2576, 765), (2113, 712), (462, 712), (0, 772))], 255)
for x0, y0, x1, y1 in ((640, 400, 1182, 912), (1440, 402, 1908, 722)): cv2.rectangle(m, P((x0, y0))[0].tolist(), P((x1, y1))[0].tolist(), 0, -1)
L = cv2.cvtColor(im.astype(np.float32) / 255, cv2.COLOR_BGR2Lab); tgt = cv2.cvtColor(np.float32([[[113, 171, 170]]]) / 255, cv2.COLOR_BGR2Lab)[0, 0]
hue = np.degrees(np.arctan2(L[..., 2], L[..., 1])); ch = np.hypot(L[..., 1], L[..., 2]); a = m > 0; core = a & (hue > 120) & (hue < 185) & (ch > 8); mid = np.median(L[core], 0); print("tường", mid, "đích", tgt)
w = np.clip((-L[..., 1] - 2) / 6, 0, 1) * (cv2.GaussianBlur(m, (0, 0), 1.2) / 255); w = cv2.GaussianBlur(w.astype(np.float32), (0, 0), 1)[..., None]
Q = L.copy(); Q[..., 1] = L[..., 1] + (tgt[1] - mid[1]); Q[..., 2] = L[..., 2] + (tgt[2] - mid[2]) * .92; Q[..., 0] = np.clip(L[..., 0] + (tgt[0] - mid[0]) * .7, 0, 100)
o = cv2.cvtColor(L * (1 - w) + Q * w, cv2.COLOR_Lab2BGR); o = np.clip(o * 255, 0, 255).astype(np.uint8); cv2.imwrite(D + "room4_congan_fix.webp", o, [cv2.IMWRITE_WEBP_QUALITY, 96]); cv2.imwrite("/tmp/ca.jpg", cv2.resize(o, (1400, 600), interpolation=cv2.INTER_AREA))
