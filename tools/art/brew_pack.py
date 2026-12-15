"""Phase 88 (0.101.23): cắt bộ tranh màn pha chế do Gemini vẽ (tools/art/brew_src/, không đưa lên git).
- nền trong quán (ngày / chiều / đêm / mưa, dọc + ngang) -> public/art/brew/inside_*.jpg
- bảng 8 bàn tay -> public/art/brew/hand_*.png (nền trong suốt)
- bảng 14 dụng cụ -> public/art/items/tool_*.png (256x256) thay icon cũ
Chạy: python3 tools/art/brew_pack.py"""
import os, numpy as np
from PIL import Image, ImageEnhance
from scipy import ndimage as ndi

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
SRC = os.path.join(ROOT, "tools/art/brew_src")
BREW = os.path.join(ROOT, "public/art/brew")
ITEMS = os.path.join(ROOT, "public/art/items")

def backdrops():
    for k in ["rain_l", "rain_p", "night_l", "eve_l", "eve_p", "day_l", "day_p"]:
        im = Image.open(f"{SRC}/in_{k}.png").convert("RGB")
        im = im.resize((1920, 1080) if k.endswith("l") else (1080, 1920), Image.LANCZOS)
        im.save(f"{BREW}/inside_{k}.jpg", quality=82, optimize=True)
    # chưa có bản đêm dọc: chỉnh từ bản chiều dọc (tối, lạnh, giữ đèn ấm)
    im = Image.open(f"{BREW}/inside_eve_p.jpg").convert("RGB")
    a = np.asarray(im, float) / 255
    lum = a.mean(axis=2, keepdims=True)
    warm = np.clip((lum - 0.62) * 3, 0, 1)            # chỗ sáng (đèn, cửa kính) giữ lại một phần
    night = a * np.array([0.52, 0.60, 0.86]) + np.array([0.0, 0.01, 0.06])
    out = night * (1 - warm * 0.55) + a * np.array([0.9, 0.8, 0.62]) * warm * 0.55
    Image.fromarray((np.clip(out, 0, 1) * 255).astype("uint8")).save(f"{BREW}/inside_night_p.jpg", quality=82, optimize=True)

def alpha_white(im):
    a = np.asarray(im.convert("RGB"), float)
    m = a.min(axis=2)
    al = np.clip((250 - m) / 12, 0, 1)
    rgba = np.dstack([a, al * 255]).astype("uint8")
    return Image.fromarray(rgba, "RGBA")

def components(im, grow, n):
    a = np.asarray(im.convert("RGB"), float)
    mask = a.min(axis=2) < 238
    big = ndi.binary_dilation(mask, iterations=grow)
    lab, k = ndi.label(big)
    sl = ndi.find_objects(lab)
    sizes = ndi.sum(mask, lab, range(1, k + 1))
    idx = sorted(np.argsort(sizes)[::-1][:n])
    boxes = []
    for i in idx:
        y, x = sl[i]
        boxes.append((x.start, y.start, x.stop, y.stop))
    return boxes

def order(boxes, rows):
    boxes = sorted(boxes, key=lambda b: (b[1] + b[3]) / 2)
    per = [len(boxes) // rows + (1 if r < len(boxes) % rows else 0) for r in range(rows)]
    out, p = [], 0
    for c in per:
        out += sorted(boxes[p:p + c], key=lambda b: b[0]); p += c
    return out

def hands():
    im = Image.open(f"{SRC}/hands.png").convert("RGB")
    boxes = order(components(im, 18, 8), 2)
    names = ["phin", "kettle", "stir", "ice", "cup", "lid", "bell", "thumb"]
    for n, (x0, y0, x1, y1) in zip(names, boxes):
        c = alpha_white(im.crop((x0, y0, x1, y1)))
        bb = c.getbbox(); c = c.crop(bb)
        s = 640 / max(c.size)
        if s < 1: c = c.resize((round(c.width * s), round(c.height * s)), Image.LANCZOS)
        c.save(f"{BREW}/hand_{n}.png", optimize=True)

def equip():
    im = Image.open(f"{SRC}/equip.png").convert("RGB")
    boxes = order(components(im, 22, 14), 3)
    names = ["phin2", "grinder", "kettle", "crusher", "sealer", "cups", "papercups", "straws", "milkcan", "teapot", "spoon2", "shaker", "bin", "tray"]
    for n, (x0, y0, x1, y1) in zip(names, boxes):
        c = alpha_white(im.crop((x0, y0, x1, y1)))
        c = c.crop(c.getbbox())
        s = 232 / max(c.size)
        c = c.resize((max(1, round(c.width * s)), max(1, round(c.height * s))), Image.LANCZOS)
        cv = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
        cv.alpha_composite(c, ((256 - c.width) // 2, (256 - c.height) // 2))
        cv.save(f"{BREW}/prop_{n}.png", optimize=True)

if __name__ == "__main__":
    backdrops(); hands(); equip()
