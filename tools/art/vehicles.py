#!/usr/bin/env python3
"""Xe cộ chạy trên đường (Phase 18) — vẽ vector gốc, nhìn ngang, đầu xe hướng sang phải.
Mỗi xe vẽ với điểm giữa hai bánh trên mặt đất tại (FX, FY) rồi cắt sát. Kết quả: public/art/vehicles/<id>.svg + vehicles.json."""
import io
import json
import os

import cairosvg
from PIL import Image

from svgkit import O, circle, ellipse, line, outlined, path, poly, rect, text
from world import STEEL, motorbike

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "public", "art", "vehicles")
CW, CH, FX, FY = 1100, 520, 550, 480


def wheel(x, r=40):
    return [outlined([circle(x, FY - r, r, "#2E2B2B")], 4), circle(x, FY - r, r * 0.45, "#BDB8B0"), circle(x, FY - r, r * 0.14, STEEL)]


def rider(jacket, helmet):
    """Người lái ngồi trên xe máy (giản lược)."""
    x, y = FX - 30, FY
    return [outlined([poly([(x - 6, y - 110), (x + 44, y - 104), (x + 58, y - 62), (x + 20, y - 58)], "#3B3F4A")], 3),                       # chân
            outlined([path("M%d,%d Q%d,%d %d,%d L%d,%d L%d,%d Z" % (x - 34, y - 112, x - 40, y - 220, x + 14, y - 222, x + 34, y - 120, x - 30, y - 108), jacket)], 3),
            outlined([poly([(x + 6, y - 196), (x + 78, y - 160), (x + 72, y - 144), (x - 2, y - 172)], jacket)], 3),                   # tay cầm lái
            outlined([circle(x + 4, y - 252, 34, "#F6C9A0")], 3),
            outlined([path("M%d,%d Q%d,%d %d,%d Q%d,%d %d,%d Z" % (x - 32, y - 252, x - 34, y - 296, x + 6, y - 296, x + 44, y - 294, x + 42, y - 256), helmet)], 3),
            circle(x + 20, y - 248, 4, "#3B2A28")]


def v_moto(col, jacket, helmet):
    return [motorbike(FX, FY, col)] + rider(jacket, helmet)


def v_car(body, glass="#CFE8F3", label=None):
    b = [ellipse(FX, FY, 250, 14, "#000000", 'opacity="0.16"'),
         outlined([path("M%d,%d L%d,%d Q%d,%d %d,%d L%d,%d Q%d,%d %d,%d L%d,%d Q%d,%d %d,%d L%d,%d Q%d,%d %d,%d Z" % (
             FX - 240, FY - 40, FX - 240, FY - 110, FX - 236, FY - 136, FX - 190, FY - 140, FX - 130, FY - 200, FX - 120, FY - 212, FX - 90, FY - 212,
             FX + 60, FY - 212, FX + 90, FY - 212, FX + 110, FY - 190, FX + 232, FY - 120, FX + 244, FY - 110, FX + 244, FY - 40), body)], 4),
         outlined([poly([(FX - 118, FY - 196), (FX - 20, FY - 196), (FX - 20, FY - 136), (FX - 164, FY - 136)], glass), poly([(FX - 4, FY - 196), (FX + 62, FY - 196), (FX + 112, FY - 136), (FX - 4, FY - 136)], glass)], 3),
         line(FX - 12, FY - 130, FX - 12, FY - 50, O, 3), rect(FX - 60, FY - 110, 30, 8, "#3B2A28", 3),
         outlined([rect(FX + 222, FY - 104, 22, 20, "#FFF2B0", 5)], 2), outlined([rect(FX - 242, FY - 104, 14, 20, "#D9463B", 4)], 2),
         rect(FX - 240, FY - 58, 484, 12, "#000000", 0, 'opacity="0.12"')]
    if label:
        b += [outlined([rect(FX - 40, FY - 236, 80, 26, "#F6F1E6", 6)], 3), text(label, FX, FY - 216, 18, "#2E2B2B", "Bold")]
    return b + wheel(FX - 150) + wheel(FX + 150)


def v_bus():
    b = [ellipse(FX, FY, 470, 16, "#000000", 'opacity="0.16"'),
         outlined([rect(FX - 460, FY - 300, 920, 262, "#3F8F6B", 34)], 4), rect(FX - 456, FY - 150, 912, 60, "#F6F1E6"), rect(FX - 456, FY - 96, 912, 10, "#F2C14E")]
    for k in range(6):
        b.append(outlined([rect(FX - 420 + k * 128, FY - 268, 108, 96, "#CFE8F3", 10)], 3))
    b += [outlined([rect(FX + 356, FY - 268, 84, 180, "#CFE8F3", 10)], 3), line(FX + 398, FY - 268, FX + 398, FY - 88, O, 3),
          outlined([rect(FX + 300, FY - 322, 150, 30, "#2E2B2B", 8)], 3), text("TUYẾN 08", FX + 375, FY - 300, 20, "#FFE08A", "Bold"),
          text("XE BUÝT HIÊN NHÀ", FX - 60, FY - 110, 30, "#2E6B4F", "Bold"),
          outlined([rect(FX + 440, FY - 96, 22, 22, "#FFF2B0", 5)], 2), outlined([rect(FX - 462, FY - 96, 14, 24, "#D9463B", 4)], 2)]
    return b + wheel(FX - 290, 46) + wheel(FX + 280, 46)


def beacon(x, y, col="#3F7DB5"):
    """Đèn ưu tiên trên nóc (vẽ tắt; lúc chạy game tự chớp)."""
    return [outlined([rect(x - 22, y - 16, 44, 18, col, 7)], 3), rect(x - 26, y - 2, 52, 6, "#2E2B2B", 3)]


def v_service_car(body, stripe, label, light="#3F7DB5"):
    """Xe con công vụ: sọc màu dọc thân, chữ tên đơn vị, đèn nóc — không có phù hiệu."""
    return v_car(body) + [rect(FX - 236, FY - 96, 476, 22, stripe), text(label, FX - 6, FY - 78, 17, "#FFFFFF", "Bold", max_width=440)] + beacon(FX - 20, FY - 212, light) + wheel(FX - 150) + wheel(FX + 150)


def v_truck(body, box, label, light=None, extra=None, label_col="#FFFFFF", L=300):
    """Xe tải nhỏ / xe thùng: cabin bên phải, thùng bên trái."""
    b = [ellipse(FX, FY, L + 20, 14, "#000000", 'opacity="0.16"'),
         outlined([rect(FX - L, FY - 250, L + 90, 205, box, 14)], 4),
         outlined([path("M%d,%d L%d,%d L%d,%d Q%d,%d %d,%d L%d,%d Q%d,%d %d,%d L%d,%d Z" % (
             FX + 90, FY - 45, FX + 90, FY - 230, FX + 190, FY - 230, FX + 216, FY - 230, FX + 232, FY - 200, FX + 268, FY - 130, FX + L, FY - 122, FX + L, FY - 100, FX + L, FY - 45), body)], 4),
         outlined([poly([(FX + 112, FY - 212), (FX + 190, FY - 212), (FX + 240, FY - 134), (FX + 112, FY - 134)], "#CFE8F3")], 3),
         rect(FX - L, FY - 62, 2 * L, 12, "#000000", 0, 'opacity="0.12"'),
         outlined([rect(FX + L - 20, FY - 104, 20, 20, "#FFF2B0", 5)], 2), outlined([rect(FX - L - 2, FY - 104, 14, 22, "#D9463B", 4)], 2),
         text(label, FX - L / 2 + 45, FY - 138, 26, label_col, "Bold", max_width=L + 50)]
    if light:
        b += beacon(FX + 160, FY - 230, light)
    return b + (extra or []) + wheel(FX - L + 90, 44) + wheel(FX + 200, 44)


def v_pickup(body, label):
    """Xe bán tải: thùng thấp phía sau, cabin đôi."""
    b = [ellipse(FX, FY, 280, 14, "#000000", 'opacity="0.16"'),
         outlined([path("M%d,%d L%d,%d L%d,%d L%d,%d Q%d,%d %d,%d L%d,%d Q%d,%d %d,%d L%d,%d Z" % (
             FX - 270, FY - 40, FX - 270, FY - 140, FX - 60, FY - 140, FX - 30, FY - 212, FX + 90, FY - 214, FX + 116, FY - 196, FX + 240, FY - 124, FX + 270, FY - 116, FX + 270, FY - 100, FX + 270, FY - 40), body)], 4),
         outlined([poly([(FX - 16, FY - 196), (FX + 76, FY - 196), (FX + 124, FY - 136), (FX - 44, FY - 136)], "#CFE8F3")], 3),
         line(FX + 30, FY - 196, FX + 30, FY - 50, O, 3), line(FX - 60, FY - 140, FX - 60, FY - 50, O, 3),
         rect(FX - 266, FY - 110, 532, 24, "#F6F1E6"), text(label, FX - 20, FY - 91, 18, body, "Bold", max_width=500),
         outlined([rect(FX + 250, FY - 104, 20, 18, "#FFF2B0", 5)], 2), outlined([rect(FX - 272, FY - 104, 14, 20, "#D9463B", 4)], 2)]
    return b + beacon(FX + 30, FY - 214, "#F2C14E") + wheel(FX - 170) + wheel(FX + 170)


def v_firetruck():
    ladder = [outlined([rect(FX - 300, FY - 292, 420, 22, "#D8D4CC", 6)], 3)] + [line(FX - 280 + k * 40, FY - 292, FX - 280 + k * 40, FY - 270, "#8E8A82", 4) for k in range(10)]
    hose = [outlined([circle(FX - 190, FY - 150, 46, "#E8D9A8")], 4), circle(FX - 190, FY - 150, 24, "#C9B67A"), outlined([rect(FX - 110, FY - 190, 150, 90, "#B0372F", 8)], 3)]
    return v_truck("#D9463B", "#C8362E", "CỨU HOẢ 114", light="#3F7DB5", extra=ladder + hose, L=320)


def v_dienluc():
    boom = [outlined([poly([(FX - 250, FY - 250), (FX - 232, FY - 262), (FX + 40, FY - 388), (FX + 48, FY - 372)], "#F2C14E")], 4),
            outlined([rect(FX + 30, FY - 430, 90, 70, "#F6F1E6", 8)], 4), line(FX + 30, FY - 400, FX + 120, FY - 400, O, 3)]
    return v_truck("#F08A2E", "#F6F1E6", "ĐIỆN LỰC", light="#F2C14E", extra=boom, label_col="#C96B1A")


def v_ambulance():
    b = v_truck("#F6F1E6", "#F6F1E6", "CẤP CỨU 115", light="#3F7DB5", label_col="#2F65A7", L=280)
    return b + [rect(FX - 280, FY - 108, 370, 16, "#2F65A7"), outlined([circle(FX - 60, FY - 196, 26, "#2F65A7")], 3), rect(FX - 66, FY - 214, 12, 36, "#FFFFFF"), rect(FX - 78, FY - 202, 36, 12, "#FFFFFF")]


def v_csgt_moto():
    return [motorbike(FX, FY, "#F2F0EA")] + [rect(FX - 70, FY - 96, 120, 12, "#2F65A7")] + rider("#D8B56A", "#FFFFFF") + beacon(FX - 96, FY - 130, "#3F7DB5")


def v_car_front(body, back=False):
    """Xe con nhìn từ phía trước (xe từ đường nhánh chạy ra); back=True: nhìn từ phía sau (xe rẽ vào đường nhánh)."""
    x, y = FX, FY
    lamp, glass = ("#D9463B", "#9FB9C8") if back else ("#FFF2B0", "#CFE8F3")
    return [ellipse(x, y, 120, 12, "#000000", 'opacity="0.18"'),
            outlined([rect(x - 104, y - 40, 34, 40, "#2E2B2B", 8), rect(x + 70, y - 40, 34, 40, "#2E2B2B", 8)], 3),
            outlined([path("M%d,%d L%d,%d Q%d,%d %d,%d L%d,%d Q%d,%d %d,%d L%d,%d Z" % (x - 110, y - 24, x - 110, y - 110, x - 106, y - 130, x - 84, y - 136, x + 84, y - 136, x + 106, y - 130, x + 110, y - 110, x + 110, y - 24), body)], 4),
            outlined([path("M%d,%d L%d,%d L%d,%d L%d,%d Z" % (x - 84, y - 136, x - 64, y - 206, x + 64, y - 206, x + 84, y - 136), body)], 4),
            outlined([poly([(x - 70, y - 142), (x - 56, y - 196), (x + 56, y - 196), (x + 70, y - 142)], glass)], 3),
            outlined([rect(x - 100, y - 100, 44, 24, lamp, 8), rect(x + 56, y - 100, 44, 24, lamp, 8)], 3),
            outlined([rect(x - 44, y - 98, 88, 22, "#55504E", 5)], 3), outlined([rect(x - 36, y - 60, 72, 20, "#F6F1E6", 4)], 2), rect(x - 110, y - 40, 220, 10, "#000000", 0, 'opacity="0.14"')]


def v_moto_front(col, jacket, helmet, back=False):
    """Xe máy nhìn từ phía trước; back=True: nhìn từ phía sau (không thấy mặt, đèn hậu đỏ)."""
    x, y = FX, FY
    return [ellipse(x, y, 60, 10, "#000000", 'opacity="0.18"'), outlined([rect(x - 14, y - 78, 28, 78, "#2E2B2B", 12)], 3),
            outlined([path("M%d,%d Q%d,%d %d,%d L%d,%d Q%d,%d %d,%d Z" % (x - 36, y - 70, x - 44, y - 150, x, y - 156, x, y - 156, x + 44, y - 150, x + 36, y - 70), col)], 4),
            outlined([circle(x, y - 122, 16, "#FFF2B0")], 3), outlined([rect(x - 74, y - 172, 148, 12, "#3B3F4A", 6)], 3),
            outlined([path("M%d,%d Q%d,%d %d,%d L%d,%d L%d,%d Z" % (x - 44, y - 170, x - 50, y - 262, x, y - 268, x + 50, y - 262, x + 44, y - 170), jacket)], 3),
            outlined([circle(x, y - 296, 34, "#F6C9A0")], 3), outlined([path("M%d,%d Q%d,%d %d,%d Q%d,%d %d,%d Z" % (x - 38, y - 296, x - 40, y - 344, x, y - 344, x + 40, y - 344, x + 38, y - 296), helmet)], 3),
            ] + ([outlined([path("M%d,%d Q%d,%d %d,%d Q%d,%d %d,%d Z" % (x - 36, y - 280, x - 40, y - 344, x, y - 344, x + 40, y - 344, x + 36, y - 280), helmet)], 3), outlined([circle(x, y - 122, 14, "#D9463B")], 3)]
                 if back else [circle(x - 12, y - 290, 4, "#3B2A28"), circle(x + 12, y - 290, 4, "#3B2A28")])


ITEMS = {
    "moto_red": lambda: v_moto("#D9463B", "#3F7DB5", "#F6F1E6"),
    "moto_blue": lambda: v_moto("#3F7DB5", "#E8756A", "#F2C14E"),
    "moto_grey": lambda: v_moto("#8E9299", "#4F9D5B", "#2E2B2B"),
    # 0.35: xe máy đậu (không người) của chú Bảy xe ôm, và lúc chú chở khách (khách ngồi sau)
    "moto_park": lambda: [motorbike(FX, FY, "#5E6B3A")],
    "moto_xeom": lambda: [motorbike(FX, FY, "#5E6B3A"), '<g transform="translate(-62,6)">'] + rider("#E8756A", "#F6F1E6") + ["</g>"] + rider("#5E6B3A", "#2F7F5A"),
    "car_white": lambda: v_car("#F2F0EA"),
    "car_blue": lambda: v_car("#6FA8DC"),
    "taxi": lambda: v_car("#F2C14E", label="TAXI"),
    "bus": v_bus,
    # Phase 33: xe của các lực lượng (giản lược, không phù hiệu) + xe nhìn từ phía trước cho đường nhánh
    "csgt_moto": v_csgt_moto,
    "congan_car": lambda: v_service_car("#F6F1E6", "#3F7A4E", "CÔNG AN PHƯỜNG"),
    "qltt_car": lambda: v_service_car("#DDE6E0", "#34463C", "QUẢN LÝ THỊ TRƯỜNG", light="#F2C14E"),
    "tratu_truck": lambda: v_pickup("#3F6FB5", "TRẬT TỰ ĐÔ THỊ"),
    "ambulance": v_ambulance,
    "firetruck": v_firetruck,
    "dienluc_truck": v_dienluc,
    "car_front": lambda: v_car_front("#C9CED3"),
    "moto_front": lambda: v_moto_front("#4F9D5B", "#E6A94B", "#2E2B2B"),
    "car_back": lambda: v_car_front("#F2F0EA", back=True),
    "moto_back": lambda: v_moto_front("#D9463B", "#3F7DB5", "#F6F1E6", back=True),
}


def main():
    os.makedirs(OUT, exist_ok=True)
    meta = {}
    sheet = Image.new("RGBA", (330 * 8, 170 * 3), (138, 140, 146, 255))
    for i, (name, fn) in enumerate(ITEMS.items()):
        body = "\n".join(x if isinstance(x, str) else "\n".join(x) for x in fn())
        full = '<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d">%s</svg>' % (CW, CH, CW, CH, body)
        im = Image.open(io.BytesIO(cairosvg.svg2png(bytestring=full.encode(), output_width=CW, output_height=CH))).convert("RGBA")
        bb = im.split()[3].getbbox()
        x0, y0, x1, y1 = max(0, bb[0] - 4), max(0, bb[1] - 4), min(CW, bb[2] + 4), min(CH, bb[3] + 4)
        w, h = x1 - x0, y1 - y0
        with open(os.path.join(OUT, name + ".svg"), "w", encoding="utf-8") as f:
            f.write('<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="%d %d %d %d">\n<title>%s — Góc Phố Việt (original vector art)</title>\n%s\n</svg>\n' % (w, h, x0, y0, w, h, name, body))
        meta[name] = {"w": w, "h": h, "ax": round((FX - x0) / w, 4), "ay": round((FY - y0) / h, 4)}
        sheet.alpha_composite(im.resize((330, 156)), ((i % 8) * 330, (i // 8) * 170 + 8))
    with open(os.path.join(OUT, "vehicles.json"), "w") as f:
        json.dump(meta, f, indent=1)
    sheet.save(os.path.join(HERE, "..", "..", "docs", "art", "vehicles_preview.png"))
    print("ok", meta)


if __name__ == "__main__":
    main()
