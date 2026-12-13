#!/usr/bin/env python3
"""
Phase 86: cắt ảnh AI (Gemini) cho phố 2D nhìn ngang.
  nguồn:  tools/art/street2d_src/A_buildings.png (12 nhà), C_ground.png (vỉa hè, đường, vạch qua đường)
  ra:     public/art/street2d/*.png|jpg + street2d.json (danh sách mảnh ghép + vị trí trong phố)
world.py đọc street2d.json để đưa vào layers.json (lớp "main", mục "sprites") và vẽ vào ảnh xem trước.
Chạy: python3 tools/art/street2d_pack.py
"""
import json
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "street2d_src")
OUT = os.path.join(HERE, "..", "..", "public", "art", "street2d")
FONT = os.path.join(HERE, "..", "..", "tools", "art", "street2d_src", "font.ttf")

BASE_Y = 1290          # mặt đất của dãy nhà (khớp hotspot cũ)
S = 1.2                # tỉ lệ ảnh nhà → phố (cửa nhà ~ gần bằng người)

# (id, hàng, x0, x1, y_đáy_trong_ảnh)  — khung cắt trong ảnh A (đáy = đường kẻ chân nhà)
BUILD = {
    "h1": (87, 613, 150, 530, 575),    # nhà xanh bạc hà ngói đỏ, cửa cuốn
    "h2": (87, 613, 680, 1075, 575),   # nhà vàng, mái bạt sọc đỏ, cửa kính  → Ngân hàng
    "h3": (87, 613, 1260, 1650, 575),  # nhà hồng, cổng sắt xanh
    "h4": (87, 613, 1815, 2185, 575),  # nhà xanh dương, cửa cuốn
    "h5": (689, 1201, 140, 530, 1115),  # nhà tím, sân thượng            → Đội QLTT
    "h6": (689, 1201, 705, 1095, 1115),  # nhà hồng "CHO THUÊ"
    "h7": (689, 1201, 1190, 1600, 1115),  # tiệm sửa xe (lốp xe)           → Chú Tư
    "h8": (689, 1201, 1740, 2230, 1115),  # tạp hoá                        → Cô Ba
    "ubnd": (1256, 1685, 40, 570, 1662),
    "yte": (1256, 1685, 665, 1075, 1662),
    "congan": (1256, 1685, 1200, 1620, 1662),
    "cho": (1256, 1685, 1690, 2275, 1662),
}

# biển hiệu: (id, x0, y0, x1, y1 trong ảnh A, chữ, màu chữ)
SIGNS = [
    ("h7", 1363, 918, 1535, 972, "SỬA XE CHÚ TƯ", "#7A2E1B"),
    ("h8", 1913, 907, 2085, 962, "TẠP HOÁ CÔ BA", "#FFF3D6"),
    ("h2", 770, 342, 918, 385, "NGÂN HÀNG HIÊN NHÀ", "#FFF3D6"),
    ("ubnd", 248, 1492, 422, 1528, "UBND PHƯỜNG HIÊN NHÀ", "#FFE9A8"),
    ("congan", 1288, 1482, 1422, 1510, "CÔNG AN PHƯỜNG", "#FFF3D6"),
    ("cho", 1917, 1440, 2078, 1486, "CHỢ HIÊN NHÀ", "#FFE9A8"),
]


def font(sz):
    return ImageFont.truetype(FONT, sz)


def fit_text(d, box, text, fill):
    x0, y0, x1, y1 = box
    w, h = x1 - x0 - 10, y1 - y0 - 8
    sz = int(h)
    while sz > 6:
        f = font(sz)
        l, t, r, b = d.textbbox((0, 0), text, font=f)
        if r - l <= w and b - t <= h:
            break
        sz -= 1
    f = font(sz)
    l, t, r, b = d.textbbox((0, 0), text, font=f)
    d.text(((x0 + x1) / 2 - (r - l) / 2 - l, (y0 + y1) / 2 - (b - t) / 2 - t), text, font=f, fill=fill)


def remove_bg(im):
    """Xoá nền trắng: chỉ phần trắng nối với mép ảnh; trắng bên trong nhà (khung cửa, dấu cộng) giữ lại."""
    a = np.array(im.convert("RGB")).astype(int)
    near = a.min(axis=2) >= 236
    lab, n = ndimage.label(near)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    alpha = (~bg).astype(np.uint8) * 255
    alpha = ndimage.binary_erosion(alpha > 0, iterations=1).astype(np.uint8) * 255
    al = Image.fromarray(alpha).filter(ImageFilter.GaussianBlur(0.8))
    out = im.convert("RGBA")
    out.putalpha(al)
    return out


def bulletin_board():
    """Bảng tin khu phố (hotspot 'board'): khung gỗ, giấy ghim, nét nâu như ảnh AI."""
    W, H = 170, 240
    sc = 3
    im = Image.new("RGBA", (W * sc, H * sc), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    o = "#4B2E2E"
    d.rounded_rectangle((14 * sc, 6 * sc, 156 * sc, 176 * sc), 10 * sc, fill="#C98E55", outline=o, width=4)
    d.rounded_rectangle((26 * sc, 18 * sc, 144 * sc, 164 * sc), 6 * sc, fill="#E7C98F", outline=o, width=3)
    d.rectangle((70 * sc, 176 * sc, 100 * sc, 236 * sc), fill="#9A6234", outline=o, width=4)
    notes = [(34, 28, 68, 74, "#FFF3D6"), (76, 30, 136, 62, "#FFD0C8"), (76, 68, 120, 112, "#CFE7EE"),
             (34, 84, 66, 132, "#F6E27A"), (74, 120, 136, 156, "#FFFFFF"), (34, 140, 62, 158, "#D8EBC4")]
    for (a, b, c, e, col) in notes:
        d.rectangle((a * sc, b * sc, c * sc, e * sc), fill=col, outline=o, width=3)
        for k in range(3):
            yy = b + 12 + k * 11
            if yy < e - 4:
                d.line((a * sc + 8, yy * sc, c * sc - 8, yy * sc), fill="#9A8F80", width=3)
        d.ellipse((((a + c) / 2 - 2) * sc, (b + 2) * sc, ((a + c) / 2 + 2) * sc, (b + 6) * sc), fill="#D93A30")
    return im.resize((W, H), Image.LANCZOS)


def main():
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT):
        os.remove(os.path.join(OUT, f))
    A = Image.open(os.path.join(SRC, "A_buildings.png")).convert("RGB")
    d = ImageDraw.Draw(A)
    for (bid, x0, y0, x1, y1, text, col) in SIGNS:
        fit_text(d, (x0, y0, x1, y1), text, col)
    # biển Đội quản lý thị trường: nhà tím (h5) chưa có biển
    bx0, by0, bx1, by1 = 205, 930, 440, 975
    d.rounded_rectangle((bx0, by0 + 0, bx1, by1), 8, fill="#2F6B4B", outline="#4B2E2E", width=3)
    fit_text(d, (bx0 + 4, by0 + 1, bx1 - 4, by1 - 1), "ĐỘI QUẢN LÝ THỊ TRƯỜNG", "#FFF3D6")
    meta = {"build": {}, "ground": {}}
    for bid, (ya, yb, x0, x1, yb_ground) in BUILD.items():
        top = {87: 70, 689: 640, 1256: 1160}[ya]
        base = {87: 573, 689: 1112, 1256: 1663}[ya]
        crop = A.crop((x0, top, x1, base + 40))
        im = remove_bg(crop)
        bb = im.split()[3].getbbox()
        im = im.crop(bb)
        w, h = im.size
        # chân nhà (đường kẻ mặt đất) cách đỉnh ảnh `base` px → khi đặt vào phố, đường này nằm đúng mặt đất
        off = base - (top + bb[1])
        im.save(os.path.join(OUT, bid + ".png"), optimize=True)
        meta["build"][bid] = {"w": w, "h": h, "base": off}
        print(bid, w, h, off)
    # bảng tin
    bb = bulletin_board()
    bb.save(os.path.join(OUT, "board.png"), optimize=True)
    meta["build"]["board"] = {"w": bb.width, "h": bb.height}
    # mặt đất
    C = Image.open(os.path.join(SRC, "C_ground.png")).convert("RGB")
    side = C.crop((56, 118, 2664, 486))
    road = C.crop((56, 583, 2664, 949))
    cross = C.crop((52, 1050, 2668, 1420))
    side.save(os.path.join(OUT, "sidewalk.jpg"), quality=90, optimize=True)
    # phần gạch (không bó vỉa) để kéo dài vỉa hè bên gần camera
    brick = side.crop((0, 24, side.width, 318))
    brick.save(os.path.join(OUT, "brick.jpg"), quality=90, optimize=True)
    meta["ground"]["brick"] = {"w": brick.width, "h": brick.height}
    road.save(os.path.join(OUT, "road.jpg"), quality=90, optimize=True)
    meta["ground"]["sidewalk"] = {"w": side.width, "h": side.height}
    meta["ground"]["road"] = {"w": road.width, "h": road.height}
    # vạch qua đường: lấy phần sáng (vạch trắng) của dải 3, bỏ nền nhựa
    z = np.array(cross).astype(int)
    lum = z.min(axis=2)
    mask = lum > 185
    mask = ndimage.binary_closing(mask, iterations=3)
    mask = ndimage.binary_fill_holes(mask)
    lab, n = ndimage.label(mask)
    sizes = ndimage.sum(mask, lab, range(1, n + 1))
    keep = [i + 1 for i, s in enumerate(sizes) if s > 6000]
    mask = np.isin(lab, keep)
    mask = ndimage.binary_dilation(mask, iterations=2)
    ys, xs = np.where(mask)
    x0, x1, y0, y1 = xs.min() - 4, xs.max() + 4, ys.min() - 4, ys.max() + 4
    zim = cross.convert("RGBA")
    al = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.0))
    zim.putalpha(al)
    zim = zim.crop((x0, y0, x1, y1))
    zim.save(os.path.join(OUT, "zebra.png"), optimize=True)
    meta["ground"]["zebra"] = {"w": zim.width, "h": zim.height}
    print("zebra", zim.size, len(keep), "vạch")
    meta["layout"] = layout(meta)
    with open(os.path.join(OUT, "street2d.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=1)


def layout(meta):
    """Vị trí từng mảnh trong phố (toạ độ thế giới, đơn vị như layers.json). Thứ tự = thứ tự vẽ."""
    out = []
    ww = 8820
    # mặt đất: ghép gương → mép nối liền
    sw, sh = meta["ground"]["sidewalk"]["w"], meta["ground"]["sidewalk"]["h"]
    side_h, road_h = 530, 540
    tw = int(sw * side_h / sh)
    x, k = 0, 0
    while x < ww:
        out.append({"file": "sidewalk.jpg", "x": x, "y": 1270, "w": tw, "h": side_h, "flip": bool(k % 2)})
        x += tw
        k += 1
    rw, rh = meta["ground"]["road"]["w"], meta["ground"]["road"]["h"]
    tw = int(rw * road_h / rh)
    x, k = 0, 0
    while x < ww:
        out.append({"file": "road.jpg", "x": x, "y": 1800, "w": tw, "h": road_h, "flip": bool(k % 2)})
        x += tw
        k += 1
    out.append({"file": "zebra.png", "x": 1640, "y": 1830, "w": 430, "h": 470})

    def put(bid, x0=None, cx=None, flip=False, scale=S):
        m = meta["build"][bid]
        w, h = round(m["w"] * scale), round(m["h"] * scale)
        left = x0 if x0 is not None else round(cx - w / 2)
        out.append({"file": bid + ".png", "x": left, "y": round(BASE_Y - m["base"] * scale), "w": w, "h": h, "flip": flip, "id": bid})
        return left + w

    # trái → phải
    e = put("h1", x0=-10)
    e = put("h3", x0=e - 20)
    e = put("h4", x0=e - 20, flip=True)
    e = put("h3", x0=e - 20, flip=True)
    e = put("h7", cx=1685)
    e = put("h8", cx=2110)
    e = put("h2", cx=2570)
    e = put("h6", cx=2990)
    e = put("ubnd", cx=3565)
    e = put("yte", x0=e - 6)
    e = put("congan", x0=e - 6)
    e = put("cho", x0=e - 10)
    e = put("h5", x0=e - 20)
    b = meta["build"]["board"]
    out.append({"file": "board.png", "x": 550, "y": 1180 - b["h"], "w": b["w"], "h": b["h"], "id": "board"})
    return out


if __name__ == "__main__":
    main()
