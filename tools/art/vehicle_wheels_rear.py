"""0.101.91: thêm bánh SAU (cho quay) cho xe tay ga của bé gái (moto_girl) và xe mẹ chở con (moto_mom): trước đây chỉ quay bánh trước nên bánh sau đứng yên.
Bánh sau vẽ bằng mã (synth_wheel) + lớp che = chính ảnh xe trong các đa giác (ống pô, càng, thân xe) đè lên bánh.
Chạy:  python3 tools/art/vehicle_wheels_rear.py   (sau vehicle_wheels.py)"""
import json, os
from PIL import Image, ImageDraw
from vehicle_wheels import OUT, refine, synth_wheel

# (x, y, R0) ước lượng tâm / bán kính lốp sau; poly = vùng che trước bánh (toạ độ ảnh PNG xe)
REAR = {
    "moto_girl": dict(c=(88, 426, 60), poly=[
        [(40, 398), (60, 388), (110, 395), (130, 410), (140, 430), (132, 446), (100, 443), (60, 429), (42, 414)],   # ống pô
        [(95, 366), (154, 374), (156, 404), (120, 410), (95, 394)],                                                   # càng / giảm xóc
        [(108, 440), (152, 446), (152, 462), (120, 464), (104, 452)],                                                 # ống nối pô
        [(20, 330), (160, 330), (160, 372), (60, 372)],                                                               # thân xe phía trên bánh
    ]),
    "moto_mom": dict(c=(96, 443, 58), poly=[
        [(20, 360), (170, 360), (170, 424), (100, 428), (30, 424)],                                                   # thân xe kem phía trên bánh
        [(40, 432), (150, 429), (235, 436), (235, 462), (150, 463), (42, 458)],                                       # ống pô
        [(75, 418), (152, 418), (152, 436), (75, 436)],                                                               # chân chống / càng
    ]),
}


def over_layer(im, x, y, R, polys):
    N = 2 * R
    box = (x - R, y - R, x - R + N, y - R + N)
    crop = im.crop(box).convert("RGBA")
    m = Image.new("L", crop.size, 0)
    d = ImageDraw.Draw(m)
    for p in polys:
        d.polygon([(px - box[0], py - box[1]) for px, py in p], fill=255)
    circ = Image.new("L", crop.size, 0)
    ImageDraw.Draw(circ).ellipse((0, 0, N - 1, N - 1), fill=255)
    import numpy as np
    a = np.minimum(np.array(m), np.array(circ)).astype(np.float32) / 255
    al = np.array(crop.split()[3]).astype(np.float32) / 255 * a
    out = np.array(crop)
    out[..., 3] = (al * 255).astype(np.uint8)
    return Image.fromarray(out, "RGBA")


def main():
    meta_p = os.path.join(OUT, "vehicles.json")
    meta = json.load(open(meta_p, encoding="utf-8"))
    for vid, cfg in REAR.items():
        im = Image.open(os.path.join(OUT, meta[vid]["file"])).convert("RGBA")
        x0, y0, r0 = cfg["c"]
        sc, x, y, R = refine(im, x0, y0, r0)
        print(vid, round(sc, 2), x, y, R)
        fn, fo = f"{vid}_w1.png", f"{vid}_o1.png"
        synth_wheel(R, False).save(os.path.join(OUT, fn), optimize=True)
        over_layer(im, x, y, R, cfg["poly"]).save(os.path.join(OUT, fo), optimize=True)
        ws = [w for w in meta[vid].get("wheels", []) if not w["file"].endswith("_w1.png")]
        ws.append({"x": x, "y": y, "r": R, "R": R, "file": fn, "over": fo})
        meta[vid]["wheels"] = ws
    json.dump(meta, open(meta_p, "w", encoding="utf-8"), ensure_ascii=False)


if __name__ == "__main__":
    main()
