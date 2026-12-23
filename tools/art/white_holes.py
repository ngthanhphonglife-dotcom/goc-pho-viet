"""Rà ảnh cắt nền còn sót mảng trắng: tìm vùng trắng phẳng, đục, kín trong hình (giữa chân ghế, sau dây phơi, trong khung xe...).
Chạy: python3 tools/art/white_holes.py [thư mục...] → in danh sách, ghi /tmp/wh/sheet_*.png để xem mắt."""
import glob, os, sys
import cv2
import numpy as np


def holes(im, thr=246, area=0.00025, sat=6):
    """im: BGRA. Trả nhãn và danh sách vùng trắng phẳng."""
    b = im[..., :3].astype(np.int16); a = im[..., 3]
    m = ((b.min(-1) >= thr) & (b.max(-1) - b.min(-1) <= sat) & (a > 200)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=4)
    lim = max(14, area * (a > 20).sum())
    return lab, [(i, *map(int, st[i])) for i in range(1, n) if st[i][4] >= lim]


def main():
    dirs = sys.argv[1:] or ["public/art/street2d", "public/art/world/props", "public/art/world/seats", "public/art/vehicles", "public/art/walk", "public/art/decor", "public/art/sync"]
    os.makedirs("/tmp/wh", exist_ok=True)
    tiles = []
    for d in dirs:
        for f in sorted(glob.glob(d + "/**/*.png", recursive=True) + glob.glob(d + "/**/*.webp", recursive=True)):
            im = cv2.imread(f, cv2.IMREAD_UNCHANGED)
            if im is None or im.ndim < 3 or im.shape[2] < 4: continue
            lab, hs = holes(im)
            if not hs: continue
            print(f, im.shape[1], im.shape[0], [h[1:] for h in sorted(hs, key=lambda h: -h[5])[:6]], len(hs))
            v = im[..., :3].copy(); v[im[..., 3] < 20] = (200, 160, 160)
            for h in hs: v[lab == h[0]] = (255, 0, 255)
            k = min(290 / v.shape[1], 270 / v.shape[0]); v = cv2.resize(v, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
            t = np.full((300, 300, 3), 235, np.uint8); t[:v.shape[0], :v.shape[1]] = v
            cv2.putText(t, os.path.basename(f)[:30], (3, 293), 0, 0.42, (0, 0, 0), 1); tiles.append(t)
    for s in range(0, len(tiles), 30):
        g = tiles[s:s + 30] + [np.full((300, 300, 3), 235, np.uint8)] * (-len(tiles[s:s + 30]) % 6)
        cv2.imwrite(f"/tmp/wh/sheet_{s // 30}.png", np.vstack([np.hstack(g[i:i + 6]) for i in range(0, len(g), 6)]))


if __name__ == "__main__":
    main()
