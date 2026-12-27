"""Phase 103: phòng UBND: bỏ cửa ra phố ở mép trái (ngoài phố cổng nằm giữa, vào rồi thì cửa ở sau lưng), thay bằng cửa sổ thứ ba cho đủ 3 vòm như mặt tiền."""
import cv2, numpy as np
A = cv2.imread("tools/art/p103_src/room1_ubnd.png"); K = A.shape[1] / 2576; O = A.astype(np.float32).copy(); S = A.astype(np.float32)
q = lambda v: int(round(v * K))
def put(sx0, sy0, sx1, sy1, dx, f=(8, 8, 8, 8)):
    """chép khối nguồn sang trái dx, mờ dần f px ở mép trái, trên, phải, dưới"""
    x0, y0, x1, y1, d = q(sx0), q(sy0), q(sx1), q(sy1), q(dx); b = S[y0:y1, x0:x1]; h, w = b.shape[:2]
    X = np.minimum(np.clip((np.arange(w) + 1) / max(1, q(f[0])), 0, 1), np.clip((w - np.arange(w)) / max(1, q(f[2])), 0, 1)); Y = np.minimum(np.clip((np.arange(h) + 1) / max(1, q(f[1])), 0, 1), np.clip((h - np.arange(h)) / max(1, q(f[3])), 0, 1))
    a = np.outer(Y, X)[..., None]; t = O[y0:y1, x0 - d:x1 - d]; O[y0:y1, x0 - d:x1 - d] = t * (1 - a) + b * a
# 1. mảng tường + chân tường: lấy từ đoạn tường trống giữa phòng
put(1232, 385, 1536, 936, 1060, (14, 14, 14, 4)); put(1232, 385, 1536, 936, 882, (40, 14, 10, 4))
# 2. cột trái
put(680, 425, 764, 940, 540, (3, 10, 4, 4))
# 3. cửa sổ
put(772, 318, 1234, 936, 559, (12, 6, 12, 4))
# 4. cảnh ngoài cửa sổ: lấy của cửa sổ phải, lật gương để không trùng cây
v = A[q(357):q(734), q(1735):q(1947)][:, ::-1]; x0, x1, y0, y1 = q(898 - 559), q(1132 - 559), q(357), q(734); O[y0:y1, x0:x1] = cv2.resize(v, (x1 - x0, y1 - y0), interpolation=cv2.INTER_LANCZOS4)
# 5. nối thân cột lên sát đầu cột, chừa lá cây treo
g = S[q(378):q(445), q(140):q(224)]; c = S[q(425):q(425) + 1, q(680):q(680) + g.shape[1]]
leaf = cv2.dilate(((g[..., 1] > g[..., 2] - 4) | (g.max(2) < 110)).astype(np.uint8), np.ones((7, 7))) > 0
col = S[q(378):q(378) + g.shape[0], q(680):q(680) + g.shape[1]]; a = cv2.GaussianBlur((~leaf).astype(np.float32), (0, 0), 1.2)[..., None]
O[q(378):q(445), q(140):q(224)] = col * a + g * (1 - a)
y0, y1, x0, x1 = q(408), q(450), q(139), q(228); O[y0:y1, x0:x1] = S[y0:y1, x0 + q(540):x1 + q(540)]
# 6. chân cánh cửa còn sót trên nền gạch: lấy đoạn gạch ngay bên phải (cùng hàng gạch, cùng ánh nắng)
x0, x1, y0, y1 = q(164), q(304), q(937), q(980); d = q(146); b = O[y0:y1, x0 + d:x1 + d].copy()
a = np.zeros(b.shape[:2], np.float32); a[:, 5:-5] = 1; a = cv2.GaussianBlur(a, (0, 0), 3)[..., None]; O[y0:y1, x0:x1] = O[y0:y1, x0:x1] * (1 - a) + b * a
O = np.clip(O, 0, 255).astype(np.uint8)
cv2.imwrite("tools/art/p103_src/room1_ubnd_fix.png", O)
