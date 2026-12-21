"""Đổi ảnh chụp từ tests/site-shots.spec.ts (PNG 1170x2532) thành web-only/shot-N.jpg + .webp rộng 420 px.
Chạy: SITE_SHOTS=/tmp/sshots npx playwright test tests/site-shots.spec.ts --project "iPhone 15 (390x844@3)"
      python3 tools/site_shots.py /tmp/sshots"""
import os, sys
from PIL import Image
src = sys.argv[1]
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "web-only")
for i in range(1, 11):
    p = os.path.join(src, f"shot-{i}.png")
    if not os.path.exists(p): continue
    im = Image.open(p).convert("RGB")
    W = 840 if im.width > im.height else 420   # từ 0.101.72 chụp ngang
    im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS)
    im.save(os.path.join(out, f"shot-{i}.jpg"), quality=84, optimize=True, progressive=True)
    im.save(os.path.join(out, f"shot-{i}.webp"), quality=82, method=6)
    print(i, im.size)
