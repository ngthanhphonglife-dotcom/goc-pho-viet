"""Chân dung có biểu cảm từ bảng Gemini (mỗi bảng 3 cột x 2 hàng, nền trắng):
bình thường, vui (vẫy), bực (khoanh tay), giận (chống nạnh), mời (đưa tay), thưởng thức (cầm ly).
Đọc tools/art/emote_src/<id>.png → public/art/chars/portrait_<id>.png (bình thường) + portrait_<id>_<mood>.png (400x400),
và src/data/portraitMoods.ts. Chỉ ghi đè chân dung của các id có trong emote_src."""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from matting import matte

ROOT = os.path.join(HERE, "..", "..")
SRC = os.path.join(HERE, "emote_src")
OUT = os.path.join(ROOT, "public", "art", "chars")
MOODS = ["neutral", "happy", "grumpy", "angry", "offer", "sip"]
SIZE = 400


def cell_rgba(rgb):
    bg = rgb.min(-1) > 236
    lab, n = ndimage.label(bg)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bgc = np.isin(lab, list(edge))
    fg = ~bgc
    lab2, n2 = ndimage.label(fg)
    if n2 > 1:
        sizes = ndimage.sum(fg, lab2, range(1, n2 + 1))
        fg = lab2 == (1 + int(np.argmax(sizes)))
    return matte(rgb, fg)


def head_center(rgba):
    al = rgba[..., 3] > 40
    h = al.shape[0]
    ys = np.where(al.any(1))[0]
    top = ys.min()
    band = al[top: top + int((ys.max() - top) * 0.35)]
    cols = np.where(band.any(0))[0]
    return (cols.min() + cols.max()) / 2, top, cols.max() - cols.min()


def main():
    ids = []
    for f in sorted(os.listdir(SRC)):
        if not f.endswith(".png"):
            continue
        cid = f[:-4]
        im = Image.open(os.path.join(SRC, f)).convert("RGB")
        W, H = im.size
        cw, ch = W // 3, H // 2
        cells = []
        for k in range(6):
            r, c = divmod(k, 3)
            cells.append(np.array(im.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch))))
        rg = [cell_rgba(x) for x in cells]
        # cỡ khung cắt lấy theo ô "bình thường": rộng bằng 1.9 lần bề ngang đầu, để vẫy tay vẫn lọt vào
        cx0, top0, hw0 = head_center(rg[0])
        side = min(int(hw0 * 2.05), 860)
        for k, name in enumerate(MOODS):
            cx, top, _ = head_center(rg[k])
            x0 = int(round(cx - side / 2)); y0 = int(top - side * 0.06)
            canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
            canvas.paste(Image.fromarray(rg[k], "RGBA"), (-x0, -y0))
            out = canvas.resize((SIZE, SIZE), Image.LANCZOS)
            out.save(os.path.join(OUT, f"portrait_{cid}.png" if name == "neutral" else f"portrait_{cid}_{name}.png"))
        ids.append(cid)
        print(cid, "ok", side)
    # id nào có chân dung PNG riêng nhưng chưa có trong danh sách chung thì portraitIds.ts đã lo; ở đây chỉ ghi danh sách biểu cảm
    ts = "// Tạo bởi tools/art/emote_pack.py — id có chân dung biểu cảm: portrait_<id>_<mood>.png\nexport type Mood = \"happy\" | \"grumpy\" | \"angry\" | \"offer\" | \"sip\";\nexport const MOOD_IDS = new Set<string>([" + ", ".join(f'"{i}"' for i in sorted(ids)) + "]);\n"
    open(os.path.join(ROOT, "src", "data", "portraitMoods.ts"), "w", encoding="utf-8").write(ts)


if __name__ == "__main__":
    main()
