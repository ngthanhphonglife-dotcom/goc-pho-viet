#!/usr/bin/env python3
"""0.101.63: vỉa hè, gạch phần phố bên này đường, mặt đường và vạch qua đường vẽ lại cho GIỐNG NGOÀI ĐỜI
(đường phố Việt Nam): gạch lát vuông terrazzo có hạt đá, khe vữa, bó vỉa bê tông; nhựa đường sẫm có hạt đá, vệt bánh xe,
mảng vá; vạch sơn trắng đã mờ; vạch qua đường sơn trắng sạch.
Chạy: python3 tools/gen_pavement.py → ghi public/art/street2d/{sidewalk,brick,road}.jpg và zebra.png
Các ô được lật gương nối nhau (sidewalk, road lật ngang; brick lật dọc) nên mép phải khớp nhau."""
import numpy as np
import cv2

OUT = "public/art/street2d/"
COLS = 16  # 16 ô gạch ngang mỗi tấm vỉa hè (rộng 75, cao ~46: ô vuông nhìn xiên)


def noise(h, w, sigma, rng, amp=1.0):
    n = rng.normal(0, 1, (h, w)).astype(np.float32)
    n = cv2.GaussianBlur(n, (0, 0), sigma)
    return amp * n / max(n.std(), 1e-6)


def tile_surface(tw, th, tone, rng):
    """Một viên gạch terrazzo xám ấm: nền mịn + hạt đá + vân loang, đối xứng sáng tối để lật gương không lộ."""
    t = np.empty((th, tw, 3), np.float32)
    base = np.array([200, 186, 166], np.float32) * tone
    t[:] = base
    t *= (1.0 + 0.018 * noise(th, tw, 14, rng))[..., None]        # loang màu lớn
    t += noise(th, tw, 0.7, rng, 2.4)[..., None]                  # hạt mịn
    # hạt đá terrazzo: lốm đốm mờ, tương phản thấp (tối / sáng / hơi ấm), cỡ 1-2 px
    for amp, thr, col in ((-30, 1.9, 0), (22, 1.95, 1), (14, 2.1, 2)):
        n = noise(th, tw, 0.9, rng, 1.0)
        m = np.clip((n - thr) / 0.6, 0, 1)
        m = cv2.GaussianBlur(m, (0, 0), 0.6)
        tint = np.array([1.0, 1.0, 1.0], np.float32) if col < 2 else np.array([1.0, 0.8, 0.7], np.float32)
        t += (m * amp)[..., None] * tint
    return t


GROUT = np.array([118, 110, 100], np.float32)
HAZE = np.array([206, 201, 192], np.float32)


def lay_rows(img, ys, seed, fade):
    """Lát gạch theo các hàng cao thấp khác nhau (ys = mép các hàng). fade(y) 0–1: hàng càng xa càng nhạt, khe càng mảnh và mờ."""
    W = img.shape[1]
    tw = W / COLS
    for i in range(len(ys) - 1):
        y0, y1 = int(round(ys[i])), int(round(ys[i + 1]))
        f = fade((y0 + y1) / 2)
        g = 2 if y1 - y0 > 34 else 1                                  # khe vữa
        img[y0:y1] = GROUT * (1 - 0.45 * f) + HAZE * 0.45 * f
        for j in range(COLS):
            jj = min(j, COLS - 1 - j)                               # khớp màu khi lật gương
            r2 = np.random.default_rng(seed + i * 31 + jj)
            tone = 0.93 + 0.12 * r2.random()
            x0, x1 = int(round(j * tw)), int(round((j + 1) * tw))
            tile = tile_surface(x1 - x0, y1 - y0, tone, r2)
            h, w = tile.shape[:2]
            yy, xx = np.mgrid[0:h, 0:w]
            edge = np.minimum.reduce([yy, h - 1 - yy, xx, w - 1 - xx]).astype(np.float32)
            bev = np.clip(1.0 - edge / 4.0, 0, 1)
            lit = ((yy < h / 2).astype(np.float32) * 0.5 + (xx < w / 2).astype(np.float32) * 0.5) * 2 - 1
            tile += (bev * lit * 7.0 * (1 - f))[..., None]
            tile *= (1 - 0.06 * np.clip(1.0 - edge / 10.0, 0, 1))[..., None]
            tile = tile * (1 - 0.30 * f) + HAZE * 0.30 * f          # sương nhẹ ở phía xa
            img[y0 + g:y1 - g + 1, x0 + g:x1 - g + 1] = tile[g:h - g + 1, g:w - g + 1]


def rows_from(y0, total, first, last, n):
    """n hàng cao dần đều theo cấp số nhân từ first tới last, co cho vừa total."""
    h = first * (last / first) ** (np.arange(n) / (n - 1))
    h *= total / h.sum()
    return np.concatenate([[y0], y0 + np.cumsum(h)])


def curb(img, cy, CURB, rng):
    """bó vỉa bê tông: mặt trên sáng, mặt đứng tối, khe mỗi ô"""
    H, W = img.shape[:2]
    top = int(CURB * 0.40)
    for y in range(CURB):
        if y < top:
            col = np.array([206, 200, 190], np.float32) - 6 * (y / top)
        else:
            col = np.array([150, 144, 136], np.float32) - 26 * (y - top) / max(CURB - top - 1, 1)
        img[cy + y, :] = col
    img[cy:cy + 2] = [128, 122, 114]                                  # mép sát gạch
    img[cy + top - 1:cy + top + 1] = [226, 221, 212]                  # cạnh sáng chỗ mép bó
    for j in range(COLS + 1):
        x = int(round(j * W / COLS))
        img[cy:cy + CURB, max(x - 1, 0):x + 1] = [92, 86, 80]
    img[cy:cy + CURB] += noise(CURB, W, 0.8, rng, 2.2)[..., None]


LIP = 11      # viền đá ở mép trong vỉa hè (giáp đường nhỏ phía sau)


def sidewalk_img(W=1200, H=530, CURB=34):
    """0.101.102: gạch theo phối cảnh, hàng xa thấp và nhạt, hàng gần cao và rõ, để vỉa hè nằm xuống chứ không dựng đứng như bức tường."""
    rng = np.random.default_rng(21)
    img = np.empty((H, W, 3), np.float32)
    ys = rows_from(LIP, H - CURB - LIP, 21, 66, 12)
    lay_rows(img, ys, 1000, lambda y: float(np.clip(1 - y / 330, 0, 1)))
    dirt = noise(H, W, 6, rng, 1.0)
    dirt = (dirt + dirt[:, ::-1]) / 2
    img[:H - CURB] += (dirt * 2.2)[:H - CURB, :, None]
    img[:LIP] = np.array([198, 193, 184], np.float32)                 # viền đá phía trong
    img[LIP - 3:LIP] = [150, 144, 135]
    for j in range(COLS // 2 + 1):
        x = int(round(j * W / COLS * 2)); img[:LIP, max(x - 1, 0):x + 1] = [140, 134, 126]
    curb(img, H - CURB, CURB, rng)
    return np.clip(img, 0, 255).astype(np.uint8)


def near_img(W=1200, H=530, CURB=34):
    """Vỉa hè bên này đường: bó vỉa ở mép trên, gạch gần mắt nên to (cao 60 → 75)."""
    rng = np.random.default_rng(22)
    img = np.empty((H, W, 3), np.float32)
    lay_rows(img, rows_from(CURB, H - CURB, 66, 75, 7), 7000, lambda y: 0.0)
    band = np.empty((CURB, W, 3), np.float32)
    curb(band, 0, CURB, rng)
    img[:CURB] = band[::-1]
    dirt = noise(H, W, 6, rng, 1.0)
    img[CURB:] += (((dirt + dirt[:, ::-1]) / 2) * 2.2)[CURB:, :, None]
    return np.clip(img, 0, 255).astype(np.uint8)


def brick_near_img(W=1200, H=225):
    """Phần tiếp theo của vỉa hè gần, lật dọc mỗi lượt: 3 hàng gạch 75 px, mép trên / dưới đúng khe vữa nên ghép gương liền."""
    rng = np.random.default_rng(33)
    img = np.empty((H, W, 3), np.float32)
    lay_rows(img, np.linspace(0, H, 4), 5000, lambda y: 0.0)
    dirt = noise(H, W, 6, rng, 1.0)
    img += (((dirt + dirt[:, ::-1]) / 2) * 2.2)[..., None]
    return np.clip(img, 0, 255).astype(np.uint8)


LANE_H = 78


def lane_img(W=1200, H=LANE_H):
    """Con đường nhỏ phía sau vỉa hè, trước dãy nhà xa: vỉa hè bên kia mỏng, bó vỉa, mặt nhựa nhạt dần. Cho thấy nhà phía sau cách mình một con đường."""
    rng = np.random.default_rng(44)
    img = np.empty((H, W, 3), np.float32)
    far, cb = 15, 5
    img[:far] = np.array([196, 189, 178], np.float32)                 # vỉa hè bên kia
    for y in (0, 6): img[y:y + 1] = [168, 162, 153]
    for j in range(COLS * 2 + 1):
        x = int(round(j * W / COLS / 2)); img[:far, max(x - 1, 0):x] = [172, 166, 157]
    img[:7] *= np.linspace(0.72, 0.97, 7, dtype=np.float32)[:, None, None]   # bóng chân nhà
    img[far:far + 2] = [219, 214, 206]; img[far + 2:far + cb] = [141, 137, 132]
    n = H - far - cb
    k = np.linspace(0, 1, n, dtype=np.float32)[:, None, None]
    img[far + cb:] = np.array([150, 150, 152], np.float32) * (1 - k) + np.array([124, 123, 123], np.float32) * k
    img[far + cb:] += noise(n, W, 0.8, rng, 2.4)[..., None]
    low = noise(n, W, 30, rng, 1.0); img[far + cb:] += (((low + low[:, ::-1]) / 2) * 2.4)[..., None]
    img[far + cb:far + cb + 4] *= 0.88
    return np.clip(img, 0, 255).astype(np.uint8)


def shadow_png(name, W, H, kind):
    """Bóng tiếp đất: 'wall' = dải dưới chân nhà (đậm ở trên, tan xuống dưới), 'oval' = bóng tròn dưới gốc cây, cột."""
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    if kind == "wall":
        a = np.clip(1 - yy / H, 0, 1) ** 1.5 * np.clip(np.minimum(xx, W - 1 - xx) / 26, 0, 1) * 0.50
    else:
        r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
        a = np.clip(1 - r, 0, 1) ** 0.9 * 0.55
    out = np.zeros((H, W, 4), np.uint8)
    out[..., :3] = (28, 32, 46)                                         # BGR nâu sẫm
    out[..., 3] = (a * 255).astype(np.uint8)
    cv2.imwrite(OUT + name, out)


def paint_mask(shape_fn, W, H, rng, wear):
    """Lớp sơn: hình + sứt / mòn ngẫu nhiên."""
    m = np.zeros((H, W), np.float32)
    shape_fn(m)
    m = cv2.GaussianBlur(m, (0, 0), 0.9)
    w = noise(H, W, 1.2, rng, 1.0)
    w2 = noise(H, W, 9, rng, 1.0)
    keep = np.clip(1.0 - wear * (0.55 * np.clip(w, 0, 3) + 0.45 * np.clip(w2, 0, 3)), 0.15, 1.0)
    return m * keep


def road_img(W=1453, H=540):
    rng = np.random.default_rng(5)
    base = np.array([112, 110, 108], np.float32)
    img = np.empty((H, W, 3), np.float32)
    img[:] = base
    # hạt đá nhựa đường: hai cỡ + vài hạt sáng
    img += noise(H, W, 0.7, rng, 4.2)[..., None]
    img += noise(H, W, 2.2, rng, 3.2)[..., None]
    for _ in range(int(W * H / 420)):
        x, y = rng.integers(0, W), rng.integers(0, H)
        v = rng.choice([-22, 24, 34])
        cv2.circle(img, (int(x), int(y)), 1, (float(v),) * 3 if False else (base[0] + v, base[1] + v, base[2] + v), -1, cv2.LINE_AA)
    # loang tối sáng rất mềm, đối xứng gương
    low = noise(H, W, 40, rng, 1.0)
    low = (low + low[:, ::-1]) / 2
    img += (low * 3.2)[..., None]
    # vệt bánh xe: hai vệt tối mỗi làn (làn trên y≈100-190, làn dưới y≈350-440) — đồng đều theo chiều ngang
    yy = np.arange(H, dtype=np.float32)[:, None]
    for c in (118, 168, 372, 422):
        img *= (1 - 0.055 * np.exp(-((yy - c) / 15.0) ** 2))[..., None]
    # mảng vá nhựa (hình chữ nhật sẫm hơn, mép mờ) — đối xứng ngang bằng cách đặt ở giữa tấm
    for (cx, cy, pw, ph, k) in [(300, 140, 190, 70, 0.93), (1150, 400, 160, 60, 0.94)]:
        m = np.zeros((H, W), np.float32)
        cv2.rectangle(m, (cx - pw // 2, cy - ph // 2), (cx + pw // 2, cy + ph // 2), 1.0, -1)
        m = cv2.GaussianBlur(m, (0, 0), 3.0)
        m = np.maximum(m, m[:, ::-1])
        img *= (1 - (1 - k) * m)[..., None]
    # vết nứt mảnh
    crack = np.zeros((H, W), np.float32)
    for pts in ([(60, 470), (140, 484), (190, 470), (270, 492)], [(900, 60), (960, 50), (1010, 70), (1090, 62)]):
        cv2.polylines(crack, [np.array(pts, np.int32)], False, 1.0, 1, cv2.LINE_AA)
    crack = np.maximum(crack, crack[:, ::-1])
    img *= (1 - 0.30 * cv2.GaussianBlur(crack, (0, 0), 0.7))[..., None]
    # bóng bó vỉa ở mép trên + rãnh xi măng sát vỉa hè
    img[:14] = img[:14] * 0.55 + np.array([170, 166, 158], np.float32) * 0.45          # rãnh bê tông
    sh = np.linspace(0.78, 1.0, 40, dtype=np.float32)[:, None, None]
    img[14:54] *= sh
    img[H - 10:] = img[H - 10:] * 0.55 + np.array([170, 166, 158], np.float32) * 0.45
    img[H - 50:H - 10] *= np.linspace(1.0, 0.82, 40, dtype=np.float32)[:, None, None]
    # vạch kẻ giữa đường: 8 vạch trắng sơn mờ
    period = W / 8
    wdash, hdash = 101, 20
    def shape(m):
        for k in range(8):
            cx = (k + 0.5) * period
            x0, y0 = int(cx - wdash / 2), int(267.5 - hdash / 2)
            cv2.rectangle(m, (x0, y0), (x0 + wdash, y0 + hdash), 1.0, -1)
    pm = paint_mask(shape, W, H, rng, 0.16)
    pm = np.maximum(pm, 0)
    paint = np.array([238, 236, 228], np.float32)
    img = img * (1 - 0.92 * pm[..., None]) + paint * 0.92 * pm[..., None] * (0.92 + 0.08 * noise(H, W, 0.8, rng, 1.0))[..., None]
    return np.clip(img, 0, 255).astype(np.uint8)


def zebra_png():
    """6 vạch ngang sơn trắng, 518 x 54 mỗi vạch cách ~108 px, nền trong suốt, sơn mòn nhẹ."""
    W, H = 518, 594
    rng = np.random.default_rng(9)
    ys = [0, 109, 216, 325, 430, 539]
    hs = [54, 52, 53, 52, 57, 55]
    def shape(m):
        for y, h in zip(ys, hs):
            m[y + 3:y + h - 3, 4:W - 4] = 1.0
    pm = paint_mask(shape, W, H, rng, 0.14)
    pm = np.clip(pm, 0, 1)
    rgb = np.zeros((H, W, 3), np.float32)
    rgb[:] = np.array([232, 230, 222], np.float32)
    rgb *= (0.96 + 0.04 * noise(H, W, 0.9, rng, 1.0))[..., None]
    out = np.dstack([rgb[..., ::-1], pm * 255.0]).astype(np.uint8)   # BGRA
    cv2.imwrite(OUT + "zebra.png", out)


if __name__ == "__main__":
    cv2.imwrite(OUT + "sidewalk.jpg", cv2.cvtColor(sidewalk_img(), cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 94])
    cv2.imwrite(OUT + "near.jpg", cv2.cvtColor(near_img(), cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 94])
    cv2.imwrite(OUT + "lane.jpg", cv2.cvtColor(lane_img(), cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 94])
    shadow_png("sh_wall.png", 320, 64, "wall"); shadow_png("sh_oval.png", 240, 60, "oval")
    cv2.imwrite(OUT + "brick.jpg", cv2.cvtColor(brick_near_img(), cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 94])
    cv2.imwrite(OUT + "road.jpg", cv2.cvtColor(road_img(), cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 94])
    zebra_png()
    print("ok")
