"""Đổi ảnh chụp hướng dẫn (g-*.png, 1170x2532) sang web-only/g-*.webp rộng 480 px; màn chính được đánh số bằng vòng tròn đỏ.
Dùng: python3 tools/guide_shots.py /thư/mục/ảnh   (thư mục có rects.json do tests/guide-shots2.spec.ts ghi)"""
import os, sys, json, glob
from PIL import Image, ImageDraw, ImageFont

src = sys.argv[1]
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "web-only")
rects = json.load(open(os.path.join(src, "rects.json"))) if os.path.exists(os.path.join(src, "rects.json")) else {}
FONT = "/home/claude/goc-pho-viet/web-only/BeVietnamPro-ExtraBold.woff2"

def font(sz):
    for p in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]:
        if os.path.exists(p): return ImageFont.truetype(p, sz)
    return ImageFont.load_default()

def badge(im, cx, cy, n, r=48):
    d = ImageDraw.Draw(im)
    d.ellipse((cx - r - 6, cy - r - 6, cx + r + 6, cy + r + 6), fill=(255, 246, 230))
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(217, 89, 63), outline=(75, 46, 46), width=6)
    f = font(int(r * 1.15)); w = d.textlength(str(n), font=f)
    d.text((cx - w / 2, cy - r * 0.62), str(n), fill=(255, 255, 255), font=f)

def ring(im, box, pad=14):
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((box[0] - pad, box[1] - pad, box[0] + box[2] + pad, box[1] + box[3] + pad), radius=36, outline=(217, 89, 63), width=10)

S = 3  # ảnh chụp ở deviceScaleFactor 3
for f in sorted(glob.glob(os.path.join(src, "g-*.png"))):
    name = os.path.basename(f)[:-4]
    im = Image.open(f).convert("RGB")
    r = rects
    if name == "g-main_map" and r:
        # số theo đúng chú thích trong trang Hướng dẫn: 1 phía trên, 2 cần điều khiển, 3 thanh dưới, 4 Túi đồ, 5 Bản đồ, 6 Nhiệm vụ
        def at(k, dx=0.5, dy=0.5): x, y, w, h = r[k]; return int((x + w * dx) * S), int((y + h * dy) * S)
        badge(im, *at("money", 0.5, 1.5), 1); badge(im, *at("joy", 0.1, 0.0), 2); badge(im, *at("bar", 0.95, 0.0), 3)
        badge(im, *at("bag", 0.0, 0.2), 4); badge(im, *at("map", 0.0, 0.2), 5); badge(im, *at("quests", 0.0, 0.2), 6)
    if name == "g-main_sell" and r: ring(im, [v * S for v in r["sell"]])
    if name == "g-main_shop" and r: ring(im, [v * S for v in r["shop"]])
    W = 800 if im.width > im.height else 480   # từ 0.101.72 chụp ngang
    k = W / im.width
    im = im.resize((W, round(im.height * k)), Image.LANCZOS)
    im.save(os.path.join(out, name + ".webp"), "WEBP", quality=82)
    print(name, im.size)
