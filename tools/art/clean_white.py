"""0.101.11: xoá vệt trắng sót lại sau khi tách nền (túi trắng kẹt giữa chân người - thân xe, trong gánh, trong ghế...).
Chỉ xoá các mảng trắng tinh (>=250) liền khối >= MIN px và viền gần trắng sát nó. Chạy lại nhiều lần vẫn an toàn.
  python3 tools/art/clean_white.py        (chạy trước vehicle_wheels.py nếu có tạo lại xe)"""
import glob, os
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ART = os.path.join(HERE, "..", "..", "public", "art")
FILES = [f"vehicles/{n}.png" for n in ("moto_girl", "moto_mom", "moto_office", "moto_worker", "moto_park", "moto_red", "moto_blue", "moto_grey", "moto_ship", "moto_xeom", "csgt_moto", "cyclo")] + \
        ["walk/cosau.png", "walk/cosau_poses.png", "walk/pccc.png", "walk/mai_poses.png", "walk/chutu_poses.png"]
MIN = 40


def clean(path):
    im = Image.open(path).convert("RGBA")
    a = np.array(im)
    white = (a[..., :3].min(-1) >= 250) & (a[..., 3] > 200)
    lab, n = ndimage.label(white)
    if not n:
        return 0
    sz = ndimage.sum(white, lab, range(1, n + 1))
    kill = np.isin(lab, [i + 1 for i, z in enumerate(sz) if z >= MIN])
    near = ndimage.binary_dilation(kill, iterations=2) & (a[..., :3].min(-1) >= 228)
    kill |= near
    cnt = int(kill.sum())
    a[kill, 3] = 0
    Image.fromarray(a, "RGBA").save(path, optimize=True)
    return cnt


if __name__ == "__main__":
    for f in FILES:
        p = os.path.join(ART, f)
        if os.path.exists(p):
            print(f, clean(p))
