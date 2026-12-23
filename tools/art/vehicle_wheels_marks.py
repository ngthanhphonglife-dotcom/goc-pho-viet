"""0.101.92: thêm dấu nhận biết xoay cho MỌI bánh xe (gai lốp + nắp van vàng lệch tâm) để mắt thấy bánh quay.
Trước đây mâm xe hơi / buýt gần như đối xứng nên quay mà nhìn như đứng yên.
Chạy MỘT lần sau vehicle_wheels.py và vehicle_wheels_rear.py (có tệp đánh dấu wheels_marked.json để không vẽ chồng).
Muốn vẽ lại: git checkout public/art/vehicles/*_w*.png rồi xoá wheels_marked.json."""
import json, math, os
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "public", "art", "vehicles")
S = 4


def mark(path):
    im = Image.open(path).convert("RGBA")
    W, H = im.size
    R = min(W, H) / 2
    ov = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    cx, cy = W * S / 2, H * S / 2
    n = 20
    for k in range(n):
        a = 2 * math.pi * k / n + 0.13
        long = k % 5 == 0
        r0, r1 = R * 0.80 * S, R * (0.97 if long else 0.91) * S
        ww = 0.075 * R * S
        # khối gai: hình thang nhỏ theo hướng toả
        ca, sa = math.cos(a), math.sin(a)
        px, py = -sa, ca
        pts = [(cx + ca * r0 + px * ww * 0.6, cy + sa * r0 + py * ww * 0.6), (cx + ca * r1 + px * ww, cy + sa * r1 + py * ww),
               (cx + ca * r1 - px * ww, cy + sa * r1 - py * ww), (cx + ca * r0 - px * ww * 0.6, cy + sa * r0 - py * ww * 0.6)]
        d.polygon(pts, fill=(118, 108, 100, 235) if long else (92, 84, 78, 215))
    # nắp van vàng, chỉ MỘT chấm: mắt dễ theo dõi vòng quay
    a = -0.6
    vx, vy, vr = cx + math.cos(a) * R * 0.66 * S, cy + math.sin(a) * R * 0.66 * S, R * 0.085 * S
    d.ellipse((vx - vr, vy - vr, vx + vr, vy + vr), fill=(250, 205, 60, 255), outline=(120, 80, 20, 255), width=max(1, int(S * 0.8)))
    ov = ov.resize((W, H), Image.LANCZOS)
    # chỉ vẽ nơi bánh có điểm ảnh, riêng gai lốp không tràn ra ngoài viền
    alpha = im.split()[3]
    a2 = Image.composite(ov.split()[3], Image.new("L", (W, H), 0), alpha)
    ov.putalpha(a2)
    im.alpha_composite(ov)
    im.save(path)


def main():
    stamp = os.path.join(OUT, "wheels_marked.json")
    done = set(json.load(open(stamp)) if os.path.exists(stamp) else [])
    meta = json.load(open(os.path.join(OUT, "vehicles.json"), encoding="utf-8"))
    for vid, m in meta.items():
        for w in m.get("wheels", []):
            f = w["file"]
            if f in done:
                continue
            mark(os.path.join(OUT, f)); done.add(f); print("mark", f)
    json.dump(sorted(done), open(stamp, "w"))


if __name__ == "__main__":
    main()
