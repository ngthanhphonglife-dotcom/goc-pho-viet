"""Phase 96: đồ nghề làm bánh mì + đồ pha chế (ảnh Gemini trong tools/art/p96_src: food.png, drinks.png, ui.png).
Tách nền trắng, cắt từng món, đặt vào ô vuông 256 px (public/art/items/*.png) và các mảnh giao diện (public/art/brew/ui_*.png).
Chạy: python3 tools/art/p96_pack.py [preview]   (preview: chỉ ghi tờ xem thử vào /tmp/p96_preview.png)"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "p96_src")
ITEMS = os.path.join(HERE, "..", "..", "public", "art", "items")
BREW = os.path.join(HERE, "..", "..", "public", "art", "brew")

def cut(im):
    """Nền trắng nối với mép ảnh → trong suốt (giữ phần trắng nằm trong nét viền)."""
    a = np.asarray(im.convert("RGB")).astype(np.int16)
    mn = a.min(2); mx = a.max(2)
    bgish = (mn > 228) & ((mx - mn) < 22)
    lab, n = ndi.label(bgish)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    bg = ndi.binary_dilation(bg, iterations=1) & bgish
    alpha = np.where(bg, 0, 255).astype(np.uint8)
    alpha = ndi.gaussian_filter(alpha.astype(np.float32), 0.7)
    alpha = np.clip((alpha - 60) * 1.6, 0, 255).astype(np.uint8)
    out = np.dstack([np.asarray(im.convert("RGB")), alpha])
    return Image.fromarray(out, "RGBA")

def trim(im, th=24):
    a = np.asarray(im)[..., 3]; ys, xs = np.nonzero(a > th)
    return im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))

def square(im, size=256, pad=10):
    k = (size - 2 * pad) / max(im.size)
    im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    c = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    c.paste(im, ((size - im.width) // 2, (size - im.height) // 2), im)
    return c

def grid(path, cols, rows):
    """Tách từng món bằng thành phần liên thông (món có thể tràn qua ô), xếp theo hàng rồi cột."""
    im = cut(Image.open(path))
    al = np.asarray(im)[..., 3] > 40
    lab, n = ndi.label(ndi.binary_dilation(al, iterations=22))
    objs = []
    for i, sl in enumerate(ndi.find_objects(lab), 1):
        m = (lab[sl] == i) & al[sl]
        if m.sum() < 4000: continue
        ys, xs = np.nonzero(m)
        box = (sl[1].start + xs.min(), sl[0].start + ys.min(), sl[1].start + xs.max() + 1, sl[0].start + ys.max() + 1)
        piece = np.asarray(im)[sl].copy(); piece[..., 3] = np.where(m, piece[..., 3], 0)
        objs.append(((box[1] + box[3]) / 2, (box[0] + box[2]) / 2, trim(Image.fromarray(piece, "RGBA"))))
    H = im.height; rh = H / rows
    objs.sort(key=lambda o: (int(o[0] // rh), o[1]))
    assert len(objs) == cols * rows, (path, len(objs))
    return [o[2] for o in objs]

# thứ tự trong tờ: food 4x4, drinks 4x3
FOOD = ["board", "dough", "baked", "burnt", "split", "pate", "cha", "dochua", "herbs", "sauce", "soy", "eggpan", "sandwich", "wrapped", "bucket", "grill"]
DRINK = ["ticket1", "ticket2", "tray", "cup", "cup_coffee", "cup_layer", "cup_iced", "cup_dome", "phin_drip", "peach", "tipjar", "bell"]
# tên icon trong game ← món trong tờ (chỉ thay những món khớp nghĩa)
MAP = {"tool_board": "board", "tool_loaf": "baked", "ing_pate": "pate", "ing_cha": "cha", "ing_dochua": "dochua", "tool_sauce": "sauce", "ing_egg": "eggpan",
       "tool_tray": "tray", "tool_cups": "cup", "tool_phin": "phin_drip"}
EXTRA = ["burnt", "split", "sandwich", "wrapped", "bucket", "grill", "herbs", "soy", "dough", "ticket1", "ticket2", "cup_coffee", "cup_layer", "cup_iced", "cup_dome", "tipjar", "bell"]

def main():
    pieces = {}
    for n, im in zip(FOOD, grid(os.path.join(SRC, "food.png"), 4, 4)): pieces[n] = im
    for n, im in zip(DRINK, grid(os.path.join(SRC, "drinks.png"), 4, 3)): pieces[n] = im
    if len(sys.argv) > 1 and sys.argv[1] == "preview":
        names = list(pieces); sheet = Image.new("RGB", (6 * 200, 5 * 200), (120, 140, 160))
        for i, n in enumerate(names):
            t = square(pieces[n], 190, 4); sheet.paste(t, ((i % 6) * 200 + 5, (i // 6) * 200 + 5), t)
        sheet.save("/tmp/p96_preview.png"); print(names); return
    for icon, n in MAP.items(): square(pieces[n]).save(os.path.join(ITEMS, icon + ".png"), optimize=True)
    for n in EXTRA: square(pieces[n]).save(os.path.join(ITEMS, "p96_" + n + ".png"), optimize=True)
    # giao diện: tấm gỗ (khung gợi ý) và tờ giấy ghi (khung lời khách). Cắt bỏ dây, ghim, đuôi bong bóng.
    ui = cut(Image.open(os.path.join(SRC, "ui.png")))
    ui.crop((85 + 30, 455 + 160, 85 + 500, 455 + 288)).save(os.path.join(BREW, "ui_plank.png"), optimize=True)
    ui.crop((1229 + 24, 422 + 74, 1229 + 442, 422 + 352)).save(os.path.join(BREW, "ui_note.png"), optimize=True)
    print("ok", len(MAP), len(EXTRA))

if __name__ == "__main__": main()
