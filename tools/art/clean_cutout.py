"""0.101.103: làm sạch ảnh cắt nền còn sót mảng trắng (sau dây phơi, trong khung ghế, giữa căm bánh xe, quanh bóng đèn, dưới gầm bàn).
Nguyên tắc: từ chỗ trong suốt và các mảng trắng phẳng kín trong hình, loang ra những điểm sáng liền kề (nét viền sẫm chặn lại)
rồi đổi "trắng" thành trong suốt (color-to-alpha): quầng sáng thành sáng thật, bóng xám thành bóng thật, mép bớt viền trắng.
Chạy một lần từ gốc kho: python3 tools/art/clean_cutout.py (chạy lại không hại). Rà lại: python3 tools/art/white_holes.py"""
import glob, os
import cv2
import numpy as np

A = "public/art/"
# vùng KHÔNG đụng (đồ vốn màu trắng): tệp → danh sách ô x0,y0,x1,y1
KEEP = {
    "h2.png": [(0, 115, 999, 999)], "canopy_3": [(240, 180, 285, 215)], "stall_cart_3.png": [(295, 220, 345, 262)],
    "chunam_poses.png": [(0, 0, 999, 200)], "coba_poses.png": [(0, 0, 999, 200)], "ongbay_poses.png": [(0, 0, 999, 200)],
    "moto_girl.png": [(0, 0, 999, 210)],
    "easel_art.png": [(60, 60, 330, 372)], "pot_flower.png": [(40, 150, 245, 283)], "canopy_0": [(170, 170, 240, 240)], "stall_cart_0.png": [(205, 205, 285, 290)],
    "cart1.png": [(100, 160, 135, 200)], "cart2.png": [(140, 180, 175, 215)],
}
SKIP = {"board.png", "bus_stop.png", "pastry.png", "cosau_poses.png", "ambulance.png", "car_back.png", "car_front.png", "car_white.png", "congan_car.png", "qltt_car.png", "csgt_moto.png",
        "prop_bus_stop.png", "prop_scooter_blue.png", "decal_puddle.png", "decal_coffee.png", "decal_crack.png", "decal_moss.png", "decal_pkline.png", "decal_tactile.png", "sc_river.png", "pet_cat_poses.png", "dongnat.png", "bike_blue.png", "moto_back.png", "moto_girl.png", "bm_tray.png", "bm_loaf0.png", "bm_loaf1.png", "bm_loaf2.png", "bm_knife.png", "bm_brush.png", "bm_oven.png", "zebra.png", "decal_hopscotch.png", "decal_manhole.png"}
# ảnh có quầng sáng / bóng đất: loang không giới hạn trong vùng sáng
GLOW = ("canopy_1", "canopy_2", "canopy_3", "stall_cart_1", "stall_cart_2", "stall_cart_3", "lanterns", "stall_red", "stall_teal", "kiosk_friends", "star_lantern", "lilac", "shop_open", "scaff_b", "cart0", "cart1", "cart2")


def clean(im, name, glow, ground):
    f = im.astype(np.float32); a = im[..., 3]
    mn, mx = im[..., :3].min(-1).astype(int), im[..., :3].max(-1).astype(int)
    white = ((mn >= 246) & (mx - mn <= 6) & (a > 200)).astype(np.uint8)
    for k, bs in KEEP.items():
        if name.startswith(k.replace(".png", "")):
            for x0, y0, x1, y1 in bs: white[y0:y1, x0:x1] = 0
    n, lab, st, _ = cv2.connectedComponentsWithStats(white, connectivity=4)
    ok = np.zeros(n, bool); ok[1:] = st[1:, 4] >= 9
    seed = (ok[lab] & (white > 0)) | (a < 20)
    if ground: seed |= a < 200
    if glow or ground: light = (mn >= (158 if ground else 196)) & (mx - mn <= (46 if ground else 78))
    else: light = (mn >= 176) & (mx - mn <= 40)
    if glow and not ground: light &= (im[..., 2] >= im[..., 0])                          # quầng đèn: ấm hoặc trắng
    for k, bs in KEEP.items():
        if name.startswith(k.replace(".png", "")):
            for x0, y0, x1, y1 in bs: light[y0:y1, x0:x1] = False
    grow, ker = seed.astype(np.uint8), np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]], np.uint8)
    for _ in range(400 if glow or ground else 3):
        g2 = grow | (cv2.dilate(grow, ker) & light.astype(np.uint8))
        if (g2 == grow).all(): break
        grow = g2
    reg = (grow > 0) & (a >= 20)
    if ground: reg &= (a >= 200) | (mn > 120)
    k = 1 - mn.astype(np.float32) / 255
    k = np.clip((k - 0.012) / 0.988, 0, 1)
    kk = np.maximum(k, 1e-3)[..., None]
    col = np.clip((f[..., :3] - 255 * (1 - kk)) / kk, 0, 255)
    out = f.copy()
    out[..., :3] = np.where(reg[..., None], col, f[..., :3]); out[..., 3] = np.where(reg, f[..., 3] * k, f[..., 3])
    # mép kề chỗ vừa khoét (điểm xám pha trắng): cùng phép trên nhưng chỉ một điểm ảnh
    e = (cv2.dilate((reg | (a < 20)).astype(np.uint8), ker) > 0) & ~reg & (a >= 200) & (mn >= 110) & (mx - mn <= 34)
    out[..., 3] = np.where(e, f[..., 3] * np.clip(k * 1.5, 0, 1), out[..., 3]); out[..., :3] = np.where(e[..., None], col, out[..., :3])
    return np.clip(out, 0, 255).astype(np.uint8), int(reg.sum())


def save(p, im):
    cv2.imwrite(p, im, [cv2.IMWRITE_PNG_COMPRESSION, 9])


def extra():
    """hai vết trên đất: ô lò cò bỏ nền trắng trong ô (giữ nét phấn), nắp cống bỏ mảng bê tông loang quanh nắp"""
    p = A + "street2d/decal_hopscotch.png"; im = cv2.imread(p, -1); m = (im[..., :3].min(-1) >= 240) & (im[..., 3] > 0)
    im[..., 3] = np.where(cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0, 0, im[..., 3]); save(p, im)
    p = A + "street2d/decal_manhole.png"; im = cv2.imread(p, -1); h, w = im.shape[:2]; yy, xx = np.mgrid[0:h, 0:w]
    r = np.sqrt(((xx - MAN[0]) / MAN[2]) ** 2 + ((yy - MAN[1]) / MAN[3]) ** 2)
    im[..., 3] = (im[..., 3] * np.clip((1 - r) * 90 + 0.5, 0, 1)).astype(np.uint8); save(p, im)


MAN = (247, 172, 212, 136)


def main():
    extra()
    done = {}
    fs = sorted(glob.glob(A + "street2d/*.png") + glob.glob(A + "world/props/*.png") + glob.glob(A + "decor/*.png") + glob.glob(A + "vehicles/*.png")
                + glob.glob(A + "sync/*.png") + glob.glob(A + "walk/*_poses.png") + [A + "walk/" + x + ".png" for x in ("dulich", "mai", "worker", "worker_b")])
    names = "bm_ cart0 cart1 cart2 kiosk_ lanterns lilac roaster scaff_ shop_ sign_ stall_ stage".split()
    for p in fs:
        b = os.path.basename(p); d = p.split("/")[2]
        if b in SKIP or b.startswith(("bk_", "fr_", "sh_", "fx_", "sc_")) or "_w0" in b or "_w1" in b or "_o0" in b or "_o1" in b: continue
        if d == "sync" and not b.startswith(tuple(names)): continue
        im = cv2.imread(p, cv2.IMREAD_UNCHANGED)
        if im is None or im.ndim < 3 or im.shape[2] < 4 or im.shape[0] < 8: continue
        new, n = clean(im, b, b.startswith(GLOW), d == "decor")
        if d == "street2d": done[b] = (im[..., 3], new[..., 3])
        if n >= 9 and (new != im).any(): save(p, new); print(p, n)
    for p in sorted(glob.glob(A + "street2d/bk_*.png") + glob.glob(A + "street2d/fr_*.png")):      # nhà lớp sau: lấy đúng đường cắt của nhà gốc
        b = os.path.basename(p)[3:]
        if b not in done: print("không có gốc:", p); continue
        o, a = done[b]; im = cv2.imread(p, cv2.IMREAD_UNCHANGED)
        if im.shape[:2] != o.shape: print("lệch cỡ", p); continue
        im[..., 3] = (im[..., 3].astype(np.float32) * np.where(o > 0, a.astype(np.float32) / np.maximum(o, 1), 1)).astype(np.uint8); save(p, im)


if __name__ == "__main__":
    main()
