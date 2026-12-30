"""Đổi ảnh chụp từ tests/site-shots.spec.ts (PNG 1170x2532) thành web-only/shot-N.jpg + .webp rộng 420 px.
Chạy: SITE_SHOTS=/tmp/sshots npx playwright test tests/site-shots.spec.ts --project "iPhone 15 (390x844@3)"
      python3 tools/site_shots.py /tmp/sshots"""
import os, sys
from PIL import Image
src = sys.argv[1]
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "web-only")
for i in (4, 6):   # các ảnh còn lại nay chụp bằng tests/site-media.spec.ts + tools/site_media.py
    p = os.path.join(src, f"shot-{i}.png")
    if not os.path.exists(p): continue
    im = Image.open(p).convert("RGB")
    W = 420
    im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS)
    im.save(os.path.join(out, f"shot-{i}.jpg"), quality=84, optimize=True, progressive=True)
    im.save(os.path.join(out, f"shot-{i}.webp"), quality=82, method=6)
    print(i, im.size)
