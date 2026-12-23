"""0.101.103: mâm xe năm chấu cho ô tô (công an, quản lý thị trường, trật tự, taxi, xe con, cứu thương, xe buýt).
Mâm cũ gần như tròn đều nên lúc quay nhìn như đứng yên. Chạy: python3 tools/art/car_wheels.py"""
import glob, math
from PIL import Image, ImageDraw

A = "public/art/vehicles/"
IDS = ["ambulance", "bus", "car_blue", "car_white", "congan_car", "qltt_car", "taxi", "tratu_truck"]


def wheel(n):
    k = 8; N = n * k; c = N / 2; im = Image.new("RGBA", (N, N), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    def disc(r, f): d.ellipse((c - r * c, c - r * c, c + r * c, c + r * c), fill=f)
    disc(0.99, (74, 64, 60, 255)); disc(0.90, (52, 43, 40, 255))
    disc(0.86, (206, 202, 194, 255)); disc(0.76, (58, 48, 45, 255)); disc(0.72, (84, 74, 70, 255))
    for i in range(5):                                                    # năm chấu bè ra ở vành, viền sẫm
        a = math.radians(i * 72 - 90); ux, uy = math.cos(a), math.sin(a); vx, vy = -uy, ux
        def pts(w0, w1, r): return [(c + ux * 0.10 * c + vx * w0 * c, c + uy * 0.10 * c + vy * w0 * c), (c + ux * r * c + vx * w1 * c, c + uy * r * c + vy * w1 * c),
                                    (c + ux * r * c - vx * w1 * c, c + uy * r * c - vy * w1 * c), (c + ux * 0.10 * c - vx * w0 * c, c + uy * 0.10 * c - vy * w0 * c)]
        d.polygon(pts(0.17, 0.155, 0.78), fill=(58, 48, 45, 255)); d.polygon(pts(0.13, 0.115, 0.80), fill=(222, 218, 210, 255)); d.polygon(pts(0.035, 0.03, 0.74), fill=(188, 183, 175, 255))
    disc(0.27, (58, 48, 45, 255)); disc(0.225, (228, 224, 216, 255)); disc(0.11, (150, 144, 137, 255)); disc(0.07, (196, 191, 183, 255))
    return im.resize((n, n), Image.LANCZOS)


for i in IDS:
    for f in sorted(glob.glob(A + i + "_w[01].png")):
        n = Image.open(f).size[0]; wheel(n).save(f, optimize=True); print(f, n)
