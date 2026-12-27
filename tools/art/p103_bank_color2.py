"""Phase 103: phòng Ngân hàng bản thực tế: đưa vách ốp về xanh ngọc và biển về xanh dương của mặt tiền (h2.png)."""
import cv2, numpy as np
A = cv2.imread("tools/art/p103_src/room2_bank_v2.png"); K = A.shape[1] / 2576
F = cv2.imread("public/art/street2d/h2.png", -1); f = cv2.cvtColor(F[..., :3], cv2.COLOR_BGR2LAB).astype(np.float32); h = cv2.cvtColor(F[..., :3], cv2.COLOR_BGR2HSV)
teal = np.median(f[330:385, 105:165].reshape(-1, 3), 0); blue = np.median(f[(F[..., 3] > 250) & (h[..., 0] >= 102) & (h[..., 0] <= 112) & (h[..., 1] > 130)], 0)
L = cv2.cvtColor(A, cv2.COLOR_BGR2LAB).astype(np.float32); H = cv2.cvtColor(A, cv2.COLOR_BGR2HSV); yy, xx = np.mgrid[:A.shape[0], :A.shape[1]] / K
def shift(m, tgt, kL):
    global L
    m = m.astype(np.uint8); cur = np.median(L[m > 0], 0); d = tgt - cur; d[0] *= kL; a = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.3)[..., None]; print(cur, "->", cur + d); L += a * d
poly = np.zeros(A.shape[:2], np.uint8)
for P in ([(0, 748), (407, 702), (407, 885), (0, 1025)], [(405, 696), (985, 696), (985, 885), (405, 885)], [(1598, 696), (2170, 696), (2170, 885), (1598, 885)], [(2168, 700), (2576, 750), (2576, 1025), (2168, 885)]): cv2.fillPoly(poly, [np.int32(np.array(P) * K)], 1)
g = (poly > 0) & (H[..., 0] >= 58) & (H[..., 0] <= 95) & (H[..., 1] > 22)
g &= ~((xx > 560) & (xx < 812) & (yy < 716)) & ~((xx > 1762) & (xx < 2008) & (yy < 716)) & ~((xx > 2068) & (yy > 725) & (H[..., 0] > 90))
g = cv2.morphologyEx(g.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0
shift(g, teal, .3)
shift((xx > 866) & (xx < 1709) & (yy > 214) & (yy < 329) & (H[..., 1] > 45), blue, .55)
cv2.imwrite("tools/art/p103_src/room2_bank_v2_fix.png", cv2.cvtColor(np.clip(L, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR))
