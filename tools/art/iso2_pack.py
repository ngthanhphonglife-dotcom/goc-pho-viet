#!/usr/bin/env python3
"""Phase 89: cắt các bảng quán trong nhà (nền trắng) thành sprite PNG trong suốt.

Mỗi bảng ở tools/art/iso2_src/<tên>.png; thứ tự các món sau khi sắp theo hàng-cột
được đặt tên trong NAMES. Chạy: python3 tools/art/iso2_pack.py [--preview]
Kết quả: public/art/iso2/<tên>.png (+ iso2.json: kích thước từng sprite) và
tools/art/iso2_src/_preview_<bảng>.png (ảnh đánh số để kiểm tra).
"""
import json, os, sys
import numpy as np
import cv2
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, "tools/art/iso2_src")
OUT = os.path.join(ROOT, "tools/art/iso2_sprites")   # nguyên bản, không đóng vào game; iso2_to_iso.py chọn món dùng

NAMES = {
    "floors": ["floor_flower", "floor_wood", "floor_check", "floor_hex"],
    "walls": ["wallL_plain", "wallL_shutter", "wallL_arch", "wallL_door",
              "wallR_plain", "wallR_shutter", "wallR_arch", "wallR_door",
              "wall_shopfront", "wall_corner", "wall_pass"],
    "counters": ["ctr_mid", "ctr_endL", "ctr_endR", "ctr_corner",
                 "ctr_sink", "ctr_phin", "ctr_pastry", "ctr_cash",
                 "fridge", "backshelf", "stove", "roaster"],
    "seating": ["table2_a", "table2_b", "tableround_a", "tableround_b", "table4_a", "table4_b",
                "coffeetable_a", "coffeetable_b", "stoolred_a", "stoolred_b", "stoolblue_a", "stoolblue_b",
                "rattan_a", "rattan_b", "chair_a", "chair_b", "barstool_a", "barstool_b",
                "booth_a", "booth_b", "bench_a", "bench_b", "swing_a", "swing_b"],
    "decor": ["plant_big", "plant_palm", "plant_flower", "succulents", "lantern", "stringlights",
              "pendant", "pendant3", "wallshelf", "frame_s", "frame_m", "frame_l",
              "chalk_wall", "chalk_stand", "clock", "fan", "rug_round", "rug_long",
              "stage", "bookshelf", "coatrack", "umbrellas", "bin", "ceilingfan", "flag", "neon_open"],
    "terrace": ["fence_long", "fence_short", "fence_fern", "pergola", "terrace_tile", "doorstep", "awning", "terrace_table",
                "parasol", "bicycle", "motorbike", "tree_blossom", "sidewalk"],
}
# mỗi bảng: (số hàng ước lượng để sắp xếp hàng-cột)
GAP = 25   # khoảng dilate để gộp các phần rời của cùng một món


def components(rgb):
    h, w = rgb.shape[:2]
    fg = (255 - rgb.min(axis=2)) > 24
    fg = ndi.binary_opening(fg, iterations=1)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (GAP, GAP))
    merged = cv2.dilate(fg.astype(np.uint8), k) > 0
    lab, n = ndi.label(merged)
    objs = []
    for i in range(1, n + 1):
        m = lab == i
        if (m & fg).sum() < 1500:
            continue
        ys, xs = np.where(m)
        objs.append(dict(mask=m, x0=xs.min(), x1=xs.max(), y0=ys.min(), y1=ys.max(), cy=(ys.min() + ys.max()) / 2, cx=(xs.min() + xs.max()) / 2))
    return objs


def order(objs):
    objs = sorted(objs, key=lambda o: o["cy"])
    rows, cur = [], []
    for o in objs:
        if cur and abs(o["cy"] - np.mean([c["cy"] for c in cur])) > 170:
            rows.append(cur); cur = []
        cur.append(o)
    if cur:
        rows.append(cur)
    res = []
    for r in rows:
        res += sorted(r, key=lambda o: o["cx"])
    return res


HOLEY = ('stool', 'barstool', 'rattan')


def cut(rgb, o, name=''):
    pad = 8
    h, w = rgb.shape[:2]
    x0, y0, x1, y1 = max(0, o["x0"] - pad), max(0, o["y0"] - pad), min(w, o["x1"] + pad + 1), min(h, o["y1"] + pad + 1)
    crop = rgb[y0:y1, x0:x1].copy()
    region = o["mask"][y0:y1, x0:x1]
    near_white = (crop.min(axis=2) > 226) | (~region)
    lab, n = ndi.label(near_white)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(border))
    # lỗ kín giữa chân ghế/đồ vật: nền trắng tinh còn sót bên trong
    thr = 205 if name.startswith(HOLEY) else 243
    pure = (crop.min(axis=2) > thr) & region
    lab2, n2 = ndi.label(pure & ~bg)
    for i in range(1, n2 + 1):
        m = lab2 == i
        if m.sum() > (25 if name.startswith(HOLEY) else 120):
            bg |= m
    # viền trắng còn sót quanh nền đã bỏ (cả lỗ kín): xoá điểm gần trắng sát nền
    ring = cv2.dilate(bg.astype(np.uint8), np.ones((3, 3), np.uint8), iterations=2) > 0
    bg |= ring & (crop.min(axis=2) > (195 if name.startswith(HOLEY) else 222))
    alpha = (~bg).astype(np.float32)
    # bo mep: xoi 1 px roi lam mem
    alpha = cv2.erode(alpha, np.ones((2, 2), np.uint8))
    alpha = cv2.GaussianBlur(alpha, (0, 0), 0.8)
    rgba = np.dstack([crop, (np.clip(alpha, 0, 1) * 255).astype(np.uint8)])
    im = Image.fromarray(rgba, "RGBA")
    bbox = im.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
    return im.crop(bbox) if bbox else im


def main():
    os.makedirs(OUT, exist_ok=True)
    meta = {}
    ok = True
    for sheet, names in NAMES.items():
        p = os.path.join(SRC, sheet + ".png")
        rgb = np.array(Image.open(p).convert("RGB"))
        objs = order(components(rgb))
        print(sheet, "tìm thấy", len(objs), "món, cần", len(names))
        pv = Image.fromarray(rgb).copy()
        d = ImageDraw.Draw(pv)
        for i, o in enumerate(objs):
            d.rectangle([o["x0"], o["y0"], o["x1"], o["y1"]], outline=(255, 0, 0), width=3)
            d.text((o["x0"] + 6, o["y0"] + 6), str(i), fill=(255, 0, 0))
        pv.convert("RGB").resize((pv.width // 2, pv.height // 2)).save(os.path.join(SRC, f"_preview_{sheet}.png"))
        if len(objs) != len(names):
            ok = False
            continue
        for nm, o in zip(names, objs):
            im = cut(rgb, o, nm)
            im.save(os.path.join(OUT, nm + ".png"), optimize=True)
            meta[nm] = {"w": im.width, "h": im.height}
    json.dump(meta, open(os.path.join(OUT, "iso2.json"), "w"), indent=1)
    print("OK" if ok else "SỐ MÓN KHÔNG KHỚP (xem ảnh _preview_*)")


if __name__ == "__main__":
    main()
