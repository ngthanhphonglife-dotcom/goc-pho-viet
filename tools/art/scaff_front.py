"""0.106.0: giàn giáo che mặt tiền quán đang sửa: thêm mảng cửa cuốn sạch (che bảng "CHO THUÊ") và bóng đổ cho nổi khỏi tường vàng.
Chạy: python3 tools/art/scaff_front.py tools/art/chibi_sync_src/scaff_a_sach.png. Toạ độ khớp World.SCAFF và h6.png trong layers.json."""
import json, sys, cv2, numpy as np
A = "public/art/"; S = cv2.imread(sys.argv[1], -1); H = cv2.imread(A + "street2d/h6.png", -1)
q = next(s for l in json.load(open(A + "world/layers.json"))["layers"] if l["name"] == "main" for s in l["sprites"] if s["file"] == "h6.png")
X, FOOT, W = 3053, 1300, 560; k = W / S.shape[1]; top = FOOT - S.shape[0] * k; left = X - W / 2
y0, y1, x0, x1 = 556, 660, 144, 342; L, R = H[y0:y1, 106:142].astype(float).mean(1), H[y0:y1, 346:380].astype(float).mean(1); t = np.linspace(0, 1, x1 - x0)[None, :, None]
P = (L[:, None] * (1 - t) + R[:, None] * t); P += np.random.default_rng(3).normal(0, 1.2, P.shape); P[..., 3] = 255; P = np.clip(P, 0, 255).astype(np.uint8)
kx, ky = q["w"] / H.shape[1], q["h"] / H.shape[0]; px = [(q["x"] + x0 * kx - left) / k, (q["y"] + y0 * ky - top) / k, (q["x"] + x1 * kx - left) / k, (q["y"] + y1 * ky - top) / k]; a, b, c, d = map(round, px)
O = np.zeros(S.shape, float); p = cv2.resize(P, (c - a, d - b), interpolation=cv2.INTER_AREA).astype(float); m = np.zeros((d - b, c - a), np.float32); m[2:-2, 2:-2] = 1; p[..., 3] *= cv2.GaussianBlur(m, (0, 0), 1); O[b:d, a:c] = p
def over(dst, src):
    sa, da = src[..., 3:] / 255, dst[..., 3:] / 255; al = sa + da * (1 - sa); rgb = (src[..., :3] * sa + dst[..., :3] * da * (1 - sa)) / np.maximum(al, 1e-6); return np.dstack([rgb, al * 255])
sh = np.zeros(S.shape, float); al = cv2.GaussianBlur(np.roll(S[..., 3], (5, 6), (0, 1)), (0, 0), 4).astype(float); al[:6] = 0; al[:, :7] = 0; sh[..., :3] = (20, 38, 62); sh[..., 3] = al * .42
r = over(over(O, sh), S.astype(float)); cv2.imwrite(A + "sync/scaff_a.png", np.clip(r, 0, 255).astype(np.uint8)); print("mảng cửa cuốn", (a, b, c, d))
