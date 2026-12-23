"""0.101.95: tách 5 bảng ảnh Gemini còn lại (tools/art/chibi_sync_src) thành từng món, ghi vào public/art/sync/.
  banhmi.png    → bm_board, bm_tray, bm_sign, bm_plank, bm_bin, bm_loaf0 (nguyên), bm_loaf1 (xẻ), bm_loaf2 (đủ nhân), bm_knife, bm_brush, bm_oven
  cart.png      → cart0 (gỗ vàng), cart1 (xanh bạc hà), cart2 (đỏ gạch)
  banner.png    → ban_chill, ban_fair, ban_law, ban_plan, ban_office, ban_season, ban_mentor, ban_story
  street.png    → sign_s, sign_m, sign_l, stall_red, stall_teal, lanterns, bm_stand, lilac0..2
  furniture.png → lamp1, lamp2, tl_red, tl_yellow, tl_green, ped_red, ped_green, notice, joy_base, coba_btn
Chạy: python3 tools/art/chibi_sync_pack2.py"""
import os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from chibi_sync_pack import parts, save  # noqa: E402


def clear_holes(im, thr=246, minsize=120):
    """Lỗ trắng kín (khoảng trống giữa khung / mái / quầy) còn lại sau khi tách nền → trong suốt."""
    from scipy import ndimage as ndi
    a = np.array(im.convert("RGBA"))
    white = (a[..., :3].min(2) >= thr) & (a[..., 3] > 0)
    lab, n = ndi.label(white)
    if n:
        sizes = ndi.sum(white, lab, range(1, n + 1))
        big = np.isin(lab, [i + 1 for i, z in enumerate(sizes) if z >= minsize])
        a[..., 3] = np.where(big, 0, a[..., 3])
    return Image.fromarray(a, "RGBA")


def ordered(name, names, dil=10, minpix=800, rows=None):
    ps = parts(name, dil=dil, minpix=minpix)
    assert len(ps) == len(names), (name, len(ps), len(names))
    # xếp theo hàng (rows = các mốc y chia hàng) rồi theo x
    cuts = rows or []
    def key(p):
        (x, y), im = p
        r = sum(1 for c in cuts if y + im.size[1] / 2 > c)
        return (r, x)
    ps = sorted(ps, key=key)
    return {n: (im if n.startswith(("ban_", "bm_loaf", "bm_board")) else clear_holes(im)) for n, (_, im) in zip(names, ps)}


def main():
    b = ordered("banhmi.png", ["bm_board", "bm_tray", "bm_sign", "bm_bin", "bm_loaf0", "bm_loaf1", "bm_loaf2", "bm_knife", "bm_brush", "bm_oven"], rows=[330, 560])
    for k, v in b.items(): save(v, k)
    # tấm gỗ không có xích (dòng gợi ý "Tiếp theo")
    s = np.asarray(b["bm_sign"])[..., 3] > 40
    w = s.sum(1); rows = np.where(w > 0.6 * w.max())[0]
    save(b["bm_sign"].crop((0, int(rows[0]), b["bm_sign"].size[0], int(rows[-1]) + 1)), "bm_plank")
    for k, v in ordered("cart.png", ["cart0", "cart1", "cart2"]).items(): save(v, k)
    # 8 banner (2 cột x 4 hàng)
    for k, v in ordered("banner.png", ["ban_chill", "ban_office", "ban_fair", "ban_season", "ban_law", "ban_mentor", "ban_plan", "ban_story"], dil=6, minpix=20000, rows=[230, 440, 650]).items():
        save(v, k)
    st = ordered("street.png", ["sign_s", "sign_m", "sign_l", "stall_red", "stall_teal", "lanterns", "bm_stand", "lilac0", "lilac1", "lilac2"], rows=[250, 520])
    # hàng cuối: bánh mì, cây con, bụi vừa, cây lớn (theo x) — xếp lại theo toạ độ
    for k, v in st.items(): save(v, k)
    # tấm gỗ không có tay treo và xích (bảng hiệu thương hiệu đặt trên mái quầy): sign_sb / sign_mb / sign_lb
    for k in ("sign_s", "sign_m", "sign_l"):
        a = np.asarray(st[k])[..., 3] > 40
        w = a.sum(1); ok = w > 0.6 * w.max()
        runs, i = [], 0
        while i < len(ok):   # đoạn hàng liền nhau dài nhất = tấm gỗ (tay treo chỉ là vài hàng mỏng)
            if ok[i]:
                j = i
                while j < len(ok) and ok[j]: j += 1
                runs.append((j - i, i, j)); i = j
            else: i += 1
        _, y0, y1 = max(runs)
        c = np.array(st[k].crop((0, y0, st[k].size[0], y1)))
        from scipy import ndimage as ndi
        lab, n = ndi.label(c[..., 3] > 0)
        if n > 1:   # bỏ mảnh tay treo còn sót ở mép
            big = 1 + int(np.argmax(ndi.sum(c[..., 3] > 0, lab, range(1, n + 1))))
            c[..., 3] = np.where(lab == big, c[..., 3], 0)
        save(Image.fromarray(c, "RGBA"), k + "b")
    for k, v in ordered("furniture.png", ["lamp1", "lamp2", "tl_red", "tl_yellow", "tl_green", "ped_red", "ped_green", "notice", "joy_base", "coba_btn"], rows=[540]).items(): save(v, k)


if __name__ == "__main__":
    main()
