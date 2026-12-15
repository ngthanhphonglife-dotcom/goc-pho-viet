"""Nhà nền phía sau (lớp xa và lớp sau, parallax) bằng chính các nhà chibi AI chưa dùng ở mặt phố.
Làm mờ nhẹ về màu sương (nhà càng xa càng nhạt) → public/art/street2d/bk_<id>.png (lớp sau) và fr_<id>.png (lớp xa, thu nhỏ một nửa).
Chạy trước world.py. python3 tools/art/street2d_backdrop.py"""
import json, os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
D = os.path.join(HERE, "..", "..", "public", "art", "street2d")
IDS = ["h3", "h4", "h10", "h11", "h12", "h14", "site", "villa", "conv", "church"]
HAZE = np.array([226, 236, 242], float)


def haze(im, k):
    a = np.array(im.convert("RGBA")).astype(float)
    a[..., :3] = a[..., :3] * (1 - k) + HAZE * k
    return Image.fromarray(a.astype("uint8"), "RGBA")


def main():
    meta = {}
    for i in IDS:
        im = Image.open(os.path.join(D, i + ".png")).convert("RGBA")
        bk = haze(im, 0.16)
        bk.quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(os.path.join(D, "bk_%s.png" % i), optimize=True)
        fr = haze(im, 0.42)
        fr.quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(os.path.join(D, "fr_%s.png" % i), optimize=True)
        meta[i] = {"w": im.width, "h": im.height, "fw": fr.width, "fh": fr.height}
    with open(os.path.join(D, "backdrop.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, separators=(",", ":"))
    print(meta)


if __name__ == "__main__":
    main()
