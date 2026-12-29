"""Đổi ảnh và khung phim từ tests/site-media.spec.ts thành tệp cho web-only/ (m-*.webp cửa sổ cảnh, shot-*.webp/jpg cả màn hình, m-*.mp4 phim ngắn).
Chạy: python3 tools/site_media.py /thư/mục/ra"""
import glob, os, subprocess, sys
from PIL import Image
src = sys.argv[1]; out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "web-only")
# cả màn hình: tên ảnh chụp -> số shot trên trang Hình ảnh
FULL = {"s-pho": 1, "s-pha": 2, "s-hoithoai": 3, "s-dem": 5, "s-quan": 7, "s-mua": 8, "s-phuong": 10, "s-quay": 11, "s-nhac": 14, "s-nhatro": 16}
for n, k in FULL.items():
    p = f"{src}/{n}.png"
    if n == "s-quay": p = f"{src}/v-quay/100.jpg"
    if not os.path.exists(p): continue
    im = Image.open(p).convert("RGB"); im = im.resize((640, round(im.height * 640 / im.width)), Image.LANCZOS)
    im.save(f"{out}/shot-{k}.webp", quality=80, method=6); im.save(f"{out}/shot-{k}.jpg", quality=82, optimize=True, progressive=True)
# cửa sổ cảnh 5:4 (toạ độ trên ảnh 1320×2868)
CROP = {"m-pho": ("v-pho/000.jpg", (95, 800, 1225, 1704)), "m-pha": ("s-pha.png", (160, 1570, 1320, 2498)), "m-phuong": ("s-phuong.png", (0, 420, 1320, 1476)),
        "m-nhatro": ("s-nhatro.png", (0, 420, 1320, 1476)), "m-nhac": ("v-nhac/000.jpg", (66, 318, 1254, 1268))}
for n, (f, b) in CROP.items():
    if os.path.exists(f"{src}/{f}"): Image.open(f"{src}/{f}").convert("RGB").crop(b).resize((960, 768), Image.LANCZOS).save(f"{out}/{n}.webp", quality=82, method=6)
def film(name, folder, a, z, vf, poster=None):
    if not os.path.isdir(f"{src}/{folder}"): return
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", "30", "-start_number", str(a), "-i", f"{src}/{folder}/%03d.jpg", "-frames:v", str(z - a), "-vf", vf, "-c:v", "libx264", "-preset", "veryslow", "-crf", "25", "-profile:v", "high", "-pix_fmt", "yuv420p", "-movflags", "+faststart", f"{out}/{name}.mp4"], check=True)
    if poster is not None: subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{out}/{name}.mp4", "-frames:v", "1", f"/tmp/{name}.png"], check=True); Image.open(f"/tmp/{name}.png").convert("RGB").save(f"{out}/{name}.webp", quality=80, method=6)
film("m-quay", "v-quay", 24, 262, "scale=600:-2:flags=lanczos", True)
film("m-pho", "v-pho", 0, 180, "crop=1130:904:95:800,scale=760:608:flags=lanczos")
film("m-nhac", "v-nhac", 0, 180, "crop=1188:950:66:318,scale=760:608:flags=lanczos")
