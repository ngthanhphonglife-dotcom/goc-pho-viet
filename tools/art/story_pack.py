"""Tranh mở đầu + chân dung truyện từ ảnh AI (Gemini).
Nguồn: tools/art/story_src/{office,resign,cart,spot,dayone,room}_{m,f}.png (2720x1530) và portraits.png (bảng 4+4+3 chân dung)
→ public/art/story/<tên>_<m|f>.jpg (1280x720, đã bỏ viền giấy + dấu sao Gemini)
→ public/art/story/p_<id>.png (400x400, nền trong suốt) + src/data/portraitIds.ts (STORY_PNG).
Chạy: python3 tools/art/story_pack.py"""
import os, re
import numpy as np
import cv2
from PIL import Image
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..", "..")
SRC = os.path.join(HERE, "story_src")
OUT = os.path.join(ROOT, "public", "art", "story")
W, H = 1280, 720

# viền cắt bỏ (px, trên cả 4 cạnh của ảnh gốc 2720x1530): khung trắng của bản nam, giấy loang của bản nữ; còn lại tràn lề
INSET = {"office_m": 62, "room_m": 62, "office_f": 110, "resign_f": 110}

SHEET = {  # chỉ số trong bảng (hàng, cột) → id chân dung
    (0, 0): "me", (0, 1): "batam", (0, 2): "boss", (0, 3): "mate",
    (1, 0): "totruong", (1, 1): "hanh", (1, 2): "hai", (1, 3): "khoa",
    (2, 1): "khachla",
}


def erase_sparkle(rgb):
    """Dấu sao Gemini ở góc dưới phải: tìm vùng sáng hơn nền quanh đó rồi vá."""
    h, w, _ = rgb.shape
    x0, y0 = w - 230, h - 230
    crop = rgb[y0:h - 30, x0:w - 30]
    g = cv2.cvtColor(crop, cv2.COLOR_RGB2GRAY).astype(np.int16)
    bg = cv2.medianBlur(g.astype(np.uint8), 41).astype(np.int16)
    m = ((g - bg) > 10).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    lab, n = ndi.label(cv2.dilate(m, np.ones((9, 9), np.uint8)))
    best, bd = 0, 1e9
    for i in range(1, n + 1):   # dấu sao luôn nằm quanh (w-118, h-118): lấy khối gần điểm đó nhất
        ys, xs = np.where(lab == i)
        if 300 < len(ys) < 12000 and max(ys.max() - ys.min(), xs.max() - xs.min()) < 130:
            d = np.hypot(xs.mean() - 112, ys.mean() - 112)
            if d < bd:
                best, bd = i, d
    if bd > 45:
        best = 0
    if not best:
        return rgb, False
    mask = np.zeros(rgb.shape[:2], np.uint8)
    mask[y0:h - 30, x0:w - 30] = (lab == best).astype(np.uint8) * 255
    mask = cv2.dilate(mask, np.ones((7, 7), np.uint8))
    return cv2.inpaint(rgb, mask, 9, cv2.INPAINT_TELEA), True


def scenes():
    for n in ["office", "resign", "cart", "spot", "dayone", "room"]:
        for g in "mf":
            k = f"{n}_{g}"
            im = np.asarray(Image.open(os.path.join(SRC, k + ".png")).convert("RGB"))
            im, ok = erase_sparkle(im)
            h, w, _ = im.shape
            ins = INSET.get(k, 0)
            y0, y1 = ins, h - ins
            cw = round((y1 - y0) * 16 / 9)                                           # cắt giữa cho đúng 16:9
            x0 = (w - cw) // 2
            x1 = x0 + cw
            out = Image.fromarray(im[y0:y1, x0:x1]).resize((W, H), Image.LANCZOS)
            out.save(os.path.join(OUT, k + ".jpg"), quality=84, optimize=True)
            print(k, "sao" if ok else "KHÔNG THẤY SAO", (x0, y0, x1, y1))


def cutout(rgb):
    """Nền trắng → trong suốt: chỉ gỡ vùng trắng nối với mép (áo trắng bên trong nét viền được giữ)."""
    h, w, _ = rgb.shape
    white = (rgb.min(axis=2) >= 238)
    lab, _ = ndi.label(white)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    a = np.where(bg, 0, 255).astype(np.uint8)
    a = cv2.GaussianBlur(a, (3, 3), 0)
    a = cv2.erode(a, np.ones((2, 2), np.uint8))
    return np.dstack([rgb, a])


def portraits():
    sheet = np.asarray(Image.open(os.path.join(SRC, "portraits.png")).convert("RGB"))
    full = cutout(sheet)
    # tìm từng chân dung bằng thành phần liên thông của alpha (gộp các mảnh gần nhau)
    mask = (full[..., 3] > 40).astype(np.uint8)
    mask = cv2.dilate(mask, np.ones((25, 25), np.uint8))
    lab, n = ndi.label(mask)
    boxes = []
    for i in range(1, n + 1):
        ys, xs = np.where(lab == i)
        if len(ys) > 20000:
            boxes.append((ys.min(), ys.max() + 1, xs.min(), xs.max() + 1))
    boxes.sort(key=lambda b: (round((b[0] + b[1]) / 2 / 450), (b[2] + b[3]) / 2))
    rows = {}
    for b in boxes:
        rows.setdefault(round((b[0] + b[1]) / 2 / 450), []).append(b)
    print("hàng:", {k: len(v) for k, v in rows.items()})
    ids = []
    for r, key in enumerate(sorted(rows)):
        lst = rows[key]
        lst.sort(key=lambda b: b[2])
        for c, (y0, y1, x0, x1) in enumerate(lst):
            pid = SHEET.get((r, c))
            if not pid:
                continue
            tile = full[y0:y1, x0:x1].copy()
            ys, xs = np.where(tile[..., 3] > 20)
            tile = tile[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
            th, tw = tile.shape[:2]
            s = 380 / max(th, tw)
            im = Image.fromarray(tile).resize((max(1, round(tw * s)), max(1, round(th * s))), Image.LANCZOS)
            canvas = Image.new("RGBA", (400, 400), (0, 0, 0, 0))
            canvas.paste(im, ((400 - im.width) // 2, 400 - 10 - im.height), im)   # chạm đáy, vai cắt phẳng như chân dung cũ
            canvas.quantize(256, method=Image.FASTOCTREE).save(os.path.join(OUT, f"p_{pid}.png"), optimize=True)   # bảng 256 màu như chân dung cũ cho nhẹ
            ids.append(pid)
            print("chân dung", pid, (x0, y0, x1, y1))
    return sorted(ids)


def patch_ids(ids):
    p = os.path.join(ROOT, "src", "data", "portraitIds.ts")
    t = open(p, encoding="utf-8").read()
    line = "export const STORY_PNG = new Set<string>(%s);\n" % ("[" + ", ".join('"%s"' % i for i in ids) + "]")
    t = re.sub(r"export const STORY_PNG = .*?;\n", "", t)
    t = t.replace("/** Đường dẫn chân dung", line + "/** Đường dẫn chân dung", 1)
    open(p, "w", encoding="utf-8").write(t)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    scenes()
    patch_ids(portraits())
