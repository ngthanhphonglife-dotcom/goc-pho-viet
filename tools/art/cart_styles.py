"""0.101.102: ba kiểu quầy cho bốn cấp xe chibi (Trang trí › Kiểu quầy). Đổi màu thân xe và sọc mái trên ảnh gốc
public/art/world/props/canopy_N.png → canopy_N_sK.png (K = 0 gỗ vàng, 1 xanh bạc hà, 2 đỏ gạch).
Ảnh nào giống hệt gốc thì không ghi (World dùng ảnh gốc). Chạy từ gốc kho: python3 tools/art/cart_styles.py"""
import colorsys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd

D = "public/art/world/props/"
MINT, RED, YEL = (146, 196, 179), (205, 102, 80), (236, 186, 92)
# vùng của từng cấp xe: đáy mái vải, thân xe (y từ-đến), bảng tên (đa giác), bánh xe (x, y, r)
GEO = {
    0: dict(awn=92, body=(229, 347), sign=[(221, 256), (333, 243), (338, 316), (232, 326)], wheel=(151, 338, 63)),
    1: dict(awn=90, body=(238, 356), sign=[(236, 262), (364, 262), (364, 339), (236, 339)], wheel=(155, 350, 64)),
    2: dict(awn=92, body=(256, 366), sign=[(239, 270), (376, 270), (376, 354), (239, 354)], wheel=(155, 360, 65)),
}


def hsv(a):
    r, g, b = a[..., 0] / 255, a[..., 1] / 255, a[..., 2] / 255
    mx, mn = np.maximum(np.maximum(r, g), b), np.minimum(np.minimum(r, g), b)
    d = mx - mn + 1e-6
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    return h, d / (mx + 1e-6), mx


def paint(a, mask, rgb, gain=1.0):
    """tô màu theo mặt nạ (0–1), giữ sáng tối và nét viền của ảnh gốc"""
    lum = a[..., :3] @ np.array([0.3, 0.59, 0.11], np.float32)
    core = lum[mask > 0.6]
    ref = np.percentile(core, 60) if core.size else 128
    k = np.clip(lum / ref, 0, 1.22)[..., None] * gain
    new = np.clip(np.array(rgb, np.float32) * k, 0, 255)
    out = a.copy()
    m = mask[..., None]
    out[..., :3] = a[..., :3] * (1 - m) + new * m
    return out


def soft(m, r=0.7):
    return np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32) / 255


def cart(lv, body, stripe):
    a = np.asarray(Image.open(f"{D}canopy_{lv}.png").convert("RGBA"), np.float32)
    H, W = a.shape[:2]
    h, s, v = hsv(a)
    yy, xx = np.mgrid[0:H, 0:W]
    g = GEO[lv]
    out = a
    if body:
        keep = Image.new("L", (W, H), 0)
        dr = ImageDraw.Draw(keep)
        dr.polygon(g["sign"], fill=255)
        x, y, r = g["wheel"]
        dr.ellipse((x - r, y - r, x + r, y + r), fill=255)
        m = (yy >= g["body"][0]) & (yy <= g["body"][1]) & (np.asarray(keep) == 0) & (h < 60) & (s > 0.12) & (v > 0.22) & (xx > W * 0.14)
        out = paint(out, soft(m), body)
    if stripe:
        # sọc màu của mái (khác nền kem): đỏ, nâu, hoặc sọc nhạt của mái bạt cũ
        if lv == 0:
            m = (yy < g["awn"]) & (h < 32) & (s > 0.14) & (v > 0.55)
        elif lv == 1:
            m = (yy < g["awn"]) & ((h < 22) | (h > 345)) & (s > 0.42) & (v > 0.3)
        else:
            m = (yy < g["awn"]) & (h < 34) & (s > 0.3) & (v > 0.25) & (v < 0.8)
        out = paint(out, soft(m), stripe)
    return out


def truck(rgb):
    a = np.asarray(Image.open(f"{D}canopy_3.png").convert("RGBA"), np.float32)
    H, W = a.shape[:2]
    h, s, v = hsv(a)
    yy, xx = np.mgrid[0:H, 0:W]
    keep = Image.new("L", (W, H), 0)
    dr = ImageDraw.Draw(keep)
    dr.polygon([(343, 160), (413, 160), (440, 205), (443, 242), (343, 236)], fill=255)      # cửa kính
    dr.polygon([(420, 152), (436, 152), (482, 232), (462, 236)], fill=255)                   # kính trước
    dr.rectangle((212, 262, 312, 345), fill=255)                                            # bảng phấn
    dr.rectangle((0, 118, 322, 238), fill=255)                                              # quầy, cây treo, đèn, máy
    for x in (146, 430): dr.ellipse((x - 41, 316, x + 41, 398), fill=255)                   # bánh xe
    dr.polygon([(0, 330), (62, 330), (62, 398), (0, 398)], fill=255); dr.rectangle((474, 334, W, H), fill=255)   # cản xe
    m = (np.asarray(keep) == 0) & (a[..., 3] > 40) & (h > 70) & (h < 205) & (s > 0.045) & (v > 0.2)
    m = nd.binary_closing(m, iterations=2) & (np.asarray(keep) == 0) & (v > 0.2) & ((h > 60) & (h < 230) | (s < 0.1)) & ~((s < 0.13) & (h < 70))
    return paint(a, soft(m), rgb)


def main():
    out = {}
    for lv in range(3):
        out[lv, 0] = cart(lv, None, YEL if lv else None) if lv else None
        out[lv, 1] = cart(lv, MINT, MINT)
        out[lv, 2] = cart(lv, RED, RED if lv != 1 else None)
    out[3, 0], out[3, 1], out[3, 2] = truck(YEL), None, truck(RED)
    for (lv, st), a in out.items():
        f = f"{D}canopy_{lv}_s{st}.png"
        if a is None:
            if os.path.exists(f): os.remove(f)
            continue
        Image.fromarray(a.astype(np.uint8), "RGBA").save(f, optimize=True)


if __name__ == "__main__":
    main()
