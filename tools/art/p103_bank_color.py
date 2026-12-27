"""Phase 103: phòng Ngân hàng: đưa mảng xanh lá xám về xanh ngọc và biển xanh dương về đúng màu mặt tiền (h2.png)."""
import cv2, numpy as np
A = cv2.imread("tools/art/p103_src/room2_bank.png"); K = A.shape[1] / 2576
F = cv2.imread("public/art/street2d/h2.png", -1); f = cv2.cvtColor(F[..., :3], cv2.COLOR_BGR2LAB).astype(np.float32); h = cv2.cvtColor(F[..., :3], cv2.COLOR_BGR2HSV); ok = F[..., 3] > 250
def med(lo, hi, s): m = ok & (h[..., 0] >= lo) & (h[..., 0] <= hi) & (h[..., 1] > s); return np.median(f[m], 0), int(m.sum())
teal, n1 = np.median(f[330:385, 105:165].reshape(-1, 3), 0), 1; blue, n2 = med(102, 112, 130); print("ngọc", teal, n1, "dương", blue, n2)
L = cv2.cvtColor(A, cv2.COLOR_BGR2LAB).astype(np.float32); H = cv2.cvtColor(A, cv2.COLOR_BGR2HSV)
def shift(mask, tgt, kL):
    global L
    m = mask.astype(np.uint8); cur = np.median(L[m > 0], 0); a = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.5)[..., None]; d = tgt - cur; d[0] *= kL; print(cur, "->", tgt); L += a * d
yy, xx = np.mgrid[:A.shape[0], :A.shape[1]] / K
poly = np.zeros(A.shape[:2], np.uint8)
for P in ([(0, 722), (362, 690), (362, 912), (0, 1040)], [(362, 688), (985, 688), (985, 916), (362, 916)], [(1600, 688), (2216, 688), (2216, 916), (1600, 916)], [(2214, 690), (2576, 724), (2576, 1045), (2214, 912)]): cv2.fillPoly(poly, [np.int32(np.array(P) * K)], 1)
g = (H[..., 0] >= 66) & (H[..., 0] <= 97) & (H[..., 1] > 40)
g |= (poly > 0) & (H[..., 0] >= 52) & (H[..., 0] <= 97) & (H[..., 1] > 18)                      # vách ốp: lấy cả chỗ phai màu
g &= ~((xx > 2105) & (xx < 2512) & (yy > 735) & (yy < 965) & (H[..., 0] > 92))                 # chừa ghế xanh dương
g &= ~((yy > 916) & (poly == 0))
g &= ~((yy < 335) | (xx > 985) & (xx < 1600) & (yy < 905))
g[:, :] &= ~((xx > 985) & (xx < 1600) & (yy < 905))                                            # chừa cảnh ngoài cửa
for x0, x1 in ((507, 812), (1768, 2068)): g &= ~((xx > x0) & (xx < x1) & (yy > 365) & (yy < 735) & (H[..., 2] > 125))   # chừa cảnh ngoài cửa sổ
g = cv2.morphologyEx(g.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)) > 0
shift(g, teal, .5)
shift((yy > 222) & (yy < 326) & (xx > 932) & (xx < 1645), blue, .6)
o = cv2.cvtColor(np.clip(L, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR); cv2.imwrite("tools/art/p103_src/room2_bank_fix.png", o)
