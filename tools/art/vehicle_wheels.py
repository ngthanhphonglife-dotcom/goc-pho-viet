"""Cắt bánh xe thành ảnh tròn riêng để Traffic quay bánh khi xe chạy (cắt từ chính ảnh xe → lúc chưa quay trông y hệt ảnh gốc).
Ghi thêm khoá "wheels" vào public/art/vehicles/vehicles.json: [{x,y,r,file}] theo toạ độ ảnh PNG gốc (r = bán kính vòng cắt).
Chạy SAU street2d_vehicles.py:  python3 tools/art/vehicle_wheels.py"""
import json, os
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "public", "art", "vehicles")
MOTO = [(105, 393, 62), (433, 390, 60)]
# (bánh sau, bánh trước) theo ảnh PNG; r = vòng cắt trong lốp (bỏ phần chắn bùn để không quay lệch)
WHEELS = {
    "moto_red": MOTO, "moto_blue": MOTO, "moto_grey": MOTO, "moto_ship": MOTO, "moto_xeom": MOTO,
    "csgt_moto": [(96, 376, 62), (436, 376, 60)],
    "car_white": [(114, 264, 36), (494, 264, 36)], "car_blue": [(114, 264, 36), (494, 264, 36)], "taxi": [(114, 312, 36), (494, 312, 36)],
    "bus": [(180, 336, 46), (523, 336, 46)],
    "ambulance": [(145, 340, 46), (472, 340, 46)],
    "congan_car": [(130, 305, 44), (527, 305, 44)], "qltt_car": [(130, 305, 44), (527, 305, 44)],
    "cyclo": [(203, 345, 60), (503, 350, 84)],
}


def refine(im, x, y, r0):
    """Dò lại tâm và bán kính lốp: vòng viền tối bao quanh bánh (lấy mẫu theo góc) — để bánh quay đúng tâm."""
    a = np.array(im)
    v = a[..., :3].max(axis=2)
    H, W = v.shape
    best = (-1, x, y, r0)
    ang = np.linspace(0, 2 * np.pi, 120, endpoint=False)
    for rr in range(int(r0 * 0.9), int(r0 * 1.5)):
        for dx in range(-22, 23, 2):
            for dy in range(-22, 23, 2):
                px = np.clip((x + dx + rr * np.cos(ang)).astype(int), 0, W - 1)
                py = np.clip((y + dy + rr * np.sin(ang)).astype(int), 0, H - 1)
                sc = ((v[py, px] < 95) & (a[py, px, 3] > 128)).mean()
                if sc > best[0]:
                    best = (sc, x + dx, y + dy, rr)
    return best


def main():
    meta_p = os.path.join(OUT, "vehicles.json")
    meta = json.load(open(meta_p, encoding="utf-8"))
    for vid, ws in WHEELS.items():
        if vid not in meta or not meta[vid].get("file"):
            continue
        im = Image.open(os.path.join(OUT, meta[vid]["file"])).convert("RGBA")
        lst = []
        for i, (x, y, r) in enumerate(ws):
            sc, x, y, R = refine(im, x, y, {"cyclo": 70}.get(vid, 58) if vid.startswith(("moto", "csgt", "cyclo")) else 40 if vid.startswith(("car", "taxi")) else 50)
            r = int(R * (0.62 if vid.startswith(("moto", "csgt")) else 0.72))
            print(vid, i, round(sc, 2), x, y, R)
            S = 4
            crop = im.crop((x - r, y - r, x + r, y + r)).resize((2 * r * S, 2 * r * S), Image.LANCZOS)
            m = Image.new("L", crop.size, 0)
            ImageDraw.Draw(m).ellipse((0, 0, crop.width - 1, crop.height - 1), fill=255)
            crop.putalpha(Image.fromarray(__import__("numpy").minimum(__import__("numpy").array(crop.split()[3]), __import__("numpy").array(m))))
            crop = crop.resize((2 * r, 2 * r), Image.LANCZOS)
            fn = f"{vid}_w{i}.png"
            crop.save(os.path.join(OUT, fn), optimize=True)
            lst.append({"x": x, "y": y, "r": r, "R": R, "file": fn})
        meta[vid]["wheels"] = lst
        meta[vid]["pw"] = im.width      # kích thước ảnh PNG (toạ độ bánh tính theo đây)
        meta[vid]["ph"] = im.height
    json.dump(meta, open(meta_p, "w", encoding="utf-8"), ensure_ascii=False)
    print("wheels:", {k: len(v.get("wheels", [])) for k, v in meta.items() if v.get("wheels")})


if __name__ == "__main__":
    main()
