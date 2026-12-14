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
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "street2d_src")
OUT = os.path.join(HERE, "..", "..", "public", "art", "street2d")
FONT = os.path.join(HERE, "..", "..", "tools", "art", "street2d_src", "font.ttf")

BASE_Y = 1290          # mặt đất của dãy nhà (khớp hotspot cũ)
S2 = 1.15               # nhà bảng A2 vẽ lớn hơn bảng A nên thu nhỏ cho cùng bề ngang
S = 1.45                # tỉ lệ ảnh nhà → phố (cửa nhà ~ gần bằng người)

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

# bảng A2: id → (cột, hàng) trong lưới 3×2
BUILD2 = {"h9": (0, 0), "h10": (1, 0), "h11": (2, 0), "h12": (0, 1), "h13": (1, 1), "h14": (2, 1)}

# bảng A3: tạp hoá (thay h8 Cô Ba) và ngân hàng có ATM (thay h2); còn lại để dành
BUILD3 = {"site": (0, 0), "villa": (1, 0), "conv": (2, 0), "h8": (0, 1), "church": (1, 1), "h2": (2, 1)}

# bảng A4: trạm y tế (hiệu thuốc chữ thập xanh) và UBND (nhà kiểu Pháp có đồng hồ, cổng sắt); 4 nhà còn lại để dành
BUILD4 = {"yte": (2, 0), "ubnd": (2, 1)}

# biển hiệu: (id, x0, y0, x1, y1 trong ảnh A, chữ, màu chữ)
SIGNS = [
    ("h7", 1363, 918, 1535, 972, "SỬA XE CHÚ TƯ", "#7A2E1B"),
    ("h8", 1913, 907, 2085, 962, "TẠP HOÁ CÔ BA", "#FFF3D6"),
    ("h2", 820, 364, 964, 402, "NGÂN HÀNG HIÊN NHÀ", "#FFF3D6"),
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
    """Xoá nền trắng: chỉ phần trắng nối với mép ảnh; trắng bên trong nhà (khung cửa, dấu cộng) giữ lại. Viền được tách sạch (matting)."""
    from matting import matte
    rgb = np.array(im.convert("RGB"))
    near = rgb.astype(int).min(axis=2) >= 236
    lab, n = ndimage.label(near)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    fg = ~bg
    return Image.fromarray(matte(rgb, fg), "RGBA")


def trim_sides(im, margin=26):
    """Cắt dây điện / cục sứ trắng thò ra hai bên (thuộc nhà bên cạnh trong bảng gốc): giữ trong thân nhà + `margin` px."""
    a = np.array(im)
    h = a.shape[0]
    al = a[..., 3] > 128
    rows = range(int(h * 0.55), int(h * 0.95))
    lo, hi = [], []
    for y in rows:
        xs = np.where(al[y])[0]
        if len(xs):
            lo.append(xs.min()); hi.append(xs.max())
    L, R = int(np.median(lo)), int(np.median(hi))
    for y in range(int(h * 0.30), int(h * 0.97)):
        a[y, : max(0, L - margin), 3] = 0
        a[y, R + margin + 1:, 3] = 0
    return Image.fromarray(a, "RGBA")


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
        im = trim_sides(remove_bg(crop))
        bb = im.split()[3].getbbox()
        im = im.crop(bb)
        w, h = im.size
        # chân nhà (đường kẻ mặt đất) cách đỉnh ảnh `base` px → khi đặt vào phố, đường này nằm đúng mặt đất
        off = base - (top + bb[1])
        im.save(os.path.join(OUT, bid + ".png"), optimize=True)
        meta["build"][bid] = {"w": w, "h": h, "base": off}
        print(bid, w, h, off)
    # bảng A2 (6 nhà ống thêm) và A3 (công trình, biệt thự, cửa hàng tiện lợi, tạp hoá, nhà thờ, ngân hàng có ATM): lưới 3×2, tự dò khung
    def cut_sheet(fname, ids, signs=()):
        S2img = Image.open(os.path.join(SRC, fname)).convert("RGB")
        dd = ImageDraw.Draw(S2img)
        for (box, text, col, bgc) in signs:
            if bgc:
                dd.rounded_rectangle(box, 8, fill=bgc, outline="#4B2E2E", width=3)
            fit_text(dd, box, text, col)
        sw_, sh_ = S2img.size
        for bid, (col, row) in ids.items():
            cx0, cy0, cx1, cy1 = col * sw_ // 3, row * sh_ // 2, (col + 1) * sw_ // 3, (row + 1) * sh_ // 2
            cell = np.array(S2img.crop((cx0, cy0, cx1, cy1)))
            near = cell.astype(int).min(axis=2) >= 236
            lab, nn = ndimage.label(near)
            edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
            fgm = ndimage.binary_opening(~np.isin(lab, list(edge)), iterations=2)
            ys, xs = np.where(fgm)
            bx0, bx1, by0, by1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
            crop = S2img.crop((cx0 + bx0 - 8, cy0 + by0 - 8, cx0 + bx1 + 8, cy0 + by1 + 8))
            im = trim_sides(remove_bg(crop))
            bb = im.split()[3].getbbox()
            im = im.crop(bb)
            off = (crop.height - 8) - bb[1]            # đường kẻ mặt đất = đáy khung dò được
            im.save(os.path.join(OUT, bid + ".png"), optimize=True)
            meta["build"][bid] = {"w": im.width, "h": im.height, "base": off}
            print(bid, im.width, im.height, off)

    cut_sheet("A2_buildings.png", BUILD2)
    cut_sheet("A4_buildings.png", BUILD4, [
        ((1782, 482, 2034, 538), "TRẠM Y TẾ", "#1F7A5A", None),
        ((1764, 1342, 2058, 1400), "UBND PHƯỜNG HIÊN NHÀ", "#FFF3D6", None),
    ])
    cut_sheet("A3_buildings.png", BUILD3, [
        ((299, 1308, 531, 1376), "TẠP HOÁ CÔ BA", "#FFF3D6", None),
        ((1832, 1322, 2170, 1388), "NGÂN HÀNG HIÊN NHÀ", "#FFFFFF", None),
    ])
    # bảng tin
    bb = bulletin_board()
    bb.save(os.path.join(OUT, "board.png"), optimize=True)
    meta["build"]["board"] = {"w": bb.width, "h": bb.height}
    # mặt đất
    C = Image.open(os.path.join(SRC, "C_ground.png")).convert("RGB")
    side = C.crop((56, 118, 2664, 486))
    road = C.crop((56, 583, 2664, 949))
    cross = C.crop((52, 1050, 2668, 1420))
    # Phase 86 đợt 2b: nền thu nhỏ cho đúng cỡ nhà / người: gạch ~ 95×43 đơn vị (người cao 314), nhựa mịn hơn, vạch kẻ ngắn hơn
    KS = 0.46                                   # tỉ lệ gạch so với ảnh gốc
    brick = side.crop((0, 24, side.width, 318))
    bw, bh = round(brick.width * KS), round(brick.height * KS)
    kerb = side.crop((0, 318, side.width, side.height)).resize((bw, round((side.height - 318) * KS)), Image.LANCZOS)
    brick_s = brick.resize((bw, bh), Image.LANCZOS)
    SIDE_H, ROAD_H = 530, 540
    tile = Image.new("RGB", (bw, SIDE_H))
    y, k = 0, 0
    while y < SIDE_H - kerb.height:
        row = brick_s if k % 2 == 0 else brick_s.transpose(Image.FLIP_TOP_BOTTOM)
        tile.paste(row, (0, y)); y += bh; k += 1
    tile.paste(kerb, (0, SIDE_H - kerb.height))
    tile.save(os.path.join(OUT, "sidewalk.jpg"), quality=90, optimize=True)
    brick_s.save(os.path.join(OUT, "brick.jpg"), quality=90, optimize=True)
    meta["ground"]["brick"] = {"w": bw, "h": bh}
    meta["ground"]["sidewalk"] = {"w": bw, "h": SIDE_H}
    # đường nhựa: lấy nửa trên (không có vạch kẻ), thu nhỏ, lật gương dọc cho đủ bề dày; vạch kẻ đứt vẽ lại nhỏ hơn, đối xứng qua mối nối
    RS = 0.7
    asph = road.crop((0, 10, road.width, 178))
    aw, ah = round(asph.width * RS), round(asph.height * RS)
    asph = asph.resize((aw, ah), Image.LANCZOS)
    rtile = Image.new("RGB", (aw, ROAD_H))
    y, k = 0, 0
    while y < ROAD_H:
        rtile.paste(asph if k % 2 == 0 else asph.transpose(Image.FLIP_TOP_BOTTOM), (0, y)); y += ah; k += 1
    # vạch kẻ: một nét lấy từ ảnh AI (phần trắng), thu nhỏ rồi đặt đều
    dash_src = C.crop((196, 776, 335, 820))
    dz = np.array(dash_src).astype(int).min(axis=2) > 175
    dz = ndimage.binary_dilation(ndimage.binary_closing(dz, iterations=2), iterations=2)
    dys, dxs = np.where(dz)
    dash = dash_src.convert("RGBA")
    dash.putalpha(Image.fromarray((dz * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8)))
    dash = dash.crop((dxs.min(), dys.min(), dxs.max() + 1, dys.max() + 1))
    DS = 1.1
    dash = dash.resize((round(dash.width * DS), round(dash.height * DS)), Image.LANCZOS)
    n = max(1, round(aw / 400))
    per = aw / n
    for i in range(n):
        cx = round((i + 0.5) * per)
        rtile.paste(dash, (cx - dash.width // 2, ROAD_H // 2 - dash.height // 2), dash)
    d2 = ImageDraw.Draw(rtile)
    d2.line((0, 1, aw, 1), fill="#5a4440", width=3)
    d2.line((0, ROAD_H - 2, aw, ROAD_H - 2), fill="#5a4440", width=3)
    rtile.save(os.path.join(OUT, "road.jpg"), quality=90, optimize=True)
    meta["ground"]["road"] = {"w": aw, "h": ROAD_H}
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
    out.append({"file": "zebra.png", "x": 1690, "y": 1850, "w": 330, "h": 430})

    def put(bid, x0=None, cx=None, flip=False, scale=S, width=None):
        m = meta["build"][bid]
        if width:
            scale = width / m["w"]
        w, h = round(m["w"] * scale), round(m["h"] * scale)
        left = x0 if x0 is not None else round(cx - w / 2)
        out.append({"file": bid + ".png", "x": left, "y": round(BASE_Y - m["base"] * scale), "w": w, "h": h, "flip": flip, "id": bid})
        return left + w

    # trái → phải (nhà chồng nhẹ lên nhau như phố thật; ngã ba đường nhánh x≈3175–3262 phải để trống)
    e = put("h1", x0=-120, scale=1.35)
    e = put("h9", x0=e - 70, scale=S2)
    e = put("h13", x0=e - 70, scale=S2)
    e = put("h7", x0=1290, width=580)       # 0.101.1: nối tiếp nhau (chồng ≤ 60 px) để biển Ngân hàng (h2) không bị nhà bên cạnh che
    e = put("h8", x0=e - 60, width=520)
    e = put("h2", x0=e - 60, width=500)
    e = put("h6", x0=e - 20, width=3175 - (e - 20))
    e = put("ubnd", x0=3262, width=700)
    e = put("yte", x0=e - 70, width=540)
    e = put("congan", x0=e - 70, scale=1.35)
    e = put("cho", x0=e - 70, width=680)
    e = put("h5", x0=e - 70, scale=1.25)
    print("row end", e)
    b = meta["build"]["board"]
    out.append({"file": "board.png", "x": 550, "y": 1180 - b["h"], "w": b["w"], "h": b["h"], "id": "board"})
    return out


if __name__ == "__main__":
    main()
