"""Đợt 4 (0.102): cắt 3 bảng xe vẽ thêm (tools/art/street2d_src/veh_new/*.png, mỗi bảng 4 vật quay sang PHẢI hoặc nhìn thẳng) → xe cho Traffic.
 xe_cu: xe cứu hoả, xe thang điện lực, xe bán tải QLTT / trật tự, xe máy đậu (không người);
 xe_truoc_sau: xe con nhìn sau / trước, xe máy có người nhìn sau / trước (xe rẽ vào / ra đường nhánh);
 xe_may_4: 4 xe máy có người (nữ sinh, nhân viên văn phòng, công nhân, mẹ chở con).
Chạy SAU street2d_vehicles.py và TRƯỚC vehicle_wheels.py:  python3 tools/art/street2d_vehicles2.py"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
from matting import matte

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "street2d_src", "veh_new")
OUT = os.path.join(HERE, "..", "..", "public", "art", "vehicles")


def pieces(name, n=4):
    """Tách n vật (theo thứ tự trái → phải), nền trắng trong suốt, khoảng trắng kín giữa nan hoa → trong suốt."""
    im = Image.open(os.path.join(SRC, name + ".png")).convert("RGB")
    rgb = np.array(im)
    near = rgb.astype(int).min(axis=2) >= 232
    lab, _ = ndimage.label(near)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    fg = ~np.isin(lab, list(edge))
    fg = ndimage.binary_opening(fg, iterations=1)
    cl, k = ndimage.label(ndimage.binary_dilation(fg, iterations=14))
    sizes = ndimage.sum(fg, cl, range(1, k + 1))
    keep = [i + 1 for i, s in enumerate(sizes) if s > 0.04 * sizes.max()]
    if len(keep) != n:
        raise SystemExit("%s: tìm được %d vật (cần %d)" % (name, len(keep), n))
    keep.sort(key=lambda i: np.where(cl == i)[1].mean())
    out = []
    for i in keep:
        m = fg & (cl == i)
        # lỗ trắng nhỏ kín (giữa nan hoa, kẽ chắn bùn) → trong suốt
        w2 = (rgb.astype(int).min(axis=2) >= 238) & (cl == i)
        hl, hn = ndimage.label(w2 & ~near | (w2 & m))
        for j, sl in enumerate(ndimage.find_objects(hl)):
            hh, ww = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
            v = (hl[sl] == j + 1).sum()
            if 20 <= v <= 3500 and max(hh, ww) / max(1, min(hh, ww)) <= 3 and max(hh, ww) < 90 and sl[0].start > np.where(m)[0].min() + 0.5 * (np.where(m)[0].max() - np.where(m)[0].min()):
                m &= ~(hl == j + 1)
        rgba = matte(rgb, m)
        ys, xs = np.where(rgba[..., 3] > 40)
        out.append(Image.fromarray(rgba, "RGBA").crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)))
    return out


def shadow(img, pad=22):
    w, h = img.size
    base = Image.new("RGBA", (w, h + pad), (0, 0, 0, 0))
    sh = Image.new("RGBA", base.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).ellipse((w * 0.06, h - 8, w * 0.94, h + pad - 4), fill=(40, 25, 15, 90))
    sh = sh.filter(ImageFilter.GaussianBlur(5))
    base.alpha_composite(sh)
    base.alpha_composite(img, (0, 0))
    return base, (h + 2) / (h + pad)


def main():
    meta = json.load(open(os.path.join(OUT, "vehicles.json")))
    res = {}

    def put(vid, img, width=None, height=None):
        im, ay = shadow(img)
        im.save(os.path.join(OUT, vid + ".png"), optimize=True)
        s = (width / img.width) if width else (height / img.height)
        res[vid] = {"w": round(im.width * s), "h": round(im.height * s), "ax": 0.5, "ay": round(ay, 4), "file": vid + ".png"}
        old = meta.get(vid, {})
        for kk in ("wheels", "pw", "ph"):   # ảnh đổi → vòng bánh cũ không còn đúng; vehicle_wheels.py tính lại
            old.pop(kk, None)

    fire, dien, tratu, park = pieces("xe_cu")
    put("firetruck", fire, width=688)          # giữ cỡ cũ của từng xe (xe buýt rộng 676)
    put("dienluc_truck", dien, width=648)
    put("tratu_truck", tratu, width=568)
    put("moto_park", park, width=300)
    cback, cfront, mback, mfront = pieces("xe_truoc_sau")
    put("car_back", cback, width=248)
    put("car_front", cfront, width=248)
    put("moto_back", mback, height=365)
    put("moto_front", mfront, height=365)
    riders = pieces("xe_may_4")
    km = 358 / (sum(im.width for im in riders) / len(riders))   # cùng cỡ trung bình với xe máy cũ (358)
    for vid, im in zip(("moto_girl", "moto_office", "moto_worker", "moto_mom"), riders):
        put(vid, im, width=round(im.width * km))
    meta.update(res)
    json.dump(meta, open(os.path.join(OUT, "vehicles.json"), "w"), ensure_ascii=False)
    print({k: (v["w"], v["h"], v["ay"]) for k, v in res.items()})


if __name__ == "__main__":
    main()
