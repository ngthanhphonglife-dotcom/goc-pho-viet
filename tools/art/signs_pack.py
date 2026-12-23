"""0.101.103: ghi tên lên mọi biển hiệu còn trống trên phố (nhà mặt phố và dãy nhà sau, nhà xa). Nhà nào đang vẽ lật gương thì chữ ghi ngược để ra phố đọc xuôi.
Chạy từ gốc kho SAU clean_cutout.py: python3 tools/art/signs_pack.py"""
import json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps

S = "public/art/street2d/"
FONT = "tools/art/street2d_src/font.ttf"
# nhà → ô biển (x, y, rộng, cao trên ảnh gốc), các dòng chữ, màu chữ
SIGNS = {
    "h1": ((105, 288, 162, 43), ["NHÀ TRỌ BÀ TÁM"], (112, 42, 26)),
    "h9": ((139, 418, 192, 43), ["NHÀ VĂN HOÁ KHU PHỐ"], (150, 40, 34)),
    "h13": ((123, 469, 195, 48), ["NHA KHOA NỤ CƯỜI"], (30, 92, 140)),
    "conv": ((220, 302, 222, 67), ["SIÊU THỊ MINI"], (255, 246, 222)),
    "h10": ((141, 354, 188, 45), ["TIỆM BÁNH HOA SỮA"], (150, 62, 38)),
    "h11": ((143, 436, 181, 47), ["ĐIỆN NƯỚC MINH PHÁT"], (34, 104, 84)),
    "h12": ((137, 442, 195, 49), ["PHOTO IN ẤN AN KHANG"], (150, 44, 34)),
}


def layer(size, box, lines, col):
    k = 4; x, y, w, h = [v * k for v in box]
    im = Image.new("RGBA", (size[0] * k, size[1] * k), col + (0,)); d = ImageDraw.Draw(im)
    sz = h
    while True:
        f = ImageFont.truetype(FONT, sz); bb = [d.textbbox((0, 0), t, font=f) for t in lines]
        if max(b[2] - b[0] for b in bb) <= w * 0.88 and (bb[0][3] - bb[0][1]) * len(lines) <= h * 0.62: break
        sz -= 1
    for i, t in enumerate(lines):
        b = bb[i]; cy = y + h * (i + 0.5) / len(lines)
        d.text((x + w / 2 - (b[2] + b[0]) / 2, cy - (b[3] + b[1]) / 2), t, font=f, fill=col + (255,))
    return im.resize(size, Image.LANCZOS)


def main():
    L = json.load(open("public/art/world/layers.json", encoding="utf8"))["layers"]
    flip = {s["file"]: bool(s.get("flip")) for l in L for s in (l.get("sprites") or [])}
    for n, (box, lines, col) in SIGNS.items():
        for pre in ("", "bk_", "fr_"):
            p = S + pre + n + ".png"
            if not os.path.exists(p): continue
            im = Image.open(p).convert("RGBA"); W, H = im.size
            c = col
            if pre:                                           # nhà xa phủ sương: màu chữ nhạt theo đúng mức sương của ảnh
                haze = np.array([205, 222, 232], float)
                t = {"bk_": 0.72, "fr_": 0.5}[pre]; c = tuple(int(v) for v in np.array(col) * t + haze * (1 - t))
            t = layer((W, H), box, lines, c)
            if flip.get(pre + n + ".png"):                    # lật ngay trong ô biển
                part = ImageOps.mirror(t.crop((box[0], box[1], box[0] + box[2], box[1] + box[3]))); t = Image.new("RGBA", (W, H), c + (0,)); t.paste(part, (box[0], box[1]))
            im.alpha_composite(t)
            if pre: im = im.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
            im.save(p, optimize=True)
            print(p)


if __name__ == "__main__":
    main()
