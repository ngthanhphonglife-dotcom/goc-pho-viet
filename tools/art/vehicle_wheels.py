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
    # 0.102: xe vẽ thêm (street2d_vehicles2.py). Xe tay ga / xe có thân che bánh sau chỉ quay bánh trước.
    "firetruck": [(139, 380, 57), (429, 375, 57)], "dienluc_truck": [(129, 371, 48), (430, 352, 46)], "tratu_truck": [(153, 383, 48), (533, 382, 48)],
    "moto_girl": [(451, 422, 52)], "moto_office": [(110, 415, 60), (476, 415, 60)], "moto_worker": [(111, 421, 60), (479, 421, 60)], "moto_mom": [(447, 423, 60)],
}
RFIX = {"moto_office": 61, "moto_worker": 61}   # refine() bắt nhầm vòng chắn bùn: ép bán kính lốp thật
R0 = {"firetruck": 57, "dienluc_truck": 47, "tratu_truck": 48}   # bán kính lốp dự đoán ban đầu
CROP_MOTO = ("moto_girl", "moto_office", "moto_worker", "moto_mom")   # xe máy mới: cắt bánh từ ảnh (không vẽ bánh bằng mã)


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


SYNTH = ("moto_red", "moto_blue", "moto_grey", "moto_ship", "moto_xeom", "moto_office", "moto_worker", "moto_mom", "moto_girl", "csgt", "cyclo")   # xe có ảnh bánh dính ống pô / gọng khung: vẽ bánh sạch bằng mã + lớp che riêng


def synth_wheel(R, cyclo):
    """Bánh xe vẽ bằng mã (siêu mẫu 4x): lốp tối + vành bạc + nan hoa + moay-ơ, nét viền nâu như ảnh xe."""
    S, N = 4, int(2 * R)
    big = Image.new("RGBA", (N * S, N * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(big)
    c = N * S / 2
    def circ(r, fill):
        d.ellipse((c - r * S, c - r * S, c + r * S, c + r * S), fill=fill)
    outline, tire, rim, spoke, hub = (58, 43, 43, 255), (77, 66, 62, 255), (196, 191, 185, 255), (128, 122, 117, 255), (214, 209, 203, 255)
    circ(R, outline)
    if cyclo:
        circ(R - 2, (110, 104, 100, 255)); circ(R - 5, (190, 184, 178, 150))
        import math
        for k in range(18):
            a = k * 2 * math.pi / 18
            d.line((c + math.cos(a) * R * 0.12 * S, c + math.sin(a) * R * 0.12 * S, c + math.cos(a) * (R - 5) * S, c + math.sin(a) * (R - 5) * S), fill=(96, 88, 84, 255), width=int(S * 1.1))
        circ(R * 0.13, outline); circ(R * 0.09, hub)
    else:
        import math
        circ(R - 2, tire); circ(R * 0.74, outline); circ(R * 0.71, rim)
        for k in range(10):
            a = k * 2 * math.pi / 10 + 0.3
            d.line((c + math.cos(a) * R * 0.2 * S, c + math.sin(a) * R * 0.2 * S, c + math.cos(a) * R * 0.7 * S, c + math.sin(a) * R * 0.7 * S), fill=spoke, width=int(R * 0.06 * S))
        circ(R * 0.22, outline); circ(R * 0.19, hub); circ(R * 0.08, (100, 92, 88, 255))
    return big.resize((N, N), Image.LANCZOS)


def occluder(im, x, y, R):
    """Phần thân xe che trước bánh (sơn đỏ/xanh, quần jean, giày, thân kem): giữ lại để vẽ đè lên bánh quay."""
    import colorsys
    from scipy import ndimage
    N = int(2 * R)
    crop = np.array(im.crop((x - R, y - R, x - R + N, y - R + N)).convert("RGBA")).astype(np.float32) / 255
    mx, mn = crop[..., :3].max(-1), crop[..., :3].min(-1)
    sat = (mx - mn) / (mx + 1e-6)
    r, g, b = crop[..., 0], crop[..., 1], crop[..., 2]
    blue = (b > r + 0.05) & (sat > 0.25) & (mx > 0.3)
    red = (sat > 0.45) & (mx > 0.4)
    cream = (mx > 0.9) & (sat > 0.1)
    keep = (red | blue | cream) & (crop[..., 3] > 0.5)
    yy, xx = np.mgrid[0:N, 0:N]
    keep &= np.hypot(xx - N / 2, yy - N / 2) <= R
    keep = ndimage.binary_opening(keep, iterations=2)
    lab, n = ndimage.label(keep)
    if n:
        sz = ndimage.sum(keep, lab, range(1, n + 1))
        keep = np.isin(lab, [i + 1 for i, z in enumerate(sz) if z >= 60])
    keep = ndimage.binary_dilation(keep, iterations=1)
    al = ndimage.gaussian_filter(keep.astype(np.float32), 0.7) * (crop[..., 3] > 0.5)
    out = (crop * 255).astype(np.uint8)
    out[..., 3] = (np.clip(al, 0, 1) * 255).astype(np.uint8)
    return Image.fromarray(out, "RGBA")


def main():
    meta_p = os.path.join(OUT, "vehicles.json")
    meta = json.load(open(meta_p, encoding="utf-8"))
    for vid, ws in WHEELS.items():
        if vid not in meta or not meta[vid].get("file"):
            continue
        im = Image.open(os.path.join(OUT, meta[vid]["file"])).convert("RGBA")
        lst = []
        for i, (x, y, r) in enumerate(ws):
            sc, x, y, R = refine(im, x, y, R0.get(vid) or ({"cyclo": 70}.get(vid, 58) if vid.startswith(("moto", "csgt", "cyclo")) else 40 if vid.startswith(("car", "taxi")) else 50))
            R = RFIX.get(vid, R)
            r = int(R * (0.62 if vid.startswith(("moto", "csgt")) else 0.72))
            print(vid, i, round(sc, 2), x, y, R)
            if vid.startswith(SYNTH):
                fn, fo = f"{vid}_w{i}.png", f"{vid}_o{i}.png"
                synth_wheel(R, vid == "cyclo").save(os.path.join(OUT, fn), optimize=True)
                occluder(im, x, y, R).save(os.path.join(OUT, fo), optimize=True)
                lst.append({"x": x, "y": y, "r": R, "R": R, "file": fn, "over": fo})
                continue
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
