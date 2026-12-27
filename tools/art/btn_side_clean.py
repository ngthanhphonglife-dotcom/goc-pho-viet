"""0.105.1: bỏ đường viền nâu phía trong của nút cột phải (chữ nằm đè lên viền nhìn lệch). Giữ viền ngoài và vệt sáng / bóng ở mép.
Dùng: python3 tools/art/btn_side_clean.py   (chạy một lần sau khi cắt lại bằng hud_pack.py)"""
import os, cv2, numpy as np
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../public/art/hud/")
for n in ("btn_side", "btn_side_down"):
    im = cv2.imread(D + n + ".png", cv2.IMREAD_UNCHANGED); h, w = im.shape[:2]
    a = cv2.copyMakeBorder((im[..., 3] > 128).astype(np.uint8), 2, 2, 2, 2, cv2.BORDER_CONSTANT)
    d = cv2.distanceTransform(a, cv2.DIST_L2, 5)[2:-2, 2:-2]
    c = np.median(im[h * 2 // 5:h * 3 // 5, w * 2 // 5:w * 3 // 5, :3].reshape(-1, 3), 0).astype(np.float32)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    fill = np.repeat(c[None, None], h, 0).repeat(w, 1)
    fill += ((0.5 - yy / h) * 10)[..., None]                       # trên sáng, dưới sậm một chút
    k = np.clip((d - 15) / 9, 0, 1)[..., None]; k = k * k * (3 - 2 * k)
    out = im.copy(); out[..., :3] = np.clip(im[..., :3] * (1 - k) + fill * k, 0, 255).astype(np.uint8)
    cv2.imwrite(D + n + ".png", out)
